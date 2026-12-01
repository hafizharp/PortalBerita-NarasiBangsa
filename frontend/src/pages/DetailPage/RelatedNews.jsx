import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaRegNewspaper } from "react-icons/fa";
import config from "../../config";
import { RelatedSkeleton } from "../../components/Skeleton";
import "./styles/RelatedNews.css";

const getImageUrl = (image) => {
  if (typeof image !== "string" || !image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  return `${config.API_BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

function RelatedNews({ newsId, category }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!category) {
      setItems([]);
      setLoading(false);
      return undefined;
    }

    let isActive = true;
    const controller = new AbortController();
    setLoading(true);

    const fetchRelated = async () => {
      try {
        const res = await fetch(
          `${config.API_BASE_URL}/api/news/category/${encodeURIComponent(category)}`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();
        if (!isActive || !Array.isArray(data)) return;

        const related = data
          .filter((item) => String(item.id) !== String(newsId))
          .slice(0, 3);
        setItems(related);
        setLoading(false);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Gagal mengambil berita terkait:", err);
          if (isActive) {
            setItems([]);
            setLoading(false);
          }
        }
      }
    };

    const timer = setTimeout(fetchRelated, 0);
    return () => {
      clearTimeout(timer);
      isActive = false;
      controller.abort();
    };
  }, [category, newsId]);

  if (loading) return <div aria-busy="true"><RelatedSkeleton /></div>;
  if (items.length === 0) return null;

  return (
    <section className="related-news" aria-labelledby="related-news-title">
      <div className="related-news-head">
        <p className="related-news-eyebrow">Kategori {category}</p>
        <h2 id="related-news-title">Berita terkait</h2>
      </div>

      <div className="related-news-grid">
        {items.map((item) => {
          const imageSrc = getImageUrl(item.image);
          return (
            <Link className="related-card" to={`/news/${item.id}`} key={item.id}>
              <span className="related-card-media">
                {imageSrc ? (
                  <img
                    className="related-card-image"
                    src={imageSrc}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    width={640}
                    height={360}
                  />
                ) : (
                  <span className="related-card-fallback">
                    <FaRegNewspaper aria-hidden="true" />
                  </span>
                )}
              </span>
              <span className="related-card-body">
                <span className="related-card-meta">{formatDate(item.time)}</span>
                <span className="related-card-title">{item.title}</span>
                <span className="related-card-link">
                  Baca berita
                  <FaArrowRight aria-hidden="true" />
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default RelatedNews;
