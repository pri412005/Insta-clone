import React, { useState } from "react";
import toast from "react-hot-toast";
import "../style/ProfileEdit.scss";

const DEFAULT_AVATAR = "https://via.placeholder.com/150";
const COVER_IMAGE =
  "https://plus.unsplash.com/premium_photo-1770404407478-e0174931dbd4?q=80&w=818&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";
const USERNAME_MIN = 3;
const USERNAME_MAX = 30;
const BIO_MAX = 150;

const ProfileEdit = ({ user, setIsEditing, handleUpdateProfile, setUser }) => {
  const [formData, setFormData] = useState({
    username: user?.username || "",
    bio: user?.bio || "",
    profilePicFile: null,
  });

  const [preview, setPreview] = useState(user?.profileImage || "");

  if (!user) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, profilePicFile: file });
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    try {
      const dataToSend = new FormData();
      dataToSend.append("username", formData.username);
      dataToSend.append("bio", formData.bio);
      if (formData.profilePicFile) {
        dataToSend.append("profileImage", formData.profilePicFile);
      }

      const data = await handleUpdateProfile(dataToSend);
      setUser(data.user);
      toast.success("Profile updated!");
      setIsEditing(false);
    } catch {
      toast.error("Update failed!");
    }
  };

  const avatar = preview || DEFAULT_AVATAR;

  return (
    <div className="profile-edit">
     
      <div
        className="cover"
        style={{ backgroundImage: `url(${user.coverImage || COVER_IMAGE})` }}
      />

      {/* Avatar + Change photo */}
      <div className="avatar-row">
        <img className="avatar" src={avatar} alt="profile" />
        <label className="pill-btn">
          Change photo
          <input type="file" accept="image/*" onChange={handleImageChange} />
        </label>
      </div>

      <div className="content">
        {/* Left: form */}
        <div className="form">
          <p className="eyebrow">SnapSphere account</p>
          <h3>Edit profile</h3>
          <p className="subtitle">Shape how the community sees you.</p>

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              placeholder="Enter your username"
              maxLength={USERNAME_MAX}
              value={formData.username}
              onChange={handleChange}
            />
            <small>
              {USERNAME_MIN} to {USERNAME_MAX} characters: letters, numbers, periods, and underscores.
            </small>
          </div>

          <div className="form-group">
            <label>Bio</label>
            <textarea
              name="bio"
              placeholder="Tell the world about you..."
              maxLength={BIO_MAX}
              value={formData.bio}
              onChange={handleChange}
            />
            <div className="hint-row">
              <small>Up to {BIO_MAX} characters.</small>
              <small>
                {formData.bio.length}/{BIO_MAX}
              </small>
            </div>
          </div>
        </div>

        {/* Right: live preview */}
        <aside className="preview">
          <p className="eyebrow">Live preview</p>
          <img className="avatar" src={avatar} alt="preview" />
          <h4>@{formData.username || "username"}</h4>
          <p className="preview-bio">{formData.bio || "Your bio will appear here."}</p>
        </aside>
      </div>

      {/* Footer buttons */}
      <div className="buttons">
        <button className="cancel-btn" onClick={() => setIsEditing(false)}>
          Cancel
        </button>
        <button className="save-btn" onClick={handleSave}>
          Save changes
        </button>
      </div>
    </div>
  );
};

export default ProfileEdit;