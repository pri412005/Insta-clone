
import "../feature/auth/style/SplashScreen.scss";

const SplashScreen = () => {
  return (
    <div className="splash-screen">
      <div className="splash-brand">
        <span className="splash-brand__logo">S</span>
        <span className="splash-brand__name">SnapSphere</span>
      </div>
      <div className="splash-loader"></div>
    </div>
  );
};

export default SplashScreen;
