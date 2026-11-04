import { body } from "express-validator";

export const forgotPasswordValidation = [
    body("email")
        .trim()
        .normalizeEmail()
        .isEmail()
        .withMessage("Valid email required")
];