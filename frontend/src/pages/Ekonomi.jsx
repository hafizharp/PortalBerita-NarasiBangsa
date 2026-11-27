import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import config from "../config";

function Ekonomi() {
  const [economyNewsList, setEconomyNewsList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${config.API_BASE_URL}/api/news/category/Ekonomi`)
      .then((res) => res.json())
      .then((data) => {
        setEconomyNewsList(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("❌ Error fetching ekonomi news:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.main}>
        <h1 style={styles.title}>Berita Ekonomi</h1>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <div style={styles.cardContainer}>
            {economyNewsList.map((news) => (
              <Link to={`/news/${news.id}`} key={news.id} style={styles.card}>
                <img src={news.image} alt={news.title} style={styles.img} />
                <h2 style={styles.cardTitle}>{news.title}</h2>
                <p style={styles.date}>
                  {new Date(news.created_at).toLocaleDateString("id-ID", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

const styles = {
  page: {
    backgroundColor: "#f9f9f9",
    minHeight: "100vh",
    fontFamily: "Arial, sans-serif",
  },
  main: {
    padding: "40px",
    maxWidth: "1200px",
    margin: "0 auto",
  },
  title: {
    fontSize: "32px",
    fontWeight: "800",
    textAlign: "center",
    marginBottom: "40px",
  },
  cardContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "24px",
  },
  card: {
    backgroundColor: "#fff",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
    textDecoration: "none",
    color: "#000",
    transition: "transform 0.2s ease",
  },
  img: {
    width: "100%",
    height: "180px",
    objectFit: "cover",
    borderRadius: "8px",
    marginBottom: "12px",
  },
  cardTitle: {
    fontSize: "20px",
    fontWeight: "900",
    marginBottom: "8px",
  },
  date: {
    fontSize: "14px",
    color: "#666",
  },
}; // Sama dengan file sebelumnya

export default Ekonomi;
