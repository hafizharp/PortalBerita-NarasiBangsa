import React from "react";
import { FaHeart, FaRegHeart, FaBookmark, FaRegBookmark, FaEye } from "react-icons/fa";
import "./styles/ActionButton.css";

function ActionButton({
  newsId,
  userId,
  isLiked,
  isBookmarked,
  likeCount,
  viewCount,
  toggleLike,
  toggleBookmark,
}) {
  return (
    <div className="action-buttons">
      <button className={`action-button ${isLiked ? "liked" : ""}`} onClick={toggleLike}>
        {isLiked ? <FaHeart className="icon liked-icon" /> : <FaRegHeart className="icon" />}
        <span>{likeCount}</span>
      </button>

      <button className={`action-button ${isBookmarked ? "bookmarked" : ""}`} onClick={toggleBookmark}>
        {isBookmarked ? <FaBookmark className="icon bookmarked-icon" /> : <FaRegBookmark className="icon" />}
      </button>

      <div className="viewer-info">
        <FaEye className="icon viewer-icon" />
        <span>{viewCount}</span>
      </div>
    </div>
  );
}

export default ActionButton;
