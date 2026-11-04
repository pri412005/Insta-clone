import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3000/api/forgot",
    withCredentials: true,
});
export async function forgotPassword(email) {
    const res = await api.post("/forgot-password", { email });
    return res.data;
}

export async function verifyForgotPasswordOTP(email, otp) {
    const res = await api.post("/ForgotVerifyOTP", { email, otp });
    return res.data;
}

export async function resetPassword(email, password, resetToken) {
    const res = await api.post("/reset-password", {
        email,
        password,
        resetToken
    });
    return res.data;
}