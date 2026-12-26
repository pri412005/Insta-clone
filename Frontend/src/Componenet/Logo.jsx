
import React from "react";
import { useNavigate } from "react-router-dom";
import "../feature/auth/style/Logo.scss"

const Logo = () => {
  const navigate = useNavigate();

  return (
    <div className="reg-brand" onClick={() => navigate("/")}>
      <span className="reg-brand__logo">S</span>
      <span className="reg-brand__name">SnapSphere</span>
    </div>
  );
};

export default Logo;
