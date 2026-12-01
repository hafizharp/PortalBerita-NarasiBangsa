import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import config from '../../../config';

const useCommentAction = (newsId, userId, isAuthorView = false) => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [role, setRole] = useState("");
  const [loadError, setLoadError] = useState(false);

  // Fetch comments for a specific news article
  const fetchComments = useCallback(async (signal) => {
    if (isAuthorView) return;

    try {
      const res = await axios.get(`${config.API_BASE_URL}/api/comments/news/${newsId}`, {
        signal,
      });
      const data = res.data;

      // Update comments with profile image URL
      const updatedComments = data.map(c => {
        const image = c.profileImage;
        const profileImage = typeof image === "string" && image
          ? /^https?:\/\//i.test(image)
            ? image
            : `${config.API_BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`
          : "/avatar.png";

        return { ...c, profileImage };
      });

      setComments(updatedComments);
      setLoadError(false);
    } catch (err) {
      if (err.name === "CanceledError" || err.name === "AbortError") return;
      console.error("Gagal mengambil komentar:", err);
      setComments([]);
      setLoadError(true);
    }
  }, [newsId, isAuthorView]);

  useEffect(() => {
    const storedRole = localStorage.getItem("role") || sessionStorage.getItem("role");
    if (storedRole) setRole(storedRole);

    const controller = new AbortController();
    const timer = setTimeout(() => fetchComments(controller.signal), 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchComments]);

  // Handle comment submission
  const handleCommentSubmit = async () => {
    if (!commentText.trim()) return;
    try {
      await axios.post(
        `${config.API_BASE_URL}/api/comments/news/${newsId}`,
        { comment: commentText },
        { headers: { Authorization: "Bearer " + token } }
      );
      setCommentText("");  // Reset the comment input field
      alert("Komentar berhasil dikirim");
      fetchComments();  // Refresh comments after submission
    } catch (err) {
      console.error("Gagal mengirim komentar:", err);
      alert("Gagal mengirim komentar");
    }
  };

  // Don't show comment section if the user role is admin or author
  const shouldHideComments = isAuthorView || role === "admin" || role === "author";

  return {
    comments,
    commentText,
    setCommentText,
    handleCommentSubmit,
    shouldHideComments,
    loadError
  };
};

export { useCommentAction };
