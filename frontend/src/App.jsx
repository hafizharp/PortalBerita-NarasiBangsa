import React, { Component, lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicLayout from "./layouts/PublicLayout";
import RouteLoadingFallback from "./components/RouteLoadingFallback";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

const NewsDetail = lazy(() => import("./pages/DetailPage/NewsDetail"));
const SearchResults = lazy(() => import("./pages/SearchResults"));
const Teknologi = lazy(() => import("./pages/Teknologi"));
const Olahraga = lazy(() => import("./pages/Olahraga"));
const Otomotif = lazy(() => import("./pages/Otomotif"));
const Politik = lazy(() => import("./pages/Politik"));
const Hiburan = lazy(() => import("./pages/Hiburan"));
const Kesehatan = lazy(() => import("./pages/Kesehatan"));
const Ekonomi = lazy(() => import("./pages/Ekonomi"));
const Bookmark = lazy(() => import("./pages/Bookmark"));
const Profile = lazy(() => import("./pages/profile"));

const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const Users = lazy(() => import("./pages/admin/Users"));
const Articles = lazy(() => import("./pages/admin/Articles"));
const AdminProfile = lazy(() => import("./pages/admin/AdminProfile"));

const CreateArticle = lazy(() => import("./pages/author/CreateArticle"));
const MyArticles = lazy(() => import("./pages/author/MyArticles"));
const AuthorProfile = lazy(() => import("./pages/author/AuthorProfile"));
const EditArticle = lazy(() => import("./pages/author/EditArticle"));

const Guard = ({ children, roles }) => (
  <ProtectedRoute allowedRoles={roles}>{children}</ProtectedRoute>
);

class RouteChunkErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main role="alert" style={{ padding: "4rem 1.5rem", textAlign: "center" }}>
          <h1>Halaman belum dapat dimuat</h1>
          <p>Periksa koneksi internet, lalu muat ulang halaman.</p>
          <button type="button" onClick={() => window.location.reload()}>
            Muat ulang
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}

function App() {
  return (
    <RouteChunkErrorBoundary>
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/news/:id" element={<NewsDetail />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/kategori/teknologi" element={<Teknologi />} />
        <Route path="/kategori/olahraga" element={<Olahraga />} />
        <Route path="/kategori/otomotif" element={<Otomotif />} />
        <Route path="/kategori/politik" element={<Politik />} />
        <Route path="/kategori/hiburan" element={<Hiburan />} />
        <Route path="/kategori/kesehatan" element={<Kesehatan />} />
        <Route path="/kategori/ekonomi" element={<Ekonomi />} />
        <Route path="/profile" element={<Guard><Profile /></Guard>} />
        <Route path="/bookmarks" element={<Guard><Bookmark /></Guard>} />
      </Route>
      <Route path="/author/news/:id" element={<Guard roles={["author"]}><NewsDetail /></Guard>} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} /> {/* Menambahkan rute untuk Register */}

      {/* Rute untuk Admin */}
      <Route path="/admin/dashboard" element={<Guard roles={["admin"]}><Dashboard /></Guard>} />
      <Route path="/admin/users" element={<Guard roles={["admin"]}><Users /></Guard>} />
      <Route path="/admin/articles" element={<Guard roles={["admin"]}><Articles /></Guard>} />
      <Route path="/admin/profile" element={<Guard roles={["admin"]}><AdminProfile /></Guard>} />
      
      {/* Rute untuk Author */}
      <Route path="/author/create" element={<Guard roles={["author"]}><CreateArticle /></Guard>} />
      <Route path="/author/myarticles" element={<Guard roles={["author"]}><MyArticles /></Guard>} />
      <Route path="/author/profile" element={<Guard roles={["author"]}><AuthorProfile /></Guard>} />
      <Route path="/author/edit/:id" element={<Guard roles={["author"]}><EditArticle /></Guard>} />
      {/* Tambahkan rute lain sesuai kebutuhan */}
        </Routes>
      </Suspense>
    </RouteChunkErrorBoundary>
  );
}

export default App;
