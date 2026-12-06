
import "../feature/shared/style/feedSkeleton.scss";

const FeedSkeleton = () => {
  return (
    <div className="feed-skeleton">
      <div className="skeleton-header">
        <div className="skeleton-avatar shimmer"></div>
        <div className="skeleton-user-info">
          <div className="skeleton-line shimmer"></div>
          <div className="skeleton-line small shimmer"></div>
        </div>
      </div>

      <div className="skeleton-image shimmer"></div>

      <div className="skeleton-actions">
        <div className="skeleton-circle shimmer"></div>
        <div className="skeleton-circle shimmer"></div>
        <div className="skeleton-circle shimmer"></div>
      </div>

      <div className="skeleton-caption">
        <div className="skeleton-line shimmer"></div>
        <div className="skeleton-line wide shimmer"></div>
      </div>
    </div>
  );
};

export default FeedSkeleton;
