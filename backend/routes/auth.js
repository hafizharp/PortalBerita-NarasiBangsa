const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../db"); // Import pool koneksi
const { validateEmail, validatePhone, validateDate } = require("../utils/security");

const MAX_USERNAME_LENGTH = 50;
const MAX_PASSWORD_LENGTH = 128;

function validateRegistration({ name, email, password, phoneNumber, birthDate }) {
  return (
    typeof name === "string" && name.trim().length >= 1 && name.trim().length <= MAX_USERNAME_LENGTH &&
    validateEmail(email) &&
    typeof password === "string" && password.length >= 8 && password.length <= MAX_PASSWORD_LENGTH &&
    validatePhone(phoneNumber) &&
    validateDate(birthDate)
  );
}

function validateLogin({ email, password }) {
  return validateEmail(email) && typeof password === "string" && password.length > 0 && password.length <= MAX_PASSWORD_LENGTH;
}

// Register Endpoint
router.post("/register", async (req, res) => {
  const { name, email, password, phoneNumber, birthDate } = req.body || {};

  if (!validateRegistration({ name, email, password, phoneNumber, birthDate })) {
    return res.status(400).json({ error: "Data registrasi tidak valid" });
  }

  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPhone = typeof phoneNumber === "string" ? phoneNumber.trim() : phoneNumber;

  try {
    // Cek apakah username sudah ada
    const [usernameResults] = await db.query("SELECT * FROM users WHERE username = ?", [normalizedName]);

    if (usernameResults.length > 0) {
      return res.status(400).json({ error: "Username sudah terpakai" });
    }

    // Cek apakah email sudah ada
    const [emailResults] = await db.query("SELECT * FROM users WHERE email = ?", [normalizedEmail]);

    if (emailResults.length > 0) {
      return res.status(400).json({ error: "Email sudah terdaftar" });
    }

    // Enkripsi password
    const hash = await bcrypt.hash(password, 10);

    // Insert new user data
    await db.query(
      "INSERT INTO users (username, email, password, phone_number, birth_date) VALUES (?, ?, ?, ?, ?)",
      [normalizedName, normalizedEmail, hash, normalizedPhone, birthDate]
    );

    res.status(201).json({ message: "User registered successfully" });

  } catch (err) {
    console.error("Error in registration:", err.code || err.name || "InternalError");
    res.status(500).json({ error: "Gagal membuat akun" });
  }
});

// Login Endpoint
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (!validateLogin({ email, password })) {
    return res.status(400).json({ error: "Invalid login request" });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const [results] = await db.query("SELECT * FROM users WHERE email = ?", [normalizedEmail]);

    if (results.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({ error: "Invalid password" });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "1d" });

    res.json({
      message: "Login successful",
      token,
      userId: user.id,
      username: user.username,
      role: user.role,
      profileImage: user.profile_image,
    });

  } catch (err) {
    console.error("Login error:", err.code || err.name || "InternalError");
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
