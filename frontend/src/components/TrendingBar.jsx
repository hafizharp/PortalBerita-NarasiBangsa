import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import config from ".././config";

function TrendingBar() {
  const [trendingNews, setTrendingNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTrendingNews = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`${config.API_BASE_URL}/api/news/news/trending?period=week&limit=3`);

        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const { data } = await response.json();
        
        setTrendingNews(data.map(item => ({
          ...item,
          date: new Date(item.date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          })
        })));
        
      } catch (err) {
        console.error('Error fetching trending news:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTrendingNews();
  }, []);

  // Container style yang digunakan di beberapa tempat
  const containerStyle = {
    backgroundColor: '#f8fafc',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '32px',
    border: '1px solid #e2e8f0'
  };

  if (loading) {
    return (
      <aside style={{ ...containerStyle, textAlign: 'center' }}>
        <p style={{ margin: 0 }}>Memuat berita trending...</p>
      </aside>
    );
  }

  if (error) {
    return (
      <aside style={{ ...containerStyle, color: '#ef4444', textAlign: 'center' }}>
        <p style={{ margin: 0 }}>Gagal memuat berita trending: {error}</p>
      </aside>
    );
  }

  if (!trendingNews.length) {
    return (
      <aside style={{ ...containerStyle, textAlign: 'center' }}>
        <p style={{ margin: 0 }}>Tidak ada berita trending saat ini</p>
      </aside>
    );
  }

  return (
    <aside style={containerStyle}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        marginBottom: '24px',
        position: 'relative',
        borderBottom: '2px solid #fbbf24',
        paddingBottom: '12px'
      }}>
        <div style={{
          backgroundColor: '#dc2626',
          color: 'white',
          padding: '6px 12px',
          borderRadius: '6px',
          fontSize: '0.85rem',
          fontWeight: '700',
          marginRight: '12px'
        }}>
          TRENDING
        </div>
        <h3 style={{
          fontSize: '1.25rem',
          fontWeight: '700',
          color: '#1e293b',
          margin: 0
        }}>
          Berita Terpopuler Minggu Ini
        </h3>
        <div style={{
          position: 'absolute',
          right: 0,
          display: 'flex',
          alignItems: 'center',
          color: '#64748b',
          fontSize: '0.875rem'
        }}>
          <span style={{ marginRight: '8px' }}>Diperbarui baru saja</span>
          <div style={{
            width: '8px',
            height: '8px',
            backgroundColor: '#10b981',
            borderRadius: '50%'
          }}></div>
        </div>
      </div>

      {/* Grid berita */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px'
      }}>
        {/* Berita utama */}
        {trendingNews[0] && (
          <Link 
            to={`/news/${trendingNews[0].id}`}
            style={{
              textDecoration: 'none',
              color: 'inherit',
              gridColumn: '1 / -1',
              display: 'flex',
              flexDirection: 'row',
              gap: '20px',
              backgroundColor: 'white',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              ':hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }
            }}
          >
            {trendingNews[0].isBreaking && (
              <div style={{
                position: 'absolute',
                top: '16px',
                left: '16px',
                backgroundColor: '#ef4444',
                color: 'white',
                padding: '4px 10px',
                borderRadius: '4px',
                fontSize: '0.75rem',
                fontWeight: '700',
                letterSpacing: '0.5px',
                zIndex: 1
              }}>
                BREAKING
              </div>
            )}
            <div style={{
              flex: '0 0 60%',
              height: '300px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <img
                src={trendingNews[0].imageUrl || 'https://via.placeholder.com/800x450'}
                alt={trendingNews[0].title}
                loading="lazy"
                decoding="async"
                width={800}
                height={450}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transition: 'transform 0.3s ease'
                }}
              />
            </div>
            <div style={{
              flex: 1,
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '12px'
              }}>
                <span style={{
                  backgroundColor: '#e0f2fe',
                  color: '#0369a1',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '0.75rem',
                  fontWeight: '600'
                }}>
                  {trendingNews[0].category}
                </span>
                <span style={{
                  color: '#64748b',
                  fontSize: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                  {trendingNews[0].date}
                </span>
              </div>
              <h4 style={{
                fontSize: '1.5rem',
                fontWeight: '700',
                margin: '0 0 12px 0',
                lineHeight: '1.3',
                color: '#1e293b'
              }}>
                {trendingNews[0].title}
              </h4>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                color: '#3b82f6',
                fontSize: '0.875rem',
                fontWeight: '600',
                marginTop: 'auto'
              }}>
                Baca selengkapnya
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7"></path>
                </svg>
              </div>
            </div>
          </Link>
        )}

        {/* Berita sekunder */}
        {trendingNews.slice(1).map((news) => (
          <Link
            key={news.id}
            to={`/news/${news.id}`}
            style={{
              textDecoration: 'none',
              color: 'inherit',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'white',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              ':hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }
            }}
          >
            <div style={{
              position: 'relative',
              height: '160px',
              overflow: 'hidden'
            }}>
              <img
                src={news.imageUrl || 'https://via.placeholder.com/400x225'}
                alt={news.title}
                loading="lazy"
                decoding="async"
                width={400}
                height={225}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
              {news.isExclusive && (
                <div style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  backgroundColor: '#10b981',
                  color: 'white',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '0.7rem',
                  fontWeight: '700',
                  letterSpacing: '0.3px'
                }}>
                  EXCLUSIVE
                </div>
              )}
            </div>
            <div style={{
              padding: '16px',
              flex: 1,
              display: 'flex',
              flexDirection: 'column'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px'
              }}>
                <span style={{
                  backgroundColor: '#f1f5f9',
                  color: '#475569',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '0.7rem',
                  fontWeight: '600'
                }}>
                  {news.category}
                </span>
                {news.isAnalysis && (
                  <span style={{
                    color: '#64748b',
                    fontSize: '0.7rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 3l18 18"></path>
                      <path d="M19 16A9 9 0 0 0 8 5l-4 4"></path>
                    </svg>
                    Analisis
                  </span>
                )}
              </div>
              <h4 style={{
                fontSize: '1rem',
                fontWeight: '600',
                margin: '0 0 8px 0',
                lineHeight: '1.4',
                color: '#1e293b'
              }}>
                {news.title}
              </h4>
              <div style={{
                marginTop: 'auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span style={{
                  color: '#64748b',
                  fontSize: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                  {news.date}
                </span>
                <span style={{
                  color: '#3b82f6',
                  fontSize: '0.75rem',
                  fontWeight: '600'
                }}>
                  →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </aside>
  );
}

export default TrendingBar;