import express from "express";
import pool from "../db.js"; // koneksi MySQL
import bcrypt from "bcrypt";

const router = express.Router();

/**
 * ✅ Get All Users with Pagination & Filters
 * Query: page, limit, role, search
 */
router.get("/users", async (req, res) => {
  const { page = 1, limit = 10, role, search } = req.query;
  const offset = (page - 1) * limit;

  let whereClause = "WHERE 1=1";
  const params = [];

  if (role && role !== "All Roles") {
    whereClause += " AND role = ?";
    params.push(role);
  }

  if (search) {
    whereClause += " AND (username LIKE ? OR email LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }

  try {
    // Ambil data user sesuai filter
    const [users] = await pool.query(
      `SELECT id, username, email, role, phone_number AS phoneNumber, birth_date AS birthDate, profile_image AS profileImage,
              DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS createdAt
       FROM users ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), parseInt(offset)]
    );

    // Hitung total data
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM users ${whereClause}`, params);

    res.json({ users, total });
  } catch (error) {
    console.error("User request failed:", error.code || error.name || "InternalError");
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

/**
 * ✅ Update User Role & Info
 */
router.put("/users/:id", async (req, res) => {
  const { id } = req.params;
  const { role, phone_number, birth_date, profile_image } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE users SET role = ?, phone_number = ?, birth_date = ?, profile_image = ? WHERE id = ?`,
      [role, phone_number || null, birth_date || null, profile_image || null, id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });

    res.json({ message: "User updated successfully" });
  } catch (error) {
    console.error("User request failed:", error.code || error.name || "InternalError");
    res.status(500).json({ message: "Failed to update user" });
  }
});

/**
 * ✅ Delete User
 */
router.delete("/users/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query("DELETE FROM users WHERE id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("User request failed:", error.code || error.name || "InternalError");
    res.status(500).json({ message: "Failed to delete user" });
  }
});

export default router;
