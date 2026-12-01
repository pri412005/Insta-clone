import React, { useState, useRef, useEffect } from "react";
import "../style/createpost.scss";
import { usePost } from "../hook/usePost";
import { useAuth } from "../../auth/hook/useAuth";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiUploadCloud, FiImage, FiX, FiPlus, FiArrowUpRight } from "react-icons/fi";

const MAX_CAPTION = 2200;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp"];

const CreatePost = () => {
  const [caption, setCaption] = useState("");
  const [images, setImages] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const { loading, handleCreatePost } = usePost();
  const { user } = useAuth();
  const navigate = useNavigate();

  const username = user?.username || "";
  const initials = username.slice(0, 2).toUpperCase() || "U";

  const isReady = images.length > 0 && caption.trim().length > 0;
  const step = images.length > 0 ? 2 : 1;

  // unmount par preview urls free kar do
  useEffect(() => {
    return () => {
      images.forEach((img) => URL.revokeObjectURL(img.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleFiles(files) {
    const selectedFiles = Array.from(files);
    const validFiles = [];

    selectedFiles.forEach((file) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(`${file.name}: only PNG, JPG or WEBP allowed`);
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name}: file is larger than 10MB`);
        return;
      }
      validFiles.push(file);
    });

    const previewImages = validFiles.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...previewImages]);
  }

  function handleImageChange(e) {
    handleFiles(e.target.files);
    e.target.value = ""; // same file dobara select ho sake
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  }

  function handleDragOver(e) {
    e.preventDefault();
    setDragActive(true);
  }

  function handleDragLeave() {
    setDragActive(false);
  }

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  function removeImage(index) {
    setImages((prev) => {
      URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, i) => i !== index);
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (images.length === 0) {
      toast.error("Please select at least one image");
      return;
    }

    if (!caption.trim()) {
      toast.error("Caption is required");
      return;
    }

    const formData = new FormData();

    images.forEach((img) => {
      formData.append("images", img.file);
    });

    formData.append("caption", caption);

    try {
      await handleCreatePost(formData);

      images.forEach((img) => URL.revokeObjectURL(img.url));
      setImages([]);
      setCaption("");

      toast.success("Post created 🎉");
      navigate("/");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create post");
    }
  }

  return (
    <div className="create-post-page">
      {/* ---------- Top header ---------- */}
      <header className="cp-header">
        <div className="cp-brand" onClick={() => navigate("/")}>
          <span className="cp-brand__logo">S</span>
          <span className="cp-brand__name">SnapSphere</span>
        </div>

        <div className="cp-user">
          <span className="cp-user__avatar">
            {user?.profileImage ? (
              <img src={user.profileImage} alt={username} />
            ) : (
              initials
            )}
          </span>
          <span className="cp-user__name">{username}</span>
          <span className="cp-user__status" />
        </div>
      </header>

      {/* ---------- Main ---------- */}
      <main className="cp-main">
        <div className="cp-title-row">
          <div>
            <p className="cp-eyebrow">Share a moment</p>
            <h1>Create New Post</h1>
            <p className="cp-subtitle">
              Bring your favorite moments to life and share them with your world.
            </p>
          </div>

          <div className="cp-steps">
            <span className={step === 1 ? "active" : ""}>01</span>
            <span className="cp-steps__line" />
            <span className={step === 2 ? "active" : ""}>02</span>
          </div>
        </div>

        <form className="cp-card" onSubmit={handleSubmit}>
          {/* ---------- Left: upload ---------- */}
          <div
            className={`cp-upload ${dragActive ? "drag-active" : ""} ${images.length > 0 ? "has-images" : ""
              }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            {images.length === 0 ? (
              <div className="cp-upload__empty">
                <span className="cp-upload__icon">
                  <FiUploadCloud />
                </span>
                <h3>Drag photos here</h3>
                <p>or select images from your device</p>

                <button
                  type="button"
                  className="cp-select-btn"
                  onClick={openFilePicker}
                >
                  <FiImage />
                  Select from computer
                </button>

                <small>PNG, JPG or WEBP · up to 10MB each</small>
              </div>
            ) : (
              <div className="cp-preview-grid">
                {images.map((img, index) => (
                  <div key={img.url} className="cp-preview-item">
                    <img src={img.url} alt={`preview ${index + 1}`} />
                    <button
                      type="button"
                      aria-label="Remove image"
                      onClick={() => removeImage(index)}
                    >
                      <FiX />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  className="cp-add-more"
                  onClick={openFilePicker}
                >
                  <FiPlus />
                  <span>Add more</span>
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              multiple
              hidden
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
            />
          </div>

          {/* ---------- Right: caption ---------- */}
          <div className="cp-details">
            <div className="cp-caption">
              <div className="cp-caption__top">
                <label htmlFor="caption">Caption</label>
                <span>
                  {caption.length}/{MAX_CAPTION}
                </span>
              </div>

              <textarea
                id="caption"
                value={caption}
                maxLength={MAX_CAPTION}
                onChange={(e) => {
                  console.log("Caption:", e.target.value);
                  setCaption(e.target.value);
                }}
                placeholder="Write something about this moment..."
              />

              <p className="cp-caption__hint">
                A thoughtful caption can make your post stand out.
              </p>
            </div>

            <div className="cp-actions">
              <button
                type="button"
                className="cp-btn cp-btn--ghost"
                onClick={() => navigate(-1)}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className={`cp-btn cp-btn--primary ${isReady ? "is-ready" : ""}`}
                disabled={loading}
              >
                {loading ? "Sharing..." : "Share Post"}
                {!loading && <FiArrowUpRight />}
              </button>
            </div>
          </div>
        </form>

        <p className="cp-footer-note">
          Your memories, your space. Share what feels right.
        </p>
      </main>
    </div>
  );
};

export default CreatePost;
