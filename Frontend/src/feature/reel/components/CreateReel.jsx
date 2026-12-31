
import { useState } from "react";
import { createReel } from "../service/reel.api";
import "../style/CreateReel.scss"

const CreateReel = ({ onClose, onCreated }) => {
    const [video, setVideo] = useState(null);
    const [caption, setCaption] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!video) return setError("Please select a video");

        const formData = new FormData();
        formData.append("video", video);
        formData.append("caption", caption);

        try {
            setLoading(true);
            await createReel(formData);
            await onCreated();
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || "Reel upload failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal">
            <form onSubmit={handleSubmit}>
                <h3>Create Reel</h3>

                <input
                    type="file"
                    accept="video/mp4,video/webm"
                    onChange={(e) => setVideo(e.target.files[0])}
                    required
                />

                <textarea
                    placeholder="Write a caption..."
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                />

                {error && <p>{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? "Uploading..." : "Post Reel"}
                </button>

                <button type="button" onClick={onClose}>
                    Cancel
                </button>
            </form>
        </div>
    );
};

export default CreateReel;
