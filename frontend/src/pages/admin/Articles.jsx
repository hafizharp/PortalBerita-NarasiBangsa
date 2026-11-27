import React, { useState, useEffect, useMemo } from "react";
import Sidebar from "./AdminSidebar";
import config from "../../config";
import {
  FiSearch,
  FiFileText,
  FiEye,
  FiEdit,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
  FiThumbsUp,
  FiMessageSquare,
} from "react-icons/fi";

const API_BASE = `${config.API_BASE_URL}/api/admin`;

const Articles = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  const authHeaders = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);
  const [articles, setArticles] = useState([]);
  const [articleStats, setArticleStats] = useState({
    totalArticles: 0,
    pendingApproval: 0,
    publishedToday: 0,
    totalViews: 0,
  });
  const [editingArticleId, setEditingArticleId] = useState(null);
  const [editingCategory, setEditingCategory] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua Kategori");

  const articlesPerPage = 10;

  const categories = [
    "Semua Kategori",
    "Teknologi",
    "Kesehatan",
    "Politik",
    "Hiburan",
    "Otomotif",
    "Olahraga",
    "Ekonomi",
  ];

  // 🔹 Fetch data articles & stats dari backend
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const res = await fetch(`${API_BASE}/articles`, {
          headers: authHeaders,
        });
        const data = await res.json();
        if (data.success) {
          setArticles(data.data);
        }
      } catch (err) {
        console.error("Gagal fetch articles:", err);
      }
    };

    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_BASE}/articles/stats`, {
          headers: authHeaders,
        });
        const data = await res.json();
        if (data.success) {
          setArticleStats(data.stats);
        }
      } catch (err) {
        console.error("Gagal fetch stats:", err);
      }
    };

    fetchArticles();
    fetchStats();
  }, [authHeaders]);

  // 🔹 Delete article ke backend
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this article?")) return;
    try {
      const res = await fetch(`${API_BASE}/articles/${id}`, {
        method: "DELETE",
                headers: authHeaders,
              });
      const data = await res.json();
      if (data.success) {
        setArticles((prev) => prev.filter((a) => a.id !== id));
      }
    } catch (err) {
      console.error("Gagal hapus artikel:", err);
    }
  };

  // 🔹 Edit kategori artikel
  const handleEdit = (id) => {
    setEditingArticleId(id);
    const article = articles.find((a) => a.id === id);
    setEditingCategory(article?.category || "");
  };

  const handleCategoryChange = async (id, newCategory) => {
    try {
      const res = await fetch(`${API_BASE}/articles/${id}/category`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({ category: newCategory }),
      });
      const data = await res.json();
      if (data.success) {
        setArticles((prev) =>
          prev.map((a) =>
            a.id === id ? { ...a, category: newCategory } : a
          )
        );
        setEditingArticleId(null);
      }
    } catch (err) {
      console.error("Gagal update kategori:", err);
    }
  };

  // 🔹 Update status artikel (Approve / Reject)
  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/articles/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setArticles((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
        );
      }
    } catch (err) {
      console.error("Gagal update status:", err);
    }
  };

  // 🔹 Filter data
  const filtered = articles.filter((a) => {
    if (activeTab === "pending" && a.status.toLowerCase() !== "pending")
      return false;
    if (
      categoryFilter &&
      categoryFilter !== "Semua Kategori" &&
      a.category !== categoryFilter
    )
      return false;
    if (
      searchQuery &&
      !`${a.title} ${a.author}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    )
      return false;
    return true;
  });

  const getTopPerformingArticles = () => {
    return [...articles]
      .sort((a, b) => {
        const parseMetric = (s) => {
          if (!s) return 0;
          if (typeof s === "number") return s;
          if (s.includes("K")) return parseFloat(s.replace("K", "")) * 1000;
          return parseInt(s.replace(/,/g, ""), 10) || 0;
        };
        const la = parseMetric(a.likes);
        const lb = parseMetric(b.likes);
        if (lb !== la) return lb - la;
        return b.comments - a.comments;
      })
      .slice(0, 5);
  };

  const filteredArticles =
    activeTab === "top" ? getTopPerformingArticles() : filtered;

  // 🔹 Pagination logic
  const totalPages = Math.max(
    1,
    Math.ceil(filteredArticles.length / articlesPerPage)
  );
  const startIndex = (currentPage - 1) * articlesPerPage;
  const endIndex = startIndex + articlesPerPage;
  const paginatedArticles = filteredArticles.slice(startIndex, endIndex);

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  // GRID templates
  const normalTemplate =
    "3fr 1fr 1fr 120px 100px 120px 160px"; // article, category, author, status, views, date, actions
  const topTemplate =
    "3fr 1fr 1fr 120px 100px 80px 100px 120px 160px"; // article, category, author, status, views, likes, comments, date, actions
  const gridTemplate = activeTab === "top" ? topTemplate : normalTemplate;

  // Styles
  const pageWrapper = { display: "flex" };
  const mainArea = {
    marginLeft: "256px",
    padding: "2rem",
    width: "calc(100% - 256px)",
  };
  const titleStyle = {
    fontSize: "1.5rem",
    fontWeight: 600,
    marginBottom: ".5rem",
    color: "#1F2937",
  };
  const subtitleStyle = { color: "#6B7280", marginBottom: "2rem" };

  const searchBoxWrap = {
    position: "relative",
    minWidth: 220,
    maxWidth: 420,
    width: 320,
  };
  const searchIconStyle = {
    position: "absolute",
    left: 12,
    top: "50%",
    transform: "translateY(-50%)",
    color: "#9CA3AF",
    pointerEvents: "none",
  };
  const searchInputStyle = {
    width: "100%",
    padding: "10px 12px 10px 40px",
    borderRadius: 8,
    border: "1px solid #D1D5DB",
    fontSize: 14,
    backgroundColor: "#F9FAFB",
    color: "#1F2937",
    boxSizing: "border-box",
  };
  const selectStyle = {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #D1D5DB",
    fontSize: 14,
    backgroundColor: "#FFFFFF",
    color: "#1F2937",
    appearance: "none",
    backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233B82F6' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'/%3e%3c/svg%3e")`,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 10px center",
    backgroundSize: "16px",
  };

  const cardStyle = {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    overflow: "hidden",
  };
  const headerGridStyle = {
    padding: "16px 24px",
    borderBottom: "1px solid #E5E7EB",
    display: "grid",
    gridTemplateColumns: gridTemplate,
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    gap: 12,
  };
  const rowGridStyle = {
    padding: "16px 24px",
    borderBottom: "1px solid #E5E7EB",
    display: "grid",
    gridTemplateColumns: gridTemplate,
    alignItems: "center",
    gap: 12,
  };

  const smallCellCenter = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#6B7280",
    fontSize: 14,
  };

  const btnBase = {
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid #D1D5DB",
    fontSize: 14,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    transition: "background-color 0.2s ease",
  };

  return (
    <div style={pageWrapper}>
      <Sidebar />
      <div style={mainArea}>
        <h1 style={titleStyle}>Articles Management</h1>
        <p style={subtitleStyle}>
          Manage all articles, approvals, and content moderation
        </p>

        {/* Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4,1fr)",
            gap: "1rem",
            marginBottom: "1.5rem",
          }}
        >
          <StatCard
            icon={<FiFileText size={20} color="#3B82F6" />}
            title="Total Articles"
            value={articleStats.totalArticles.toLocaleString()}
            color="#3B82F6"
          />
          <StatCard
            icon={<FiFileText size={20} color="#F59E0B" />}
            title="Pending Approval"
            value={articleStats.pendingApproval}
            color="#F59E0B"
          />
          <StatCard
            icon={<FiFileText size={20} color="#10B981" />}
            title="Published"
            value={articleStats.publishedToday}
            color="#10B981"
          />
          <StatCard
            icon={<FiEye size={20} color="#8B5CF6" />}
            title="Total Views"
            value={articleStats.totalViews}
            color="#8B5CF6"
          />
        </div>

        {/* Search & Filter */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "1.25rem",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", gap: 12 }}>
            <TabButton
              active={activeTab === "all"}
              onClick={() => {
                setActiveTab("all");
                setCurrentPage(1);
              }}
            >
              All Articles
            </TabButton>
            <TabButton
              active={activeTab === "pending"}
              onClick={() => {
                setActiveTab("pending");
                setCurrentPage(1);
              }}
            >
              Pending Approval
            </TabButton>
            <TabButton
              active={activeTab === "top"}
              onClick={() => {
                setActiveTab("top");
                setCurrentPage(1);
              }}
            >
              Top Performing
            </TabButton>
          </div>

          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={searchBoxWrap}>
              <FiSearch style={searchIconStyle} />
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                style={searchInputStyle}
                aria-label="Search articles"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={selectStyle}
            >
              {categories.map((c) => (
                <option value={c} key={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Articles List */}
        <div style={cardStyle}>
          {/* header */}
          <div style={headerGridStyle}>
            <div style={{ fontWeight: 600, color: "#374151" }}>ARTICLE</div>
            <div style={{ fontWeight: 600, color: "#374151" }}>CATEGORY</div>
            <div style={{ fontWeight: 600, color: "#374151" }}>AUTHOR</div>
            <div style={{ fontWeight: 600, color: "#374151" }}>STATUS</div>
            <div style={{ fontWeight: 600, color: "#374151" }}>VIEWS</div>
            {activeTab === "top" && (
              <div style={{ fontWeight: 600, color: "#374151" }}>LIKES</div>
            )}
            {activeTab === "top" && (
              <div style={{ fontWeight: 600, color: "#374151" }}>COMMENTS</div>
            )}
            <div style={{ fontWeight: 600, color: "#374151" }}>DATE</div>
            <div style={{ fontWeight: 600, color: "#374151" }}>ACTIONS</div>
          </div>

          {/* rows */}
          <div style={{ maxHeight: 600, overflowY: "auto" }}>
            {paginatedArticles.map((article) => (
              <div key={article.id} style={rowGridStyle}>
                <div>
                  <div style={{ fontWeight: 500, color: "#1F2937" }}>
                    {article.title}
                  </div>
                </div>

                <div>
                  {editingArticleId === article.id ? (
                    <select
                      value={editingCategory}
                      onChange={(e) => setEditingCategory(e.target.value)}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "6px",
                        border: "1px solid #3B82F6",
                        fontSize: 14,
                        backgroundColor: "#FFFFFF",
                        color: "#1F2937",
                        minWidth: 120,
                        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                        appearance: "none",
                      }}
                    >
                      {categories
                        .filter((c) => c !== "Semua Kategori")
                        .map((cat) => (
                          <option value={cat} key={cat}>
                            {cat}
                          </option>
                        ))}
                    </select>
                  ) : (
                    <CategoryBadge category={article.category} />
                  )}
                </div>

                <div style={{ color: "#6B7280", fontSize: 14 }}>
                  {article.author}
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <StatusBadge status={article.status} />
                </div>

                <div style={smallCellCenter}>{article.views}</div>

                {activeTab === "top" && (
                  <div
                    style={{
                      color: "#6B7280",
                      fontSize: 14,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <FiThumbsUp size={14} />
                    {article.likes}
                  </div>
                )}
                {activeTab === "top" && (
                  <div
                    style={{
                      color: "#6B7280",
                      fontSize: 14,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <FiMessageSquare size={14} />
                    {article.comments}
                  </div>
                )}

                <div style={{ color: "#6B7280", fontSize: 14 }}>
                  {article.date}
                </div>

                <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                  {article.status.toLowerCase() === "pending" ? (
                    <>
                      <button
                        onClick={() => handleStatusChange(article.id, "Published")}
                        style={{
                          ...btnBase,
                          backgroundColor: "#10B981",
                          color: "white",
                          borderColor: "#10B981",
                        }}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleStatusChange(article.id, "Rejected")}
                        style={{
                          ...btnBase,
                          backgroundColor: "#FEE2E2",
                          color: "#DC2626",
                          borderColor: "#FEE2E2",
                        }}
                      >
                        Reject
                      </button>
                    </>
                  ) : editingArticleId === article.id ? (
                    <>
                      <button
                        onClick={() =>
                          handleCategoryChange(article.id, editingCategory)
                        }
                        style={{
                          ...btnBase,
                          backgroundColor: "#3B82F6",
                          color: "white",
                          borderColor: "#3B82F6",
                        }}
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingArticleId(null)}
                        style={{
                          ...btnBase,
                          backgroundColor: "#FFFFFF",
                          borderColor: "#D1D5DB",
                          color: "#1F2937",
                        }}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleEdit(article.id)}
                        style={{
                          ...btnBase,
                          backgroundColor: "#FFFFFF",
                          color: "#3B82F6",
                        }}
                      >
                        <FiEdit size={16} /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(article.id)}
                        style={{
                          ...btnBase,
                          backgroundColor: "#FEE2E2",
                          color: "#DC2626",
                          borderColor: "#FEE2E2",
                        }}
                      >
                        <FiTrash2 size={16} /> Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* pagination */}
          <div
            style={{
              padding: "16px 24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderTop: "1px solid #E5E7EB",
              backgroundColor: "#F9FAFB",
            }}
          >
            <div style={{ color: "#6B7280", fontSize: 14 }}>
              Showing {startIndex + 1} -{" "}
              {Math.min(endIndex, filteredArticles.length)} of{" "}
              {filteredArticles.length} articles
            </div>

            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                style={{
                  ...btnBase,
                  backgroundColor: "#FFFFFF",
                  borderColor: "#D1D5DB",
                  color: currentPage === 1 ? "#9CA3AF" : "#1F2937",
                  cursor: currentPage === 1 ? "not-allowed" : "pointer",
                }}
              >
                <FiChevronLeft size={16} /> Previous
              </button>

              {pageNumbers.map((number) => (
                <button
                  key={number}
                  onClick={() => setCurrentPage(number)}
                  style={{
                    padding: "8px 12px",
                    borderRadius: 6,
                    border: "1px solid #D1D5DB",
                    backgroundColor:
                      currentPage === number ? "#3B82F6" : "#FFFFFF",
                    color: currentPage === number ? "#FFFFFF" : "#1F2937",
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  {number}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                style={{
                  ...btnBase,
                  backgroundColor: "#FFFFFF",
                  borderColor: "#D1D5DB",
                  color: currentPage === totalPages ? "#9CA3AF" : "#1F2937",
                  cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                }}
              >
                Next <FiChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Reusable components
const TabButton = ({ children, active, onClick }) => (
  <button
    onClick={onClick}
    style={{
      padding: "8px 16px",
      borderRadius: 6,
      border: "1px solid",
      backgroundColor: active ? "#EFF6FF" : "transparent",
      borderColor: active ? "#3B82F6" : "#D1D5DB",
      color: active ? "#3B82F6" : "#6B7280",
      fontSize: 14,
      fontWeight: 500,
      cursor: "pointer",
    }}
  >
    {children}
  </button>
);

const StatusBadge = ({ status }) => {
  const config = {
    Published: { color: "#D1FAE5", textColor: "#065F46" },
    Pending: { color: "#FEF3C7", textColor: "#92400E" },
    Draft: { color: "#E5E7EB", textColor: "#1F2937" },
    Rejected: { color: "#FEE2E2", textColor: "#DC2626" },
  };
  const key = status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <span
      style={{
        padding: "6px 12px",
        borderRadius: 16,
        fontSize: 14,
        fontWeight: 500,
        backgroundColor: config[key]?.color || "#E5E7EB",
        color: config[key]?.textColor || "#1F2937",
      }}
    >
      {key}
    </span>
  );
};

const CategoryBadge = ({ category }) => {
  const config = {
    Teknologi: { color: "#DBEAFE", textColor: "#1D4ED8" },
    Kesehatan: { color: "#D1FAE5", textColor: "#047857" },
    Politik: { color: "#FCE7F3", textColor: "#9D174D" },
    Hiburan: { color: "#ECFDF5", textColor: "#047857" },
    Otomotif: { color: "#FEF3C7", textColor: "#92400E" },
    Olahraga: { color: "#E5E7EB", textColor: "#1F2937" },
    Ekonomi: { color: "#F0FDFA", textColor: "#0F766E" },
  };
  return (
    <span
      style={{
        padding: "6px 12px",
        borderRadius: 16,
        fontSize: 14,
        fontWeight: 500,
        backgroundColor: config[category]?.color || "#E5E7EB",
        color: config[category]?.textColor || "#1F2937",
      }}
    >
      {category}
    </span>
  );
};

const StatCard = ({ icon, title, value, color }) => (
  <div
    style={{
      backgroundColor: "#FFFFFF",
      padding: 20,
      borderRadius: 12,
      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      borderLeft: `4px solid ${color}`,
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        marginBottom: 12,
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 8,
          backgroundColor: `${color}10`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </div>
      <div style={{ fontSize: 14, color: "#6B7280" }}>{title}</div>
    </div>
    <div style={{ fontSize: 24, fontWeight: 600, color: "#1F2937" }}>
      {value}
    </div>
  </div>
);

export default Articles;
