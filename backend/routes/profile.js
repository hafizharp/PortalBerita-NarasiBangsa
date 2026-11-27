const express = require("express");
const router = express.Router();
const pool = require("../db");
const { authenticateJWT } = require("../middleware/auth");
const { validateImageUrl, safeErrorContext } = require("../utils/security");

const ALLOWED_FIELDS = new Set([
  "username",
  "email",
  "phone_number",
  "birth_date",
  "profile_image",
]);

function hasUnknownFields(body) {
  return Object.keys(body).some((field) => !ALLOWED_FIELDS.has(field));
}

function validateProfileField(field, value) {
  if (field === "username") {
    return typeof value === "string" && value.trim().length >= 1 && value.trim().length <= 50;
  }

  if (field === "email") {
    return (
      typeof value === "string" &&
      value.length <= 100 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    );
  }

  if (field === "phone_number") {
    return (
      value === null ||
      value === "" ||
      (typeof value === "string" && /^[0-9+()\-\s]{1,15}$/.test(value))
    );
  }

  if (field === "birth_date") {
    if (value === null || value === "") return true;
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return date.toISOString().slice(0, 10) === value;
  }

  if (field === "profile_image") {
    return validateImageUrl(value, { allowData: true });
  }

  return false;
}

router.get("/", authenticateJWT, async (req, res) => {
  try {
    const [results] = await pool.query(
      "SELECT id, username, email, profile_image, phone_number, birth_date, created_at FROM users WHERE id = ?",
      [req.user.id]
    );

    if (results.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json(results[0]);
  } catch (error) {
    console.error("Error fetching private profile:", safeErrorContext(error));
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/:userId", async (req, res) => {
  const { userId } = req.params;
  if (!/^\d+$/.test(userId) || Number(userId) < 1) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT username, profile_image AS profileImage, created_at AS createdAt FROM users WHERE id = ?",
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json(rows[0]);
  } catch (error) {
    console.error("Error fetching public profile:", safeErrorContext(error));
    return res.status(500).json({ message: "Server error" });
  }
});

router.put("/", authenticateJWT, async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};

  if (hasUnknownFields(body)) {
    return res.status(400).json({ message: "Invalid profile field" });
  }

  try {
    const [currentRows] = await pool.query(
      "SELECT username, email, phone_number, birth_date, profile_image FROM users WHERE id = ?",
      [req.user.id]
    );

    if (currentRows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const current = currentRows[0];
    const profile = { ...current, ...body };
    const invalidField = Object.keys(body).find(
      (field) => !validateProfileField(field, profile[field])
    );

    if (invalidField) {
      return res.status(400).json({ message: `Invalid ${invalidField}` });
    }

    const [duplicateRows] = await pool.query(
      "SELECT id FROM users WHERE (username = ? OR email = ?) AND id <> ? LIMIT 1",
      [profile.username.trim(), profile.email, req.user.id]
    );

    if (duplicateRows.length > 0) {
      return res.status(409).json({ message: "Username or email already in use" });
    }

    await pool.query(
      `UPDATE users
       SET username = ?, email = ?, phone_number = ?, birth_date = ?, profile_image = ?
       WHERE id = ?`,
      [
        profile.username.trim(),
        profile.email,
        profile.phone_number || null,
        profile.birth_date || null,
        profile.profile_image || null,
        req.user.id,
      ]
    );

    return res.json({ message: "Profile updated successfully" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Username or email already in use" });
    }

    console.error("Error updating profile:", safeErrorContext(error));
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
