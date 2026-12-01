import "../styles/Skeleton.css";

function Skeleton({ className = "" }) {
  return <span className={`skeleton ${className}`} aria-hidden="true" />;
}

export function HomeSkeleton() {
  return (
    <div className="home-skeleton" aria-label="Memuat berita terbaru">
      <section className="home-container featured-section skeleton-section">
        <div className="skeleton-section-heading"><Skeleton className="skeleton-line skeleton-line-short" /><Skeleton className="skeleton-line skeleton-line-heading" /></div>
        <div className="featured-story skeleton-featured-story">
          <Skeleton className="skeleton-featured-image" />
          <div className="skeleton-copy"><Skeleton className="skeleton-line skeleton-line-meta" /><Skeleton className="skeleton-line skeleton-line-title" /><Skeleton className="skeleton-line skeleton-line-title skeleton-line-title-short" /><Skeleton className="skeleton-line skeleton-line-body" /><Skeleton className="skeleton-line skeleton-line-body skeleton-line-body-short" /></div>
        </div>
      </section>
      <section className="home-container trending-section skeleton-section"><SkeletonSectionHeading /><div className="skeleton-trending-list">{[1, 2, 3].map((item) => <div className="skeleton-trending" key={item}><Skeleton className="skeleton-number" /><div><Skeleton className="skeleton-line skeleton-line-meta" /><Skeleton className="skeleton-line skeleton-line-card-title" /></div><Skeleton className="skeleton-trending-image" /></div>)}</div></section>
      <section className="home-container latest-section skeleton-section"><SkeletonSectionHeading /><div className="latest-grid">{[1, 2, 3].map((item) => <SkeletonCard key={item} />)}</div></section>
      <section className="home-container category-section skeleton-section"><SkeletonSectionHeading /><div className="category-grid">{[1, 2, 3].map((item) => <div className="skeleton-category" key={item}><Skeleton className="skeleton-line skeleton-line-category" />{[1, 2, 3].map((story) => <div key={story}><Skeleton className="skeleton-line skeleton-line-meta" /><Skeleton className="skeleton-line skeleton-line-card-title" /></div>)}</div>)}</div></section>
    </div>
  );
}

export function CategorySkeleton() {
  return <div className="category-skeleton" aria-label="Memuat berita kategori"><section className="category-container category-featured skeleton-section"><Skeleton className="skeleton-line skeleton-line-short" /><div className="category-featured-story"><Skeleton className="skeleton-category-featured-image" /><div className="skeleton-copy"><Skeleton className="skeleton-line skeleton-line-meta" /><Skeleton className="skeleton-line skeleton-line-title" /><Skeleton className="skeleton-line skeleton-line-title skeleton-line-title-short" /><Skeleton className="skeleton-line skeleton-line-body" /><Skeleton className="skeleton-line skeleton-line-body skeleton-line-body-short" /></div></div></section><section className="category-container category-latest skeleton-section"><SkeletonSectionHeading /><div className="category-grid">{[1, 2, 3].map((item) => <SkeletonCard key={item} category />)}</div></section></div>;
}

export function SearchSkeleton() {
  return <div className="search-skeleton" aria-label="Memuat hasil pencarian">{[1, 2, 3].map((item) => <div className="search-result-card skeleton-search-card" key={item}><Skeleton className="skeleton-search-image" /><div><Skeleton className="skeleton-line skeleton-line-meta" /><Skeleton className="skeleton-line skeleton-line-card-title" /><Skeleton className="skeleton-line skeleton-line-body" /></div></div>)}</div>;
}

export function DetailSkeleton() {
  return <article className="news-skeleton" aria-label="Memuat berita"><Skeleton className="skeleton-line skeleton-line-short" /><Skeleton className="skeleton-line skeleton-detail-eyebrow" /><Skeleton className="skeleton-line skeleton-detail-title" /><Skeleton className="skeleton-line skeleton-detail-title skeleton-detail-title-short" /><Skeleton className="skeleton-line skeleton-detail-meta" /><Skeleton className="skeleton-detail-image" /><div className="skeleton-detail-reading"><Skeleton className="skeleton-line skeleton-line-body" /><Skeleton className="skeleton-line skeleton-line-body" /><Skeleton className="skeleton-line skeleton-line-body skeleton-line-body-short" /></div><Skeleton className="skeleton-detail-actions" /></article>;
}

export function RelatedSkeleton() {
  return <section className="related-news related-skeleton" aria-label="Memuat berita terkait"><div className="related-news-head"><Skeleton className="skeleton-line skeleton-line-heading" /><Skeleton className="skeleton-line skeleton-line-short" /></div><div className="related-news-grid">{[1, 2, 3].map((item) => <div className="related-card" key={item}><Skeleton className="skeleton-related-image" /><div className="skeleton-card-body"><Skeleton className="skeleton-line skeleton-line-meta" /><Skeleton className="skeleton-line skeleton-line-card-title" /></div></div>)}</div></section>;
}

function SkeletonSectionHeading() {
  return <div className="skeleton-section-heading"><Skeleton className="skeleton-line skeleton-line-short" /><Skeleton className="skeleton-line skeleton-line-heading" /></div>;
}

function SkeletonCard({ category = false }) {
  return <div className={category ? "category-card skeleton-card" : "latest-card skeleton-card"}><Skeleton className={category ? "skeleton-category-card-image" : "skeleton-card-image"} /><div className="skeleton-card-body"><Skeleton className="skeleton-line skeleton-line-meta" /><Skeleton className="skeleton-line skeleton-line-card-title" /><Skeleton className="skeleton-line skeleton-line-body" /></div></div>;
}
