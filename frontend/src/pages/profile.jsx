import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import config from "../config";

function Profile() {
  const [user, setUser] = useState(null);
  const [image, setImage] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await fetch(`${config.API_BASE_URL}/api/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) throw new Error("Failed to fetch profile");

        const data = await response.json();
        setUser(data);
        setImage(data.profileImage || "https://via.placeholder.com/150");
      } catch (error) {
        console.error("Error fetching profile:", error);
        navigate("/login");
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
        setUser((prev) => {
          const updatedUser = { ...prev, profile_image: reader.result };
          localStorage.setItem("user", JSON.stringify(updatedUser));
          return updatedUser;
        });
      };
      reader.readAsDataURL(file);
    }
  };

  if (!user) return <div style={styles.loading}>Loading...</div>;

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.container}>
        <div style={styles.card}>

          {/* Foto Profil */}
          <div style={styles.profileImageWrapper}>
            <img src={image} alt="Profile" style={styles.profileImage} />
            <label htmlFor="imageUpload" style={styles.uploadLabel}>
              Ganti Foto
            </label>
            <input
              type="file"
              id="imageUpload"
              accept="image/*"
              onChange={handleImageChange}
              style={styles.hiddenFileInput}
            />
          </div>

          {/* Informasi User */}
          <h2 style={styles.title}>Profil Saya</h2>

          <div style={styles.infoGroup}>
            <ProfileItem icon={UserIcon} label="Nama" value={user.username} />
            <ProfileItem icon={MailIcon} label="Email" value={user.email} />
            <ProfileItem icon={PhoneIcon} label="Nomor HP" value={user.phone_number || "-"} />
            <ProfileItem icon={BirthdayIcon} label="Tanggal Lahir" value={user.birth_date ? new Date(user.birth_date).toLocaleDateString("id-ID") : "-"} />
            <ProfileItem icon={CalendarIcon} label="Bergabung Sejak" value={user.created_at ? new Date(user.created_at).toLocaleDateString("id-ID") : "-"} />
          </div>

          <Link to="/bookmarks" style={styles.bookmarkButton}>
            📌 Lihat Bookmark Saya
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}

// Komponen item profil
function ProfileItem({ icon: Icon, label, value }) {
  return (
    <div style={styles.row}>
      <div style={styles.rowIcon}>
        <Icon />
        <span style={styles.label}>{label}</span>
      </div>
      <div style={styles.value}>{value}</div>
    </div>
  );
}

// Ikon SVG Profesional (Heroicons-style)
const UserIcon = () => (
  <svg style={styles.icon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A9 9 0 0112 15a9 9 0 016.879 2.804M15 11a3 3 0 10-6 0 3 3 0 006 0z" />
  </svg>
);

const MailIcon = () => (
  <svg style={styles.icon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12l-4-4-4 4m0 0l4 4 4-4M4 6h16v12H4z" />
  </svg>
);

const PhoneIcon = () => (
  <svg style={styles.icon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.586a1 1 0 01.707.293l1.414 1.414A1 1 0 0012 5h4a2 2 0 012 2v12a2 2 0 01-2 2h-4a1 1 0 00-.707.293l-1.414 1.414A1 1 0 018.586 22H5a2 2 0 01-2-2V5z" />
  </svg>
);

const BirthdayIcon = () => (
  <svg style={styles.icon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M5 8h14v11H5zM12 4v.01" />
  </svg>
);

const CalendarIcon = () => (
  <svg style={styles.icon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

// Gaya CSS in-JS
const styles = {
  page: {
    backgroundColor: "#f9fafb",
    minHeight: "100vh",
    fontFamily: "Segoe UI, sans-serif",
  },
  container: {
    maxWidth: "700px",
    margin: "0 auto",
    padding: "2rem",
  },
  card: {
    backgroundColor: "#fff",
    padding: "2rem",
    borderRadius: "12px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.05)",
    textAlign: "center",
  },
  title: {
    fontSize: "22px",
    fontWeight: "600",
    color: "#1f2937",
    marginTop: "1.5rem",
    marginBottom: "1rem",
  },
  profileImageWrapper: {
    position: "relative",
    marginBottom: "20px",
  },
  profileImage: {
    width: "130px",
    height: "130px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "4px solid #e5e7eb",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  },
  uploadLabel: {
    display: "inline-block",
    marginTop: "10px",
    backgroundColor: "#1d4ed8",
    color: "white",
    padding: "8px 14px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
  },
  hiddenFileInput: {
    display: "none",
  },
  infoGroup: {
    marginTop: "1rem",
    textAlign: "left",
  },
  row: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "12px",
    borderBottom: "1px solid #e5e7eb",
    paddingBottom: "8px",
  },
  rowIcon: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#374151",
  },
  icon: {
    width: "20px",
    height: "20px",
    color: "#3b82f6",
  },
  label: {
    fontWeight: "500",
  },
  value: {
    color: "#111827",
    fontWeight: "400",
  },
  bookmarkButton: {
    display: "inline-block",
    marginTop: "30px",
    padding: "12px 24px",
    backgroundColor: "#334155",
    color: "#fff",
    fontWeight: "500",
    textDecoration: "none",
    borderRadius: "6px",
    transition: "background-color 0.3s ease",
  },
  loading: {
    textAlign: "center",
    padding: "100px",
    fontSize: "20px",
  },
};

export default Profile;
