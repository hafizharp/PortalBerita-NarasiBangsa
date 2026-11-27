const express = require('express');
const router = express.Router();
const pool = require('../db'); // Koneksi ke database
const multer = require('multer');
const {
  MAX_UPLOAD_BYTES,
  uploadFileFilter,
  validateAndStoreImage,
  removeUploadedFile,
  parsePositiveInt,
  validateSearchQuery,
  safeErrorContext,
} = require('../utils/security');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1, fields: 10, parts: 11 },
  fileFilter: uploadFileFilter,
});

const uploadImage = [upload.single('image'), validateAndStoreImage];
const VALID_CATEGORIES = new Set(['Teknologi', 'Olahraga', 'Ekonomi', 'Kesehatan', 'Politik', 'Hiburan', 'Otomotif']);

function validateArticleFields({ title, summary, category }) {
  return (
    typeof title === 'string' && title.trim().length >= 1 && title.trim().length <= 120 &&
    typeof summary === 'string' && summary.trim().length >= 1 && summary.trim().length <= 50000 &&
    typeof category === 'string' && VALID_CATEGORIES.has(category)
  );
}

// GET artikel oleh author dengan filter dan pagination (semua status)
router.get('/author/news', async (req, res) => {
  const { filter, page = '1', limit = '5' } = req.query;
  const pageNumber = parsePositiveInt(page, 100000);
  const limitNumber = parsePositiveInt(limit, 100);
  if (!pageNumber || !limitNumber) {
    return res.status(400).json({ message: 'Page and limit must be positive integers.' });
  }

  const validFilters = ['draft', 'pending', 'published', 'rejected'];
  const queryFilter = filter && validFilters.includes(filter) ? ' AND status = ?' : '';
  const filterParams = filter && validFilters.includes(filter) ? [filter] : [];
  const offset = (pageNumber - 1) * limitNumber;

  try {
    const [articles] = await pool.query(`
      SELECT * FROM news
      WHERE author_id = ?${queryFilter}
      ORDER BY id DESC
      LIMIT ? OFFSET ?
    `, [req.user.id, ...filterParams, limitNumber, offset]);

    const [[total]] = await pool.query(
      `SELECT COUNT(*) AS count FROM news WHERE author_id = ?${queryFilter}`,
      [req.user.id, ...filterParams]
    );

    res.json({
      success: true,
      message: 'Articles fetched successfully',
      data: articles,
      pagination: {
        currentPage: pageNumber,
                totalArticles: total.count,
                totalPages: Math.ceil(total.count / limitNumber),
      },
    });
  } catch (err) {
    console.error('Error fetching articles:', safeErrorContext(err));
    res.status(500).json({ message: 'Failed to fetch articles' });
  }
});

// POST artikel baru oleh author dengan upload gambar
router.post('/author/news', uploadImage, async (req, res) => {
  try {
    const { title, summary, category, categoryColor, status } = req.body || {};

    if (!['draft', 'pending'].includes(status) || !validateArticleFields({ title, summary, category })) {
      await removeUploadedFile(req.file);
      return res.status(400).json({ message: 'Invalid article fields.' });
    }

    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

    const [result] = await pool.query(`
      INSERT INTO news (title, summary, image, category, categoryColor, author_id, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [title.trim(), summary.trim(), imagePath, category, categoryColor || null, req.user.id, status]);

    res.status(201).json({
      success: true,
      message: 'Article created successfully',
      data: { id: result.insertId, author_id: req.user.id }
    });
  } catch (err) {
    await removeUploadedFile(req.file);
    console.error('Error creating article:', safeErrorContext(err));
    res.status(500).json({ message: 'Failed to create article' });
  }
});


// Search artikel oleh author
router.get('/author/news/search', async (req, res) => {
  const query = validateSearchQuery(req.query.q);
  if (!query) return res.status(400).json({ message: 'Search query required' });

  try {
    const [articles] = await pool.query(`
      SELECT * FROM news
      WHERE title LIKE ? AND author_id = ?
      ORDER BY id DESC
      LIMIT 20
    `, [`%${query}%`, req.user.id]);

    res.json(articles);
  } catch (err) {
    console.error('Error searching articles:', safeErrorContext(err));
    res.status(500).json({ message: 'Search failed' });
  }
});

// GET artikel oleh author berdasarkan ID
router.get('/author/news/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [[article]] = await pool.query(
      'SELECT * FROM news WHERE id = ? AND author_id = ?',
      [id, req.user.id]
    );

    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    res.json({
      success: true,
      message: 'Article fetched successfully',
      data: article,
    });
  } catch (err) {
    console.error('Error fetching article:', safeErrorContext(err));
    res.status(500).json({ message: 'Failed to fetch article' });
  }
});

router.put("/author/news/:id/status", uploadImage, async (req, res) => {
  const { id } = req.params;
  const { title, summary, category, status } = req.body || {};
  const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

  if (!parsePositiveInt(id) || !["draft", "pending"].includes(status)) {
    await removeUploadedFile(req.file);
    return res.status(400).json({ success: false, message: "Invalid article fields." });
  }

  const providedFields = { title, summary, category };
  const hasInvalidProvidedField = Object.values(providedFields).some(
    (value) => value !== undefined && typeof value !== "string"
  );
  if (hasInvalidProvidedField || (title !== undefined && (title.trim().length < 1 || title.trim().length > 120)) ||
      (summary !== undefined && (summary.trim().length < 1 || summary.trim().length > 50000)) ||
      (category !== undefined && !VALID_CATEGORIES.has(category))) {
    await removeUploadedFile(req.file);
    return res.status(400).json({ success: false, message: "Invalid article fields." });
  }

  try {
    const fields = [];
    const values = [];

    if (title !== undefined) {
      fields.push("title = ?");
      values.push(title.trim());
    }
    if (summary !== undefined) {
      fields.push("summary = ?");
      values.push(summary.trim());
    }
    if (category !== undefined) {
      fields.push("category = ?");
      values.push(category);
    }
    if (imagePath) {
      fields.push("image = ?");
      values.push(imagePath);
    }

    fields.push("status = ?");
    values.push(status);

    values.push(id, req.user.id);

    const query = `UPDATE news SET ${fields.join(", ")} WHERE id = ? AND author_id = ?`;
    const [result] = await pool.query(query, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Artikel tidak ditemukan" });
    }

    const responseMessage = status === "draft"
      ? "Artikel berhasil disimpan sebagai draft"
      : "Artikel berhasil dikirim untuk persetujuan";

    res.json({ success: true, message: responseMessage });
  } catch (err) {
    console.error("Error updating article status:", safeErrorContext(err));
    res.status(500).json({ success: false, message: "Gagal memperbarui status artikel" });
  }
});


// DELETE artikel oleh author
router.delete('/author/news/:id', async (req, res) => {
  const articleId = parsePositiveInt(req.params.id);
  if (!articleId) {
    return res.status(400).json({ message: 'Invalid article ID' });
  }

  let connection = null;
  let transactionStarted = false;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    const [articleRows] = await connection.query(
      'SELECT id FROM news WHERE id = ? AND author_id = ? FOR UPDATE',
      [articleId, req.user.id]
    );

    if (articleRows.length === 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(404).json({ message: 'Article not found' });
    }

    await connection.query('DELETE FROM views WHERE news_id = ?', [articleId]);

    const [result] = await connection.query(
      'DELETE FROM news WHERE id = ? AND author_id = ?',
      [articleId, req.user.id]
    );

    if (result.affectedRows !== 1) {
      throw new Error('Article deletion affected unexpected row count');
    }

    await connection.commit();
    transactionStarted = false;

    return res.json({
      success: true,
      message: 'Article deleted successfully',
    });
  } catch (err) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackErr) {
        console.error('Error rolling back article deletion:', safeErrorContext(rollbackErr));
      }
    }
    console.error('Error deleting article:', safeErrorContext(err));
    return res.status(500).json({ message: 'Failed to delete article' });
  } finally {
    if (connection) connection.release();
  }
});








module.exports = router;
