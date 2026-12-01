import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import NewsSection from "./NewsSection";
import CommentSection from "./CommentSection";
import RelatedNews from "./RelatedNews";
import "./styles/NewsDetail.css";

const NewsDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const [article, setArticle] = useState(null);
  const userId = sessionStorage.getItem("userId") || localStorage.getItem("userId");

  const authorView = location.pathname.startsWith("/author");

  useEffect(() => {
    setArticle(null);
  }, [id]);

  return (
    <div className="news-detail-page">

      <main className="news-detail-main">
        <div className="news-detail-container">
          <NewsSection
            newsId={id}
            userId={userId}
            isAuthorView={authorView}
            onNewsLoaded={setArticle}
          />
          {article && (
            <CommentSection newsId={id} userId={userId} isAuthorView={authorView} />
          )}
          {!authorView && article?.category && (
            <RelatedNews newsId={id} category={article.category} />
          )}
        </div>
      </main>

    </div>
  );
};

export default NewsDetail;
