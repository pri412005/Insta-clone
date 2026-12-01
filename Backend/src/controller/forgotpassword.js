import authModel from "../model/auth.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import otpGenerator from "otp-generator";
import redis from "../config/cache.js";
import { otpTemplate } from "../email/otpTemplate.js";
import { sendEmail } from "../utils/sendEmail.js";
import bcrypt from "bcrypt";
import AppError from "../utils/AppError.js";
import crypto from "crypto";

export const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body
    const normalizedEmail = email.trim().toLowerCase();
    let cooldownAcquired = false;
    try {

        const isexisting = await authModel.findOne({
            email: normalizedEmail
        });
        if (!isexisting) {
            return res.status(200).json({
                success: true,
                message: "If an account exists with this email, an OTP has been sent."
            });
        }
        const username = isexisting.username;
        const cooldownKey = `forgot:cooldown:${normalizedEmail}`;

        const cooldown = await redis.set(
            cooldownKey,
            "EX",
            60,
            "NX"
        );

        if (!cooldown) {
            const remainingTime = await redis.ttl(cooldownKey);

            return res.status(429).json({
                success: false,
                message: `Please wait ${remainingTime} seconds before requesting another OTP.`
            });
        }
        cooldownAcquired = true;
        const otp = otpGenerator.generate(6, {
            digits: true,
            lowerCaseAlphabets: false,
            upperCaseAlphabets: false,
            specialChars: false
        });

        const hashedOTP = await bcrypt.hash(otp, 10);
        await redis.set(
            `forgot:otp:${normalizedEmail}`,
            JSON.stringify({ otp: hashedOTP }),
            "EX",
            300
        );


        try {
            await sendEmail({
                to: normalizedEmail,
                subject: "Verify Your Email - SnapSphere",
                html: otpTemplate(username, otp)
            });
        } catch (error) {
            await redis.del(
                `forgot:otp:${normalizedEmail}`,
                `forgot:cooldown:${normalizedEmail}`
            );
        }

        res.status(200).json({
            success: true,
            message: "If an account exists with this email, an OTP has been sent."
        });
    } catch (error) {
        if (cooldownAcquired) {
            await redis.del(
                `forgot:otp:${normalizedEmail}`,
                `forgot:cooldown:${normalizedEmail}`
            );
        }

        throw error;
    }

})
export const verifyForgotPasswordOTP = asyncHandler(async (req, res, next) => {
    const { email, otp } = req.body
    const normalizedEmail = email.trim().toLowerCase();
    const currentAttempts = await redis.get(`forgot:attempts:${normalizedEmail}`);

    if (Number(currentAttempts) >= 5) {
        return next(new AppError("Too many attempts. Try again later.", 429));
    }
    const data = await redis.get(`forgot:otp:${normalizedEmail}`)
    if (!data) {
        await redis.del(`forgot:attempts:${normalizedEmail}`);
        return next(new AppError("OTP expired", 400));
    }
    const parsedData = JSON.parse(data);

    const { otp: hashedOTP } = parsedData;

    const isValid = await bcrypt.compare(
        otp.toString().trim(),
        hashedOTP
    );
    if (!isValid) {
        let attempts = await redis.get(`forgot:attempts:${normalizedEmail}`) || 0;
        attempts = Number(attempts) + 1;

        await redis.set(`forgot:attempts:${normalizedEmail}`, attempts, "EX", 120);

        if (attempts >= 5) {
            return next(new AppError("Too many attempts. Try again later.", 429));
        }

        return next(new AppError("Invalid OTP", 400));

    }
    await redis.del(`forgot:attempts:${normalizedEmail}`);
    await redis.del(`forgot:otp:${normalizedEmail}`);

    const resetToken = crypto.randomBytes(32).toString("hex");

    const hashedResetToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    await redis.set(
        `forgot:reset:${normalizedEmail}`,
        hashedResetToken,
        "EX",
        600
    );

    res.status(200).json({
        success: true,
        message: "OTP verification successful",
        resetToken
    });
})
export const resetPassword = asyncHandler(async (req, res, next) => {
    const { password, email, resetToken } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const storeToken = await redis.get(
        `forgot:reset:${normalizedEmail}`
    );

    if (!storeToken) {
        return next(
            new AppError("Reset token expired or not found", 400)
        );
    }

    const hashedResetToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    const storedBuffer = Buffer.from(storeToken, "hex");
    const receivedBuffer = Buffer.from(hashedResetToken, "hex");

    if (
        storedBuffer.length !== receivedBuffer.length ||
        !crypto.timingSafeEqual(storedBuffer, receivedBuffer)
    ) {
        return next(new AppError("Invalid reset token", 400));
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = await authModel.findOneAndUpdate(
        { email: normalizedEmail },
        { $set: { password: hashPassword } },
        { new: true }
    );

    if (!user) {
        return next(new AppError("User not found", 404));
    }

    await redis.del(`forgot:reset:${normalizedEmail}`);

    res.status(200).json({
        success: true,
        message: "Password reset successful. Please login again."
    });
});