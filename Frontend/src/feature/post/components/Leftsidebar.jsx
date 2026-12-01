import { NavLink } from "react-router-dom";
import {
  FiHome,
  FiFilm,
  FiMail,
  FiBell,
  FiBookmark,
  FiPlus,
  FiUser,
  FiSettings,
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

        <NavLink to="/saved" className="menu-item">
          <FiBookmark />
          <span>Saved</span>
        </NavLink>

        <NavLink to="/profile" className="menu-item">
          <FiUser />
          <span>Profile</span>
        </NavLink>

        <div className="divider" />

        <NavLink to="/create-post" className="menu-item">
          <FiPlus />
          <span>Create Post</span>
        </NavLink>
      </nav>

      <NavLink to="/settings" className="menu-item menu-bottom">
        <FiSettings />
        <span>Settings</span>
      </NavLink>
    </aside>
  );
};

export default Leftsidebar;