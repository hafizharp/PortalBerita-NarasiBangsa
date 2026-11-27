import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import config from "../../config";

const DashboardStats = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  const [weeklyReaderData, setWeeklyReaderData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const weeklyRes = await fetch(`${config.API_BASE_URL}/api/admin/weekly-readers`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const weeklyData = await weeklyRes.json();
        setWeeklyReaderData(weeklyData.map(item => ({
          day: convertDayName(item.day),
          readers: item.readers
        })));

        const categoryRes = await fetch(`${config.API_BASE_URL}/api/admin/popular-categories`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const categoryJson = await categoryRes.json();
        setCategoryData(categoryJson);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      }
    };

    fetchData();
  }, [token]);

  // Konversi nama hari ke bahasa Indonesia
  const convertDayName = (day) => {
    const map = {
      Monday: 'Sen',
      Tuesday: 'Sel',
      Wednesday: 'Rab',
      Thursday: 'Kam',
      Friday: 'Jum',
      Saturday: 'Sab',
      Sunday: 'Min'
    };
    return map[day] || day;
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', padding: '1rem' }}>
      {/* Weekly Readers Chart */}
      <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', padding: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: '#1F2937' }}>
          Statistik Pembaca 7 Hari Terakhir
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={weeklyReaderData}>
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="readers" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={30} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Popular Categories Chart */}
      <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', padding: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: '#1F2937' }}>
          Kategori Populer
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={categoryData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              fill="#8884d8"
              paddingAngle={5}
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {categoryData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DashboardStats;
