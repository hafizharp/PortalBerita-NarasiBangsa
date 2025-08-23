import React, { useState, useRef, useEffect } from "react";
import { FiSearch } from "react-icons/fi";
import { FaNewspaper, FaUserCircle, FaBookmark, FaSignOutAlt } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import config from "../config";

function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Toggle dropdown user
  const toggleUserMenu = () => {
    setShowUserMenu((prev) => !prev);
  };

  // Detect click outside untuk menutup dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Cek login dan fetch profil sekali saat mount
  useEffect(() => {
    let isMounted = true;
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    const userId = localStorage.getItem("userId") || sessionStorage.getItem("userId");

    if (!token || !userId) {
      setIsLoggedIn(false);
      return;
    }

    setIsLoggedIn(true);

    fetch(`${config.API_BASE_URL}/api/profile/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Gagal ambil profil");
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;
        setUserName(data.username || "User");
        const imageUrl = data.profileImage
          ? `${config.API_BASE_URL}${data.profileImage}`
          : `${config.API_BASE_URL}/default-avatar.jpg`;
        setProfileImage(imageUrl);
      })
      .catch((err) => {
        console.error("Error fetching user profile:", err);
        if (!isMounted) return;
        localStorage.clear();
        sessionStorage.clear();
        setIsLoggedIn(false);
        navigate("/login");
      });

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    setIsLoggedIn(false);
    setUserName("");
    setProfileImage("");
    setShowUserMenu(false);
    navigate("/");
  };

  const handleSearch = (e) => {
    const keyword = e.target.value;
    console.log("Searching for:", keyword);
  };

  const handleProfileClick = () => {
    navigate("/profile");
    setShowUserMenu(false);
  };

  const handleBookmarkClick = () => {
    navigate("/bookmarks");
    setShowUserMenu(false);
  };

  return (
    <nav
      className="navbar"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        padding: '16px 24px',
        borderBottom: '1px solid #e2e8f0',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      }}
    >
      {/* Logo */}
      <div className="navbar-left" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Link to="/" className="navbar-logo" style={{ display: 'flex', alignItems: 'center', color: '#1f2937', textDecoration: 'none', fontWeight: 'bold', fontSize: '1.2rem' }}>
          <FaNewspaper style={{ fontSize: '1.5rem', marginRight: '6px' }} />
          <span>NarasiBangsa</span>
        </Link>
      </div>

      {/* Menu Tengah */}
      <div
        className={`navbar-center ${isMenuOpen ? "active" : ""}`}
        style={{
          display: 'flex',
          gap: '16px',
          flexDirection: 'row',
          alignItems: 'center',
          transition: 'all 0.3s ease-in-out',
        }}
      >
        {["teknologi", "olahraga", "ekonomi", "otomotif", "Kesehatan", "politik", "hiburan"].map((kategori) => (
          <Link
            key={kategori}
            to={`/kategori/${kategori.toLowerCase()}`}
            style={navbarItemStyle}
          >
            {kategori.charAt(0).toUpperCase() + kategori.slice(1)}
          </Link>
        ))}
      </div>

      {/* Search dan Login/Profile */}
      <div className="navbar-right" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div
          className="navbar-search"
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#f8fafc',
            padding: '8px 16px',
            borderRadius: '24px',
            border: '1px solid #e2e8f0',
            width: '240px',
          }}
        >
          <FiSearch style={{ marginRight: '8px', color: '#64748b' }} />
          <input
            type="text"
            placeholder="Cari berita..."
            onChange={handleSearch}
            style={{
              border: 'none',
              outline: 'none',
              width: '100%',
              background: 'transparent',
              fontSize: '0.95rem',
            }}
          />
        </div>

        {!isLoggedIn ? (
          <div style={{ display: 'flex', gap: '10px' }}>
            <Link to="/login" style={authButtonStyle}>Login</Link>
            <Link to="/Register" style={authButtonStyle}>Registrasi</Link>
          </div>
        ) : (
          <div className="user-profile" ref={dropdownRef} style={{ position: 'relative' }}>
            <button
              onClick={toggleUserMenu}
              style={{
                background: 'none',
                border: 'none',
                color: '#1f2937',
                fontSize: '1.1rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <FaUserCircle />
              {userName}
            </button>

            {showUserMenu && (
              <div
                className="user-menu"
                style={{
                  position: 'absolute',
                  top: '120%',
                  right: 0,
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                  zIndex: 999,
                  minWidth: '200px',
                }}
              >
                <div onClick={handleProfileClick} style={userMenuItemStyle}>
                  <FaUserCircle /> Profil
                </div>
                <div onClick={handleBookmarkClick} style={userMenuItemStyle}>
                  <FaBookmark /> Bookmark
                </div>
                <div onClick={handleLogout} style={userMenuItemStyle}>
                  <FaSignOutAlt /> Logout
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

const navbarItemStyle = {
  color: '#1f2937',
  textDecoration: 'none',
  fontSize: '1rem',
  padding: '0 12px',
  borderRadius: '4px',
  transition: '0.3s',
};

const authButtonStyle = {
  color: '#ffffff',
  backgroundColor: '#334155',
  padding: '8px 16px',
  borderRadius: '4px',
  textDecoration: 'none',
};

const userMenuItemStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '10px 16px',
  color: '#ffffff',
  fontSize: '0.95rem',
  cursor: 'pointer',
  transition: 'background 0.2s ease',
};

export default Navbar;
