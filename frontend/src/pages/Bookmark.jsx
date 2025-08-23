import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Link, useNavigate } from "react-router-dom";
import config from "../config";

function BookmarkPage() {
  const [bookmarks, setBookmarks] = useState([]);
  const [error, setError] = useState(null);

  // Ambil token dan userId dari storage
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  const userId = localStorage.getItem("userId") || sessionStorage.getItem("userId");

  const navigate = useNavigate();

  useEffect(() => {
    if (!token || !userId) {
      alert("Silakan login untuk melihat bookmark.");
      navigate("/login");
      return;
    }

    // Fetch data bookmark
    fetch(`${config.API_BASE_URL}/api/bookmarks/${userId}`, {
      // headers: {
      //   Authorization: `Bearer ${token}`, // Menambahkan token ke header untuk autentikasi
      // },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Gagal mengambil data bookmark");
        return res.json();
      })
      .then((data) => {
        console.log("📥 Data bookmark:", data);
        setBookmarks(data);
      })
      .catch((err) => {
        console.error("❌ Gagal ambil bookmark:", err);
        setError("Gagal mengambil data bookmark.");
      });
  }, [token, userId, navigate]);

  return (
    <div className="bookmarks-page" style={{ backgroundColor: "#f8f9fb", minHeight: "100vh" }}>
      <Navbar />
      <main style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
        <h2 style={{ fontSize: "2rem", fontWeight: "800", marginBottom: "2rem", color: "#1f2937" }}>
          📌 Berita yang Disimpan
        </h2>

        {error ? (
          <p style={{ color: "red" }}>{error}</p>
        ) : bookmarks.length === 0 ? (
          <p style={{ fontSize: "1.2rem", color: "#6b7280" }}>
            Belum ada berita yang Anda simpan.
          </p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "24px" }}>
            {bookmarks.map((news) => (
              <div
                key={news.id}
                style={{
                  backgroundColor: "#fff",
                  borderRadius: "12px",
                  boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <img
                  src={news.image || "https://via.placeholder.com/500x300?text=No+Image"}
                  alt={news.title}
                  style={{
                    width: "100%",
                    height: "200px",
                    objectFit: "cover",
                  }}
                />

                <div style={{ padding: "16px", flexGrow: 1 }}>
                  <h3 style={{ fontSize: "1.25rem", fontWeight: "700", color: "#111827", marginBottom: "8px" }}>
                    {news.title}
                  </h3>
                  <p style={{ fontSize: "0.95rem", color: "#4b5563", marginBottom: "16px" }}>
                    {news.summary?.slice(0, 120) || "Tidak ada deskripsi."}
                  </p>
                  <Link
                    to={`/news/${news.id}`}
                    key={news.id}
                    style={{
                      display: "inline-block",
                      marginTop: "auto",
                      padding: "10px 16px",
                      backgroundColor: "#2563eb",
                      color: "#fff",
                      borderRadius: "6px",
                      textDecoration: "none",
                      fontWeight: "600",
                      transition: "background-color 0.3s ease",
                    }}
                    onMouseEnter={(e) => (e.target.style.backgroundColor = "#1d4ed8")}
                    onMouseLeave={(e) => (e.target.style.backgroundColor = "#2563eb")}
                  >
                    Lihat Detail
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default BookmarkPage;
