const express = require('express');
const router = express.Router();
const pool = require('../db'); // Koneksi ke database
const multer = require('multer');
const path = require('path');

// Set up multer for image upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Save uploaded images to 'uploads/' folder
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); // Generate unique filename
  }
});

const upload = multer({ storage: storage });

// GET artikel oleh author dengan filter dan pagination (semua status)
router.get('/author/news', async (req, res) => {
  const { filter, page = 1, limit = 5 } = req.query;

  let queryFilter = '';
  if (filter && ['draft', 'pending', 'published', 'rejected'].includes(filter)) {
    queryFilter = `WHERE status = '${filter}'`; // If filter is provided, apply status filter
  }

  const offset = (page - 1) * limit;

  try {
    const [articles] = await pool.query(`
      SELECT * FROM news
      ${queryFilter}
      ORDER BY id DESC
      LIMIT ? OFFSET ?
    `, [parseInt(limit), parseInt(offset)]);

    const [[total]] = await pool.query('SELECT COUNT(*) AS count FROM news'); // Get total count of all articles

    res.json({
      success: true,
      message: 'Articles fetched successfully',
      data: articles,
      pagination: {
        currentPage: parseInt(page),
        totalArticles: total.count,
        totalPages: Math.ceil(total.count / limit),
      },
    });
  } catch (err) {
    console.error('Error fetching articles:', err);
    res.status(500).json({ message: 'Failed to fetch articles' });
  }
});

// POST artikel baru oleh author dengan upload gambar
router.post('/author/news', upload.single('image'), async (req, res) => {
  try {
    const { title, summary, category, categoryColor, status, author_id } = req.body;

    if (!author_id) {
      return res.status(400).json({ message: 'author_id is required' });
    }

    // validasi author_id apakah ada di tabel users
    const [userRows] = await pool.query(`SELECT id FROM users WHERE id = ?`, [author_id]);
    if (userRows.length === 0) {
      return res.status(404).json({ message: 'Author not found' });
    }

    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

    const [result] = await pool.query(`
      INSERT INTO news (title, summary, image, category, categoryColor, author_id, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [title, summary, imagePath, category, categoryColor, author_id, status]);

    res.status(201).json({
      success: true,
      message: 'Article created successfully',
      data: { id: result.insertId, author_id }
    });
  } catch (err) {
    console.error('Error creating article:', err);
    res.status(500).json({ message: 'Failed to create article' });
  }
});


// GET artikel oleh author berdasarkan ID
router.get('/author/news/:id', upload.single('image'), async (req, res) => {
  const { id } = req.params;
  const { title, summary, category, categoryColor, status } = req.body || {};

  try {
    const [[article]] = await pool.query('SELECT * FROM news WHERE id = ?', [id]);

    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    res.json({
      success: true,
      message: 'Article fetched successfully',
      data: article,
    });
  } catch (err) {
    console.error('Error fetching article:', err);
    res.status(500).json({ message: 'Failed to fetch article' });
  }
});

router.put("/author/news/:id/status", upload.single("image"), async (req, res) => {
  const { id } = req.params;
  const { title, summary, category, status } = req.body;
  const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

  // Validasi status hanya boleh draft atau pending
  if (!["draft", "pending"].includes(status)) {
    return res.status(400).json({ success: false, message: "Status tidak valid. Gunakan draft atau pending." });
  }

  try {
    const fields = [];
    const values = [];

    if (title) {
      fields.push("title = ?");
      values.push(title);
    }
    if (summary) {
      fields.push("summary = ?");
      values.push(summary);
    }
    if (category) {
      fields.push("category = ?");
      values.push(category);
    }
    if (imagePath) {
      fields.push("image = ?");
      values.push(imagePath);
    }

    fields.push("status = ?");
    values.push(status);

    values.push(id);

    const query = `UPDATE news SET ${fields.join(", ")} WHERE id = ?`;
    const [result] = await pool.query(query, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Artikel tidak ditemukan" });
    }

    const responseMessage = status === "draft"
      ? "Artikel berhasil disimpan sebagai draft"
      : "Artikel berhasil dikirim untuk persetujuan";

    res.json({ success: true, message: responseMessage });
  } catch (err) {
    console.error("Error updating article status:", err);
    res.status(500).json({ success: false, message: "Gagal memperbarui status artikel" });
  }
});


// DELETE artikel oleh author
router.delete('/author/news/:id', async (req, res) => {
  const { id } = req.params;

  try {
    // Hapus dulu views yang terkait
    await pool.query('DELETE FROM views WHERE news_id = ?', [id]);

    // Lalu hapus artikel
    const [result] = await pool.query('DELETE FROM news WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Article not found' });
    }

    res.json({
      success: true,
      message: 'Article deleted successfully',
    });
  } catch (err) {
    console.error('Error deleting article:', err);
    res.status(500).json({ message: 'Failed to delete article' });
  }
});



// Search artikel oleh author
router.get('/author/news/search', async (req, res) => {
  const query = req.query.q;
  if (!query) return res.status(400).json({ message: 'Search query required' });

  try {
    const [articles] = await pool.query(`
      SELECT * FROM news 
      WHERE title LIKE ? 
      ORDER BY id DESC
      LIMIT 20
    `, [`%${query}%`]);

    res.json(articles);
  } catch (err) {
    console.error('Error searching articles:', err);
    res.status(500).json({ message: 'Search failed' });
  }
});




module.exports = router;
