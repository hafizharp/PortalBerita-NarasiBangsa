import React from "react";
import { FaFacebook, FaInstagram, FaTwitter, FaLinkedin, FaNewspaper } from "react-icons/fa";

function Footer() {
  // Style objects
  const styles = {
    footer: {
      backgroundColor: '#ffffff',
      borderTop: '3px solid #3b82f6',
      padding: '40px 0 20px',
      boxShadow: '0 -2px 10px rgba(0, 0, 0, 0.05)'
    },
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '0 20px',
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '30px'
    },
    brandContainer: {
      display: 'flex',
      alignItems: 'center',
      marginBottom: '15px'
    },
    brandIcon: {
      color: '#3b82f6',
      fontSize: '28px',
      marginRight: '10px'
    },
    brandTitle: {
      color: '#1e40af',
      fontSize: '24px',
      fontWeight: '700',
      margin: 0
    },
    brandDescription: {
      color: '#4b5563',
      lineHeight: '1.6',
      fontSize: '15px'
    },
    sectionTitle: {
      color: '#1e40af',
      fontSize: '18px',
      fontWeight: '600',
      marginBottom: '15px',
      position: 'relative',
      paddingBottom: '8px'
    },
    titleUnderline: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      width: '40px',
      height: '3px',
      backgroundColor: '#3b82f6'
    },
    linkList: {
      listStyle: 'none',
      padding: 0,
      margin: 0
    },
    linkItem: {
      marginBottom: '8px'
    },
    link: {
      color: '#4b5563',
      textDecoration: 'none',
      transition: 'all 0.3s ease',
      display: 'inline-block',
      fontSize: '15px'
    },
    linkHover: {
      color: '#3b82f6',
      transform: 'translateX(5px)'
    },
    socialContainer: {
      display: 'flex',
      gap: '15px'
    },
    socialIcon: {
      color: '#4b5563',
      backgroundColor: '#f8fafc',
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '18px',
      transition: 'all 0.3s ease'
    },
    socialHover: (color) => ({
      backgroundColor: color,
      color: 'white',
      transform: 'translateY(-3px)'
    }),
    socialText: {
      color: '#6b7280',
      fontSize: '14px',
      marginTop: '20px',
      lineHeight: '1.6'
    },
    copyright: {
      textAlign: 'center',
      padding: '20px 0 0',
      marginTop: '30px',
      borderTop: '1px solid #e5e7eb'
    },
    copyrightText: {
      color: '#6b7280',
      fontSize: '14px',
      margin: 0
    }
  };

  // Social media data
  const socialMedia = [
    { icon: <FaFacebook />, color: '#1877f2' },
    { icon: <FaInstagram />, color: '#e1306c' },
    { icon: <FaTwitter />, color: '#1da1f2' },
    { icon: <FaLinkedin />, color: '#0077b5' }
  ];

  // Quick links data
  const quickLinks = ['Beranda', 'Tentang Kami', 'Kebijakan Privasi', 'Kontak'];

  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        {/* Brand Info */}
        <div>
          <div style={styles.brandContainer}>
            <FaNewspaper style={styles.brandIcon} />
            <h3 style={styles.brandTitle}>Narasi Bangsa</h3>
          </div>
          <p style={styles.brandDescription}>
            Menyajikan berita terkini dengan narasi mendalam untuk kemajuan bangsa.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 style={styles.sectionTitle}>
            <span style={styles.titleUnderline}></span>
            Link Cepat
          </h4>
          <ul style={styles.linkList}>
            {quickLinks.map((item, index) => (
              <li key={index} style={styles.linkItem}>
                <a 
                  href="#" 
                  style={styles.link}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = styles.linkHover.color;
                    e.currentTarget.style.transform = styles.linkHover.transform;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = styles.link.color;
                    e.currentTarget.style.transform = 'none';
                  }}
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Social Media */}
        <div>
          <h4 style={styles.sectionTitle}>
            <span style={styles.titleUnderline}></span>
            Ikuti Kami
          </h4>
          <div style={styles.socialContainer}>
            {socialMedia.map((social, index) => (
              <a 
                key={index} 
                href="#" 
                style={styles.socialIcon}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = social.color;
                  e.currentTarget.style.color = 'white';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = styles.socialIcon.backgroundColor;
                  e.currentTarget.style.color = styles.socialIcon.color;
                  e.currentTarget.style.transform = 'none';
                }}
              >
                {social.icon}
              </a>
            ))}
          </div>
          <p style={styles.socialText}>
            Bergabung dengan komunitas kami untuk update terbaru
          </p>
        </div>
      </div>

      {/* Copyright */}
      <div style={styles.copyright}>
        <p style={styles.copyrightText}>
          &copy; 2025 Narasi Bangsa. Semua hak dilindungi.
        </p>
      </div>
    </footer>
  );
}

export default Footer;