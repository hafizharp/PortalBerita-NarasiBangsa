import React from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

const Guard = ({ children, roles }) => (
  <ProtectedRoute allowedRoles={roles}>{children}</ProtectedRoute>
);

// Mengimpor halaman
import Home from "./pages/Home";
import NewsDetail from "./pages/DetailPage/NewsDetail";
import Login from "./pages/Login";
import Register from "./pages/Register"; // Mengimpor halaman Register
import Teknologi from "./pages/Teknologi";
import Olahraga from "./pages/Olahraga";
import Otomotif from "./pages/Otomotif"; // Mengubah nama menjadi Otomotif
import Politik from "./pages/Politik"; // Mengubah nama menjadi Politik
import Hiburan from "./pages/Hiburan";
import Kesehatan from "./pages/Kesehatan"; // Mengubah nama menjadi Kesehatan
import Ekonomi from "./pages/Ekonomi"; // Mengubah nama menjadi Ekonomi
import Bookmark from "./pages/Bookmark"; // Mengubah nama menjadi Bookmark
import Profile from "./pages/profile"; 

//halaman admin
import Dashboard from "./pages/admin/Dashboard";
import Users from "./pages/admin/Users";
import Articles from "./pages/admin/Articles";
import AdminProfile from "./pages/admin/AdminProfile";

// Mengimpor halaman author
import CreateArticle from "./pages/author/CreateArticle";
import MyArticles from "./pages/author/MyArticles";
import AuthorProfile from "./pages/author/AuthorProfile";
import EditArticle from "./pages/author/EditArticle";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/news/:id" element={<NewsDetail />} />
      <Route path="/author/news/:id" element={<NewsDetail />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} /> {/* Menambahkan rute untuk Register */}
      <Route path="/kategori/teknologi" element={<Teknologi />} />
      <Route path="/kategori/olahraga" element={<Olahraga />} />
      <Route path="/kategori/otomotif" element={<Otomotif />} />
      <Route path="/kategori/politik" element={<Politik />} />
      <Route path="/kategori/hiburan" element={<Hiburan />} />
      <Route path="/kategori/kesehatan" element={<Kesehatan />} />
      <Route path="/kategori/ekonomi" element={<Ekonomi />} />
      <Route path="/profile" element={<Guard><Profile /></Guard>} />
      <Route path="/bookmarks" element={<Guard><Bookmark /></Guard>} />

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
  );
}

export default App;

console.log("App rendered");
