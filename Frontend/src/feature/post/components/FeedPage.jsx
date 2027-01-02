import PostCard from "../components/PostCard";
import { usePost } from "../hook/usePost";
import '../style/feed.scss'
import FeedSkeleton from "../../../Componenet/FeedSkeleton";
import { useEffect, useState } from "react";
import useReels from "../../reel/hook/useReels";
import ReelCard from "../../reel/components/ReelCard";

const FeedPage = () => {

  const { feed, feedLoading, handleToggleLike, handleDeletePost, handleToggleSave, handleGetFeed, feedError } = usePost();
  const {
    saveReel,
    likeReel
  } = useReels();

  const [muted, setMuted] = useState(true);


  useEffect(() => {
    handleGetFeed()
  }, [])

  if (feedLoading) {
    return (
      <main className="feed-page">
        <div className="feed-container">
          {[1, 2, 3].map((item) => (
            <FeedSkeleton key={item} />
          ))}
        </div>
      </main>
    );
  }
  if (feedError) {
    return (
      <main className="feed-page">
        <div className="feed-container">
          <p className="empty-feed">
            Unable to load posts. Please try again.
          </p>

          <button onClick={handleGetFeed}>
            Try Again
          </button>
        </div>
      </main>
    );
  }
  return (
    <>
      <main className="feed-page">
        <div className="feed-container">

          {feed?.length === 0 ? (
            <div className="empty-feed">
              <div className="empty-feed__icon">
                <span>📷</span>
              </div>

              <h3>No posts yet</h3>

              <p>
                When posts are shared, they'll appear here.
              </p>
            </div>
          ) : (
            feed.map((item, index) => (
              item.type === "reel" ? (
                <div className="feed-reel-wrapper" key={item._id}>
                  <ReelCard
                    key={item._id}
                    reel={item}
                    saveReel={saveReel}
                    likeReel={likeReel}
                    muted={muted}
                    onToggleMute={() => setMuted((prev) => !prev)}
                    commentsCount={item.comments?.length ?? 0}
                    showFollow={false}
                  />
                </div>
              ) : (
                <PostCard
                  key={item._id || index}
                  user={item.user}
                  post={item}
                  handleToggleLike={handleToggleLike}
                  handleDeletePost={handleDeletePost}
                  handleToggleSave={handleToggleSave}
                />
              )
            ))
          )}

        </div>

      </main>
    </>
  );
};

export default FeedPage;