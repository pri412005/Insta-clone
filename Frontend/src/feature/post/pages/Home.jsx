import RightSidebar from "../components/Rightsidebar";
import FeedPage from "../components/FeedPage";
import "../style/Home.scss";
import StorySection from "../../story/pages/StorySection";

const Home = () => {
  return (
    <div className="home">
      <div className="home-layout">
        <div className="feed">
         <StorySection/>
          <FeedPage />
        </div>
        <RightSidebar />
      </div>
    </div>
  );
};

export default Home;