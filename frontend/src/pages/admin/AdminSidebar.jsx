import React from "react";
import { NavLink } from "react-router-dom";
import { FiGrid, FiFileText, FiUsers, FiUser } from "react-icons/fi";  // Menggunakan FiUser untuk Profile
import logo from './logo-narasi.png';

const Sidebar = () => {
  const sidebarStyle = {
    width: "280px",
    height: "100vh",
    backgroundColor: "#ffffff",
    position: "fixed",
    top: 0,
    left: 0,
    borderRight: "1px solid #f0f0f0",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
    display: "flex",
    flexDirection: "column",
  };

  const headerStyle = {
    padding: "24px",
    fontSize: "20px",
    color: "#111827",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    borderBottom: "1px solid #f3f4f6",
    fontWeight: "600", // Font lebih bold
    fontFamily: "'Inter', sans-serif", // Gunakan font Inter atau font bold lainnya
  };

  const logoContainerStyle = {
    width: "48px",  // Ukuran logo lebih besar
    height: "48px",  // Ukuran logo lebih besar
    borderRadius: "8px",
    overflow: "hidden"
  };

  const logoImageStyle = {
    width: "100%",
    height: "100%",
    objectFit: "cover"
  };

  const titleStyle = {
    fontSize: '1.3rem',
    fontWeight: '700',
    color: '#1e293b',
    letterSpacing: '-0.5px'
  };

  const navStyle = {
    padding: "16px",
    flex: 1,
    overflowY: "auto"
  };

  const linkStyle = {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 16px",
    borderRadius: "8px",
    color: "#6b7280",
    textDecoration: "none",
    fontSize: "15px",
    fontWeight: "500",
    transition: "all 0.2s ease",
    marginBottom: "4px",
    backgroundColor: "transparent" // Pastikan background default transparan
  };

  const activeLinkStyle = {
    backgroundColor: "#f0f7ff",
    color: "#3b82f6",
    fontWeight: "600"
  };

  const hoverLinkStyle = {
    backgroundColor: "#f9fafb",
    color: "#374151"
  };

  const iconStyle = {
    fontSize: "18px",
    width: "24px",
    display: "flex",
    justifyContent: "center"
  };

  const menuItems = [
    { to: "/admin/dashboard", label: "Dashboard", icon: <FiGrid style={iconStyle} /> },
    { to: "/admin/articles", label: "Articles", icon: <FiFileText style={iconStyle} /> },
    { to: "/admin/users", label: "Users", icon: <FiUsers style={iconStyle} /> },
    { to: "/admin/profile", label: "Profile", icon: <FiUser style={iconStyle} /> }  // Menambahkan Profile
  ];

  return (
    <div style={sidebarStyle}>
      <div style={headerStyle}>
        <div style={logoContainerStyle}>
          <img 
           src={logo} 
           alt="Admin Dashboard Logo" 
           width={48}
           height={48}
           decoding="async"
           style={logoImageStyle}
          />
        </div>
        <span style={titleStyle}>Admin Dashboard</span>
      </div>
      
      <nav style={navStyle}>
        {menuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            style={({ isActive }) => ( {
              ...linkStyle,
              ...(isActive ? activeLinkStyle : {})
            })}
            onMouseEnter={(e) => {
              Object.assign(e.currentTarget.style, hoverLinkStyle);
            }}
            onMouseLeave={(e) => {
              if (!e.currentTarget.classList.contains("active")) {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.color = "#6b7280";
              } else {
                Object.assign(e.currentTarget.style, activeLinkStyle);
              }
            }}
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
