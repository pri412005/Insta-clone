import { useContext, useState } from "react"
import { forgotPassword, verifyForgotPasswordOTP, resetPassword } from "../services/authService"
import { AuthContext } from "../context/auth.context"
import { handleApi } from '../../shared/utils/apihandler'


export const useForgotPassword = () => {
    const { setErrors } = useContext(AuthContext);
    const [forgotLoading, setForgotLoading] = useState(false);

    const handleForgotPassword = async (email) => {
        return handleApi({
            apiCall: () => forgotPassword(email),
            setLoading: setForgotLoading,
            setErrors,
            errorMessage: "Forgot password request failed"
        });
    };

    const handleVerifyForgotPasswordOTP = async (email, otp) => {
        return handleApi({
            apiCall: () => verifyForgotPasswordOTP(email, otp),
            setLoading: setForgotLoading,
            setErrors,
            errorMessage: "OTP verification failed"
        });
    };

    const handleResetPassword = async (email, password, resetToken) => {
        return handleApi({
            apiCall: () => resetPassword(email, password, resetToken),
            setLoading: setForgotLoading,
            setErrors,
            errorMessage: "Password reset failed"
        });
    };
    return {
        forgotLoading,
        handleForgotPassword,
        handleVerifyForgotPasswordOTP,
        handleResetPassword
    }
}