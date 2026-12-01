// src/components/author/EditArticle.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AuthorSidebar from "./AuthorSidebar";
import config from "../../config";

export default function EditArticle() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    image: null,
    imagePreview: null,
  });
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;

    const fetchArticle = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${config.API_BASE_URL}/api/author/author/news/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error(`Fetch failed ${res.status}`);

        const json = await res.json();
        const article = json.data || json;

        if (!mounted) return;

        setFormData({
          title: article.title || "",
          description: article.summary || "",
          category: article.category || "",
          image: null,
          imagePreview: article.image
            ? `${config.API_BASE_URL}${article.image}`
            : null,
        });
      } catch (err) {
        console.error("Error fetching article:", err);
        alert("Gagal memuat data artikel.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchArticle();

    return () => {
      mounted = false;
      if (formData.imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(formData.imagePreview);
      }
    };
  }, [id, formData.imagePreview, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (formData.imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(formData.imagePreview);
    }

    const preview = URL.createObjectURL(file);
    setFormData((prev) => ({ ...prev, image: file, imagePreview: preview }));
  };

  const submitUpdate = async (targetStatus) => {
    try {
      setSaving(true);

      const fd = new FormData();
      fd.append("title", formData.title);
      fd.append("summary", formData.description);
      fd.append("category", formData.category);
      fd.append("status", targetStatus);

      if (formData.image) {
        fd.append("image", formData.image);
      }

      const res = await fetch(`${config.API_BASE_URL}/api/author/author/news/${id}/status`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`Update failed ${res.status} ${text}`);
      }

      alert("✅ Artikel berhasil diperbarui!");
      navigate("/author/myarticles");
    } catch (err) {
      console.error("Error updating article:", err);
      alert("Gagal memperbarui artikel.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ padding: 40 }}>Memuat data artikel...</div>;
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#f8fafc" }}>
      <AuthorSidebar />
      <div style={{ flex: 1, padding: "32px", maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ backgroundColor: "#ffffff", padding: "32px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
          <h3 style={{ fontSize: "20px", fontWeight: "600", color: "#000000", marginBottom: "24px", borderBottom: "1px solid #e2e8f0", paddingBottom: "12px" }}>
            Edit Article
          </h3>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitUpdate("pending");
            }}
          >
            {/* Title */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#000", fontSize: "14px" }}>Article Title</label>
              <input
                type="text"
                name="title"
                placeholder="Enter article title..."
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "16px",
                  backgroundColor: "#fff",
                  color: "#000",
                }}
                value={formData.title}
                onChange={handleChange}
                maxLength="120"
                required
              />
            </div>

            {/* Image Upload */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#000", fontSize: "14px" }}>Featured Image</label>
              <div style={{
                border: "2px dashed #cbd5e1",
                borderRadius: "8px",
                padding: "40px 20px",
                textAlign: "center",
                backgroundColor: "#fff",
                marginBottom: "12px",
                color: "#000",
              }}>
                {formData.imagePreview ? (
                  <div>
                    <img
                      src={formData.imagePreview}
                      alt="Image Preview"
                      loading="lazy"
                      decoding="async"
                      width={800}
                      height={450}
                      style={{
                        width: "100%",
                        maxHeight: "200px",
                        objectFit: "cover",
                        borderRadius: 6,
                        marginBottom: 8,
                      }}
                    />
                    <div style={{ color: "#4a5568" }}>
                      {formData.image ? formData.image.name : "Current image"}
                    </div>
                  </div>
                ) : (
                  <p>Drop your image here or click to browse</p>
                )}
                <input
                  type="file"
                  id="image-upload"
                  style={{ display: "none" }}
                  onChange={handleFileChange}
                  accept="image/*"
                />
                <label htmlFor="image-upload" style={{
                  display: "inline-block",
                  padding: "12px 24px",
                  backgroundColor: "#3b82f6",
                  color: "#fff",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "500",
                  marginTop: "10px",
                }}>
                  Choose File
                </label>
              </div>
            </div>

            {/* Category */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#000", fontSize: "14px" }}>Category</label>
              <select
                name="category"
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "16px",
                  backgroundColor: "#fff",
                  color: "#000",
                }}
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select category...</option>
                <option value="Teknologi">Teknologi</option>
                <option value="Olahraga">Olahraga</option>
                <option value="Ekonomi">Ekonomi</option>
                <option value="Kesehatan">Kesehatan</option>
                <option value="Politik">Politik</option>
                <option value="Hiburan">Hiburan</option>
              </select>
            </div>

            {/* Summary */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#000", fontSize: "14px" }}>Summary</label>
              <textarea
                name="description"
                placeholder="Write your article content here..."
                style={{
                  width: "100%",
                  minHeight: "300px",
                  resize: "vertical",
                  padding: "14px 16px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "16px",
                  backgroundColor: "#fff",
                  color: "#000",
                  fontFamily: "Times New Roman",
                }}
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            {/* Buttons */}
            <div style={{ display: "flex", gap: "16px", marginTop: "32px" }}>
              <button
                type="button"
                onClick={() => submitUpdate("draft")}
                style={{
                  padding: "14px 28px",
                  backgroundColor: "#fff",
                  color: "#3b82f6",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "16px",
                  fontWeight: "500",
                  cursor: "pointer",
                }}
                disabled={saving}
              >
                Save as Draft
              </button>
              <button
                type="submit"
                style={{
                  padding: "14px 28px",
                  backgroundColor: "#3b82f6",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "16px",
                  fontWeight: "500",
                  cursor: "pointer",
                }}
                disabled={saving}
              >
                Update & Submit for Approval
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
