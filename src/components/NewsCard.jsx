// src/components/NewsCard.jsx
import React from "react";
import "../styles/NewsCard.css";
import { Link } from "react-router-dom";

function NewsCard({ title, summary }) {
  return (
    <Link to={"/news/${id}"} className="news-link">
      <div className="news-card">
        <h2 className="news-title">{title}</h2>
        <p className="news-summary">{summary}</p>
      </div>
    </Link>
  );
}

export default NewsCard;
