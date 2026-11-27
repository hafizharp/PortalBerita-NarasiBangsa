import { useState, useEffect, useCallback, useMemo } from 'react';
import config from '../../../config';

const useNewsAction = (news_id, user_id) => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  const authHeaders = useMemo(
    () => (token ? { Authorization: "Bearer " + token } : {}),
    [token]
  );
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [viewCount, setViewCount] = useState(0);
  const [news, setNews] = useState(null);

  // Fungsi untuk fetch status berita
  const fetchNewsStatus = useCallback(async () => {
    try {
      const [likeRes, bookmarkRes, newsRes] = await Promise.all([
        // Fetch untuk status like
        fetch(`${config.API_BASE_URL}/api/news/${news_id}/likes`, { headers: authHeaders }).then(res => res.json()).catch(() => ({ liked: false })),
        // Fetch untuk status bookmark
        fetch(`${config.API_BASE_URL}/api/news/${news_id}/bookmarks`, { headers: authHeaders }).then(res => res.json()).catch(() => ({ bookmarked: false })),
        // Fetch untuk berita
        fetch(`${config.API_BASE_URL}/api/news/${news_id}`).then(res => res.json()),
      ]);

      // Menyimpan status like dan bookmark hanya untuk user yang sudah login
      if (user_id) {
        setIsLiked(likeRes.liked);
        setIsBookmarked(bookmarkRes.bookmarked);
      }

      // Menyimpan jumlah like dan view yang selalu dapat dilihat, termasuk oleh user anonim
      setLikeCount(newsRes.likes || 0);
      setViewCount(newsRes.views || 0);
      setNews(newsRes);

    } catch (err) {
      console.error('Error fetching news status:', err);
    }
  }, [news_id, user_id, authHeaders]);

  // Fungsi untuk toggle like, hanya untuk user yang sudah login
  const toggleLike = async () => {
    if (!user_id) {
      alert("Silakan login untuk memberi like!");
      return; // Menghentikan eksekusi jika user anonim
    }

    try {
      const res = await fetch(`${config.API_BASE_URL}/api/news/${news_id}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({}),
      });

      const data = await res.json();

      if (data.success) {
        setIsLiked(data.liked);       // true jika baru di-like, false jika di-unlike
        setLikeCount(data.likes);     // total like sekarang
      }
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  // Fungsi untuk toggle bookmark, hanya untuk user yang sudah login
  const toggleBookmark = async () => {
    if (!user_id) {
      alert("Silakan login untuk menambahkan bookmark!");
      return; // Menghentikan eksekusi jika user anonim
    }

    try {
      const res = await fetch(`${config.API_BASE_URL}/api/news/${news_id}/bookmark`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({}),
      });

      const data = await res.json();

      if (data.success) {
        setIsBookmarked(data.bookmarked); // true/false tergantung hasil toggle
      }
    } catch (err) {
      console.error('Error toggling bookmark:', err);
    }
  };

  useEffect(() => {
    if (news_id) {
      fetchNewsStatus();
    }
  }, [news_id, user_id, fetchNewsStatus]);

  return {
    news,
    isLiked,
    likeCount,
    isBookmarked,
    viewCount,
    fetchNewsStatus,
    toggleLike,
    toggleBookmark,
  };
};

export { useNewsAction };
