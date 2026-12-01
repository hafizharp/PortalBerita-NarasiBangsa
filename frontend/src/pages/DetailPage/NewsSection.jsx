import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { FaRegNewspaper } from "react-icons/fa";
import ActionButton from "./ActionButton";
import { useNewsAction } from "./hook/useNewsAction";
import { DetailSkeleton } from "../../components/Skeleton";
import "./styles/NewsSection.css";
import config from "../../config";

const getImageUrl = (image) => {
  if (typeof image !== "string" || !image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  return `${config.API_BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak tersedia";
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

function NewsSection({ newsId, isAuthorView = false, onNewsLoaded }) {
  const [news, setNews] = useState(null);
  const [status, setStatus] = useState("loading");
  const [reloadKey, setReloadKey] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  const [authNotice, setAuthNotice] = useState("");
  const viewRequestRef = useRef(null);

  const userId =
    sessionStorage.getItem("userId") || localStorage.getItem("userId");

  const {
    isLiked,
    isBookmarked,
    likeCount,
    viewCount,
    toggleLike,
    toggleBookmark,
  } = useNewsAction(newsId, userId, isAuthorView, setAuthNotice, Boolean(news));

  useEffect(() => {
    const storedRole =
      sessionStorage.getItem("role") || localStorage.getItem("role");
    void storedRole;

    setStatus("loading");
    setImageFailed(false);

    const controller = new AbortController();
    const fetchNews = async () => {
      try {
        const requestConfig = { signal: controller.signal };
        if (isAuthorView) {
          const token =
            localStorage.getItem("token") || sessionStorage.getItem("token") || "";
          requestConfig.headers = { Authorization: "Bearer " + token };
        }

        const res = await axios.get(
          `${config.API_BASE_URL}/api/${isAuthorView ? "author/author/news" : "news/news"}/${newsId}`,
          requestConfig
        );
        if (controller.signal.aborted) return;
        if (res.data?.success && res.data.data) {
          setNews(res.data.data);
          setStatus("success");
          if (onNewsLoaded) onNewsLoaded(res.data.data);
        } else {
          setStatus("notfound");
        }
      } catch (err) {
        if (err.name === "CanceledError" || err.name === "AbortError") return;
        if (err.response?.status === 404 || err.response?.status === 400) {
          setStatus("notfound");
        } else {
          console.error("Gagal mengambil detail berita:", err);
          setStatus("error");
        }
      }
    };

    const timer = setTimeout(fetchNews, 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [newsId, userId, isAuthorView, reloadKey, onNewsLoaded]);

  // MEREKAM VIEW hanya dari NewsSection (tidak di hook lagi)
  useEffect(() => {
    if (!newsId || isAuthorView || !news) return undefined;

    // Satu kali per ID berita yang sedang tampil. Ref bertahan melewati
    // siklus setup-cleanup StrictMode, jadi refresh tetap dihitung sebagai
    // view baru (komponen mount ulang) tanpa menggandakan POST.
    if (viewRequestRef.current === String(newsId)) {
      return undefined;
    }
    const recordView = async () => {
      viewRequestRef.current = String(newsId);
      try {
        await axios.post(`${config.API_BASE_URL}/api/news/${newsId}/view`, {
          user_id: userId || null,
        });
      } catch (err) {
        console.error("Gagal merekam view:", err);
      }
    };
    const timer = setTimeout(recordView, 0);

    return () => clearTimeout(timer);
  }, [newsId, userId, isAuthorView, news]);

  useEffect(() => {
    if (!authNotice) return undefined;
    const timeout = setTimeout(() => setAuthNotice(""), 4000);
    return () => clearTimeout(timeout);
  }, [authNotice]);

  if (status === "notfound") {
    return (
      <div className="news-state news-state-notfound">
        <span className="news-state-line" aria-hidden="true" />
        <h1 className="news-state-title">Berita tidak ditemukan</h1>
        <p className="news-state-text">
          Berita yang Anda cari tidak tersedia atau sudah tidak dipublikasikan.
        </p>
        <Link className="news-state-link" to="/">
          Kembali ke beranda
        </Link>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="news-state news-state-error">
        <span className="news-state-line" aria-hidden="true" />
        <h1 className="news-state-title">Berita belum dapat dimuat</h1>
        <p className="news-state-text">
          Terjadi kendala saat mengambil berita. Silakan coba lagi.
        </p>
        <button
          type="button"
          className="news-state-link"
          onClick={() => setReloadKey((key) => key + 1)}
        >
          Coba lagi
        </button>
      </div>
    );
  }

  if (!news) {
    return <div aria-busy="true"><DetailSkeleton /></div>;
  }

  const newsDate = new Date(news.time);
  const hasValidDate = !Number.isNaN(newsDate.getTime());
  const formattedDate = formatDate(news.time);
  const categoryLabel = news.category || "Umum";
  const categorySlug = categoryLabel.toLowerCase();
  const imageSrc = getImageUrl(news.image);
  const showImage = Boolean(imageSrc) && !imageFailed;

  return (
    <article className="news-article">
      {!isAuthorView && (
        <nav className="news-breadcrumb" aria-label="Navigasi berita">
          <Link to="/">Beranda</Link>
          <span className="news-breadcrumb-sep" aria-hidden="true">
            /
          </span>
          <Link to={`/kategori/${categorySlug}`}>{categoryLabel}</Link>
        </nav>
      )}

      <header className="news-article-header">
        <p className="news-eyebrow">{categoryLabel.toUpperCase()}</p>
        <h1 className="news-title">{news.title}</h1>
        <div className="news-byline">
          <span className="news-author">Oleh {news.author || "Redaksi"}</span>
          <span className="news-byline-sep" aria-hidden="true">
            •
          </span>
          <time dateTime={hasValidDate ? newsDate.toISOString() : undefined}>
            {formattedDate}
          </time>
        </div>
      </header>

      <figure
        className={`news-figure${showImage ? "" : " news-figure-fallback"}`}
      >
        {showImage ? (
          <img
            className="news-image"
            src={imageSrc}
            alt={news.title}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            width={1200}
            height={675}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="news-figure-empty">
            <FaRegNewspaper aria-hidden="true" />
            <span>Gambar tidak tersedia</span>
          </span>
        )}
      </figure>

      <div className="news-reading">
        <p className="news-lead">
          {news.summary?.trim() || "Ringkasan belum tersedia untuk berita ini."}
        </p>
      </div>

      {!isAuthorView && (
        <div className="news-actions">
          <ActionButton
            newsId={newsId}
            userId={userId}
            isLiked={isLiked}
            isBookmarked={isBookmarked}
            likeCount={likeCount}
            viewCount={viewCount}
            toggleLike={toggleLike}
            toggleBookmark={toggleBookmark}
          />
          {authNotice && (
            <p className="news-action-notice" role="status" aria-live="polite">
              {authNotice} <Link to="/login">Login</Link>
            </p>
          )}
        </div>
      )}
    </article>
  );
}

export default NewsSection;
