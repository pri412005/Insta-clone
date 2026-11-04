import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForgotPassword } from "../hook/useForgotPassword";
import "../style/ForgotPassword.scss";
import ForgotVerifyOTP from "../pages/ForgotVerifyOTP";
 

const MailIcon = () => (
  <svg viewBox="0 0 24 24" fill="none">
    <rect
      x="3"
      y="5"
      width="18"
      height="14"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path
      d="M4 7L12 13L20 7"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none">
    <rect
      x="5"
      y="10"
      width="14"
      height="11"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path
      d="M8 10V7a4 4 0 0 1 8 0v3"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M12 14V17"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const { handleForgotPassword } = useForgotPassword();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);

      const response = await handleForgotPassword(email);

      if (response?.success) {
        navigate("/ForgotVerifyOTP", {
          state: { email }
        });
      }

    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="forgot-page">

      {/* Background Decorations */}
      <div className="bg-circle circle-one"></div>
      <div className="bg-circle circle-two"></div>
      <div className="bg-circle circle-three"></div>

      {/* Left Section */}
      <section className="forgot-left">

        <Link to="/login" className="brand">
          <span className="brand-logo">S</span>
          <span className="brand-name">SnapSphere</span>
        </Link>

        <div className="left-content">

          <div className="lock-illustration">

            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>
            <div className="orbit orbit-three"></div>

            <span className="floating-dot dot-one"></span>
            <span className="floating-dot dot-two"></span>
            <span className="floating-dot dot-three"></span>

            <div className="lock-box">
              <LockIcon />
            </div>

          </div>

          <div className="left-text">
            <h1>Your memories are safe.</h1>

            <p>
              A small step back to the moments that
              matter most.
            </p>
          </div>

        </div>

        <div className="left-footer">
          <span>Little moments. Big memories.</span>
          <span>© 2026</span>
        </div>

      </section>

      {/* Right Section */}
      <section className="forgot-right">

        <div className="forgot-card">

          <div className="card-top">

            <div className="card-label">
              <span className="label-dot"></span>
              ACCOUNT RECOVERY
            </div>

            <div className="card-lock-icon">
              <LockIcon />
            </div>

          </div>

          <div className="card-heading">
            <h2>Forgot your password?</h2>

            <p>
              No worries! Enter your registered email address
              and we'll send you a verification code to reset
              your password.
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            <label htmlFor="email">Email address</label>

            <div className="input-wrapper">
              <MailIcon />

              <input
                type="email"
                id="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="send-otp-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Sending..." : "Send OTP"}
              {!isSubmitting && <span>→</span>}
            </button>

          </form>

          <Link to="/login" className="back-login">
            <span>←</span>
            Back to Login
          </Link>

        </div>

        <p className="secure-text">
          Secure account recovery
        </p>

      </section>

    </div>
  );
};

export default ForgotPassword;
