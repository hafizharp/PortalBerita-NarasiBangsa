import React from "react";
import { useCommentAction } from "./hook/useCommentAction";
import "./Styles/CommentSection.css";

function CommentSection({ newsId, userId, isAuthorView = false }) {
  // Menggunakan hook untuk mengelola logika komentar
  const {
    comments,
    commentText,
    setCommentText,
    handleCommentSubmit,
    shouldHideComments,
    loadError
  } = useCommentAction(newsId, userId, isAuthorView);

  if (shouldHideComments) {
    return null;
  }

  return (
    <div className="comments-section">
      <h3 className="comments-title">Komentar</h3>

      {/* Kondisi: Jika user login tampilkan form, jika tidak tampilkan pesan */}
      {userId ? (
        <div className="comment-form">
          <div className="comment-input">
            <textarea
              placeholder="Tulis komentar..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
          </div>
          <button className="comment-button" onClick={handleCommentSubmit}>
            Kirim
          </button>
        </div>
      ) : (
        <p className="login-message">
          Anda harus <a href="/login">login</a> untuk menulis komentar.
        </p>
      )}

      {/* Daftar komentar */}
      <div className="comments-list">
        {comments.length === 0 ? (
          <div className="no-comments">
            {loadError ? "Komentar belum dapat dimuat." : "Belum ada komentar."}
          </div>
        ) : (
          comments.map(comment => (
            <div key={comment.id} className="comment">
              <img
                className="avatar"
                src={comment.profileImage}
                alt={comment.username}
                loading="lazy"
                decoding="async"
                width={44}
                height={44}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = "/avatar.png";
                }}
              />
              <div className="comment-body">
                <div className="comment-header">
                  <strong className="comment-author">{comment.username}</strong>
                  <span className="comment-time">
                    {new Date(comment.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="comment-text">{comment.comment}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default CommentSection;
