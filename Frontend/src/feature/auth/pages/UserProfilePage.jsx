import { useEffect, useState } from "react";
import { useAuth } from "../hook/useAuth";
import "../style/userProfilePage.scss";
import BackButton from "../../../Componenet/Pageheader";
import { usefollow } from "../../follow/hook/usefollow";
import { useParams, Link } from "react-router-dom";
import { FiCheckCircle, FiCopy, FiGrid, FiUserPlus, FiUserCheck } from "react-icons/fi";

const UserProfilePage = () => {
    const { id } = useParams();

    const {
        user,
        handleGetUserById,
        profileUser,
        loading,
        profilePosts,
    } = useAuth();
    const { handleToggleFollow } = usefollow()
    const [isFollowing, setIsFollowing] = useState(false);

    const handleFollowClick = async () => {
        try {
            await handleToggleFollow(profileUser._id);

            setIsFollowing(prev => !prev);

            await handleGetUserById(id);

        } catch (err) {
            console.log(err);
        }
    };
    useEffect(() => {

        if (id) {
            handleGetUserById(id);
        }

    }, [id]);

    return (
        <div className="up-wrapper">
            <header className="up-topbar">
                <div className="up-topbar-left">
                    <div className="userprofile-page-header">
                        <BackButton />
                    </div>

                    <div className="reg-brand" onClick={() => navigate("/")}>
                        <span className="reg-brand__logo">S</span>
                        <span className="reg-brand__name">SnapSphere</span>
                    </div>
                </div>

                <Link to="/profile" className="up-me-ring">
                    <img
                        src={user?.profileImage || "/default-avatar.png"}
                        alt={user?.username || "me"}
                    />
                </Link>
            </header>
            {loading && <div className="up-loader">Loading...</div>}
            {!loading && !profileUser && <p className="up-loading-text">User not found</p>}

            {profileUser && (
                <div className="up-container">
                    <div className="up-header">
                        <div className="up-avatar-ring">
                            <img
                                src={profileUser.profileImage}
                                alt={profileUser.username}
                                className="up-avatar"
                            />
                        </div>

                        <div className="up-details">
                            <h1 className="up-name">
                                {profileUser.fullName || profileUser.username}
                                <FiCheckCircle size={18} className="up-verified" />
                            </h1>

                            <p className="up-handle">
                                @{profileUser.username}
                                {profileUser.location && <> · {profileUser.location}</>}
                            </p>

                            <p className="up-bio">
                                {profileUser.bio || "No bio added yet"}
                            </p>

                            {profileUser.website && (
                                <a className="up-link" href={profileUser.website} target="_blank" rel="noreferrer">
                                    {profileUser.website}
                                </a>
                            )}

                            <div className="up-stats">
                                <div><strong>{profileUser.postsCount}</strong> <span>Posts</span></div>
                                <div><strong>{profileUser.followersCount}</strong> <span>Followers</span></div>
                                <div><strong>{profileUser.followingCount}</strong> <span>Following</span></div>
                            </div>
                        </div>

                        <button className="follow-btn" onClick={handleFollowClick}>
                            {isFollowing ? "Unfollow" : "Follow"}
                            {isFollowing ? <FiUserCheck size={14} /> : <FiUserPlus size={14} />}
                        </button>
                    </div>

                    <div className="up-posts-head">
                        <h2>Posts <small>{String(profilePosts?.length || 0).padStart(2, "0")}</small></h2>
                        <button className="up-grid-btn"><FiGrid size={14} /></button>
                    </div>

                    <div className="up-post-grid">
                        {profilePosts?.map((post) => (
                            <div className="up-post-card" key={post._id}>
                                <img
                                    src={post.images?.[0]}
                                    alt="post"
                                    className="up-post-image"
                                    loading="lazy"
                                />
                                {post.images?.length > 1 && (
                                    <div className="up-post-badge"><FiCopy size={14} /></div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserProfilePage;