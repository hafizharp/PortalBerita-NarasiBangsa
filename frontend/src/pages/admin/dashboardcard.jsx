import React, { useEffect, useState } from 'react';
import { FaFileAlt, FaUsers, FaEye, FaComments } from 'react-icons/fa';
import config from "../../config";

const DashboardOverview = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  const [stats, setStats] = useState({
    totalArticles: 0,
    activeUsers: 0,
    pageViews: 0,
    totalComments: 0
  });

  // Fetch data dari API menggunakan fetch()
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(`${config.API_BASE_URL}/api/admin/stat`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
          throw new Error('Gagal mengambil data');
        }
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, [token]);

  const items = [
    { label: "Total Articles", value: stats.totalArticles, icon: <FaFileAlt />, color: "#3B82F6" },
    { label: "Active Users", value: stats.activeUsers, icon: <FaUsers />, color: "#10B981" },
    { label: "Page Views", value: stats.pageViews, icon: <FaEye />, color: "#8B5CF6" },
    { label: "Comments", value: stats.totalComments, icon: <FaComments />, color: "#F59E0B" },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
      {items.map((item, index) => (
        <div key={index} style={{ 
          background: '#fff', 
          padding: '1rem', 
          borderRadius: '0.5rem', 
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>{item.label}</div>
            <div style={{ color: '#111827', fontSize: '1.5rem', fontWeight: '700' }}>{item.value}</div>
          </div>
          <div style={{ 
            background: `${item.color}20`, 
            color: item.color, 
            padding: '0.5rem', 
            borderRadius: '0.5rem',
            fontSize: '1.25rem'
          }}>
            {item.icon}
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardOverview;
