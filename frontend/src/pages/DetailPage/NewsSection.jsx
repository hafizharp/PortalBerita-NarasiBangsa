import React, { useEffect, useState } from "react";
import axios from "axios";
import ActionButton from "./ActionButton";
import { useNewsAction } from "./hook/useNewsAction";
import "./styles/NewsSection.css";
import config from "../../config";

function NewsSection({ newsId }) {
  const [news, setNews] = useState(null);

  const userId =
    sessionStorage.getItem("userId") || localStorage.getItem("userId");

  const {
    isLiked,
    isBookmarked,
    likeCount,
    viewCount,
    fetchNewsStatus,
    toggleLike,
    toggleBookmark,
  } = useNewsAction(newsId, userId);

  useEffect(() => {
    const storedRole =
      sessionStorage.getItem("role") || localStorage.getItem("role");
    void storedRole;

    const fetchNews = async () => {
      try {
        const res = await axios.get(
          `${config.API_BASE_URL}/api/news/news/${newsId}`
        );
        if (res.data.success) {
          setNews(res.data.data);
        } else {
          console.error("Gagal mendapatkan detail berita");
        }
      } catch (err) {
        console.error("Gagal mengambil detail berita:", err);
      }
    };

    fetchNews();
    if (newsId && userId) {
      fetchNewsStatus(); // ambil status like/bookmark/view
    }
  }, [newsId, userId, fetchNewsStatus]);

  // MEREKAM VIEW hanya dari NewsSection (tidak di hook lagi)
  useEffect(() => {
    const recordView = async () => {
      if (!newsId) return;

      try {
        await axios.post(`${config.API_BASE_URL}/api/news/${newsId}/view`, {
          user_id: userId || null,
        });
      } catch (err) {
        console.error("Gagal merekam view:", err);
      }
    };
    recordView();
  }, [newsId, userId]);

  if (!news) return <p className="loading-text">Memuat berita...</p>;

  const formattedDate = new Date(news.time).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="news-section">
      {/* Meta berita */}
      <div className="news-meta">
        <span className="news-category">
          {news.category?.toUpperCase() || "UMUM"}
        </span>
        <span className="dot">•</span>
        <span>{formattedDate}</span>
        <span className="dot">•</span>
        <span>{viewCount} pembaca</span>
      </div>

      {/* Judul */}
      <h1 className="news-title">{news.title}</h1>

      {/* Penulis */}
      <p className="news-author">Oleh: {news.author || "Redaksi"}</p>

      {/* Gambar */}
      {news.image && (
        <div className="news-image-container">
          <img
            className="news-image"
            src={news.image}
            alt={news.title}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "/default-news-image.jpg";
            }}
          />
        </div>
      )}

      {/* Isi berita */}
      <div className="news-body">
        <h2 className="news-subheading">Ringkasan Berita</h2>
        <p className="news-summary">
          {news.summary?.trim() ||
            "Ringkasan belum tersedia untuk berita ini."}
        </p>
      </div>

      {/* Tombol aksi */}
      <ActionButton
        newsId={newsId}
        userId={userId}
        isLiked={isLiked}
        isBookmarked={isBookmarked}
        likeCount={likeCount}
        viewCount={viewCount}
        toggleLike={toggleLike}
        toggleBookmark={toggleBookmark}
      />
    </div>
  );
}

export default NewsSection;
