import { useState, useEffect, useCallback, useMemo } from 'react';
import config from '../../../config';

const useNewsAction = (news_id, user_id, isAuthorView = false, onAuthNotice, enabled = true) => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  const authHeaders = useMemo(
    () => (token ? { Authorization: "Bearer " + token } : {}),
    [token]
  );
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [viewCount, setViewCount] = useState(0);

  // Pemilik tunggal status like/bookmark
  const fetchNewsStatus = useCallback(async (signal) => {
    if (isAuthorView || !enabled) return;

    try {
      const [likeRes, bookmarkRes, newsRes] = await Promise.all([
        fetch(`${config.API_BASE_URL}/api/news/${news_id}/likes`, {
          headers: authHeaders,
          signal,
        }).then((res) => res.json()),
        fetch(`${config.API_BASE_URL}/api/news/${news_id}/bookmarks`, {
          headers: authHeaders,
          signal,
        }).then((res) => res.json()),
        fetch(`${config.API_BASE_URL}/api/news/${news_id}`, { signal }).then((res) => res.json()),
      ]);

      if (signal?.aborted) return;

      if (user_id) {
        setIsLiked(likeRes.liked);
        setIsBookmarked(bookmarkRes.bookmarked);
      }

      setLikeCount(newsRes.likes || 0);
      setViewCount(newsRes.views || 0);
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error('Error fetching news status:', err);
      }
    }
  }, [news_id, user_id, authHeaders, isAuthorView, enabled]);

  // Fungsi untuk toggle like, hanya untuk user yang sudah login
  const toggleLike = async () => {
    if (!user_id) {
      if (onAuthNotice) onAuthNotice("Silakan login untuk memberi like.");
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
      if (onAuthNotice) onAuthNotice("Silakan login untuk menyimpan bookmark.");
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
    if (!news_id) return undefined;

    const controller = new AbortController();
    const timer = setTimeout(() => fetchNewsStatus(controller.signal), 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [news_id, fetchNewsStatus]);

  return {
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
