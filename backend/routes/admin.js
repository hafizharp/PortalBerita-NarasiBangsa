const express = require('express');
const router = express.Router();
const pool = require('../db');
const { parsePositiveInt, validateSearchQuery, safeErrorContext } = require('../utils/security');

const ALLOWED_ROLES = ['admin', 'editor', 'author', 'user'];
const ALLOWED_STATUSES = ['draft', 'pending', 'published', 'rejected'];
const VALID_CATEGORIES = new Set(['Teknologi', 'Olahraga', 'Ekonomi', 'Kesehatan', 'Politik', 'Hiburan', 'Otomotif']);

// ✅ Statistik Dashboard
router.get('/stat', async (req, res) => {
  try {
    const [
      [articles],
      [users],
      [views],
      [comments]
    ] = await Promise.all([
      pool.query("SELECT COUNT(*) AS totalArticles FROM news WHERE status='published'"),
      pool.query("SELECT COUNT(*) AS activeUsers FROM users"),
      pool.query("SELECT COUNT(*) AS pageViews FROM views"),
      pool.query("SELECT COUNT(*) AS totalComments FROM comments")
    ]);

    res.json({
      totalArticles: articles[0].totalArticles,
      activeUsers: users[0].activeUsers,
      pageViews: views[0].pageViews,
      totalComments: comments[0].totalComments
    });
  } catch (error) {
    console.error('Admin request failed:', safeErrorContext(error));
    res.status(500).json({ message: 'Error fetching dashboard data' });
  }
});

// ✅ Weekly Readers
router.get('/weekly-readers', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        DAYNAME(created_at) AS day, 
        COUNT(*) AS readers 
      FROM views 
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY day 
      ORDER BY FIELD(day, 'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')
    `);

    res.json(rows);
  } catch (error) {
    console.error('Admin request failed:', safeErrorContext(error));
    res.status(500).json({ message: 'Error fetching weekly readers data' });
  }
});

// ✅ Popular Categories
router.get('/popular-categories', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        IFNULL(category, 'Lainnya') AS name,
        COUNT(*) AS value
      FROM news
      WHERE status='published'
      GROUP BY category
      ORDER BY value DESC
    `);

    res.json(rows);
  } catch (error) {
    console.error('Admin request failed:', safeErrorContext(error));
    res.status(500).json({ message: 'Error fetching popular categories data' });
  }
});

// ✅ GET Users dengan Pagination, Search, dan Filter Role
router.get('/users', async (req, res) => {
  try {
    const { page = '1', limit = '10', role = 'All Roles', search = '' } = req.query;
    const pageNumber = parsePositiveInt(page, 100000);
    const limitNumber = parsePositiveInt(limit, 100);
    const searchQuery = search === '' ? '' : validateSearchQuery(search);
    if (!pageNumber || !limitNumber || (search !== '' && !searchQuery)) {
      return res.status(400).json({ message: 'Invalid pagination or search parameters' });
    }
    const offset = (pageNumber - 1) * limitNumber;

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (role !== 'All Roles') {
      if (!ALLOWED_ROLES.includes(role)) {
        return res.status(400).json({ message: 'Invalid role filter' });
      }
      whereClause += ' AND role = ?';
      params.push(role);
    }

    if (search) {
      whereClause += ' AND (username LIKE ? OR email LIKE ?)';
      params.push(`%${searchQuery}%`, `%${searchQuery}%`);
    }

    // Ambil total users
    const [countResult] = await pool.query(`SELECT COUNT(*) as total FROM users ${whereClause}`, params);
    const total = countResult[0].total;

    // Ambil data user dengan pagination
    const [users] = await pool.query(
      `SELECT id, username, email, role, created_at as createdAt
       FROM users ${whereClause}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limitNumber, offset]
    );

    res.json({ total, users });

  } catch (error) {
    console.error('Error fetching users:', safeErrorContext(error));
    res.status(500).json({ message: 'Error fetching users' });
  }
});

// ✅ Update Role User
router.put('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body || {};

    if (!parsePositiveInt(id) || !role) {
      return res.status(400).json({ message: 'Role is required' });
    }

    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const [result] = await pool.query(
      `UPDATE users SET role = ? WHERE id = ?`,
      [role, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User role updated successfully' });
  } catch (error) {
    console.error('Error updating user:', safeErrorContext(error));
    res.status(500).json({ message: 'Error updating user' });
  }
});

// ✅ Delete User
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(`DELETE FROM users WHERE id = ?`, [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', safeErrorContext(error));
    res.status(500).json({ message: 'Error deleting user' });
  }
});

// GET /api/admin/articles
router.get("/articles", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT n.id, n.title, n.summary AS description, n.category,
             u.username AS author, n.status,
             COALESCE((SELECT COUNT(*) FROM views v WHERE v.news_id = n.id), 0) AS views,
             COALESCE((SELECT COUNT(*) FROM likes l WHERE l.news_id = n.id), 0) AS likes,
             COALESCE((SELECT COUNT(*) FROM comments c WHERE c.news_id = n.id), 0) AS comments,
             DATE_FORMAT(n.time, '%d %b %Y') AS date
      FROM news n
      LEFT JOIN users u ON u.id = n.author_id
      ORDER BY n.time DESC
    `);

    res.json({ success: true, data: rows });
  } catch (err) {
    console.error("Error fetching articles:", safeErrorContext(err));
    res.status(500).json({ message: "Failed to fetch articles" });
  }
});

// PUT /api/admin/articles/:id/category
router.put("/articles/:id/category", async (req, res) => {
  const articleId = parsePositiveInt(req.params.id);
  const { category } = req.body || {};

  if (!articleId) {
    return res.status(400).json({ message: "Invalid article ID" });
  }
  if (typeof category !== "string" || !VALID_CATEGORIES.has(category)) {
    return res.status(400).json({ message: "Invalid category" });
  }

  try {
    const [result] = await pool.query(
      "UPDATE news SET category = ? WHERE id = ?",
      [category, articleId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Article not found" });
    }
    res.json({ success: true, message: "Category updated successfully" });
  } catch (err) {
    console.error("Error updating category:", safeErrorContext(err));
    res.status(500).json({ message: "Failed to update category" });
  }
});

// PUT update status artikel
router.put("/articles/:id/status", async (req, res) => {
  const articleId = parsePositiveInt(req.params.id);
  const { status } = req.body || {};
  if (!articleId) {
    return res.status(400).json({ success: false, message: "Invalid article ID" });
  }
  if (!ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ success: false, message: "Invalid status" });
  }
  try {
    const [result] = await pool.query(
      "UPDATE news SET status = ? WHERE id = ?",
      [status, articleId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Article not found" });
    }
    res.json({ success: true, message: "Status updated successfully" });
  } catch (err) {
    console.error("Error updating status:", safeErrorContext(err));
    res.status(500).json({ success: false, message: "Failed to update status" });
  }
});

// DELETE /api/admin/articles/:id
router.delete("/articles/:id", async (req, res) => {
  const articleId = parsePositiveInt(req.params.id);
  if (!articleId) {
    return res.status(400).json({ success: false, message: "Invalid article ID" });
  }

  let connection = null;
  let transactionStarted = false;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    const [articleRows] = await connection.query(
      "SELECT id FROM news WHERE id = ? FOR UPDATE",
      [articleId]
    );
    if (articleRows.length === 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(404).json({ success: false, message: "Article not found" });
    }

    await connection.query("DELETE FROM views WHERE news_id = ?", [articleId]);
    const [result] = await connection.query("DELETE FROM news WHERE id = ?", [articleId]);
    if (result.affectedRows !== 1) {
      throw new Error("Article deletion affected unexpected row count");
    }

    await connection.commit();
    transactionStarted = false;
    return res.json({ success: true, message: "Article deleted successfully" });
  } catch (err) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackErr) {
        console.error("Error rolling back article deletion:", safeErrorContext(rollbackErr));
      }
    }
    console.error("Error deleting article:", safeErrorContext(err));
    return res.status(500).json({ success: false, message: "Failed to delete article" });
  } finally {
    if (connection) connection.release();
  }
});


// GET /api/admin/articles/stats
router.get("/articles/stats", async (req, res) => {
  try {
    const [[total]] = await pool.query("SELECT COUNT(*) AS total FROM news");
    const [[pending]] = await pool.query("SELECT COUNT(*) AS pending FROM news WHERE status='pending'");
    const [[today]] = await pool.query("SELECT COUNT(*) AS today FROM news WHERE DATE(time) = CURDATE()");
    const [[views]] = await pool.query("SELECT COUNT(*) AS totalViews FROM views");

    res.json({
      success: true,
      stats: {
        totalArticles: total.total,
        pendingApproval: pending.pending,
        publishedToday: today.today,
        totalViews: views.totalViews,
      },
    });
  } catch (err) {
    console.error("Error fetching stats:", safeErrorContext(err));
    res.status(500).json({ message: "Failed to fetch stats" });
  }
});

module.exports = router;
