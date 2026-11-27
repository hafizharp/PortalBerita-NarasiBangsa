import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import config from '../../../config';

const useCommentAction = (newsId) => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [role, setRole] = useState("");

  // Fetch comments for a specific news article
  const fetchComments = useCallback(async () => {
    try {
      const res = await axios.get(`${config.API_BASE_URL}/api/comments/news/${newsId}`);
      const data = res.data;

      // Update comments with profile image URL
      const updatedComments = data.map(c => ({
        ...c,
        profileImage: c.profileImage
          ? `${config.API_BASE_URL}${c.profileImage}`
          : `${config.API_BASE_URL}/default-avatar.jpg`
      }));

      setComments(updatedComments);
    } catch (err) {
      console.error("Gagal mengambil komentar:", err);
      alert("Gagal mengambil komentar");
    }
  }, [newsId]);

  useEffect(() => {
    const storedRole = localStorage.getItem("role") || sessionStorage.getItem("role");
    if (storedRole) setRole(storedRole);

    fetchComments();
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
  const shouldHideComments = role === "admin" || role === "author";

  return {
    comments,
    commentText,
    setCommentText,
    handleCommentSubmit,
    shouldHideComments
  };
};

export { useCommentAction };
