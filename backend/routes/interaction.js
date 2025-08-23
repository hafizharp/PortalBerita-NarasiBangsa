const express = require('express');
const router = express.Router();
const pool = require('../db');

// ✅ Get detail berita lengkap (dengan total likes & views)
router.get('/news/:news_id', async (req, res) => {
  const { news_id } = req.params;

  try {
    const [[news]] = await pool.query(`
      SELECT n.*, 
        (SELECT COUNT(*) FROM likes WHERE news_id = ?) AS likes,
        (SELECT COUNT(*) FROM views WHERE news_id = ?) AS views
      FROM news n
      WHERE n.id = ?
    `, [news_id, news_id, news_id]);

    if (!news) {
      return res.status(404).json({ message: 'Berita tidak ditemukan' });
    }

    res.json(news);
  } catch (err) {
    console.error('❌ Error fetching news:', err);
    res.status(500).json({ message: 'Gagal mengambil berita' });
  }
});

// ✅ Cek apakah user sudah like
router.get('/news/:news_id/likes/:user_id', async (req, res) => {
  const { news_id, user_id } = req.params;

  try {
    const [rows] = await pool.query(
      `SELECT * FROM likes WHERE news_id = ? AND user_id = ?`,
      [news_id, user_id]
    );

    res.json({ liked: rows.length > 0 });
  } catch (err) {
    console.error('❌ Error checking like:', err);
    res.status(500).json({ message: 'Gagal cek like' });
  }
});

// ✅ Toggle like (LIKE / UNLIKE)
router.post('/news/:news_id/like', async (req, res) => {
  const { news_id } = req.params;
  const { user_id } = req.body;

  try {
    const [existing] = await pool.query(
      `SELECT * FROM likes WHERE news_id = ? AND user_id = ?`,
      [news_id, user_id]
    );

    if (existing.length > 0) {
      await pool.query(
        `DELETE FROM likes WHERE news_id = ? AND user_id = ?`,
        [news_id, user_id]
      );
    } else {
      await pool.query(
        `INSERT INTO likes (news_id, user_id) VALUES (?, ?)`,
        [news_id, user_id]
      );
    }

    const [[{ count }]] = await pool.query(
      `SELECT COUNT(*) AS count FROM likes WHERE news_id = ?`,
      [news_id]
    );

    res.json({ success: true, liked: existing.length === 0, likes: count });
  } catch (err) {
    console.error('❌ Error toggling like:', err);
    res.status(500).json({ message: 'Gagal toggle like' });
  }
});

// ✅ Cek apakah user sudah bookmark
router.get('/news/:news_id/bookmarks/:user_id', async (req, res) => {
  const { news_id, user_id } = req.params;

  try {
    const [rows] = await pool.query(
      `SELECT * FROM bookmarks WHERE news_id = ? AND user_id = ?`,
      [news_id, user_id]
    );

    res.json({ bookmarked: rows.length > 0 });
  } catch (err) {
    console.error('❌ Error checking bookmark:', err);
    res.status(500).json({ message: 'Gagal cek bookmark' });
  }
});

// ✅ Toggle bookmark (BOOKMARK / UNBOOKMARK)
router.post('/news/:news_id/bookmark', async (req, res) => {
  const { news_id } = req.params;
  const { user_id } = req.body;

  try {
    const [existing] = await pool.query(
      `SELECT * FROM bookmarks WHERE news_id = ? AND user_id = ?`,
      [news_id, user_id]
    );

    if (existing.length > 0) {
      await pool.query(
        `DELETE FROM bookmarks WHERE news_id = ? AND user_id = ?`,
        [news_id, user_id]
      );
    } else {
      await pool.query(
        `INSERT INTO bookmarks (news_id, user_id) VALUES (?, ?)`,
        [news_id, user_id]
      );
    }

    res.json({ success: true, bookmarked: existing.length === 0 });
  } catch (err) {
    console.error('❌ Error toggling bookmark:', err);
    res.status(500).json({ message: 'Gagal toggle bookmark' });
  }
});

// ✅ Ambil semua berita yang dibookmark oleh user tertentu
router.get('/bookmarks/:user_id', async (req, res) => {
  const { user_id } = req.params;

  try {
    const [rows] = await pool.query(`
      SELECT n.*
      FROM bookmarks b
      JOIN news n ON b.news_id = n.id
      WHERE b.user_id = ?
      ORDER BY b.id DESC
    `, [user_id]);

    res.json(rows);
  } catch (err) {
    console.error('❌ Error fetching bookmarks list:', err);
    res.status(500).json({ message: 'Gagal mengambil daftar bookmark' });
  }
});

/// Tambah view jika belum melihat (user login) atau langsung simpan (anonim)
router.post('/news/:news_id/view', async (req, res) => {
  const { news_id } = req.params;
  const { user_id } = req.body;

  try {
    if (user_id) {
      // Periksa apakah user sudah melihat berita
      const [existing] = await pool.query(
        `SELECT * FROM views WHERE news_id = ? AND user_id = ?`,
        [news_id, user_id]
      );

      // Jika user belum melihat, masukkan view baru
      if (existing.length === 0) {
        await pool.query(
          `INSERT INTO views (news_id, user_id) VALUES (?, ?)`,
          [news_id, user_id]
        );
        return res.json({ message: "View untuk user berhasil ditambahkan." });
      } else {
        return res.json({ message: "User sudah menonton berita ini." });
      }
    } else {
      // Untuk user anonim, periksa apakah sudah ada entri dengan news_id dan user_id = NULL
      const [existingAnon] = await pool.query(
        `SELECT * FROM views WHERE news_id = ? AND user_id IS NULL`,
        [news_id]
      );

      // Jika belum ada, simpan entri baru untuk user anonim
      if (existingAnon.length === 0) {
        await pool.query(
          `INSERT INTO views (news_id, user_id) VALUES (?, NULL)`,
          [news_id]
        );
        return res.json({ message: "View untuk user anonim berhasil ditambahkan." });
      } else {
        return res.json({ message: "View untuk user anonim sudah ada." });
      }
    }
  } catch (err) {
    console.error('❌ Error adding view:', err);
    res.status(500).json({ message: 'Gagal tambah view' });
  }
});


module.exports = router;
