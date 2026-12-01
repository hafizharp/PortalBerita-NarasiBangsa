import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import TrendingSidebar from '../components/TrendingSidebar';
import Footer from '../components/Footer';
import '../styles/Category.css';

function Sports() {
  const sportsNewsList = [
    {
      id: 1,
      title: 'Championship Finals Recap',
      description: 'The finals had a thrilling end with a last-minute goal.',
      imageUrl: 'https://via.placeholder.com/600x300',
      date: 'August 21, 2023',
    },
    {
      id: 2,
      title: 'Player Transfers Announced',
      description: 'Big player transfers are shaking up the leagues this season.',
      imageUrl: 'https://via.placeholder.com/600x300',
      date: 'August 22, 2023',
    },
  ];

  return (
    <div className="category-layout">
      <Navbar />
      <div className="category-content">
        <div className="category-news">
          {sportsNewsList.map((news) => (
            <Link
              to={`/news/${news.id}`}
              key={news.id}
              className="category-news-card"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <img src={news.imageUrl} alt={news.title} className="category-news-img" loading="lazy" decoding="async" width={600} height={300} />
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

export default Sports;
