import PostCard from "../components/PostCard";
import { usePost } from "../hook/usePost";
import '../style/feed.scss'
import FeedSkeleton from "../../../Componenet/FeedSkeleton";
import { useEffect } from "react";

const FeedPage = () => {

  const { feed, feedLoading, handleToggleLike, handleDeletePost, handleToggleSave, handleGetFeed } = usePost();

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
  return (
    <>
      <main className="feed-page">
        <div className="feed-container">

          {feed?.length === 0 ? (
            <p className="empty-feed">No posts yet</p>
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