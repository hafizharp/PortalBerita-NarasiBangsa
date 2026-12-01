import React from "react";
import { FaNewspaper } from "react-icons/fa";
import { Link } from "react-router-dom";
import "../styles/Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-info">
          <Link to="/" className="footer-brand">
            <FaNewspaper aria-hidden="true" />
            <span>Narasi Bangsa</span>
          </Link>
          <p>Menyajikan berita terkini dengan narasi mendalam untuk kemajuan bangsa.</p>
        </div>

        <nav className="footer-links" aria-label="Tautan footer">
          <h2>Link Cepat</h2>
          <ul>
            <li><Link to="/">Beranda</Link></li>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/register">Registrasi</Link></li>
          </ul>
        </nav>

        <div className="footer-social">
          <h2>Ikuti Kami</h2>
          <p>Ikuti perkembangan berita terbaru Narasi Bangsa.</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2025 Narasi Bangsa. Semua hak dilindungi.</p>
      </div>
    </footer>
  );
}

export default Footer;