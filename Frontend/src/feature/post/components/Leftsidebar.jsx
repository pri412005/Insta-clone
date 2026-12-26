import { NavLink } from "react-router-dom";
import {
  FiHome,
  FiFilm,
  FiMail,
  FiBell,
  FiSearch,
  FiUser,
  FiSettings,
  FiBookmark
} from "react-icons/fi";
import "../style/Leftsidebar.scss";

const Leftsidebar = () => {
  return (
    <aside className="left-sidebar">
      <nav className="menu-top">
        <NavLink to="/" end className="menu-item">
          <FiHome />
          <span>Home</span>
        </NavLink>

        <NavLink to="/search" className="menu-item mobile-only">
          <FiSearch />
          <span>Search</span>
        </NavLink>

        <NavLink to="/reels" className="menu-item">
          <FiFilm />
          <span>Reels</span>
        </NavLink>

        <NavLink to="/messages" className="menu-item">
          <FiMail />
          <span>Messages</span>
        </NavLink>

        <NavLink to="/notifications" className="menu-item">
          <FiBell />
          <span>Notifications</span>
        </NavLink>

        <NavLink to="/profile" className="menu-item">
          <FiUser />
          <span>Profile</span>
        </NavLink>

        <NavLink to="/saved" className="menu-item desktop-only">
          <FiBookmark />
          <span>Saved</span>
        </NavLink>

        <div className="divider" />

        <NavLink to="/settings" className="menu-item desktop-only">
          <FiSettings />
          <span>Settings</span>
        </NavLink>
      </nav>
    </aside>
  );
};

export default Leftsidebar;