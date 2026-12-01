import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { FaArrowRight, FaRegNewspaper } from "react-icons/fa";
import config from "../config";
import { CategorySkeleton } from "../components/Skeleton";
import "../styles/CategoryPage.css";

const categories = [
  {
    slug: "teknologi",
    label: "Teknologi",
    description: "Perkembangan perangkat, kecerdasan artifisial, dan inovasi yang mengubah cara kita bekerja.",
  },
  {
    slug: "olahraga",
    label: "Olahraga",
    description: "Pertandingan, atlet, dan cerita di balik lapangan dari dalam maupun luar negeri.",
  },
  {
    slug: "ekonomi",
    label: "Ekonomi",
    description: "Pergerakan pasar, kebijakan fiskal, dan dampaknya bagi kehidupan sehari-hari.",
  },
  {
    slug: "otomotif",
    label: "Otomotif",
    description: "Kendaraan, teknologi berkendara, dan dinamika industri otomotif terkini.",
  },
  {
    slug: "kesehatan",
    label: "Kesehatan",
    description: "Informasi medis, gaya hidup sehat, dan temuan yang memengaruhi kesehatan publik.",
  },
  {
    slug: "politik",
    label: "Politik",
    description: "Kebijakan publik, dinamika pemerintahan, dan suara dari ruang pengambilan keputusan.",
  },
  {
    slug: "hiburan",
    label: "Hiburan",
    description: "Film, musik, dan budaya populer yang sedang diperbincangkan.",
  },
];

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

function NewsImage({ news, className = "", loading = "lazy", fetchPriority = "auto", width = 640, height = 360 }) {
  const [src, setSrc] = useState(getImageUrl(news.image));
  if (!src) {
    return (
      <div className={`${className} category-image-fallback`} aria-label="Gambar berita tidak tersedia">
        <FaRegNewspaper aria-hidden="true" />
        <span>Gambar tidak tersedia</span>
      </div>
    );
  }
  return <img src={src} alt={news.title} className={className} loading={loading} decoding="async" fetchPriority={fetchPriority} width={width} height={height} onError={() => setSrc("")} />;
}

function NewsMeta({ news }) {
  return (
    <div className="category-meta">
      <span>{news.category || "Berita"}</span>
      <time dateTime={news.time}>{formatDate(news.time)}</time>
    </div>
  );
}

function CategoryPage() {
  const { pathname } = useLocation();
  const slug = pathname.split("/").filter(Boolean)[1] || "";
  const category = categories.find((item) => item.slug === slug);

  const [newsList, setNewsList] = useState([]);
  const [status, setStatus] = useState("loading");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!category) {
      setStatus("notfound");
      return undefined;
    }

    const controller = new AbortController();
    setStatus("loading");

    const loadCategoryNews = async () => {
      try {
        const response = await fetch(
          `${config.API_BASE_URL}/api/news/category/${encodeURIComponent(category.label)}`,
          { signal: controller.signal }
        );
        if (!response.ok) throw new Error("Category request failed");
        const data = await response.json();
        setNewsList(Array.isArray(data) ? data : []);
        setStatus("success");
      } catch (error) {
        if (error.name === "AbortError") return;
        setNewsList([]);
        setStatus("error");
      }
    };

    const timer = setTimeout(loadCategoryNews, 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [category, reloadKey]);

  const featuredNews = newsList[0];
  const remainingNews = newsList.slice(1);

  return (
    <div className="category-page">
      <main>
        <header className="category-container category-header">
          <p className="category-kicker">Kategori berita</p>
          <h1>{category ? category.label : "Kategori tidak ditemukan"}</h1>
          <p className="category-description">
            {category
              ? category.description
              : "Alamat kategori ini tidak tersedia. Silakan pilih kategori lain di bawah."}
          </p>
          <nav className="category-nav" aria-label="Navigasi kategori">
            {categories.map((item) => (
              <NavLink
                key={item.slug}
                to={`/kategori/${item.slug}`}
                className={({ isActive }) => `category-nav-link ${isActive ? "is-active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        {status === "loading" && <div aria-busy="true"><CategorySkeleton /></div>}

        {status === "error" && (
          <section className="category-container category-state category-state-error" role="alert">
            <h2>Berita kategori belum dapat dimuat</h2>
            <p>Terjadi kendala saat mengambil berita. Silakan coba lagi.</p>
            <button type="button" className="category-retry" onClick={() => setReloadKey((key) => key + 1)}>
              Coba lagi
            </button>
          </section>
        )}

        {status === "notfound" && (
          <section className="category-container category-state">
            <h2>Kategori tidak ditemukan</h2>
            <p>Gunakan navigasi kategori di atas atau kembali ke beranda untuk mulai membaca.</p>
            <Link className="category-retry" to="/">
              Kembali ke beranda
            </Link>
          </section>
        )}

        {status === "success" && newsList.length === 0 && (
          <section className="category-container category-state">
            <h2>Belum ada berita dalam kategori ini</h2>
            <p>Redaksi belum menerbitkan berita pada kategori {category.label}. Silakan periksa kategori lain.</p>
          </section>
        )}

        {status === "success" && featuredNews && (
          <>
            <section className="category-container category-featured" aria-labelledby="category-featured-heading">
              <p className="category-eyebrow">Sorotan kategori</p>
              <Link to={`/news/${featuredNews.id}`} className="category-featured-story">
                <div className="category-featured-media">
                  <NewsImage news={featuredNews} className="category-featured-image" loading="eager" fetchPriority="high" width={1200} height={675} />
                </div>
                <div className="category-featured-copy">
                  <NewsMeta news={featuredNews} />
                  <h2 id="category-featured-heading">{featuredNews.title}</h2>
                  {featuredNews.summary && <p className="category-featured-summary">{featuredNews.summary}</p>}
                  <span className="category-read-more">
                    Baca berita <FaArrowRight aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </section>

            <section className="category-container category-latest" aria-labelledby="category-latest-heading">
              <div className="category-section-head">
                <h2 id="category-latest-heading">{remainingNews.length > 0 ? "Berita lainnya" : "Berita kategori"}</h2>
                <span className="category-count">{newsList.length} berita</span>
              </div>
              {remainingNews.length === 0 ? (
                <p className="category-note">Baru satu berita yang tersedia pada kategori ini.</p>
              ) : (
                <div className="category-grid">
                  {remainingNews.map((news) => (
                    <Link to={`/news/${news.id}`} className="category-card" key={news.id}>
                      <div className="category-card-media">
                        <NewsImage news={news} className="category-card-image" width={640} height={360} />
                      </div>
                      <div className="category-card-body">
                        <NewsMeta news={news} />
                        <h3>{news.title}</h3>
                        {news.summary && <p>{news.summary}</p>}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default CategoryPage;
