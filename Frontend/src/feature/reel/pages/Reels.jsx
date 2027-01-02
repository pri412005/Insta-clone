import { useEffect, useRef, useState } from "react";
import {
    FiPlay,
    FiSearch,
    FiHome,
    FiPlusSquare,
    FiMail,
    FiBell
} from "react-icons/fi";
import useReels from "../hook/useReels";
import ReelCard from "../components/ReelCard";
import ReelComments from "../components/ReelComments";
import CreateReel from "../components/CreateReel";
import "../style/Reels.scss";
import { useAuth } from "../../auth/hook/useAuth"
import { useNavigate } from 'react-router-dom';
import { usefollow } from "../../follow/hook/usefollow";

const Reels = () => {
    const navigate = useNavigate();
    const { reels, loading, error, fetchReels, saveReel, likeReel } = useReels();
    const [active, setActive] = useState(0);
    const [muted, setMuted] = useState(true);
    const [creating, setCreating] = useState(false);
    const [query, setQuery] = useState("");
    const [sheet, setSheet] = useState(false);
    const [counts, setCounts] = useState({});
    const listRef = useRef(null);
    const { user } = useAuth();
    const initial = user?.username?.[0]?.toUpperCase() || "?";

    const { handleToggleFollow } = usefollow();
    const [followed, setFollowed] = useState({});
    const [loadingId, setLoadingId] = useState(null);

    const onFollow = async (id) => {
        setLoadingId(id);

        try {
            const res = await handleToggleFollow(id);

            if (res.type === "follow" || res.type === "unfollow") {
                setFollowed((prev) => ({
                    ...prev,
                    [id]: res.type === "follow"
                }));
            }
        } catch (err) {
            console.log(err.response?.data || err.message);
        } finally {
            setLoadingId(null);
        }
    };


    const shown = reels.filter((r) =>
        `${r.user?.username} ${r.caption}`.toLowerCase().includes(query.toLowerCase())
    );
    const current = shown[active];
    const countOf = (r) => counts[r._id] ?? r.comments?.length ?? 0;

    const goTo = (i) =>
        listRef.current?.children[i]?.scrollIntoView({ behavior: "smooth" });

    useEffect(() => {
        const onKey = (e) => {
            if (["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
            const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (!step) return;
            e.preventDefault();
            goTo(active + step);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [active]);

    if (loading) return <p>Loading reels...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div className="reels-page">
            <header className="topbar">
                <div className="brand">
                    <span><FiPlay /></span>
                    <h2>Reels</h2>
                </div>
                <label className="search">
                    <FiSearch />
                    <input
                        placeholder="Search reels, creators"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setActive(0);
                            listRef.current?.scrollTo(0, 0);
                        }}
                    />
                </label>
                <button className="upload" onClick={() => setCreating(true)}>Upload</button>
                <button className="me" onClick={() => navigate('/profile')}>{initial}</button>
            </header>

            <aside className="up-next">
                <h3>Up next</h3>
                {shown.map((reel, i) => (
                    <button key={reel._id} className={i === active ? "active" : ""} onClick={() => goTo(i)}>
                        <video src={`${reel.videoUrl}#t=0.1`} preload="metadata" muted />
                        <span>
                            <strong>{reel.user?.username}</strong>
                            <small>{reel.caption}</small>
                            <em>♥ {reel.likesCount ?? reel.likes?.length ?? 0}</em>
                        </span>
                    </button>
                ))}
            </aside>

            <main className="reels-list" ref={listRef}>
                {shown.map((reel, i) => (
                    <ReelCard
                        key={reel._id}
                        reel={reel}
                        saveReel={saveReel}
                        likeReel={likeReel}
                        muted={muted}
                        onToggleMute={() => setMuted((m) => !m)}
                        onVisible={() => setActive(i)}
                        commentsCount={countOf(reel)}
                        onComment={() => setSheet(true)}
                       onFollow={() => onFollow(reel.user._id)}
loading={loadingId === reel.user._id}
following={!!followed[reel.user._id]}
                    />
                ))}
                {!shown.length && <div className="empty">
                    <h3>Your reel space is waiting</h3>
                    <p>Be the first to share a moment with everyone.</p>
                </div>}
            </main>

            {current && (
                <aside className={`side-panel ${sheet ? "open" : ""}`}>
                    <div className="panel-user">
                        <img src={current.user?.profileImage} alt="" />
                        <strong>{current.user?.username}</strong>
                    </div>
                    <p className="panel-caption">{current.caption}</p>
                    <div className="panel-stats">
                        <span><b>{current.likesCount ?? current.likes?.length ?? 0}</b> likes</span>
                        <span><b>{countOf(current)}</b> comments</span>
                    </div>
                    <div className="panel-comments">
                        <ReelComments
                            key={current._id}
                            reelId={current._id}
                            onClose={() => setSheet(false)}
                            onCountChange={(n) => setCounts((c) => ({ ...c, [current._id]: n }))}
                        />
                    </div>
                </aside>
            )}
            <nav className="bottom-nav">
                <button aria-label="Home" onClick={() => navigate("/")}>
                    <FiHome />
                </button>

                <button aria-label="Search" onClick={() => navigate("/search")}>
                    <FiSearch />
                </button>

                <button
                    className="add"
                    aria-label="Upload"
                    onClick={() => setCreating(true)}
                >
                    <FiPlusSquare />
                </button>

                <button aria-label="Messages" onClick={() => navigate("/messages")}>
                    <FiMail />
                </button>

                <button aria-label="Notifications" onClick={() => navigate("/notifications")}>
                    <FiBell />
                </button>

                <button className="me" onClick={() => navigate("/profile")}>
                    {initial}
                </button>
            </nav>

            {creating && <CreateReel onClose={() => setCreating(false)} onCreated={fetchReels} />}
        </div>
    );
};

export default Reels;