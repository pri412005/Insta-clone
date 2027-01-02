
import { Outlet, useLocation } from "react-router-dom";
import Leftsidebar from "../feature/post/components/Leftsidebar";
import Navbar from "../Componenet/Navbar";
import "../feature/auth/style/ProtectedLayout.scss";

const ProtectedLayout = () => {
  const location = useLocation();

  const isHomePage = location.pathname === "/";
  const isReelsPage = location.pathname === "/reels";

  return (
    <div className="protected-layout-wrapper">
      {isHomePage && <Navbar />}

      <div className={`protected-layout ${!isHomePage ? "non-home-page" : ""}`}>
        {!isReelsPage && <Leftsidebar />}

        <main className="protected-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default ProtectedLayout;
