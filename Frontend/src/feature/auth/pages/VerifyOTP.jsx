import React, { useEffect, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hook/useAuth'
import { verifyUser } from '../services/auth.api'
import { useFormHandler } from '../hook/useformhandler'
import "../style/verifyotp.scss"

const OTP_LENGTH = 6
const RESEND_SECONDS = 30

const VerifyOTP = () => {
    const { setUser, errors, setErrors, loading, setLoading,handleResendOTP } = useAuth()
    const submit = useFormHandler(verifyUser, setErrors, setLoading)
    const navigate = useNavigate()
    const location = useLocation()

    const [email] = useState(location.state?.email || "")
    const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""))
    const [timer, setTimer] = useState(RESEND_SECONDS)
    const inputsRef = useRef([])

    useEffect(() => {
        if (!location.state?.email) {
            navigate("/register")
        }
    }, [])

    // resend countdown
    useEffect(() => {
        if (timer <= 0) return
        const id = setInterval(() => setTimer((t) => t - 1), 1000)
        return () => clearInterval(id)
    }, [timer])

    const clearOtpError = () => setErrors((prev) => ({ ...prev, otp: "", api: "" }))

    function handleChange(e, index) {
        const value = e.target.value.replace(/\D/g, "").slice(-1) // sirf 1 digit
        const next = [...otp]
        next[index] = value
        setOtp(next)
        clearOtpError()

        if (value && index < OTP_LENGTH - 1) {
            inputsRef.current[index + 1]?.focus()
        }
    }

    function handleKeyDown(e, index) {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputsRef.current[index - 1]?.focus()
        }
        if (e.key === "ArrowLeft" && index > 0) inputsRef.current[index - 1]?.focus()
        if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) inputsRef.current[index + 1]?.focus()
    }

    function handlePaste(e) {
        e.preventDefault()
        const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH)
        if (!pasted) return
        const next = Array(OTP_LENGTH).fill("")
        pasted.split("").forEach((ch, i) => (next[i] = ch))
        setOtp(next)
        inputsRef.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus()
    }

    async function handleSubmit(e) {
        e.preventDefault()

        await submit(
            { email, otp: otp.join("").trim() },
            (data) => {
                try {
                    setUser(data.user)
                    navigate("/")
                } catch (err) {
                    console.error("onSuccess error:", err)
                }
            }
        )
    }

    const handleResend = async () => {
        if (timer > 0 ||loading || !email) return;

        const res = await handleResendOTP({email});

        if (res?.success) {
            setOtp(Array(OTP_LENGTH).fill(""));
            setTimer(RESEND_SECONDS);
            inputsRef.current[0]?.focus();
        }
    };

    return (
        <main className="verifyotp-page">
            <div className="verify-card">

                {/* Logo */}
                {/* Logo */}
                <div className="brand">
                    <span className="brand-icon">S</span>
                    <span className="brand-name">SnapSphere</span>
                </div>

                {/* Badge */}
                <div className="badge">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="4" width="20" height="16" rx="2" />
                        <path d="m22 7-10 6L2 7" />
                    </svg>
                    ACCOUNT SECURITY
                </div>

                <h2>Verify Your Email</h2>
                <p className="subtitle">We've sent a verification code to your email address.</p>

                <div className="email-chip">{email}</div>

                <form onSubmit={handleSubmit}>
                    <label className="otp-label">Enter verification code</label>

                    <div className="otp-inputs" onPaste={handlePaste}>
                        {otp.map((digit, index) => (
                            <input
                                key={index}
                                ref={(el) => (inputsRef.current[index] = el)}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={digit}
                                autoFocus={index === 0}
                                onChange={(e) => handleChange(e, index)}
                                onKeyDown={(e) => handleKeyDown(e, index)}
                            />
                        ))}
                    </div>

                    {errors.otp && <p className="error-text">{errors.otp}</p>}
                    {errors.api && <p className="error-text">{errors.api}</p>}

                    <button
                        type="submit"
                        className="verify-btn"
                        disabled={loading || otp.join("").length < OTP_LENGTH}
                    >
                        {loading ? "Verifying..." : "Verify Account"}
                        {!loading && (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="m9 18 6-6-6-6" />
                            </svg>
                        )}
                    </button>
                </form>

                <p className="resend">
                    Didn't receive the code?{" "}
                    <button type="button" onClick={handleResend} disabled={timer > 0}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 12a9 9 0 0 0-15-6.7L3 8" />
                            <path d="M3 3v5h5" />
                            <path d="M3 12a9 9 0 0 0 15 6.7l3-2.7" />
                            <path d="M16 16h5v5" />
                        </svg>
                        Resend OTP{timer > 0 && ` (${timer}s)`}
                    </button>
                </p>

                <button type="button" className="back-link" onClick={() => navigate("/login")}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 12H5" />
                        <path d="m12 19-7-7 7-7" />
                    </svg>
                    Back to login
                </button>

                <p className="footer-note">Your security is our priority. Never share this code with anyone.</p>
            </div>
        </main>
    )
}

export default VerifyOTP