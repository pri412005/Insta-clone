import express from "express";
import { verifyOTPAndRegister,resendOTPForRegistration } from "../controller/otp.controller.js";


const otpRoutes = express.Router();

otpRoutes.post("/verify-otp", verifyOTPAndRegister);
otpRoutes.post("/resend-register-otp", resendOTPForRegistration);
export default otpRoutes;