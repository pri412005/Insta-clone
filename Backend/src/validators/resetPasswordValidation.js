
import { body } from "express-validator";

export const resetPasswordValidation = [
    body("email")
        .trim()
        .normalizeEmail()
        .isEmail()
        .withMessage("Valid email required"),

    body("resetToken")
        .trim()
        .notEmpty()
        .withMessage("Reset token is required"),

    body("password")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters")
        .matches(/\d/)
        .withMessage("Password must contain at least one number")
];
