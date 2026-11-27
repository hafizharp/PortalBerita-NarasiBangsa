const jwt = require("jsonwebtoken");
const pool = require("../db");
const { safeErrorContext } = require("../utils/security");

const ALLOWED_ROLES = new Set(["admin", "editor", "author", "user"]);

function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (!decoded || !decoded.id) {
      return res.status(401).json({ message: "Invalid token" });
    }

    req.user = { id: decoded.id };
    return next();
  } catch (error) {
    console.error("JWT verification error:", error.name || "TokenError");
    return res.status(401).json({ message: "Invalid token" });
  }
}

function requireRole(...roles) {
  const allowedRoles = roles.filter((role) => ALLOWED_ROLES.has(role));

  return async (req, res, next) => {
    if (!req.user || allowedRoles.length === 0) {
      return res.status(403).json({ message: "Forbidden" });
    }

    try {
      const [rows] = await pool.query(
        "SELECT role FROM users WHERE id = ?",
        [req.user.id]
      );

      if (rows.length === 0 || !allowedRoles.includes(rows[0].role)) {
        return res.status(403).json({ message: "Forbidden" });
      }

      req.user.role = rows[0].role;
      return next();
    } catch (error) {
      console.error("Role authorization error:", safeErrorContext(error));
      return res.status(500).json({ message: "Server error" });
    }
  };
}

module.exports = { authenticateJWT, requireRole, ALLOWED_ROLES };
