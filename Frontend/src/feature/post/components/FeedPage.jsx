import PostCard from "../components/PostCard";
import { usePost } from "../hook/usePost";
import '../style/feed.scss'
import FeedSkeleton from "../../../Componenet/FeedSkeleton";
import { useEffect } from "react";

const FeedPage = () => {

  const { feed, feedLoading, handleToggleLike, handleDeletePost, handleToggleSave, handleGetFeed, feedError } = usePost();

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
            feed.map((post, index) => {

              return (
                <PostCard
                  key={post?._id || index}
                  user={post.user}
                  post={post}
                  handleToggleLike={handleToggleLike}
                  handleDeletePost={handleDeletePost}
                  handleToggleSave={handleToggleSave}
                />
              )
            })
          )}

        </div>

      </main>
    </>
  );
};

export default FeedPage;