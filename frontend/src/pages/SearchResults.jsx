import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import config from "../config";
import { SearchSkeleton } from "../components/Skeleton";
import "../styles/SearchResults.css";

function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() || "";
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState(query ? "loading" : "empty");

  useEffect(() => {
    if (!query) {
      setResults([]);
      setStatus("empty");
      return undefined;
    }

    const controller = new AbortController();
    setStatus("loading");

    const search = () => {
      fetch(`${config.API_BASE_URL}/api/news/news/search?q=${encodeURIComponent(query)}`, {
        signal: controller.signal,
      })
        .then((response) => response.json().then((data) => ({ response, data })))
        .then(({ response, data }) => {
          if (!response.ok && response.status !== 404) throw new Error("Search request failed");
          setResults(Array.isArray(data) ? data : []);
          setStatus("success");
        })
        .catch((error) => {
          if (error.name !== "AbortError") {
            console.error("Gagal mencari berita:", error);
            setStatus("error");
          }
        });
    };
    const timer = setTimeout(search, 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <div className="search-page">
      <main className="search-page-main">
        <p className="search-page-kicker">Hasil pencarian</p>
        <h1>Berita untuk “{query}”</h1>

        {status === "loading" && <div aria-busy="true"><SearchSkeleton /></div>}
        {status === "error" && <p className="search-page-message">Hasil pencarian gagal dimuat.</p>}
        {status === "empty" && <p className="search-page-message">Masukkan kata kunci untuk mencari berita.</p>}
        {status === "success" && results.length === 0 && (
          <p className="search-page-message">Tidak ada berita yang cocok.</p>
        )}

        {status === "success" && results.length > 0 && (
          <div className="search-results-list">
            {results.map((news) => (
              <Link to={`/news/${news.id}`} className="search-result-card" key={news.id}>
                {news.image && <img src={news.image} alt="" loading="lazy" decoding="async" width={320} height={220} />}
                <div>
                  <p className="search-result-category">{news.category}</p>
                  <h2>{news.title}</h2>
                  {news.summary && <p>{news.summary}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default SearchResults;
