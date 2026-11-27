require("dotenv").config();
const express = require("express");
const path = require("path");
const app = express();

const allowedOrigins = new Set(
  ["http://localhost:5173", "http://127.0.0.1:5173", process.env.FRONTEND_ORIGIN]
    .filter(Boolean)
);

// Middlewares
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && !allowedOrigins.has(origin)) {
    return res.status(403).json({ message: "Origin not allowed" });
  }
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
  }
  if (req.method === "OPTIONS") {
    if (origin && !allowedOrigins.has(origin)) {
      return res.status(403).json({ message: "Origin not allowed" });
    }
    return res.sendStatus(204);
  }
  next();
});
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'; base-uri 'none'");
  next();
});
app.use(express.json({ limit: "100kb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads"), {
  dotfiles: "deny",
  index: false,
  fallthrough: false,
  setHeaders(res) {
    res.setHeader("Content-Disposition", "inline");
    res.setHeader("X-Content-Type-Options", "nosniff");
  },
}));

app.use((req, res, next) => {
  req.on("aborted", () => {});
  next();
});

// Modular route imports
const newsRoutes = require("./routes/news");
const authRoutes = require("./routes/auth");
const commentRoutes = require("./routes/comment");
const profileRoutes = require("./routes/profile");
const interactionRoutes = require("./routes/interaction");
const authorRoutes = require("./routes/author");
const adminRoutes = require("./routes/admin");
const { authenticateJWT, requireRole } = require("./middleware/auth");

// Register routes
app.use("/api/news", newsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/author", authenticateJWT, requireRole("author"), authorRoutes);
app.use("/api/admin", authenticateJWT, requireRole("admin"), adminRoutes);

// Interaction routes (likes, views, etc.)
app.use("/api", interactionRoutes); // ✅ Pakai prefix /api agar /news/:id/like dll tetap valid

app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = Number.isInteger(error.status) ? error.status :
    error.code === "LIMIT_FILE_SIZE" ? 413 : 500;
  if (status >= 500) {
    console.error("Request failed:", error.code || error.name || "InternalError");
  }
  return res.status(status).json({
    message: status === 413 ? "Uploaded file is too large" :
      status === 400 ? "Invalid request" : "Internal server error",
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
