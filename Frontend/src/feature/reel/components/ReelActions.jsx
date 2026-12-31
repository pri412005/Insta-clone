import {
    FiHeart,
    FiMessageCircle,
    FiBookmark,
    FiSend,
} from "react-icons/fi";

const ReelActions = ({
    liked,
    saved,
    likesCount,
    commentsCount,
    onLike,
    onComment,
    onSave,
    onShare,
}) => {
    return (
        <div className="reel-actions">
            <button className={liked ? "on liked" : ""} onClick={onLike}>
                <i><FiHeart /></i>
                <small>{likesCount}</small>
            </button>

            <button onClick={onComment}>
                <i><FiMessageCircle /></i>
                <small>{commentsCount}</small>
            </button>

            <button onClick={onShare}>
                <i><FiSend /></i>
                <small>Share</small>
            </button>

            <button className={saved ? "on saved" : ""} onClick={onSave} onSave={() => saveReel(reel._id)}>
                <i><FiBookmark /></i>
                <small>Save</small>
            </button>
        </div>
    );
};

export default ReelActions;