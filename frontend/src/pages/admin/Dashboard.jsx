import React from 'react';
import AdminSidebar from './AdminSidebar';
import DashboardOverview from './dashboardcard';
import RecentArticles from './Diagram'; // Pastikan sudah dibuat

const containerStyle = {
  display: 'flex',
  minHeight: '100vh',
  fontFamily: 'Arial, sans-serif',
  backgroundColor: '#f8f9fa'
};

// Menambahkan marginLeft 256px (karena sidebar lebar 256px / w-64)
const contentStyle = {
  flex: 1,
  padding: '2rem',
  marginLeft: '256px' // ✅ Ini kunci agar konten tidak tertutup sidebar
};

const sectionStyle = {
  backgroundColor: '#fff',
  borderRadius: '0.5rem',
  padding: '1.5rem',
  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
};

const headingStyle = {
  fontSize: '1.25rem',
  fontWeight: '600',
  marginBottom: '1rem'
};

function Dashboard() {
  return (
    <div style={containerStyle}>
      <AdminSidebar />
      <div style={contentStyle}>
        <DashboardOverview />
        <div style={{ marginTop: '2rem', ...sectionStyle }}>
          <h2 style={headingStyle}>Recent Articles</h2>
          <RecentArticles />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
