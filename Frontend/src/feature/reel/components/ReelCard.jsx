import { useEffect, useRef, useState } from "react";
import { FiVolume2, FiVolumeX, FiPlay, FiMusic } from "react-icons/fi";
import ReelActions from "./ReelActions";

const ReelCard = ({ reel, muted, onToggleMute, onVisible, commentsCount, onComment, saveReel, likeReel, onFollow, loading, following, showFollow
}) => {
    const videoRef = useRef(null);
    const barRef = useRef(null);
    const visibleRef = useRef(onVisible);
    const liked = reel.liked || false;
    const [saved, setSaved] = useState(reel.saved || false);
    const [playing, setPlaying] = useState(false);
    visibleRef.current = onVisible;

    useEffect(() => {
        setSaved(reel.saved || false);
    }, [reel.saved]);

    useEffect(() => {
        const video = videoRef.current;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                visibleRef.current?.();
                video.play().catch(() => { });
            } else {
                video.pause();
            }
        }, { threshold: 0.6 });
        observer.observe(video);
        return () => observer.disconnect();
    }, []);

    const togglePlay = () => {
        const video = videoRef.current;
        video.paused ? video.play() : video.pause();
    };

    const share = () => {
        if (navigator.share) navigator.share({ url: reel.videoUrl }).catch(() => { });
        else navigator.clipboard?.writeText(reel.videoUrl);
    };

    return (
        <section className="reel-row ">
            <div className="reel-card">
                <video
                    ref={videoRef}
                    src={reel.videoUrl}
                    muted={muted}
                    loop
                    playsInline
                    onClick={togglePlay}
                    onPlay={() => setPlaying(true)}
                    onPause={() => setPlaying(false)}
                    onTimeUpdate={(e) => {
                        const v = e.currentTarget;
                        barRef.current.style.width = `${(v.currentTime / v.duration) * 100}%`;
                    }}
                />
                {!playing && <div className="play-indicator"><FiPlay /></div>}
                <button className="volume-btn" onClick={onToggleMute}>
                    {muted ? <FiVolumeX /> : <FiVolume2 />}
                </button>

                <ReelActions
                    liked={liked}
                    saved={saved}
                    likesCount={reel.likesCount ?? reel.likes?.length ?? 0}
                    commentsCount={commentsCount}
                    onLike={() => likeReel(reel._id)}
                    onSave={async () => {
                        try {
                            const res = await saveReel(reel._id);
                            setSaved(res.saved);
                        } catch (err) {
                            console.log("Save error:", err.response?.data || err.message);
                        }
                    }}
                    onShare={share}
                    onComment={onComment}
                />

                <div className="reel-info">
                    <div className="reel-user">
                        <img src={reel.user?.profileImage} alt="" />
                        <strong>{reel.user?.username}</strong>
                        {showFollow && (
                            <button onClick={onFollow} disabled={loading}>
                                {loading ? "..." : following ? "Following" : "Follow"}
                            </button>
                        )}
                    </div>
                    <p>{reel.caption}</p>
                    <div className="audio"><FiMusic /> Original audio</div>
                </div>
                <div className="progress"><div ref={barRef} /></div>
            </div>
        </section>
    );
};

export default ReelCard;