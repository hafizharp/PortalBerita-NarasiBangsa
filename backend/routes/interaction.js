const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwt = require('jsonwebtoken');
const { authenticateJWT } = require('../middleware/auth');
const { safeErrorContext } = require('../utils/security');

function authenticateViewJWT(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next();
  }

  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (!decoded || !decoded.id) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    req.user = { id: decoded.id };
    return next();
  } catch (error) {
    console.error('JWT verification error:', safeErrorContext(error));
    return res.status(401).json({ message: 'Invalid token' });
  }
}

async function ensureNewsExists(newsId) {
  if (!/^\d+$/.test(String(newsId)) || Number(newsId) < 1) return false;
  const [rows] = await pool.query(
    "SELECT id FROM news WHERE id = ? AND status = 'published'",
    [newsId]
  );
  return rows.length > 0;
}

// ✅ Get detail berita lengkap (dengan total likes & views)
router.get('/news/:news_id', async (req, res) => {
  const { news_id } = req.params;

  try {
    const [[news]] = await pool.query(`
      SELECT n.*, 
        (SELECT COUNT(*) FROM likes WHERE news_id = ?) AS likes,
        (SELECT COUNT(*) FROM views WHERE news_id = ?) AS views
      FROM news n
      WHERE n.id = ? AND n.status = 'published'
    `, [news_id, news_id, news_id]);

    if (!news) {
      return res.status(404).json({ message: 'Berita tidak ditemukan' });
    }

    res.json(news);
  } catch (err) {
    console.error('❌ Error fetching news:', safeErrorContext(err));
    res.status(500).json({ message: 'Gagal mengambil berita' });
  }
});

// ✅ Cek apakah user sudah like
router.get(['/news/:news_id/likes', '/news/:news_id/likes/:user_id'], authenticateJWT, async (req, res) => {
  const { news_id } = req.params;

  if (req.params.user_id && String(req.params.user_id) !== String(req.user.id)) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  try {
    if (!(await ensureNewsExists(news_id))) {
      return res.status(404).json({ message: 'Berita tidak ditemukan' });
    }

    const [rows] = await pool.query(
      `SELECT id FROM likes WHERE news_id = ? AND user_id = ?`,
      [news_id, req.user.id]
    );

    return res.json({ liked: rows.length > 0 });
  } catch (err) {
    console.error('❌ Error checking like:', safeErrorContext(err));
    return res.status(500).json({ message: 'Gagal cek like' });
  }
});

// ✅ Toggle like (LIKE / UNLIKE)
router.post('/news/:news_id/like', authenticateJWT, async (req, res) => {
  const { news_id } = req.params;
  let connection = null;
  let transactionStarted = false;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    const [newsRows] = await connection.query(
      "SELECT id FROM news WHERE id = ? AND status = 'published' FOR UPDATE",
      [news_id]
    );
    if (newsRows.length === 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(404).json({ message: 'Berita tidak ditemukan' });
    }

    const [existing] = await connection.query(
      `SELECT id FROM likes WHERE news_id = ? AND user_id = ? FOR UPDATE`,
      [news_id, req.user.id]
    );

    if (existing.length > 0) {
      await connection.query(
        `DELETE FROM likes WHERE news_id = ? AND user_id = ?`,
        [news_id, req.user.id]
      );
    } else {
      await connection.query(
        `INSERT INTO likes (news_id, user_id) VALUES (?, ?)`,
        [news_id, req.user.id]
      );
    }

    const [[{ count }]] = await connection.query(
      `SELECT COUNT(*) AS count FROM likes WHERE news_id = ?`,
      [news_id]
    );
    await connection.commit();
    transactionStarted = false;

    return res.json({ success: true, liked: existing.length === 0, likes: count });
  } catch (err) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackErr) {
        console.error('❌ Error rolling back like transaction:', safeErrorContext(rollbackErr));
      }
    }
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Like already exists' });
    }
    console.error('❌ Error toggling like:', safeErrorContext(err));
    return res.status(500).json({ message: 'Gagal toggle like' });
  } finally {
    if (connection) connection.release();
  }
});

// ✅ Cek apakah user sudah bookmark
router.get(['/news/:news_id/bookmarks', '/news/:news_id/bookmarks/:user_id'], authenticateJWT, async (req, res) => {
  const { news_id } = req.params;

  if (req.params.user_id && String(req.params.user_id) !== String(req.user.id)) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  try {
    if (!(await ensureNewsExists(news_id))) {
      return res.status(404).json({ message: 'Berita tidak ditemukan' });
    }

    const [rows] = await pool.query(
      `SELECT id FROM bookmarks WHERE news_id = ? AND user_id = ?`,
      [news_id, req.user.id]
    );

    return res.json({ bookmarked: rows.length > 0 });
  } catch (err) {
    console.error('❌ Error checking bookmark:', safeErrorContext(err));
    return res.status(500).json({ message: 'Gagal cek bookmark' });
  }
});

// ✅ Toggle bookmark (BOOKMARK / UNBOOKMARK)
router.post('/news/:news_id/bookmark', authenticateJWT, async (req, res) => {
  const { news_id } = req.params;
  let connection = null;
  let transactionStarted = false;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    const [newsRows] = await connection.query(
      "SELECT id FROM news WHERE id = ? AND status = 'published' FOR UPDATE",
      [news_id]
    );
    if (newsRows.length === 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(404).json({ message: 'Berita tidak ditemukan' });
    }
    const [existing] = await connection.query(
      `SELECT id FROM bookmarks WHERE news_id = ? AND user_id = ? FOR UPDATE`,
      [news_id, req.user.id]
    );

    if (existing.length > 0) {
      await connection.query(
        `DELETE FROM bookmarks WHERE news_id = ? AND user_id = ?`,
        [news_id, req.user.id]
      );
    } else {
      await connection.query(
        `INSERT INTO bookmarks (news_id, user_id) VALUES (?, ?)`,
        [news_id, req.user.id]
      );
    }

    await connection.commit();
    transactionStarted = false;
    return res.json({ success: true, bookmarked: existing.length === 0 });
  } catch (err) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackErr) {
        console.error('❌ Error rolling back bookmark transaction:', safeErrorContext(rollbackErr));
      }
    }
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Bookmark already exists' });
    }
    console.error('❌ Error toggling bookmark:', safeErrorContext(err));
    return res.status(500).json({ message: 'Gagal toggle bookmark' });
  } finally {
    if (connection) connection.release();
  }
});

// ✅ Ambil semua berita yang dibookmark oleh user tertentu
router.get(['/bookmarks', '/bookmarks/:user_id'], authenticateJWT, async (req, res) => {
  if (req.params.user_id && String(req.params.user_id) !== String(req.user.id)) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  try {
    const [rows] = await pool.query(`
      SELECT n.*
      FROM bookmarks b
      JOIN news n ON b.news_id = n.id
      WHERE b.user_id = ? AND n.status = 'published'
      ORDER BY b.id DESC
    `, [req.user.id]);

    return res.json(rows);
  } catch (err) {
    console.error('❌ Error fetching bookmarks list:', safeErrorContext(err));
    return res.status(500).json({ message: 'Gagal mengambil daftar bookmark' });
  }
});

/// Tambah view jika belum melihat (user login) atau langsung simpan (anonim)
router.post('/news/:news_id/view', authenticateViewJWT, async (req, res) => {
  const { news_id } = req.params;
  const userId = req.user?.id ?? null;
  let connection = null;
  let transactionStarted = false;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    const [newsRows] = await connection.query(
      "SELECT id FROM news WHERE id = ? AND status = 'published' FOR UPDATE",
      [news_id]
    );
    if (newsRows.length === 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(404).json({ message: 'Berita tidak ditemukan' });
    }

    if (userId !== null) {
      const [existing] = await connection.query(
        `SELECT id FROM views WHERE news_id = ? AND user_id = ? FOR UPDATE`,
        [news_id, userId]
      );

      if (existing.length === 0) {
        await connection.query(
          `INSERT INTO views (news_id, user_id) VALUES (?, ?)`,
          [news_id, userId]
        );
        await connection.commit();
        transactionStarted = false;
        return res.json({ message: "View untuk user berhasil ditambahkan." });
      }

      await connection.commit();
      transactionStarted = false;
      return res.json({ message: "User sudah menonton berita ini." });
    }

    const [existingAnon] = await connection.query(
      `SELECT id FROM views WHERE news_id = ? AND user_id IS NULL FOR UPDATE`,
      [news_id]
    );

    if (existingAnon.length === 0) {
      await connection.query(
        `INSERT INTO views (news_id, user_id) VALUES (?, NULL)`,
        [news_id]
      );
      await connection.commit();
      transactionStarted = false;
      return res.json({ message: "View untuk user anonim berhasil ditambahkan." });
    }

    await connection.commit();
    transactionStarted = false;
    return res.json({ message: "View untuk user anonim sudah ada." });
  } catch (err) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackErr) {
        console.error('❌ Error rolling back view transaction:', safeErrorContext(rollbackErr));
      }
    }
    console.error('❌ Error adding view:', safeErrorContext(err));
    return res.status(500).json({ message: 'Gagal tambah view' });
  } finally {
    if (connection) connection.release();
  }
});


module.exports = router;
