import { useState, useEffect } from 'react';
import axios from 'axios';
import config from '../../../config';

const useCommentAction = (newsId, userId) => {
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("");

  // Fetching comments, username, and role
  useEffect(() => {
    const storedRole = localStorage.getItem("role") || sessionStorage.getItem("role");
    const storedUsername = localStorage.getItem("username") || sessionStorage.getItem("username");

    if (storedRole) setRole(storedRole);
    if (storedUsername) setUsername(storedUsername);

    fetchComments();
  }, [newsId]);

  // Fetch comments for a specific news article
  const fetchComments = async () => {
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
  };

  // Handle comment submission
  const handleCommentSubmit = async () => {
    if (!commentText.trim()) return;
    try {
      await axios.post(`${config.API_BASE_URL}/api/comments/news/${newsId}`, {
        username: username, // Pass the actual username
        comment: commentText
      });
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
