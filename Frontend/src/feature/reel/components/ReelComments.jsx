import { useEffect, useState } from "react";
import { FiX, FiSend } from "react-icons/fi";
import { addReelComment, getReelComments } from "../service/reel.api";
import "../style/ReelComments.scss";

const ReelComments = ({ reelId, onClose, onCountChange }) => {
    const [comments, setComments] = useState([]);
    const [error, setError] = useState("");
    const [sending, setSending] = useState(false);

    const fetchComments = async () => {
        try {
            const res = await getReelComments(reelId);
            setComments(res.data);
            setError("");
            onCountChange?.(res.data.length);
        } catch {
            setError("Failed to load comments");
        }
    };

    useEffect(() => {
        fetchComments();
    }, [reelId]);

    const addComment = async (e) => {
        e.preventDefault();
        const form = e.target;
        const text = form.text.value.trim();
        if (!text || sending) return;

        setSending(true);
        try {
            await addReelComment(reelId, text);
            form.reset();
            await fetchComments();
        } catch {
            setError("Failed to add comment");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="comments">
            <div className="comments-head">
                <h4>Comments <span>{comments.length}</span></h4>
                <button type="button" onClick={onClose} aria-label="Close">
                    <FiX />
                </button>
            </div>

            {error && <p className="comments-error">{error}</p>}

            <ul>
                {comments.map((comment) => (
                    <li key={comment._id}>
                        {comment.user?.profileImage ? (
                            <img className="avatar" src={comment.user.profileImage} alt="" />
                        ) : (
                            <span className="avatar">
                                {comment.user?.username?.[0]?.toUpperCase()}
                            </span>
                        )}
                        <div>
                            <div className="bubble">
                                <strong>{comment.user?.username}</strong>
                                <p>{comment.text}</p>
                            </div>
                            {comment.createdAt && (
                                <small>{new Date(comment.createdAt).toLocaleDateString()}</small>
                            )}
                        </div>
                    </li>
                ))}

                {!comments.length && <li className="no-comments">No comments yet 💬</li>}
            </ul>

            <form onSubmit={addComment}>
                <input name="text" placeholder="Add a comment..." autoComplete="off" />
                <button type="submit" aria-label="Post comment" disabled={sending}>
                    <FiSend />
                </button>
            </form>
        </div>
    );
};

export default ReelComments;