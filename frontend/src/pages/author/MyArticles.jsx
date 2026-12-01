import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AuthorSidebar from './AuthorSidebar';
import config from "../../config";

const MyArticles = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [filter, setFilter] = useState('all');
  const [articles, setArticles] = useState([]);
  const [totalArticles, setTotalArticles] = useState(0);
  const [imageErrors, setImageErrors] = useState({});
  const articlesPerPage = 5;
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");

  // Fetch articles from backend API
  useEffect(() => {
    const fetchArticles = async () => {
      const filterParam =
        filter === 'all'
          ? `?page=${currentPage}&limit=${articlesPerPage}`
          : `?filter=${filter}&page=${currentPage}&limit=${articlesPerPage}`;
      try {
        const response = await fetch(
          `${config.API_BASE_URL}/api/author/author/news${filterParam}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!response.ok) {
          throw new Error("Failed to fetch articles");
        }
        const data = await response.json();
        setArticles(data.data);
        setTotalArticles(data.pagination.totalArticles);
        
        // Debug: Log article data to check image paths
        console.log('Fetched articles:', data.data.map(a => ({
          id: a.id,
          title: a.title,
          image: a.image,
          fullImageUrl: `${config.API_BASE_URL}/${a.image}`
        })));
        
      } catch (error) {
        console.error('Error fetching articles:', error);
        alert('Failed to load articles');
      }
    };

    fetchArticles();
  }, [filter, currentPage, token]);

  const totalPages = Math.ceil(totalArticles / articlesPerPage);

  // Handle Delete
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this article?")) return;

    try {
      const response = await fetch(`${config.API_BASE_URL}/api/author/author/news/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) {
        throw new Error("Failed to delete article");
      }

      // Refresh list after delete
      setArticles(prev => prev.filter(article => article.id !== id));
      alert("Article deleted successfully");
    } catch (error) {
      console.error("Error deleting article:", error);
      alert("Failed to delete article");
    }
  };

  // Handle image loading errors with multiple URL attempts
  const [imageAttempts, setImageAttempts] = useState({});

  const handleImageError = (articleId, currentUrl) => {
    console.log(`Image failed to load for article ID: ${articleId}`);
    console.log(`Failed URL: ${currentUrl}`);
    
    const attempts = imageAttempts[articleId] || 0;
    const article = articles.find(a => a.id === articleId);
    
    if (article && attempts < 4) { // Try up to 4 different URL patterns
      const possibleUrls = [
        `${config.API_BASE_URL}${article.image.startsWith('/') ? '' : '/'}${article.image}`,
        `${config.API_BASE_URL}/uploads/${article.image}`,
        `${config.API_BASE_URL}/images/${article.image}`,
        `${config.API_BASE_URL}/public/${article.image}`,
      ];
      
      setImageAttempts(prev => ({ ...prev, [articleId]: attempts + 1 }));
      
      // Try next URL
      const nextUrl = possibleUrls[attempts + 1];
      if (nextUrl) {
        console.log(`Trying next URL for article ${articleId}: ${nextUrl}`);
        // The component will re-render and try the next URL
        return;
      }
    }
    
    // All attempts failed, show placeholder
    setImageErrors(prev => ({ ...prev, [articleId]: true }));
  };

  // Get current image URL based on attempts
  const getImageUrlWithAttempts = (article) => {
    if (imageErrors[article.id]) {
      return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDE1MCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxNTAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjdGQUZDIi8+CjxwYXRoIGQ9Ik02MCA0MEg5MFY2MEg2MFY0MFoiIGZpbGw9IiNFMkU4RjAiLz4KPENJOCMZSBIB4MT0iNjAiIHkxPSI0NSIgeDI9IjkwIiB5Mj0iNTUiIHN0cm9rZT0iI0EwQUVDMCIgc3Ryb2tlLXdpZHRoPSIyIi8+Cjx0ZXh0IHg9Ijc1IiB5PSI3NSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI0EwQUVDMCIgZm9udC1zaXplPSIxMiIgZm9udC1mYW1pbHk9IkFyaWFsIj5ObyBJbWFnZTwvdGV4dD4KPHN2Zz4K';
    }

    if (article.image) {
      const attempts = imageAttempts[article.id] || 0;
      const possibleUrls = [
        `${config.API_BASE_URL}${article.image.startsWith('/') ? '' : '/'}${article.image}`,
        `${config.API_BASE_URL}/uploads/${article.image}`,
        `${config.API_BASE_URL}/images/${article.image}`,
        `${config.API_BASE_URL}/public/${article.image}`,
      ];
      
      return possibleUrls[attempts] || possibleUrls[0];
    }
    
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDE1MCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxNTAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjdGQUZDIi8+CjxwYXRoIGQ9Ik02MCA0MEg5MFY2MEg2MFY0MFoiIGZpbGw9IiNFMkU4RjAiLz4KPENJPCMZSBIB4MT0iNjAiIHkxPSI0NSIgeDI9IjkwIiB5Mj0iNTUiIHN0cm9rZT0iI0EwQUVDMCIgc3Ryb2tlLXdpZHRoPSIyIi8+Cjx0ZXh0IHg9Ijc1IiB5PSI3NSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI0EwQUVDMCIgZm9udC1zaXplPSIxMiIgZm9udC1mYW1pbHk9IkFyaWFsIj5ObyBJbWFnZTwvdGV4dD4KPHN2Zz4K';
  };

  // Generate image URL with proper error handling
  const _getImageUrl = (article) => {
    if (imageErrors[article.id]) {
      // Return a working placeholder image
      return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDE1MCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxNTAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjdGQUZDIi8+CjxwYXRoIGQ9Ik02MCA0MEg5MFY2MEg2MFY0MFoiIGZpbGw9IiNFMkU4RjAiLz4KPGNPCMZSBIB4MT0iNjAiIHkxPSI0NSIgeDI9IjkwIiB5Mj0iNTUiIHN0cm9rZT0iI0EwQUVDMCIgc3Ryb2tlLXdpZHRoPSIyIi8+Cjx0ZXh0IHg9Ijc1IiB5PSI3NSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI0EwQUVDMCIgZm9udC1zaXplPSIxMiIgZm9udC1mYW1pbHk9IkFyaWFsIj5ObyBJbWFnZTwvdGV4dD4KPHN2Zz4K';
    }

    // Handle different possible image path formats
    if (article.image) {
      // If image already includes full URL
      if (article.image.startsWith('http')) {
        return article.image;
      }
      
      // Try different common path patterns
      const possibleUrls = [
        `${config.API_BASE_URL}${article.image.startsWith('/') ? '' : '/'}${article.image}`, // Standard case
        `${config.API_BASE_URL}/uploads/${article.image}`, // Common uploads folder
        `${config.API_BASE_URL}/images/${article.image}`, // Common images folder
        `${config.API_BASE_URL}/public/${article.image}`, // Public folder
        `${config.API_BASE_URL}${article.image}`, // If image starts with /
      ];

      // For debugging - log all possible URLs
      console.log(`Trying image URLs for article ${article.id}:`, possibleUrls);
      
      // Return the first URL (we'll implement fallback in the component)
      return possibleUrls[0];
    }
    
    // Return placeholder SVG if no image
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDE1MCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxNTAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjdGQUZDIi8+CjxwYXRoIGQ9Ik02MCA0MEg5MFY2MEg2MFY0MFoiIGZpbGw9IiNFMkU4RjAiLz4KPGJOCMZSBIB4MT0iNjAiIHkxPSI0NSIgeDI9IjkwIiB5Mj0iNTUiIHN0cm9rZT0iI0EwQUVDMCIgc3Ryb2tlLXdpZHRoPSIyIi8+Cjx0ZXh0IHg9Ijc1IiB5PSI3NSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI0EwQUVDMCIgZm9udC1zaXplPSIxMiIgZm9udC1mYW1pbHk9IkFyaWFsIj5ObyBJbWFnZTwvdGV4dD4KPHN2Zz4K';
  };

  // Styles
  const containerStyle = {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#f8f9fa',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
  };

  const contentStyle = {
    flex: 1,
    padding: '30px',
    maxWidth: '800px',
    margin: '0 auto'
  };

  const titleStyle = {
    fontSize: '28px',
    fontWeight: '600',
    color: '#2d3748',
    margin: '0 0 25px 0'
  };

  const filterContainerStyle = {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    flexWrap: 'wrap'
  };

  const filterButtonStyle = (isActive) => ({
    padding: '8px 16px',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: isActive ? '#2d3748' : '#e2e8f0',
    color: isActive ? 'white' : '#4a5568',
    cursor: 'pointer',
    fontWeight: '500',
    fontSize: '14px',
    transition: 'all 0.2s'
  });

  const articleCardStyle = {
    display: 'flex',
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    gap: '20px'
  };

  const imageContainerStyle = {
    width: '150px',
    height: '100px',
    flexShrink: 0,
    backgroundColor: '#f7fafc',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden'
  };

  const articleImageStyle = {
    width: '100%',
    height: '100%',
    borderRadius: '6px',
    objectFit: 'cover'
  };

  const placeholderStyle = {
    width: '100%',
    height: '100%',
    backgroundColor: '#e2e8f0',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#a0aec0',
    fontSize: '12px',
    textAlign: 'center'
  };

  const articleContentStyle = {
    flex: 1
  };

  const articleTitleStyle = {
    fontSize: '18px',
    fontWeight: '600',
    color: '#2d3748',
    margin: '0 0 8px 0'
  };

  const articleExcerptStyle = {
    fontSize: '14px',
    color: '#4a5568',
    margin: '0 0 12px 0',
    lineHeight: '1.5'
  };

  const metaInfoStyle = {
    display: 'flex',
    alignItems: 'center',
    fontSize: '13px',
    color: '#718096',
    gap: '10px',
    flexWrap: 'wrap'
  };

  const categoryStyle = {
    backgroundColor: '#ebf8ff',
    color: '#3182ce',
    padding: '3px 8px',
    borderRadius: '4px',
    fontWeight: '500'
  };

  const labelStyle = (type) => ({
    color: type === 'news' ? '#d53f8c' : '#805ad5',
    fontWeight: '600',
    fontSize: '13px',
    marginBottom: '5px'
  });

  const statusStyle = (status) => ({
    color: status === 'Published'
      ? '#38a169'
      : status === 'Pending'
      ? '#d69e2e'
      : status === 'Rejected'
      ? '#e53e3e'
      : '#d53f8c',
    fontWeight: '500',
    marginLeft: 'auto',
    paddingLeft: '10px'
  });

  const paginationStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '10px',
    marginTop: '30px'
  };

  const pageButtonStyle = (isActive = false) => ({
    padding: '8px 12px',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: isActive ? '#2d3748' : '#e2e8f0',
    color: isActive ? 'white' : '#4a5568',
    cursor: 'pointer',
    fontWeight: '500'
  });

  const footerStyle = {
    marginTop: '20px',
    fontSize: '14px',
    color: '#718096',
    textAlign: 'center'
  };

  const actionButtonStyle = (bgColor) => ({
    display: "inline-block",
    padding: "6px 12px",
    backgroundColor: bgColor,
    color: "white",
    borderRadius: "4px",
    textDecoration: "none",
    fontSize: "14px",
    marginRight: "8px",
    cursor: "pointer",
    border: "none"
  });

  return (
    <div style={containerStyle}>
      <AuthorSidebar />

      <div style={contentStyle}>
        <h1 style={titleStyle}>My Articles</h1>

        {/* Filter Buttons */}
        <div style={filterContainerStyle}>
          {['all', 'published', 'pending', 'draft', 'rejected'].map(status => (
            <button
              key={status}
              style={filterButtonStyle(filter === status)}
              onClick={() => {
                setFilter(status);
                setCurrentPage(1);
              }}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Articles List */}
        {articles.length > 0 ? (
          articles.map(article => (
            <div key={article.id} style={articleCardStyle}>
              <div style={imageContainerStyle}>
                {imageErrors[article.id] ? (
                  <div style={placeholderStyle}>
                    No Image<br />Available
                  </div>
                ) : (
                  <img
                    src={getImageUrlWithAttempts(article)}
                    alt={article.title}
                    loading="lazy"
                    decoding="async"
                    width={150}
                    height={100}
                    style={articleImageStyle}
                    onError={() => handleImageError(article.id, getImageUrlWithAttempts(article))}
                    onLoad={() => console.log(`Image loaded successfully for article: ${article.title} - URL: ${getImageUrlWithAttempts(article)}`)}
                  />
                )}
              </div>

              <div style={articleContentStyle}>
                {article.label && (
                  <div style={labelStyle(article.type)}>{article.label}</div>
                )}

                <h2 style={articleTitleStyle}>{article.title}</h2>
                <p style={articleExcerptStyle}>{article.excerpt}</p>

                <div style={metaInfoStyle}>
                  <span style={categoryStyle}>{article.category}</span>
                  <span>•</span>
                  <span>{article.date}</span>
                  <span>•</span>
                  <span>{article.views}</span>
                  <span style={statusStyle(article.status)}>
                    {article.status}
                  </span>
                </div>

                {/* Action buttons */}
                <div style={{ marginTop: "10px" }}>
                  <Link
                    to={`/author/news/${article.id}`}
                    style={actionButtonStyle("#3182ce")}
                  >
                    View Details
                  </Link>

                  {(article.status === 'draft' ||
                    article.status === 'pending' ||
                    article.status === 'rejected') && (
                    <>
                      <Link
                        to={`/author/edit/${article.id}`}
                        style={actionButtonStyle("#d69e2e")}
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(article.id)}
                        style={actionButtonStyle("#e53e3e")}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            textAlign: 'center',
            color: '#718096'
          }}>
            No articles found matching the selected filter.
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={paginationStyle}>
            <button
              style={pageButtonStyle()}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                style={pageButtonStyle(page === currentPage)}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}

            <button
              style={pageButtonStyle()}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}

        <div style={footerStyle}>
          Showing {articles.length > 0 ? currentPage * articlesPerPage - (articlesPerPage - 1) : 0} to{' '}
          {Math.min(currentPage * articlesPerPage, totalArticles)} of{' '}
          {totalArticles} articles
        </div>
      </div>
    </div>
  );
};

export default MyArticles;