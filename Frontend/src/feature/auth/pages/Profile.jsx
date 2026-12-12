import React, { useEffect, useState } from "react";
import { useAuth } from "../hook/useAuth";
import { useNavigate } from "react-router-dom";
import Navbar from "../../../Componenet/Navbar";
import ProfileEdit from "./ProfileEdit";
import "../style/profile.scss";
import { usePost } from "../../post/hook/usePost";
import { usefollow } from "../../follow/hook/usefollow";
import {
  FiEdit2,
  FiShare2,
  FiMapPin,
  FiLink2,
  FiCheck,
  FiPlus,
  FiImage,
  FiBookmark,
  FiGrid,
} from "react-icons/fi";
import { MdVerified } from "react-icons/md";

const Profile = () => {
  const { user, loading, handleUpdateProfile, setUser } = useAuth();
  const {
    post,
    postsCount,
    handleGetUserPosts,
    feed,
    handleGetFeed
  } = usePost();
  const { followStats } = usefollow();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const [copied, setCopied] = useState(false);
  const [savedLoading, setSavedLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    handleGetUserPosts();
  }, []);

  useEffect(() => {
    const loadSaved = async () => {
      if (activeTab === "saved" && (!feed || feed.length === 0)) {
        setSavedLoading(true);
        await handleGetFeed();
        setSavedLoading(false);
      }
    };
    loadSaved();
  }, [activeTab]);

  const handleShareProfile = () => {
    const profileUrl = window.location.href;
    navigator.clipboard?.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="snapsphere-profile-page">
        <Navbar />
        <div className="sp-loader">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="snapsphere-profile-page">
        <Navbar />
        <div className="sp-loader">Please login first</div>
      </div>
    );
  }

  const savedPosts = (feed || []).filter((item) => item.isSaved);
  const displayedPosts = activeTab === "posts" ? post : savedPosts;

  return (
    <div className="snapsphere-profile-page">
      {isEditing ? (
        <div className="sp-edit-wrapper">
          <ProfileEdit
            user={user}
            setIsEditing={setIsEditing}
            handleUpdateProfile={handleUpdateProfile}
            setUser={setUser}
          />
        </div>
      ) : (
        <>
        <Navbar />
           <main className="sp-profile-layout">
          <aside className="sp-profile-sidebar">
            <div className="sp-profile-card">
              <div className="sp-card-topbar">
                <span className="sp-role-pill">
                  <span>Creator Studio</span>
                </span>
                <button
                  type="button"
                  className="sp-quick-add-btn"
                  title="Create Post"
                  onClick={() => navigate("/create-post")}
                >
                  <FiPlus />
                </button>
              </div>

              <div className="sp-pic-section">
                <img
                  src={
                    user.profileImage ||
                    "https://ik.imagekit.io/ugywijw7c/download.png?updatedAt=1771150770486"
                  }
                  alt={user.username}
                  className="sp-profile-img"
                />
              </div>

              <div className="sp-identity">
                <div className="sp-name-row">
                  <h2>{user.fullName || user.username}</h2>
                  <MdVerified className="sp-verified-icon" />
                </div>
                <span className="sp-username-handle">@{user.username}</span>
              </div>

              <p className="sp-bio">{user.bio || "Web Developer 🚀"}</p>

              {(user.location || user.website) && (
                <div className="sp-meta">
                  {user.location && (
                    <span className="sp-meta-item">
                      <FiMapPin />
                      {user.location}
                    </span>
                  )}
                  {user.website && (
                    <a
                      href={
                        user.website.startsWith("http")
                          ? user.website
                          : `https://${user.website}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="sp-meta-link"
                    >
                      <FiLink2 />
                      {user.website.replace(/^https?:\/\//, "")}
                    </a>
                  )}
                </div>
              )}

              <div className="sp-stats-box">
                <div className="sp-stat-item">
                  <span>Posts</span>
                  <strong>{postsCount ?? post?.length ?? 0}</strong>
                </div>
                <div className="sp-stat-item">
                  <span>Followers</span>
                  <strong>{followStats?.followers ?? 0}</strong>
                </div>
                <div className="sp-stat-item">
                  <span>Following</span>
                  <strong>{followStats?.following ?? 0}</strong>
                </div>
              </div>

              <div className="sp-actions">
                <button
                  type="button"
                  className="sp-btn-primary"
                  onClick={() => setIsEditing(true)}
                >
                  <FiEdit2 />
                  <span>Edit profile</span>
                </button>
                <button
                  type="button"
                  className="sp-btn-secondary"
                  onClick={handleShareProfile}
                >
                  {copied ? <FiCheck /> : <FiShare2 />}
                  <span>{copied ? "Copied" : "Share"}</span>
                </button>
              </div>
            </div>
          </aside>

          <section className="sp-profile-content">
            <div className="sp-content-tabs">
              <button
                type="button"
                className={`sp-tab-btn ${activeTab === "posts" ? "active" : ""}`}
                onClick={() => setActiveTab("posts")}
              >
                <FiGrid />
                <span>Posts</span>
              </button>
              <button
                type="button"
                className={`sp-tab-btn ${activeTab === "saved" ? "active" : ""}`}
                onClick={() => setActiveTab("saved")}
              >
                <FiBookmark />
                <span>Saved</span>
              </button>
            </div>

            <div className="sp-posts-container">
              {activeTab === "saved" && savedLoading ? (
                <div className="sp-tab-loader">Loading saved posts...</div>
              ) : displayedPosts?.length > 0 ? (
                <div className="sp-masonry-grid">
                  {displayedPosts.map((p, index) => (
                    <div
                      key={p._id}
                      className={`sp-masonry-card sp-size-${(index % 4) + 1}`}
                      onClick={() => navigate(`/post/${p._id}`)}
                    >
                      <img src={p.images?.[0]} alt="post" />

                      {activeTab === "saved" && (
                        <div className="sp-saved-badge">
                          <FiBookmark />
                        </div>
                      )}

                      {p.images?.length > 1 && (
                        <div className="sp-multi-badge">
                          <span>1 / {p.images.length}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="sp-empty-state">
                  <div className="sp-empty-icon-wrap">
                    <FiImage />
                  </div>
                  <h3>
                    {activeTab === "posts" ? "No posts yet" : "No saved posts"}
                  </h3>
                  <p>
                    {activeTab === "posts"
                      ? "Share your first post to build your gallery."
                      : "Posts you bookmark will show up here."}
                  </p>
                  {activeTab === "posts" && (
                    <button
                      type="button"
                      className="sp-btn-primary sp-create-post-btn"
                      onClick={() => navigate("/create-post")}
                    >
                      <FiPlus />
                      <span>Create Post</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        </main>
        </>
     
      )}
    </div>
  );
};

export default Profile;