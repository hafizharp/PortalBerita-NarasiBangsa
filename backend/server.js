require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Modular route imports
const newsRoutes = require("./routes/news");
const authRoutes = require("./routes/auth");
const commentRoutes = require("./routes/comment");
const profileRoutes = require("./routes/profile");
const interactionRoutes = require("./routes/interaction");
const authorRoutes = require("./routes/author");
const adminRoutes = require("./routes/admin");

// Register routes
app.use("/api/news", newsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/author", authorRoutes);
app.use("/api/admin", adminRoutes);

// Interaction routes (likes, views, etc.)
app.use("/api", interactionRoutes); // ✅ Pakai prefix /api agar /news/:id/like dll tetap valid

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
