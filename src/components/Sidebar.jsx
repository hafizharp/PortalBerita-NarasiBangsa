import React from "react";
import "../styles/Sidebar.css";
import { Link } from "react-router-dom";

function Sidebar() {
  return (
    <aside className="sidebar">
      <h3>Kategori</h3>
      <ul className="sidebar-list">
        <li><a href="#">Teknologi</a></li>
        <li><a href="#">Politik</a></li>
        <li><a href="#">Olahraga</a></li>
        <li><a href="#">Hiburan</a></li>
        <li className="login-link">
          <Link to="/Login">Login</Link>
        </li>
      </ul>
    </aside>
  );
}

export default Sidebar;
