import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FiSearch,
  FiPlusSquare,
  FiBell,
  FiHome,
  FiMail,
  FiUser,
  FiChevronDown,
  FiLogOut,
} from "react-icons/fi";

import "../feature/shared/style/navbar.scss";
import { useNotification } from "../feature/notification/hook/useNotification";
import { useAuth } from "../feature/auth/hook/useAuth";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { unreadCount } = useNotification();
  const { user, handleLogout, authLoading } = useAuth();

  const [showMenu, setShowMenu] = useState(false);
  const [searchText, setSearchText] = useState("");

  const unreadMessages = 0;
  const username = user?.username || "";
  const initials = username.slice(0, 2).toUpperCase() || "U";

  const isHome = location.pathname === "/" || location.pathname === "/home";

  const onLogout = async () => {
    const result = await handleLogout();

    if (result) {
      setShowMenu(false);
      navigate("/login", { replace: true });
    }
  };

  const onSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchText.trim();
    if (!query) return;
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!event.target.closest(".profile-menu")) {
        setShowMenu(false);
      }
    };
    document.addEventListener("click", handleOutsideClick);

    return () => {
      document.removeEventListener("click", handleOutsideClick);
    };
  }, []);

  return (
    <nav className="navbar">
      {/* Brand */}
      <div className="reg-brand" onClick={() => navigate("/")}>
        <span className="reg-brand__logo">S</span>
        <span className="reg-brand__name">SnapSphere</span>
      </div>

      {/* Search bar */}
      <form className="nav-search" onSubmit={onSearchSubmit} role="search">
        <FiSearch className="nav-search__icon" />
        <input
          type="text"
          className="nav-search__input"
          placeholder="Search photos, people, tags"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          aria-label="Search"
        />
      </form>

      {/* Actions */}
      <div className="nav-actions">
        <button
          type="button"
          className={`icon-btn ${isHome ? "active" : ""}`}
          aria-label="Home"
          onClick={() => navigate("/")}
        >
          <FiHome />
        </button>

        <button
          type="button"
          className="icon-btn"
          aria-label="Create post"
          onClick={() => navigate("/create-post")}
        >
          <FiPlusSquare />
        </button>

        <button
          type="button"
          className="icon-btn notification-btn"
          aria-label="Notifications"
          onClick={() => navigate("/notifications")}
        >
          <FiBell />
          {unreadCount > 0 && (
            <span className="notification-count">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          className="icon-btn message-btn"
          aria-label="Messages"
          onClick={() => navigate("/messages")}
        >
          <FiMail />
          {unreadMessages > 0 && (
            <span className="notification-badge">
              {unreadMessages > 99 ? "99+" : unreadMessages}
            </span>
          )}
        </button>

        <div className="profile-menu">
          <button
            type="button"
            className="profile-btn"
            aria-label="Account menu"
            onClick={() => setShowMenu((prev) => !prev)}
          >
            <span className="profile-btn__avatar">
              {user?.profileImage ? (
                <img src={user.profileImage} alt={username} />
              ) : (
                initials
              )}
            </span>
            <FiChevronDown />
          </button>

          {showMenu && (
            <div className="dropdown-menu">
              <button
                type="button"
                onClick={() => {
                  setShowMenu(false);
                  navigate("/profile");
                }}
              >
                <FiUser />
                View Profile
              </button>
              <button type="button" disabled={authLoading} onClick={onLogout}>
                <FiLogOut />
                {authLoading ? "Logging out..." : "Logout"}
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
