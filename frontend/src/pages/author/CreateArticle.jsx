import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthorSidebar from "./AuthorSidebar";
import config from "../../config";

function CreateBerita() {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    image: null,
    category: "",
    imagePreview: null,
  });

  const navigate = useNavigate();

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      image: null,
      category: "",
      imagePreview: null,
    });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      const file = e.target.files[0];
      setFormData({
        ...formData,
        image: file,
        imagePreview: URL.createObjectURL(file),
      });
    }
  };

  const submitArticle = async (status) => {
    const formDataToSend = new FormData();
    formDataToSend.append("title", formData.title);
    formDataToSend.append("summary", formData.description);
    formDataToSend.append("category", formData.category);
    formDataToSend.append("status", status);
    formDataToSend.append("image", formData.image);

    try {
      const response = await fetch(`${config.API_BASE_URL}/api/author/author/news`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formDataToSend,
      });

      if (!response.ok) throw new Error("Failed to save article");

      alert(
        status === "draft"
          ? "✅ Article saved as Draft!"
          : "✅ Article submitted for Approval!"
      );

      resetForm(); // reset data form
      navigate("/author/create", { replace: true }); // reload halaman agar siap input baru
    } catch (error) {
      console.error("❌ Error:", error);
      alert("Failed to save article.");
    }
  };

  // Styles
  const mainContainerStyle = {
    display: "flex",
    minHeight: "100vh",
    backgroundColor: "#f8fafc",
  };
  const contentStyle = {
    flex: 1,
    padding: "32px",
    maxWidth: "1200px",
    margin: "0 auto",
  };
  const formContainerStyle = {
    backgroundColor: "#ffffff",
    padding: "32px",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  };
  const formTitleStyle = {
    fontSize: "20px",
    fontWeight: "600",
    color: "#000000",
    marginBottom: "24px",
    borderBottom: "1px solid #e2e8f0",
    paddingBottom: "12px",
  };
  const inputGroupStyle = { marginBottom: "24px" };
  const labelStyle = {
    display: "block",
    marginBottom: "8px",
    fontWeight: "500",
    color: "#000000",
    fontSize: "14px",
  };
  const inputStyle = {
    width: "100%",
    padding: "14px 16px",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    fontSize: "16px",
    backgroundColor: "#ffffff",
    color: "#000000",
  };
  const fileUploadStyle = {
    border: "2px dashed #cbd5e1",
    borderRadius: "8px",
    padding: "40px 20px",
    textAlign: "center",
    backgroundColor: "#ffffff",
    marginBottom: "12px",
    color: "#000000",
  };
  const fileInputStyle = { display: "none" };
  const fileLabelStyle = {
    display: "inline-block",
    padding: "12px 24px",
    backgroundColor: "#3b82f6",
    color: "#ffffff",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500",
    marginTop: "10px",
  };
  const textareaStyle = {
    ...inputStyle,
    minHeight: "300px",
    resize: "vertical",
    fontFamily: "Times New Roman",
  };
  const buttonContainerStyle = {
    display: "flex",
    gap: "16px",
    marginTop: "32px",
  };
  const primaryButtonStyle = {
    padding: "14px 28px",
    backgroundColor: "#3b82f6",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "500",
    cursor: "pointer",
  };
  const secondaryButtonStyle = {
    ...primaryButtonStyle,
    backgroundColor: "#ffffff",
    color: "#3b82f6",
    border: "1px solid #e2e8f0",
  };

  return (
    <div style={mainContainerStyle}>
      <AuthorSidebar />

      <div style={contentStyle}>
        <div style={formContainerStyle}>
          <h3 style={formTitleStyle}>Create New Article</h3>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitArticle("pending");
            }}
          >
            <div style={inputGroupStyle}>
              <label style={labelStyle}>Article Title</label>
              <input
                type="text"
                name="title"
                placeholder="Enter article title..."
                style={inputStyle}
                value={formData.title}
                onChange={handleChange}
                maxLength="50"
                required
              />
            </div>

            <div style={inputGroupStyle}>
              <label style={labelStyle}>Featured Image</label>
              <div style={fileUploadStyle}>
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
                      }}
                    />
                    <p>{formData.image.name}</p>
                  </div>
                ) : (
                  <p>Drop your image here or click to browse</p>
                )}
                <input
                  type="file"
                  id="image-upload"
                  style={fileInputStyle}
                  onChange={handleFileChange}
                  accept="image/*"
                />
                <label htmlFor="image-upload" style={fileLabelStyle}>
                  Choose File
                </label>
              </div>
            </div>

            <div style={inputGroupStyle}>
              <label style={labelStyle}>Category</label>
              <select
                name="category"
                style={inputStyle}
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

            <div style={inputGroupStyle}>
              <label style={labelStyle}>Summary</label>
              <textarea
                name="description"
                placeholder="Write your article content here..."
                style={textareaStyle}
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            <div style={buttonContainerStyle}>
              <button type="submit" style={primaryButtonStyle}>
                Submit for Approval
              </button>
              <button
                type="button"
                style={secondaryButtonStyle}
                onClick={() => submitArticle("draft")}
              >
                Save as Draft
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateBerita;
