import { useContext, useRef, useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import EmojiPicker from "emoji-picker-react";
import "../style/StorySection.scss";
import { AuthContext } from "../../auth/context/auth.context";
import { getStoryFeed } from "../service/story.api";

const getImage = (story) => story?.imageUrl || story?.image;

const parseList = (value) => {
    if (Array.isArray(value)) return value;
    try {
        return JSON.parse(value || "[]");
    } catch {
        return [];
    }
};

const timeAgo = (date) => {
    const mins = Math.floor((Date.now() - new Date(date)) / 60000);
    if (mins < 1) return "Just now";
    return mins < 60 ? `${mins}m` : `${Math.floor(mins / 60)}h`;
};

// x: 0, y: 100 marks a caption
const isCaption = (item) => Number(item.x) === 0 && Number(item.y) === 100;

const loadImage = (src) =>
    new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });

const drawImage = (ctx, img, x, y, w, h, fit) => {
    const pick = fit === "cover" ? Math.max : Math.min;
    const scale = pick(w / img.width, h / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
};

const makeCollage = async (photos, layout, fit) => {
    const images = await Promise.all(photos.map((p) => loadImage(p.url)));
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 1080, 1920);

    const count = images.length;
    const cols = layout === "grid" && count > 1 ? 2 : 1;
    const rows = Math.ceil(count / cols);
    const gap = 8;
    const height = (1920 - gap * (rows - 1)) / rows;

    images.forEach((img, i) => {
        const full = cols === 1 || (i === count - 1 && count % 2 === 1);
        const width = full ? 1080 : (1080 - gap) / 2;
        const x = full ? 0 : (i % cols) * (width + gap);
        const y = Math.floor(i / cols) * (height + gap);

        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, width, height);
        ctx.clip();
        ctx.filter = "blur(30px) brightness(0.7)";
        drawImage(ctx, img, x, y, width, height, "cover");
        ctx.filter = "none";
        drawImage(ctx, img, x, y, width, height, fit);
        ctx.restore();
    });

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
    return new File([blob], "story.jpg", { type: "image/jpeg" });
};

const StorySection = () => {
    const { user } = useContext(AuthContext);
    const fileInputRef = useRef(null);
    const previewRef = useRef(null);
    const dragRef = useRef(null);

    const [stories, setStories] = useState([]);
    const [viewIndex, setViewIndex] = useState(null);
    const [photos, setPhotos] = useState([]);
    const [layout, setLayout] = useState("grid");
    const [fit, setFit] = useState("contain");
    const [collage, setCollage] = useState(null);
    const [caption, setCaption] = useState("");
    const [overlays, setOverlays] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [showEmojis, setShowEmojis] = useState(false);
    const [uploading, setUploading] = useState(false);

    const selected = overlays.find((o) => o.id === selectedId);
    const [viewUserId, setViewUserId] = useState(null);
    const myId = String(user?._id || user?.id);

    // stories ko user ke hisaab se group karo
    const groups = {};
    [...stories]
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .forEach((story) => {
            const id = String(story.user?._id || story.user);
            groups[id] ??= { id, owner: story.user, stories: [] };
            groups[id].stories.push(story);
        });

    const mine = groups[myId]?.stories || [];
    const others = Object.values(groups).filter((g) => g.id !== myId);
    const userIds = [...(mine.length ? [myId] : []), ...others.map((g) => g.id)];
    const viewed = groups[viewUserId];
    const ordered = viewed?.stories || [];
    const current = viewIndex === null ? null : ordered[viewIndex];

    useEffect(() => {
        setCollage(null);
        if (!photos.length) return;
        let cancelled = false;
        let url;

        makeCollage(photos, layout, fit)
            .then((file) => {
                if (cancelled) return;
                url = URL.createObjectURL(file);
                setCollage({ file, url });
            })
            .catch(() => toast.error("Could not load image"));

        return () => {
            cancelled = true;
            if (url) URL.revokeObjectURL(url);
        };
    }, [photos, layout, fit]);

    const loadStories = async () => {
        try {
            const res = await getStoryFeed();
            setStories(res.stories || []);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        if (user) loadStories();
    }, [user]);

    const openStories = (id, index = 0) => {
        setViewUserId(id);
        setViewIndex(index);
    };

    // ek user ki stories khatam hone par agle user ki chalti hain
    const showStory = (index) => {
        if (index >= 0 && index < ordered.length) return setViewIndex(index);

        const position = userIds.indexOf(viewUserId);
        if (index < 0) {
            const prev = userIds[position - 1];
            return prev ? openStories(prev, groups[prev].stories.length - 1) : setViewIndex(0);
        }
        const next = userIds[position + 1];
        next ? openStories(next) : setViewIndex(null);
    };

    useEffect(() => {
        if (viewIndex === null) return;
        const timer = setTimeout(() => showStory(viewIndex + 1), 5000);
        return () => clearTimeout(timer);
    }, [viewIndex, viewUserId, stories.length]);

    const addOverlay = (data) => {
        const item = { id: Date.now(), x: 50, y: 50, ...data };
        setOverlays((prev) => [...prev, item]);
        setSelectedId(item.id);
    };

    const updateOverlay = (id, changes) =>
        setOverlays((prev) => prev.map((o) => (o.id === id ? { ...o, ...changes } : o)));

    const deleteOverlay = () => {
        setOverlays((prev) => prev.filter((o) => o.id !== selectedId));
        setSelectedId(null);
    };

    const startDrag = (e, item) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        const box = e.currentTarget.getBoundingClientRect();
        dragRef.current = {
            id: item.id,
            dx: e.clientX - (box.left + box.width / 2),
            dy: e.clientY - (box.top + box.height / 2),
        };
        setSelectedId(item.id);
    };

    const moveDrag = (e) => {
        if (!dragRef.current) return;
        const { id, dx, dy } = dragRef.current;
        const rect = previewRef.current.getBoundingClientRect();
        const clamp = (v) => Math.max(5, Math.min(95, v));
        updateOverlay(id, {
            x: clamp(((e.clientX - dx - rect.left) / rect.width) * 100),
            y: clamp(((e.clientY - dy - rect.top) / rect.height) * 100),
        });
    };

    const stopDrag = () => {
        dragRef.current = null;
    };

    const renderOverlay = (item, key, editable) => (
        <div
            key={key}
            className={`story-overlay ${editable ? "is-editable" : ""} ${editable && item.id === selectedId ? "is-selected" : ""}`}
            style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
                color: item.color,
                fontSize: `${(item.size || 24) / 3}cqw`,
            }}
            onPointerDown={editable ? (e) => startDrag(e, item) : undefined}
        >
            {item.text || item.emoji}
        </div>
    );

    const handleFiles = (e) => {
        const files = Array.from(e.target.files);
        e.target.value = "";

        const valid = files.filter(
            (file) => file.type.startsWith("image/") && file.size <= 5 * 1024 * 1024
        );
        if (valid.length < files.length) toast.error("Only images below 5MB are allowed");
        if (photos.length + valid.length > 6) toast.error("Maximum 6 photos");

        const added = valid
            .slice(0, 6 - photos.length)
            .map((file) => ({ file, url: URL.createObjectURL(file) }));
        setPhotos([...photos, ...added]);
    };

    const removePhoto = (url) => {
        URL.revokeObjectURL(url);
        setPhotos(photos.filter((p) => p.url !== url));
    };

    const closeComposer = () => {
        photos.forEach((p) => URL.revokeObjectURL(p.url));
        setPhotos([]);
        setCaption("");
        setOverlays([]);
        setSelectedId(null);
        setShowEmojis(false);
    };

    const handleShare = async () => {
        if (!collage || uploading) return;

        const texts = overlays
            .filter((o) => o.text?.trim())
            .map(({ text, x, y, color, size }) => ({ text, x, y, color, size }));
        const captionText = caption.trim();
        if (captionText) texts.push({ text: captionText, x: 0, y: 100, color: "#ffffff" });

        const emojiList = overlays
            .filter((o) => o.emoji)
            .map(({ emoji, x, y, size }) => ({ emoji, x, y, size }));

        const formData = new FormData();
        formData.append("image", collage.file);
        formData.append("textOverlays", JSON.stringify(texts));
        formData.append("emojiOverlays", JSON.stringify(emojiList));

        try {
            setUploading(true);
            const res = await axios.post(
                "http://192.168.1.110:3000/api/story/create",
                formData,
                { withCredentials: true }
            );
            toast.success(res.data.message || "Story added successfully");
            closeComposer();
            await loadStories();
        } catch (error) {
            toast.error(error.response?.data?.message || "Story upload failed");
        } finally {
            setUploading(false);
        }
    };

    if (!user) return null;

    return (
        <>
            <div className="story-section">
                <div className="story-item">
                    <div className="story-image">
                        <img
                            src={getImage(mine[mine.length - 1]) || user.profileImage}
                            alt={user.username}
                            onClick={() => mine.length && openStories(myId)}
                        />
                        <button type="button" className="add-story-icon" onClick={() => fileInputRef.current.click()}>
                            +
                        </button>
                    </div>
                    <span className="story-username">Your story</span>
                </div>

                {others.map((g) => (
                    <div className="story-item" key={g.id}>
                        <div className="story-image">
                            <img src={g.owner?.profileImage} alt={g.owner?.username} onClick={() => openStories(g.id)} />
                        </div>
                        <span className="story-username">{g.owner?.username}</span>
                    </div>
                ))}
            </div>

            <input type="file" accept="image/*" multiple ref={fileInputRef} onChange={handleFiles} hidden />

            {photos.length > 0 && (
                <div className="composer">
                    <header className="composer-header">
                        <button type="button" className="composer-close" aria-label="Close" onClick={closeComposer} disabled={uploading}>×</button>
                        <h2>Add to story</h2>
                        <button type="button" className="composer-share" onClick={handleShare} disabled={uploading || !collage}>
                            {uploading ? "Sharing..." : "Share"}
                        </button>
                    </header>

                    <div className="composer-body">
                        <div
                            ref={previewRef}
                            className="composer-preview"
                            onPointerMove={moveDrag}
                            onPointerUp={stopDrag}
                            onPointerCancel={stopDrag}
                        >
                            {collage && <img src={collage.url} alt="Story preview" draggable="false" />}
                            {caption && <p className="story-caption">{caption}</p>}
                            {overlays.map((item) => renderOverlay(item, item.id, true))}
                        </div>

                        <div className="composer-panel">
                            <h3>Photos (tap to remove)</h3>
                            <div className="composer-roll">
                                {photos.map((photo) => (
                                    <button type="button" key={photo.url} onClick={() => removePhoto(photo.url)}>
                                        <img src={photo.url} alt="Remove" />
                                    </button>
                                ))}
                                {photos.length < 6 && (
                                    <button type="button" aria-label="Add photos" onClick={() => fileInputRef.current.click()}>+</button>
                                )}
                            </div>

                            <h3>Adjust</h3>
                            <div className="composer-options">
                                {[["grid", "Grid"], ["rows", "Rows"]].map(([value, label]) => (
                                    <button type="button" key={value} className={layout === value ? "is-selected" : ""} onClick={() => setLayout(value)}>
                                        {label}
                                    </button>
                                ))}
                                {[["contain", "Fit"], ["cover", "Fill"]].map(([value, label]) => (
                                    <button type="button" key={value} className={fit === value ? "is-selected" : ""} onClick={() => setFit(value)}>
                                        {label}
                                    </button>
                                ))}
                            </div>

                            <h3>Text & emoji</h3>
                            <div className="composer-options">
                                <button type="button" onClick={() => addOverlay({ text: "Your text", color: "#ffffff", size: 24 })}>
                                    + Text
                                </button>
                                <button type="button" onClick={() => setShowEmojis((prev) => !prev)}>
                                    😊 Emoji
                                </button>
                                {selected && (
                                    <button type="button" onClick={deleteOverlay}>Delete</button>
                                )}
                            </div>

                            {showEmojis && (
                                <EmojiPicker
                                    width="100%"
                                    height={320}
                                    emojiStyle="native"
                                    onEmojiClick={(data) => {
                                        addOverlay({ emoji: data.emoji, size: 42 });
                                        setShowEmojis(false);
                                    }}
                                />
                            )}

                            {selected && (
                                <div className="composer-edit">
                                    {selected.text !== undefined && (
                                        <>
                                            <input
                                                type="text"
                                                value={selected.text}
                                                onChange={(e) => updateOverlay(selectedId, { text: e.target.value })}
                                            />
                                            <input
                                                type="color"
                                                value={selected.color}
                                                onChange={(e) => updateOverlay(selectedId, { color: e.target.value })}
                                            />
                                        </>
                                    )}
                                    <label>
                                        Size
                                        <input
                                            type="range"
                                            min="12"
                                            max="120"
                                            value={selected.size}
                                            onChange={(e) => updateOverlay(selectedId, { size: Number(e.target.value) })}
                                        />
                                    </label>
                                </div>
                            )}

                            <p>Stories stay up for 24 hours.</p>
                        </div>
                    </div>
                </div>
            )}

            {current && (
                <div className="story-editor-overlay">
                    <div className="story-viewer">
                        <img src={getImage(current)} alt="Story" className="story-photo" />

                        {[...parseList(current.textOverlays), ...parseList(current.emojiOverlays)].map((item, i) =>
                            isCaption(item) ? (
                                <p key={i} className="story-caption">{item.text}</p>
                            ) : (
                                renderOverlay(item, i, false)
                            )
                        )}

                        <button type="button" className="story-nav story-nav--prev" aria-label="Previous" onClick={() => showStory(viewIndex - 1)} />
                        <button type="button" className="story-nav story-nav--next" aria-label="Next" onClick={() => showStory(viewIndex + 1)} />

                        <div className="story-progress">
                            {ordered.map((_, i) => (
                                <span key={`${i}-${viewIndex}`} className={i < viewIndex ? "is-done" : i === viewIndex ? "is-active" : ""} />
                            ))}
                        </div>

                        <div className="story-user">
                            <img src={viewed?.owner?.profileImage || user.profileImage} alt="" />
                            <strong>{viewed?.owner?.username || user.username}</strong>
                            <small>{timeAgo(current.createdAt)}</small>
                        </div>

                        <button type="button" className="story-close" aria-label="Close" onClick={() => setViewIndex(null)}>×</button>
                    </div>
                </div>
            )}
        </>
    );
};

export default StorySection;