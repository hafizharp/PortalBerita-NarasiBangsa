import React from "react";
import { Routes, Route } from "react-router-dom";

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
      <Route path="/profile" element={<Profile />} />
      <Route path="/bookmarks" element={<Bookmark />} />

      {/* Rute untuk Admin */}
      <Route path="/admin/dashboard" element={<Dashboard />} />
      <Route path="/admin/users" element={<Users />} />
      <Route path="/admin/articles" element={<Articles />} />
      <Route path="/admin/profile" element={<AdminProfile />} />
      
      {/* Rute untuk Author */}
      <Route path="/author/create" element={<CreateArticle />} />
      <Route path="/author/myarticles" element={<MyArticles />} />
      <Route path="/author/profile" element={<AuthorProfile />} />
      <Route path="/author/edit/:id" element={<EditArticle />} />
      {/* Tambahkan rute lain sesuai kebutuhan */}
    </Routes>
  );
}

export default App;

console.log("App rendered");
