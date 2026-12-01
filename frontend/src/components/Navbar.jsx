import React, { useEffect, useRef, useState } from "react";
import { FaBars, FaBookmark, FaNewspaper, FaSearch, FaSignOutAlt, FaTimes, FaUserCircle } from "react-icons/fa";
import { Link, NavLink, useNavigate } from "react-router-dom";
import config from "../config";
import { clearStoredSession, getStoredSession } from "../auth";
import "../styles/Navbar.css";

const categories = [
  "teknologi",
  "olahraga",
  "ekonomi",
  "otomotif",
  "kesehatan",
  "politik",
  "hiburan",
];

function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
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
    const session = getStoredSession();
    const token = session?.token;
    if (!token) {
      setIsLoggedIn(false);
      return;
    }

    setIsLoggedIn(true);
    setUserRole(session.role || "");

    fetch(`${config.API_BASE_URL}/api/profile`, {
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
        void imageUrl;
      })
      .catch((err) => {
        console.error("Error fetching user profile:", err);
        if (!isMounted) return;
        clearStoredSession();
        setIsLoggedIn(false);
        navigate("/login");
      });

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const handleLogout = () => {
    clearStoredSession();

    setIsLoggedIn(false);
    setUserName("");
    setUserRole("");
    setShowUserMenu(false);
    navigate("/");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const keyword = searchQuery.trim();
    if (!keyword) return;

    navigate(`/search?q=${encodeURIComponent(keyword)}`);
    setSearchQuery(keyword);
    closeMenu();
  };

  const handleProfileClick = () => {
    navigate("/profile");
    setShowUserMenu(false);
  };

  const handleBookmarkClick = () => {
    navigate("/bookmarks");
    setShowUserMenu(false);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    setShowUserMenu(false);
  };

  const roleRoute = userRole === "admin" ? "/admin/dashboard" : "/author/myarticles";
  const roleLabel = userRole === "admin" ? "Dashboard Admin" : "Artikel Saya";

  return (
    <nav className="navbar" aria-label="Navigasi utama">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <FaNewspaper className="logo-icon" aria-hidden="true" />
          <span className="logo-text">Narasi Bangsa</span>
        </Link>

        <button
          type="button"
          className="navbar-toggle"
          aria-label={isMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
        </button>

        <div className={`navbar-content ${isMenuOpen ? "is-open" : ""}`}>
          <div className="navbar-center">
            {categories.map((category) => (
              <NavLink
                key={category}
                to={`/kategori/${category}`}
                className={({ isActive }) => `navbar-item ${isActive ? "is-active" : ""}`}
                onClick={closeMenu}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </NavLink>
            ))}
          </div>

          <div className="navbar-right">
            <form className="navbar-search" role="search" onSubmit={handleSearchSubmit}>
              <span className="sr-only">Cari berita</span>
              <input
                type="search"
                placeholder="Cari berita..."
                aria-label="Cari berita"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="search-submit" aria-label="Jalankan pencarian">
                <FaSearch aria-hidden="true" />
              </button>
            </form>

            {!isLoggedIn ? (
              <div className="auth-buttons">
                <Link to="/login" className="navbar-item auth-link" onClick={closeMenu}>Login</Link>
                <Link to="/register" className="navbar-item auth-link auth-link-primary" onClick={closeMenu}>Registrasi</Link>
              </div>
            ) : (
              <div className="user-profile" ref={dropdownRef}>
                <button
                  type="button"
                  className="profile-button"
                  aria-expanded={showUserMenu}
                  onClick={toggleUserMenu}
                >
                  <FaUserCircle aria-hidden="true" />
                  <span>{userName || "User"}</span>
                </button>

                {showUserMenu && (
                  <div className="user-menu">
                    <button type="button" className="user-menu-item" onClick={handleProfileClick}>
                      <FaUserCircle aria-hidden="true" /> Profil
                    </button>
                    <button type="button" className="user-menu-item" onClick={handleBookmarkClick}>
                      <FaBookmark aria-hidden="true" /> Bookmark
                    </button>
                    {userRole === "admin" || userRole === "author" ? (
                      <Link to={roleRoute} className="user-menu-item" onClick={closeMenu}>
                        <FaNewspaper aria-hidden="true" /> {roleLabel}
                      </Link>
                    ) : null}
                    <button type="button" className="user-menu-item user-menu-logout" onClick={handleLogout}>
                      <FaSignOutAlt aria-hidden="true" /> Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
