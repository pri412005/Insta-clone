import RightSidebar from "../components/Rightsidebar";
import FeedPage from "../components/FeedPage";
import "../style/Home.scss";

const Home = () => {
  return (
    <div className="home">
      <div className="home-layout">
        <div className="feed">
          <FeedPage />
        </div>
        <RightSidebar />
      </div>
    </div>
  );
};

export default Home;