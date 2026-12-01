import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import TrendingSidebar from "../components/TrendingSidebar";
import Footer from "../components/Footer";
import '../styles/KategoriDetailPage.css';

function Entertainment() {
  const entertainmentNewsList = [
    {
      id: 1,
      title: "Movie of the Year",
      description: "An epic tale that has captivated audiences worldwide.",
      imageUrl: "https://via.placeholder.com/600x300",
      date: "August 21, 2023",
    },
    {
      id: 2,
      title: "New Music Albums Released",
      description: "Top artists have released new music albums this month.",
      imageUrl: "https://via.placeholder.com/600x300",
      date: "August 22, 2023",
    },
  ];

  return (
    <div className="category-layout">
      <Navbar />
      <div className="category-content">
        <div className="category-news">
          {entertainmentNewsList.map((news) => (
            <Link
              to={`/news/${news.id}`}
              key={news.id}
              className="category-news-card"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <img
                src={news.imageUrl}
                alt={news.title}
                className="category-news-img"
                loading="lazy"
                decoding="async"
                width={600}
                height={300}
              />
              <h2>{news.title}</h2>
              <p>{news.description}</p>
              <p className="news-date">{news.date}</p>
            </Link>
          ))}
        </div>
        <TrendingSidebar />
      </div>
      <Footer />
    </div>
  );
}

export default Entertainment;
