import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaClock, FaRegNewspaper } from "react-icons/fa";
import config from "../config";
import { HomeSkeleton } from "../components/Skeleton";
import "../styles/Home.css";

const categoryOrder = ["Teknologi", "Olahraga", "Ekonomi", "Otomotif", "Kesehatan", "Politik", "Hiburan"];

function formatDate(value) {
  if (!value) return "Waktu tidak tersedia";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Waktu tidak tersedia";
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

function getImageUrl(image) {
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  return `${config.API_BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
}

function SectionHeader({ eyebrow, title }) {
  return <div className="home-section-header"><div><p className="home-eyebrow">{eyebrow}</p><h2>{title}</h2></div></div>;
}

function NewsMeta({ news }) {
  return <div className="news-meta"><span>{news.category || "Berita"}</span><time dateTime={news.time || news.date}>{formatDate(news.time || news.date)}</time></div>;
}

function ImageWithFallback({ news, className = "", loading = "lazy", fetchPriority = "auto", width = 800, height = 450 }) {
  const [src, setSrc] = useState(getImageUrl(news.image));
  return src ? <img src={src} alt={news.title} className={className} loading={loading} decoding="async" fetchPriority={fetchPriority} width={width} height={height} onError={() => setSrc("")} /> : <div className={`${className} news-image-fallback`} aria-label="Gambar berita tidak tersedia"><FaRegNewspaper aria-hidden="true" /></div>;
}

function Home() {
  const [newsList, setNewsList] = useState([]);
  const [trendingNews, setTrendingNews] = useState([]);
  const [status, setStatus] = useState("loading");
  const [trendingStatus, setTrendingStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();
    const loadHomepageData = async () => {
      try {
        const [latestResponse, trendingResponse] = await Promise.all([
          fetch(`${config.API_BASE_URL}/api/news/news`, { signal: controller.signal }),
          fetch(`${config.API_BASE_URL}/api/news/news/trending?period=week&limit=5`, { signal: controller.signal }),
        ]);
        if (!latestResponse.ok) throw new Error("Latest news request failed");
        const latestData = await latestResponse.json();
        setNewsList(Array.isArray(latestData) ? latestData : []);
        setStatus("success");
        if (!trendingResponse.ok) { setTrendingStatus("error"); return; }
        const trendingData = await trendingResponse.json();
        setTrendingNews(Array.isArray(trendingData.data) ? trendingData.data : []);
        setTrendingStatus("success");
      } catch (error) {
        if (error.name === "AbortError") return;
        setStatus("error");
        setTrendingStatus("error");
      }
    };
    const timer = setTimeout(loadHomepageData, 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const featuredNews = newsList[0];
  const latestNews = newsList.slice(1, 7);
  const categoryNews = useMemo(() => categoryOrder.map((category) => ({ category, news: newsList.filter((news) => news.category === category).slice(0, 3) })).filter((group) => group.news.length > 0).slice(0, 3), [newsList]);

  return (
    <div className="home-page">
      <main>

        {status === "loading" && <div aria-busy="true"><HomeSkeleton /></div>}
        {status === "error" && <section className="home-container home-state home-state-error" role="alert"><p>Berita belum dapat dimuat. Coba lagi beberapa saat.</p></section>}
        {status === "success" && newsList.length === 0 && <section className="home-container home-state"><p>Belum ada berita yang dapat ditampilkan.</p></section>}
        {status === "success" && featuredNews && <>
          <section className="home-container featured-section" aria-labelledby="featured-heading"><SectionHeader eyebrow="Sorotan utama" title="Berita pilihan redaksi" /><Link to={`/news/${featuredNews.id}`} className="featured-story"><div className="featured-image-wrap"><ImageWithFallback news={featuredNews} className="featured-image" loading="eager" fetchPriority="high" width={1200} height={675} /></div><div className="featured-copy"><NewsMeta news={featuredNews} /><h2 id="featured-heading">{featuredNews.title}</h2>{featuredNews.summary && <p>{featuredNews.summary}</p>}<span className="read-more">Baca berita <FaArrowRight aria-hidden="true" /></span></div></Link></section>
          <section className="home-container trending-section" aria-labelledby="trending-heading"><SectionHeader eyebrow="Perhatian pembaca" title="Trending minggu ini" />{trendingStatus === "loading" && <p className="section-message">Memuat berita populer...</p>}{trendingStatus === "error" && <p className="section-message">Berita populer belum tersedia.</p>}{trendingStatus === "success" && trendingNews.length === 0 && <p className="section-message">Belum ada berita trending minggu ini.</p>}{trendingNews.length > 0 && <div className="trending-grid">{trendingNews.map((news, index) => <Link to={`/news/${news.id}`} className="trending-story" key={news.id}><span className="trending-number">{String(index + 1).padStart(2, "0")}</span><div className="trending-story-body"><NewsMeta news={news} /><h3>{news.title}</h3></div>{news.image && <ImageWithFallback news={news} className="trending-image" width={400} height={225} />}</Link>)}</div>}</section>
          <section className="home-container latest-section" aria-labelledby="latest-heading"><SectionHeader eyebrow="Pembaruan terbaru" title="Berita terkini" />{latestNews.length === 0 ? <p className="section-message">Belum ada berita terbaru lainnya.</p> : <div className="latest-grid" id="latest-heading">{latestNews.map((news) => <Link to={`/news/${news.id}`} className="latest-card" key={news.id}><ImageWithFallback news={news} className="latest-image" width={640} height={360} /><div className="latest-card-body"><NewsMeta news={news} /><h3>{news.title}</h3>{news.summary && <p>{news.summary}</p>}</div></Link>)}</div>}</section>
          {categoryNews.length > 0 && <section className="home-container category-section" aria-labelledby="category-heading"><SectionHeader eyebrow="Dari berbagai kanal" title="Berita berdasarkan kategori" /><div className="category-grid" id="category-heading">{categoryNews.map(({ category, news }) => <div className="category-column" key={category}><div className="category-column-header"><h3>{category}</h3><Link to={`/kategori/${category.toLowerCase()}`} aria-label={`Lihat berita ${category}`}><FaArrowRight aria-hidden="true" /></Link></div>{news.map((item) => <Link to={`/news/${item.id}`} className="category-story" key={item.id}><span className="category-story-time"><FaClock aria-hidden="true" /> {formatDate(item.time || item.date)}</span><h4>{item.title}</h4></Link>)}</div>)}</div></section>}
        </>}
      </main>
    </div>
  );
}

export default Home;
