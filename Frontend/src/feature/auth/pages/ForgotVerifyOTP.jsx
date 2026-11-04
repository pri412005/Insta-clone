
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaCheck,
  FaChevronRight,
  FaEnvelope,
  FaShieldAlt,
} from "react-icons/fa";
import { FiArrowUpRight } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi";

import "../style/VerifyForgotPasswordOTP.scss";
import { useForgotPassword } from "../hook/useForgotPassword";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

const ForgotVerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email =
    location.state?.email ||
    localStorage.getItem("forgotEmail") ||
    "";

  const {
    handleVerifyForgotPasswordOTP,
    handleForgotPassword,
    forgotLoading,
    errors,
  } = useForgotPassword();

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [timer, setTimer] = useState(RESEND_SECONDS);

  const inputsRef = useRef([]);

  // Redirect if email is unavailable
  useEffect(() => {
    if (!email) {
      navigate("/forgot-password", { replace: true });
    }
  }, [email, navigate]);

  // Resend countdown
  useEffect(() => {
    if (timer <= 0) return;

    const id = setTimeout(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(id);
  }, [timer]);

  // Focus first OTP input
  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  // Handle OTP input
  const handleChange = (e, index) => {
    const value = e.target.value.replace(/\D/g, "").slice(-1);

    const next = [...otp];
    next[index] = value;

    setOtp(next);

    if (value && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  // Handle keyboard navigation
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }

    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  // Handle OTP paste
  const handlePaste = (e) => {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (!pasted) return;

    const next = Array(OTP_LENGTH).fill("");

    pasted.split("").forEach((digit, index) => {
      next[index] = digit;
    });

    setOtp(next);

    inputsRef.current[
      Math.min(pasted.length, OTP_LENGTH - 1)
    ]?.focus();
  };

  // Verify OTP
  const handleSubmit = async () => {
    const code = otp.join("");

    if (code.length !== OTP_LENGTH || forgotLoading || !email) {
      return;
    }

    const res = await handleVerifyForgotPasswordOTP(email, code);

    if (res?.success && res?.resetToken) {
      navigate("/reset-password", {
        state: {
          email,
          resetToken: res.resetToken,
        },
      });
    }
  };

  // Resend OTP
  const handleResend = async () => {
    if (timer > 0 || forgotLoading || !email) return;

    const res = await handleForgotPassword(email);

    if (res?.success) {
      setOtp(Array(OTP_LENGTH).fill(""));
      setTimer(RESEND_SECONDS);
      inputsRef.current[0]?.focus();
    }
  };

  // Error handling
  const otpError =
    errors?.otp || errors?.api || errors?.message || "";

  const isComplete = otp.every(Boolean);

  return (
    <div className="otp-page">
      {/* LEFT PANEL */}
      <aside className="otp-hero">
        <div className="otp-hero__top">
          <div className="brand">
            <span className="brand-logo">S</span>
            <span className="brand-name">SnapSphere</span>
          </div>

          <span className="otp-pill">
            <i className="otp-pill__dot" />
            Secure access
          </span>
        </div>

        <div className="otp-hero__body">
          <p className="otp-eyebrow">
            <span className="otp-eyebrow__line" />
            One small step
          </p>

          <h1 className="otp-hero__title">
            Your space.
            <span>Your signal.</span>
          </h1>

          <p className="otp-hero__text">
            We just need to make sure it's really you. Your private
            world on SnapSphere is worth protecting.
          </p>

          <p className="otp-hero__meta">
            <span>05 / 04</span>
            <i />
            <span>Trusted by design</span>
          </p>
        </div>

        <div className="otp-orbit" aria-hidden="true">
          <span className="otp-orbit__ring otp-orbit__ring--1" />
          <span className="otp-orbit__ring otp-orbit__ring--2" />

          <span className="otp-orbit__shield">
            <FaShieldAlt size={30} />
          </span>

          <span className="otp-orbit__chip otp-orbit__chip--spark">
            <HiSparkles size={14} />
          </span>

          <span className="otp-orbit__chip otp-orbit__chip--verified">
            <FaCheck size={9} /> verified
          </span>

          <span className="otp-orbit__dot" />
        </div>
      </aside>

      {/* RIGHT PANEL */}
      <main className="otp-panel">
        <div className="otp-card">
          <button
            type="button"
            className="otp-back"
            onClick={() => navigate("/forgot-password")}
          >
            <FaArrowLeft size={11} />
            Back to Forgot Password
          </button>

          <span className="otp-badge">
            Account verification <i />
          </span>

          <h2 className="otp-title">
            Verify your
            <span>email.</span>
          </h2>

          <p className="otp-subtitle">
            We've sent a 6-digit verification code to your
            registered email address.
          </p>

          <div className="otp-email">
            <span className="otp-email__icon">
              <FaEnvelope size={14} />
            </span>

            <div className="otp-email__info">
              <small>Code sent to</small>
              <strong>{email}</strong>
            </div>

            <FiArrowUpRight
              size={14}
              className="otp-email__arrow"
            />
          </div>

          <div className="otp-inputs" onPaste={handlePaste}>
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => (inputsRef.current[i] = el)}
                type="text"
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                maxLength={1}
                value={digit}
                aria-label={`Digit ${i + 1}`}
                className={`otp-input ${digit ? "is-filled" : ""} ${otpError ? "is-error" : ""
                  }`}
                onChange={(e) => handleChange(e, i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                onFocus={(e) => e.target.select()}
              />
            ))}
          </div>

          {otpError && (
            <p className="otp-error">{otpError}</p>
          )}

          <button
            type="button"
            className="otp-submit"
            onClick={handleSubmit}
            disabled={!isComplete || forgotLoading}
          >
            {forgotLoading ? (
              <span className="otp-spinner" />
            ) : (
              <>
                Verify OTP <FaChevronRight size={10} />
              </>
            )}
          </button>

          <div className="otp-resend">
            <span>Didn't get a code?</span>

            {timer > 0 ? (
              <span className="otp-resend__timer">
                Resend in {timer}s
              </span>
            ) : (
              <button
                type="button"
                className="otp-resend__btn"
                onClick={handleResend}
                disabled={forgotLoading}
              >
                Resend code
              </button>
            )}
          </div>

          <p className="otp-footnote">
            SnapSphere keeps your account protected with every sign in.
          </p>
        </div>
      </main>
    </div>
  );
};

export default ForgotVerifyOTP;
