const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const pool = require("../db"); // ganti db => pool

// GET profile by token
router.get("/", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer "))
    return res.status(401).json({ message: "Unauthorized" });

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const [results] = await pool.query(
      "SELECT id, username, email, profile_image, phone_number, birth_date, created_at FROM users WHERE id = ?",
      [decoded.id]
    );

    if (results.length === 0)
      return res.status(404).json({ message: "User not found" });

    res.json(results[0]);
  } catch (error) {
    console.error("JWT verification error:", error);
    res.status(401).json({ message: "Invalid token" });
  }
});

// GET profile by userId
router.get("/:userId", async (req, res) => {
  const userId = req.params.userId; // perbaiki req.params.id => req.params.userId

  try {
    const [rows] = await pool.query(
      "SELECT username, email, phone_number AS phoneNumber, birth_date AS birthDate, profile_image AS profileImage FROM users WHERE id = ?",
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT update profile
router.put("/", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const { username, email, phone_number, birth_date, profile_image } = req.body;

    // Update data di database
    await pool.query(
      `UPDATE users 
       SET username = ?, email = ?, phone_number = ?, birth_date = ?, profile_image = ? 
       WHERE id = ?`,
      [username, email, phone_number, birth_date, profile_image, decoded.id]
    );

    res.json({ message: "Profile updated successfully" });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
