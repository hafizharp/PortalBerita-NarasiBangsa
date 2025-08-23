const express = require('express');
const router = express.Router();
const pool = require('../db');

// Tambah komentar untuk berita
router.post('/news/:newsId', async (req, res) => {
  const { newsId } = req.params;
  const { username, comment } = req.body;

  if (!username || !comment) {
    return res.status(400).json({ error: 'Username dan komentar harus diisi' });
  }

  try {
    await pool.query(
      'INSERT INTO comments (username, comment, news_id) VALUES (?, ?, ?)',
      [username, comment, newsId]
    );
    res.status(201).json({ message: 'Komentar berhasil ditambahkan' });
  } catch (err) {
    console.error('Error adding comment:', err);
    res.status(500).json({ error: 'Gagal menambahkan komentar' });
  }
});

// Ambil komentar untuk berita tertentu
router.get('/news/:newsId', async (req, res) => {
  const { newsId } = req.params;

  try {
    const [results] = await pool.query(
      'SELECT id, username, comment, created_at FROM comments WHERE news_id = ? ORDER BY created_at DESC',
      [newsId]
    );
    res.json(results);
  } catch (err) {
    console.error('Error fetching comments:', err);
    res.status(500).json({ error: 'Gagal mengambil komentar' });
  }
});

module.exports = router;
