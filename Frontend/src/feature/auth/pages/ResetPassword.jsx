import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaKey,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaCheck,
  FaShieldAlt,
} from "react-icons/fa";

import { useForgotPassword } from "../hook/useForgotPassword";
import "../style/ResetPassword.scss";

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";
  const resetToken = location.state?.resetToken || "";

  const { handleResetPassword, forgotLoading, errors } = useForgotPassword();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  // Password requirements
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(password);

  const passwordScore = [
    hasMinLength,
    hasUppercase,
    hasLowercase,
    hasNumber,
    hasSpecialChar,
  ].filter(Boolean).length;

  let strength = "Not set";
  if (passwordScore > 0 && passwordScore <= 2) strength = "Weak";
  else if (passwordScore > 2 && passwordScore <= 4) strength = "Medium";
  else if (passwordScore === 5) strength = "Strong";

  // Redirect if reset details are missing
  useEffect(() => {
    if (!email || !resetToken) {
      navigate("/forgot-password", { replace: true });
    }
  }, [email, resetToken, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!password || !confirmPassword) {
      setError("Please fill in both password fields.");
      return;
    }
    if (passwordScore !== 5) {
      setError("Please meet all password requirements.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const res = await handleResetPassword(email, password, resetToken);

    if (res?.success) {
      localStorage.removeItem("forgotEmail");
      navigate("/login", { replace: true });
    }
  };

  const apiError = errors?.api || "";

  const requirements = [
    { label: "8+ characters", ok: hasMinLength },
    { label: "Uppercase", ok: hasUppercase },
    { label: "Lowercase", ok: hasLowercase },
    { label: "Number", ok: hasNumber },
    { label: "Special character", ok: hasSpecialChar },
  ];

  return (
    <div className="reset-page">
      {/* ================= LEFT HERO ================= */}
      <aside className="reset-hero">
        <div className="reset-hero__top">
          <div className="brand">
            <span className="brand-logo">S</span>
            <span className="brand-name">SnapSphere</span>
          </div>
          <span className="reset-step">02 / 02</span>
        </div>

        <div className="reset-hero__body">
          <p className="reset-hero__eyebrow">
            <span /> Final step
          </p>
          <h2 className="reset-hero__title">
            Fresh start.
            <span>Stronger you.</span>
          </h2>
          <p className="reset-hero__text">
            Pick a password only you would know. Once it's set, you're back in your private world
            on SnapSphere.
          </p>
        </div>

        <div className="reset-orb" aria-hidden="true">
          <span className="reset-orb__ring reset-orb__ring--1" />
          <span className="reset-orb__ring reset-orb__ring--2" />
          <span className="reset-orb__icon">
            <FaShieldAlt />
          </span>
        </div>
      </aside>

      {/* ================= RIGHT FORM ================= */}
      <main className="reset-panel">
        <div className="reset-card">
          <button type="button" className="reset-back" onClick={() => navigate("/login")}>
            <FaArrowLeft /> Back to Login
          </button>

          <span className="reset-badge">
            Reset password <i />
          </span>

          <h1 className="reset-title">
            Create a
            <span>new password.</span>
          </h1>

          <p className="reset-description">
            Choose something memorable to you and impossible for anyone else to guess.
          </p>

          <form onSubmit={handleSubmit}>
            {/* New Password */}
            <div className="reset-field">
              <label>New password</label>
              <div className="reset-input-wrapper">
                <FaKey className="reset-input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                />
                <button
                  type="button"
                  className="reset-eye"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="reset-field">
              <label>Confirm new password</label>
              <div className="reset-input-wrapper">
                <FaKey className="reset-input-icon" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setError("");
                  }}
                />
                <button
                  type="button"
                  className="reset-eye"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* Password Strength */}
            <div className="reset-strength">
              <div className="reset-strength__header">
                <span>Password strength</span>
                <span className={`strength-${strength.toLowerCase().replace(" ", "-")}`}>
                  {strength}
                </span>
              </div>

              <div className="reset-strength__bars">
                {[2, 4, 5].map((min) => (
                  <span key={min} className={passwordScore >= min ? "active" : ""} />
                ))}
              </div>

              <div className="reset-requirements">
                {requirements.map((r) => (
                  <p key={r.label} className={r.ok ? "valid" : ""}>
                    <FaCheck /> {r.label}
                  </p>
                ))}
              </div>
            </div>

            {(error || apiError) && <p className="reset-error">{error || apiError}</p>}

            <button
              type="submit"
              className="reset-submit"
              disabled={
                forgotLoading ||
                !password ||
                !confirmPassword ||
                passwordScore !== 5 ||
                password !== confirmPassword
              }
            >
              {forgotLoading ? (
                <span className="reset-spinner" />
              ) : (
                <>
                  Reset Password <FaLock />
                </>
              )}
            </button>
          </form>

          <p className="reset-footnote">
            SnapSphere keeps your account protected with every sign in.
          </p>
        </div>
      </main>
    </div>
  );
};

export default ResetPassword;
