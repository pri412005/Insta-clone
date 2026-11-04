import express from "express";

import {
    forgotPassword,
    verifyForgotPasswordOTP,
    resetPassword
} from "../controller/forgotpassword.js";

import { forgotPasswordValidation } from "../validators/forgotPasswordValidation.js";
import { verifyForgotPasswordValidation } from "../validators/verifyForgotPasswordValidation.js";
import { resetPasswordValidation } from "../validators/resetPasswordValidation.js";

import { validate } from "../middleware/validator.middleware.js";

const forgotPasswordRouter = express.Router();

forgotPasswordRouter.post(
    "/forgot-password",
    forgotPasswordValidation,
    validate,
    forgotPassword
);

forgotPasswordRouter.post(
    "/ForgotVerifyOTP",
    verifyForgotPasswordValidation,
    validate,
    verifyForgotPasswordOTP
);

forgotPasswordRouter.post(
    "/reset-password",
    resetPasswordValidation,
    validate,
    resetPassword
);

export default forgotPasswordRouter;