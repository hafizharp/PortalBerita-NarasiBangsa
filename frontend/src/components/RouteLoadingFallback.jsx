import "../styles/RouteLoadingFallback.css";

function RouteLoadingFallback() {
  return (
    <main className="route-loading" aria-busy="true" aria-label="Memuat halaman">
      <span className="route-loading-line route-loading-line-short" aria-hidden="true" />
      <span className="route-loading-line route-loading-line-title" aria-hidden="true" />
      <span className="route-loading-line route-loading-line-body" aria-hidden="true" />
      <span className="route-loading-line route-loading-line-body route-loading-line-body-short" aria-hidden="true" />
    </main>
  );
}

export default RouteLoadingFallback;
