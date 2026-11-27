import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import NewsCard from "../components/NewsCard";
import TrendingSidebar from "../components/TrendingBar"; // Hanya satu pemanggilan
import Footer from "../components/Footer";
import config from "../config"; 

function Home() {
  const [newsList, setNewsList] = useState([]);

  useEffect(() => {
  fetch(`${config.API_BASE_URL}/api/news/news`)
    .then((response) => response.json())
    .then((data) => {
      console.log(data);  // Memastikan data yang diterima sesuai
      setNewsList(data);
    })
    .catch((error) => console.error("Error fetching news:", error));
}, []);

  return (
    <div className="home-layout" style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      backgroundColor: '#f4f7fc',
    }}>
      <Navbar />
      
      <div className="main-content" style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem',
        padding: '2rem',
        flex: 1,
        width: '100%',
        boxSizing: 'border-box',
        backgroundColor: '#ffffff',
      }}>
        {/* Trending Section - Placed at the top */}
        <div className="trending-sidebar" style={{
          background: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          padding: '16px',
          width: '100%',
        }}>
          <TrendingSidebar />  Only one occurrence
        </div>

        {/* News Section */}
        <div className="news-section" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '20px',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.05)',
          backgroundColor: '#ffffff',
        }}>
          {newsList.map((news) => (
            <Link to={`/news/${news.id}`} key={news.id} className="news-link" style={{
              textDecoration: 'none',
              color: 'inherit',
            }}>
              <div className="news-card" style={{
                display: 'flex',
                flexDirection: 'column',
                borderRadius: '12px',
                background: '#ffffff',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                padding: '16px',
                cursor: 'pointer',
                overflow: 'hidden',
              }}>
                {news.image && (
                  <img
                    src={news.image}
                    alt={news.title}
                    className="news-card-image"
                    style={{
                      width: '100%',
                      height: '200px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      marginBottom: '16px',
                    }}
                  />
                )}
                <h3 className="news-card-title" style={{
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  color: '#1f2937', /* Dark gray */
                  transition: 'color 0.3s ease',
                }}>
                  {news.title}
                </h3>
                <p className="news-card-date" style={{
                  fontSize: '0.95rem',
                  color: '#6b7280', /* Gray text */
                  marginTop: '10px',
                  lineHeight: '1.6',
                }}>
                  {new Date(news.date).toLocaleDateString()}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Home;
