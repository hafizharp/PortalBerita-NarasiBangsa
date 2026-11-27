const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateJWT } = require('../middleware/auth');
const { safeErrorContext } = require('../utils/security');
const MAX_COMMENT_LENGTH = 1000;

async function ensureNewsExists(newsId) {
  if (!/^\d+$/.test(String(newsId)) || Number(newsId) < 1) return false;
  const [rows] = await pool.query(
    "SELECT id FROM news WHERE id = ? AND status = 'published'",
    [newsId]
  );
  return rows.length > 0;
}

// Tambah komentar untuk berita
router.post('/news/:newsId', authenticateJWT, async (req, res) => {
  const { newsId } = req.params;
  const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
  let connection = null;
  let transactionStarted = false;

  if (!comment || comment.length > MAX_COMMENT_LENGTH) {
    return res.status(400).json({ error: 'Komentar tidak valid' });
  }

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    const [newsRows] = await connection.query(
      "SELECT id FROM news WHERE id = ? AND status = 'published' FOR UPDATE",
      [newsId]
    );
    if (newsRows.length === 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(404).json({ error: 'Berita tidak ditemukan' });
    }

    const [users] = await connection.query(
      'SELECT username FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }

    await connection.query(
      'INSERT INTO comments (username, comment, news_id) VALUES (?, ?, ?)',
      [users[0].username, comment, newsId]
    );
    await connection.commit();
    transactionStarted = false;
    return res.status(201).json({ message: 'Komentar berhasil ditambahkan' });
  } catch (err) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackErr) {
        console.error('Error rolling back comment transaction:', safeErrorContext(rollbackErr));
      }
    }
    console.error('Error adding comment:', safeErrorContext(err));
    return res.status(500).json({ error: 'Gagal menambahkan komentar' });
  } finally {
    if (connection) connection.release();
  }
});

// Ambil komentar untuk berita tertentu
router.get('/news/:newsId', async (req, res) => {
  const { newsId } = req.params;

  try {
    if (!(await ensureNewsExists(newsId))) {
      return res.status(404).json({ error: 'Berita tidak ditemukan' });
    }

    const [results] = await pool.query(
      'SELECT id, username, comment, created_at FROM comments WHERE news_id = ? ORDER BY created_at DESC',
      [newsId]
    );
    res.json(results);
  } catch (err) {
    console.error('Error fetching comments:', safeErrorContext(err));
    res.status(500).json({ error: 'Gagal mengambil komentar' });
  }
});

module.exports = router;
