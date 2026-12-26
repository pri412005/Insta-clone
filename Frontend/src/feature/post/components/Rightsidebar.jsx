import React, { useEffect, useMemo, useState } from "react";
import "../style/rightsidebar.scss";
import { useAuth } from "../../auth/hook/useAuth";
import { useNavigate } from "react-router-dom";
import { usePost } from "../hook/usePost";
import { usefollow } from "../../follow/hook/usefollow";
import { getSuggestedUsers } from "../services/post.api";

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
  const [suggested, setSuggested] = useState([]);
  const { postsCount, handleGetUserPosts } = usePost();
  const { followStats, handleToggleFollow } = usefollow();
  const navigate = useNavigate();
  const [postsFetched, setPostsFetched] = useState(false);
  const [followed, setFollowed] = useState({});
  const [loadingId, setLoadingId] = useState(null);

  const onFollow = async (id) => {
    setLoadingId(id);
    try {
      await handleToggleFollow(id);
      setFollowed((prev) => ({ ...prev, [id]: !prev[id] }));
    } catch (err) {
      console.log(err.response?.data || err.message);
    } finally {
      setLoadingId(null);
    }
  };

  useEffect(() => {
    Promise.resolve(handleGetUserPosts()).finally(() => setPostsFetched(true));
  }, []);
  useEffect(() => {
    getSuggestedUsers()
      .then((users) => {
        setSuggested(users || []);
      })
      .catch((err) =>
        console.log("error:", err.response?.status, err.response?.data || err.message)
      );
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
    <div
      className="right-sidebar"
    >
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
      {suggested.length > 0 && (
        <div className="card">
          <h4 className="sidebar-title">Suggested for you</h4>

          {suggested.map((u) => (
            <div className="user" key={u._id}>
              <img src={u.profileImage || "https://ik.imagekit.io/ugywijw7c/download.png?updatedAt=1771150770486"} alt={u.username} />
              <div className="user-info">
                <div className="username">{u.username}</div>
              </div>
              <button
                className="follow-btn"
                onClick={() => onFollow(u._id)}
                disabled={loadingId !== null}    
              >
                {followed[u._id] ? "Following" : "Follow"}
              </button>
            </div>
          ))}
        </div>
      )}
      {/* Footer */}
      <div className="sidebar-footer">
        <p>About • Help • Press • API • Jobs • Privacy</p>
        <p className="copyright">© 2026 SnapSphere</p>
      </div>
    </div>
  );
};

export default Rightsidebar;
