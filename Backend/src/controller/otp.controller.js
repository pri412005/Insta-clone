import otpGenerator from "otp-generator";
import authModel from "../model/auth.model.js";
import bcrypt from "bcrypt";
import generateToken from "../utils/token.js";
import { sendEmail } from "../utils/sendEmail.js";
import { otpTemplate } from "../email/otpTemplate.js";
import { welcomeTemplate } from "../email/welcomeTemplate.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import redis from "../config/cache.js";


export const sendOTP = async (email, username, password = null) => {
    email = email.trim().toLowerCase();
    const pendingKey = `insta:pending_registration:${email}`;
    const otpKey = `insta:otp:${email}`;
    const cooldownKey = `insta:otp_cooldown:${email}`;


    try {

        // Per-email cooldown
        const cooldown = await redis.set(
            cooldownKey,
            "true",
            "EX",
            60,
            "NX"
        );

        if (cooldown !== "OK") {
            const remainingTime = await redis.ttl(cooldownKey);

            throw new AppError(
                `Please wait ${remainingTime} seconds before requesting another OTP`,
                429
            );
        }

        // Initial registration par pending data save hoga
        if (password) {
            await redis.set(
                pendingKey,
                JSON.stringify({
                    username,
                    password
                }),
                "EX",
                900
            );
        }

        const otp = otpGenerator.generate(6, {
            digits: true,
            lowerCaseAlphabets: false,
            upperCaseAlphabets: false,
            specialChars: false
        });
        console.log(otp);
        const hashedOTP = await bcrypt.hash(otp, 10);

        await redis.set(
            otpKey,
            hashedOTP,
            "EX",
            300
        );
        await redis.del(`insta:otp_attempts:${email}`);
        try {
            await sendEmail({
                to: email,
                subject: "Verify Your Email - SnapSphere",
                html: otpTemplate(username, otp)
            });
        } catch (error) {
            await redis.del(otpKey, cooldownKey);
            throw error;
        }

        return true;

    }
    catch (err) {
        console.error("sendOTP error:", err);

        if (err instanceof AppError) {
            throw err;
        }

        throw new AppError(
            "Unable to send verification email. Please try again later.",
            500
        );
    }
};
export const resendOTPForRegistration = asyncHandler(async (req, res, next) => {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
        return next(new AppError("Email is required", 400));
    }

    const pendingKey = `insta:pending_registration:${email}`;

    const pendingData = await redis.get(pendingKey);

    if (!pendingData) {
        return next(new AppError(
            "Registration session expired. Please register again.",
            400
        ));
    }

    const { username } = JSON.parse(pendingData);

    await sendOTP(email, username);

    res.status(200).json({
        success: true,
        message: "New OTP sent successfully"
    });
});
export const verifyOTPAndRegister = asyncHandler(async (req, res, next) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        return next(new AppError("Email and OTP are required", 400));
    }

    const normalizedEmail = email.trim().toLowerCase();

    const otpKey = `insta:otp:${normalizedEmail}`;
    const pendingKey = `insta:pending_registration:${normalizedEmail}`;
    const attemptsKey = `insta:otp_attempts:${normalizedEmail}`;
    const cooldownKey = `insta:otp_cooldown:${normalizedEmail}`;

    // 1. Get OTP
    const hashedOTP = await redis.get(otpKey);

    if (!hashedOTP) {
        await redis.del(attemptsKey);

        return next(new AppError(
            "OTP expired. Please request a new OTP.",
            400
        ));
    }

    // 2. Get pending registration data
    const pendingData = await redis.get(pendingKey);

    if (!pendingData) {
        await redis.del(otpKey, attemptsKey);

        return next(new AppError(
            "Registration session expired. Please register again.",
            400
        ));
    }

    const { username, password } = JSON.parse(pendingData);

    // 3. Check attempts
    const currentAttempts = Number(
        await redis.get(attemptsKey) || 0
    );

    if (currentAttempts >= 5) {
        await redis.del(otpKey, attemptsKey);

        return next(new AppError(
            "Too many attempts. Please request a new OTP.",
            429
        ));
    }

    // 4. Verify OTP
    const isValid = await bcrypt.compare(
        String(otp).trim(),
        hashedOTP
    );

    if (!isValid) {
        const attempts = currentAttempts + 1;

        await redis.set(attemptsKey, attempts, "EX", 120);

        if (attempts >= 5) {
            await redis.del(otpKey);

            return next(new AppError(
                "Too many attempts. Please request a new OTP.",
                429
            ));
        }

        return next(new AppError(
            "The OTP you entered is incorrect. Please try again",
            400
        ));
    }

    // 5. Check existing user
    const existingUser = await authModel.findOne({
        $or: [
            { email: normalizedEmail },
            { username }
        ]
    });

    if (existingUser) {
        await redis.del(
            otpKey,
            pendingKey,
            attemptsKey,
            cooldownKey
        );

        return next(new AppError(
            existingUser.email === normalizedEmail
                ? "Email already exists"
                : "Username already exists",
            409
        ));
    }

    // 6. Create user
    const user = new authModel({
        username,
        email: normalizedEmail,
        password,
        isVerified: true
    });

    user.$locals.passwordIsHashed = true;

    await user.save();

    // 7. Delete Redis data
    await redis.del(
        otpKey,
        pendingKey,
        attemptsKey,
        cooldownKey
    );

    // 8. Welcome email
    try {
        await sendEmail({
            to: user.email,
            subject: "Welcome to SnapSphere 🎉",
            html: welcomeTemplate(user.username)
        });
    } catch (err) {
        console.error("Welcome email error:", err);
    }

    // 9. Generate JWT
    const token = generateToken(user._id);

    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    });
});
