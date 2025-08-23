const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../db"); // Import pool koneksi

// Register Endpoint
router.post("/register", async (req, res) => {
  const { name, email, password, phoneNumber, birthDate } = req.body;

  if (!name || !email || !password || !phoneNumber || !birthDate) {
    return res.status(400).json({ error: "Semua field wajib diisi" });
  }

  try {
    // Cek apakah username sudah ada
    const [usernameResults] = await db.query("SELECT * FROM users WHERE username = ?", [name]);

    if (usernameResults.length > 0) {
      return res.status(400).json({ error: "Username sudah terpakai" });
    }

    // Cek apakah email sudah ada
    const [emailResults] = await db.query("SELECT * FROM users WHERE email = ?", [email]);

    if (emailResults.length > 0) {
      return res.status(400).json({ error: "Email sudah terdaftar" });
    }

    // Enkripsi password
    const hash = await bcrypt.hash(password, 10);

    // Insert new user data
    await db.query(
      "INSERT INTO users (username, email, password, phone_number, birth_date) VALUES (?, ?, ?, ?, ?)",
      [name, email, hash, phoneNumber, birthDate]
    );

    res.status(201).json({ message: "User registered successfully" });

  } catch (err) {
    console.error("Error in registration:", err);
    res.status(500).json({ error: "Gagal membuat akun" });
  }
});

// Login Endpoint
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const [results] = await db.query("SELECT * FROM users WHERE email = ?", [email]);

    if (results.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({ error: "Invalid password" });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.json({
      message: "Login successful",
      token,
      userId: user.id,
      username: user.username,
      role: user.role,
      profileImage: user.profile_image,
    });

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
