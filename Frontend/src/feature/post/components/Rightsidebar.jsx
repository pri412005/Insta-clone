import React, { useEffect, useMemo, useState } from "react";
import "../style/rightsidebar.scss";
import { useAuth } from "../../auth/hook/useAuth";
import { useNavigate } from "react-router-dom";
import { usePost } from "../hook/usePost";
import { usefollow } from "../../follow/hook/usefollow";

const readFlag = (key) => {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
};

const writeFlag = (key) => {
  try {
    localStorage.setItem(key, "1");
  } catch {
    /* storage blocked, ignore */
  }
};


const Rightsidebar = () => {
  const { user } = useAuth();

  const { postsCount, handleGetUserPosts } = usePost();
  const { followStats } = usefollow();
  const navigate = useNavigate();

  // Posts fetch hone se pehle postsCount 0 hota hai, tab card galat dikh jata tha
  const [postsFetched, setPostsFetched] = useState(false);

  useEffect(() => {
    Promise.resolve(handleGetUserPosts()).finally(() => setPostsFetched(true));
  }, []);

  // Ek baar profile complete ho gayi to hamesha ke liye hide (is browser me)
  const doneKey = `profileComplete:${user?._id || user?.username || "guest"}`;
  const wasComplete = useMemo(() => readFlag(doneKey), [doneKey]);

  const checklist = useMemo(
    () => [
      { label: "Add a profile photo", done: !!user?.profileImage, to: "/profile" },
      { label: "Write your bio", done: !!user?.bio, to: "/profile" },
      { label: "Share your first post", done: (postsCount || 0) > 0, to: "/create" },
      { label: "Follow someone", done: (followStats?.following || 0) > 0, to: "/search" },
    ],
    [user, postsCount, followStats]
  );

  const doneCount = checklist.filter((item) => item.done).length;
  const percent = Math.round((doneCount / checklist.length) * 100);
  const nextStep = checklist.find((item) => !item.done);

  // Data aane ke baad hi card ka faisla karo
  const ready = !!user && postsFetched;

  useEffect(() => {
    if (ready && percent === 100) writeFlag(doneKey);
  }, [ready, percent, doneKey]);

  const showCompletion = ready && !wasComplete && percent < 100;

  return (
    <aside className="right-sidebar">
      {/* Profile */}
      <div className="current-user card">
        <div className="user-info">
          <img
            src={user?.profileImage || "https://ik.imagekit.io/ugywijw7c/download.png?updatedAt=1771150770486"}
            alt="Profile"
            className="profile-img"
          />
          <p className="username">{user?.username || "Loading..."}</p>
        </div>
        <span className="subtext">{user?.bio || "No bio available"}</span>
        <button className="button" onClick={() => navigate("/profile")}>
          Edit
        </button>
      </div>

      {/* Stats */}
      <div className="sidebar-card">
        <h3 className="sidebar-title">Your Stats</h3>
        <div className="stats">
          <div>
            <p className="stat-number">{postsCount ?? 0}</p>
            <span>Posts</span>
          </div>
          <div>
            <p className="stat-number">{followStats?.followers ?? 0}</p>
            <span>Followers</span>
          </div>
          <div>
            <p className="stat-number">{followStats?.following ?? 0}</p>
            <span>Following</span>
          </div>
        </div>
      </div>

      {/* Profile completion */}
      {showCompletion && (
        <div className="sidebar-card">
          <div className="card-header">
            <h3 className="sidebar-title">Complete your profile</h3>
            <span className="progress-label">{percent}%</span>
          </div>

          <div
            className="progress-bar"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>

          <ul className="checklist">
            {checklist.map((item) => (
              <li key={item.label} className={item.done ? "done" : ""}>
                <span className="check-dot" aria-hidden="true">
                  {item.done ? "✓" : ""}
                </span>
                <span>{item.label}</span>
              </li>
            ))}
          </ul>

          {nextStep && (
            <button className="button small" onClick={() => navigate(nextStep.to)}>
              {nextStep.label}
            </button>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="sidebar-footer">
        <p>About • Help • Press • API • Jobs • Privacy</p>
        <p className="copyright">© 2026 Pixora</p>
      </div>
    </aside>
  );
};

export default Rightsidebar;
