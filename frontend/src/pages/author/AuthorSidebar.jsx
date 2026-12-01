import { NavLink } from 'react-router-dom';
import { motion as _motion } from 'framer-motion';
import { FiFileText, FiPieChart, FiUser, FiEdit } from 'react-icons/fi';
import logo from './logo-narasi.png';

const AuthorSidebar = () => {
  const sidebarStyle = {
    width: '260px', // Optimal width for dashboard
    backgroundColor: '#ffffff',
    padding: '30px 20px',
    height: '100vh',
    borderRight: '1px solid #f1f5f9',
    boxShadow: '2px 0 15px rgba(0,0,0,0.03)'
  };

  const logoContainerStyle = {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '35px',
    paddingBottom: '20px',
    borderBottom: '1px solid #f1f5f9'
  };

  const logoImageStyle = {
    width: '60px', // Larger logo size
    height: '60px', // Larger logo size
    objectFit: 'contain',
    marginRight: '12px'
  };

  const portalTitleStyle = {
    fontSize: '1.3rem',
    fontWeight: '700',
    color: '#1e293b',
    letterSpacing: '-0.5px'
  };

  const navItemStyle = {
    marginBottom: '8px'
  };

  const linkStyle = (isActive) => ({
    display: 'flex',
    alignItems: 'center',
    padding: '12px 16px',
    borderRadius: '8px',
    textDecoration: 'none',
    color: isActive ? '#3b82f6' : '#64748b',
    backgroundColor: isActive ? '#eff6ff' : 'transparent',
    fontWeight: '500',
    transition: 'all 0.2s ease',
    fontSize: '15px'
  });

  const iconStyle = {
    marginRight: '12px',
    fontSize: '18px',
    color: 'inherit'
  };

  const menuItems = [
    { name: 'Create Article', path: '/author/create', icon: <FiEdit style={iconStyle} /> },
    { name: 'My Articles', path: '/author/myarticles', icon: <FiFileText style={iconStyle} /> },
    { name: 'Profile', path: '/author/profile', icon: <FiUser style={iconStyle} /> }
  ];

  // Animation variants
  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div style={sidebarStyle}>
      <_motion.div
        style={logoContainerStyle}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <img
          src={logo}
          alt="Author Dashboard Logo"
          width={60}
          height={60}
          decoding="async"
          style={logoImageStyle}
        />
        <h2 style={portalTitleStyle}>Author Dashboard</h2>
      </_motion.div>

      <_motion.nav
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <ul style={{ 
          listStyle: 'none', 
          padding: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}>
          {menuItems.map((item) => (
            <_motion.li
              key={item.name} 
              style={navItemStyle}
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <NavLink 
                to={item.path}
                style={({ isActive }) => ({ ...linkStyle(isActive) })}
              >
                {item.icon}
                {item.name}
              </NavLink>
            </_motion.li>
          ))}
        </ul>
      </_motion.nav>
    </div>
  );
};

export default AuthorSidebar;