import { body } from "express-validator";

export const verifyForgotPasswordValidation = [
    body("email")
        .trim()
        .normalizeEmail()
        .isEmail()
        .withMessage("Valid email required"),

    body("otp")
        .trim()
        .notEmpty()
        .withMessage("OTP is required")
        .isLength({ min: 6, max: 6 })
        .isNumeric()
        .withMessage("OTP must be a 6-digit number")
];