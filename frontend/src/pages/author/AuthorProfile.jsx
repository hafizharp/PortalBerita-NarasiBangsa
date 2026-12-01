import React, { useState, useEffect } from "react";
import { FaSignOutAlt } from "react-icons/fa";
import AuthorSidebar from "./AuthorSidebar";
import config from "../../config";
import { clearStoredSession } from "../../auth";

const AuthorProfile = () => {
  const [userData, setUserData] = useState({
    username: "",
    email: "",
    profileImage: "",
    phone_number: "",
    birth_date: "",
  });
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone_number: "",
    birth_date: "",
  });
  const [newImage, setNewImage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const token =
    localStorage.getItem("token") || sessionStorage.getItem("token");

  useEffect(() => {
    if (token) {
      fetch(`${config.API_BASE_URL}/api/profile`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          const formattedDate = data.birth_date
            ? new Date(data.birth_date).toISOString().split("T")[0]
            : "";

          setUserData({
            ...data,
            birth_date: formattedDate,
          });
          setFormData({
            username: data.username,
            email: data.email,
            phone_number: data.phone_number,
            birth_date: formattedDate,
          });
        })
        .catch((err) => {
          console.error("Error fetching user data:", err);
        });
    } else {
      console.log("No token found, redirecting to login.");
    }
  }, [token]);

  const handleLogout = () => {
    clearStoredSession();
    window.location.href = "/";
  };

  const handleChangeImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImage(reader.result);
        setUserData((prev) => {
          const updatedUser = { ...prev, profileImage: reader.result };
          localStorage.setItem("user", JSON.stringify(updatedUser));
          return updatedUser;
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveChanges = async () => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/api/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          phone_number: formData.phone_number,
          birth_date: formData.birth_date,
          profile_image: newImage || userData.profileImage,
        }),
      });

      if (!res.ok) throw new Error("Failed to update profile");

      alert("Profile updated successfully");
      setUserData(formData);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      alert("Error updating profile");
    }
  };

  const handleEditProfile = () => {
    setIsEditing(true);
  };

  const containerStyle = {
    display: "flex",
    minHeight: "100vh",
    backgroundColor: "#f8f9fa",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  };

  const contentStyle = {
    flex: 1,
    padding: "40px",
    maxWidth: "800px",
    margin: "0 auto",
  };

  const profileContainerStyle = {
    backgroundColor: "#fff",
    borderRadius: "10px",
    padding: "30px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  };

  const headerStyle = {
    display: "flex",
    alignItems: "flex-start",
    marginBottom: "30px",
    position: "relative",
  };

  const avatarContainerStyle = {
    position: "relative",
    marginRight: "25px",
  };

  const avatarStyle = {
    width: "100px",
    height: "100px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "3px solid #f0f2f5",
  };

  const changePhotoButtonStyle = {
    position: "absolute",
    bottom: "5px",
    right: "5px",
    backgroundColor: "#4299e1",
    color: "white",
    border: "none",
    borderRadius: "4px",
    padding: "5px 10px",
    fontSize: "12px",
    cursor: "pointer",
  };

  const infoStyle = {
    flex: 1,
  };

  const nameStyle = {
    fontSize: "1.5rem",
    fontWeight: "600",
    margin: "0 0 5px 0",
    color: "#2d3748",
  };

  const roleStyle = {
    fontSize: "1rem",
    color: "#4a5568",
    margin: "0 0 10px 0",
  };

  const contactStyle = {
    display: "flex",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "10px",
    color: "#4a5568",
    fontSize: "0.9rem",
  };

  const sectionTitleStyle = {
    fontSize: "1.2rem",
    fontWeight: "600",
    margin: "30px 0 15px",
    paddingBottom: "10px",
    borderBottom: "1px solid #e2e8f0",
    color: "#2d3748",
  };

  const formGroupStyle = {
    display: "flex",
    marginBottom: "20px",
    alignItems: "flex-start",
  };

  const labelStyle = {
    width: "150px",
    color: "#4a5568",
    fontWeight: "500",
    paddingTop: "8px",
  };

  const inputStyle = {
    flex: 1,
    padding: "8px 12px",
    border: "1px solid #007BFF", // Border biru
    borderRadius: "6px",
    fontSize: "1rem",
    backgroundColor: "#FFFFFF", // Background putih
    color: "#000000", // Font hitam
  };

  const buttonGroupStyle = {
    display: "flex",
    justifyContent: "flex-end",
    gap: "15px",
    marginTop: "30px",
  };

  const buttonStyle = {
    padding: "10px 20px",
    borderRadius: "6px",
    border: "none",
    cursor: "pointer",
    fontWeight: "500",
    fontSize: "1rem",
  };

  const cancelButtonStyle = {
    ...buttonStyle,
    backgroundColor: "#e2e8f0",
    color: "#4a5568",
  };

  const saveButtonStyle = {
    ...buttonStyle,
    backgroundColor: "#4299e1",
    color: "white",
  };

  return (
    <div style={containerStyle}>
      <AuthorSidebar />

      <div style={contentStyle}>
        <div style={profileContainerStyle}>
          <div style={headerStyle}>
            <div style={avatarContainerStyle}>
              <img
                src={
                  newImage ||
                  userData.profileImage ||
                  "https://via.placeholder.com/100"
                }
                alt="Profile"
                loading="lazy"
                decoding="async"
                width={100}
                height={100}
                style={avatarStyle}
              />
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleChangeImage}
                id="profileImageInput"
              />
              <button
                style={changePhotoButtonStyle}
                onClick={() =>
                  document.getElementById("profileImageInput").click()
                }
              >
                Change Photo
              </button>
            </div>

            <div style={infoStyle}>
              <h1 style={nameStyle}>{userData.username || "N/A"}</h1>
              <p style={roleStyle}>Author</p>

              <div style={contactStyle}>
                <span>{userData.email || "N/A"}</span>
                <span>{userData.phone_number || "N/A"}</span>
                <span>{userData.birth_date || "N/A"}</span>
              </div>
            </div>
          </div>

          <h2 style={sectionTitleStyle}>Personal Information</h2>

          <div style={formGroupStyle}>
            <div style={labelStyle}>Username</div>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              style={inputStyle}
              readOnly={!isEditing}
            />
          </div>

          <div style={formGroupStyle}>
            <div style={labelStyle}>Email Address</div>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              style={inputStyle}
              readOnly={!isEditing}
            />
          </div>

          <div style={formGroupStyle}>
            <div style={labelStyle}>Phone Number</div>
            <input
              type="tel"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleInputChange}
              style={inputStyle}
              readOnly={!isEditing}
            />
          </div>

          <div style={formGroupStyle}>
            <div style={labelStyle}>Birth Date</div>
            <input
              type="date"
              name="birth_date"
              value={formData.birth_date}
              onChange={handleInputChange}
              style={inputStyle}
              readOnly={!isEditing}
            />
          </div>

          <div style={buttonGroupStyle}>
            {isEditing ? (
              <>
                <button
                  style={cancelButtonStyle}
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
                <button style={saveButtonStyle} onClick={handleSaveChanges}>
                  Save Changes
                </button>
              </>
            ) : (
              <button style={saveButtonStyle} onClick={handleEditProfile}>
                Edit Profile
              </button>
            )}
            <button style={cancelButtonStyle} onClick={handleLogout}>
              <FaSignOutAlt /> Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthorProfile;
