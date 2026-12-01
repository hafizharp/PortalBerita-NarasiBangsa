const express = require('express');
const router = express.Router();
const pool = require('../db');
const { parsePositiveInt, validateSearchQuery } = require('../utils/security');

// ============================
// ✅ 1. TRENDING NEWS (Taruh paling atas agar tidak bentrok)
// ============================
router.get('/news/trending', async (req, res) => {
  const { period = 'week', page = '1', limit = '5' } = req.query;
  const pageNumber = parsePositiveInt(page, 100000);
  const limitNumber = parsePositiveInt(limit, 100);

  if (!pageNumber || !limitNumber || !['week', 'month', 'all'].includes(period)) {
    return res.status(400).json({ 
      success: false,
      message: 'Invalid parameters. Period must be week/month/all, page/limit must be numbers.' 
    });
  }

  const offset = (pageNumber - 1) * limitNumber;

  try {
    let dateCondition = '';
    if (period === 'week') dateCondition = 'AND n.time >= DATE_SUB(NOW(), INTERVAL 1 WEEK)';
    if (period === 'month') dateCondition = 'AND n.time >= DATE_SUB(NOW(), INTERVAL 1 MONTH)';

    const [results] = await pool.query(`
      SELECT 
        n.id, n.title, n.summary, n.category, n.categoryColor, n.image,
        n.time AS date,
        v.view_count, l.like_count, c.comment_count
      FROM news n
      LEFT JOIN (SELECT news_id, COUNT(*) AS view_count FROM views GROUP BY news_id) v ON n.id = v.news_id
      LEFT JOIN (SELECT news_id, COUNT(*) AS like_count FROM likes GROUP BY news_id) l ON n.id = l.news_id
      LEFT JOIN (SELECT news_id, COUNT(*) AS comment_count FROM comments GROUP BY news_id) c ON n.id = c.news_id
      WHERE n.status = 'published'
      ${dateCondition}
      ORDER BY 
        (COALESCE(v.view_count, 0) * 0.4 + 
         COALESCE(l.like_count, 0) * 0.3 + 
         COALESCE(c.comment_count, 0) * 0.2 +
         CASE WHEN DATEDIFF(NOW(), n.time) < 7 THEN 0.1 ELSE 0 END) DESC,
        n.time DESC
      LIMIT ? OFFSET ?
    `, [limitNumber, offset]);

    const trendingNews = results.map(news => ({
      ...news,
      date: news.date ? news.date.toISOString() : null
    }));

    res.json({
      success: true,
      data: trendingNews,
      meta: { page: pageNumber, limit: limitNumber, period }
    });
  } catch (err) {
    console.error('Error fetching trending news:', err.code || err.name || 'InternalError');
    res.status(500).json({ 
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});


// ============================
// ✅ 2. SEARCH NEWS (Taruh sebelum dynamic route)
// ============================
router.get('/news/search', async (req, res) => {
  const query = validateSearchQuery(req.query.q);
  if (!query) return res.status(400).json({ message: 'Search query required' });

  try {
    const [rows] = await pool.query(`
      SELECT * FROM news 
      WHERE title LIKE ? AND status = 'published'
      ORDER BY id DESC
      LIMIT 20
    `, [`%${query}%`]);

    res.json(rows);
  } catch (err) {
    console.error('Error searching news:', err.code || err.name || 'InternalError');
    res.status(500).json({ message: 'Search failed' });
  }
});

// ============================
// ✅ 3. ALL NEWS
// ============================
router.get('/news', async (req, res) => {
  try {
    const [results] = await pool.query(`
      SELECT 
        n.*, 
        (SELECT COUNT(*) FROM likes WHERE news_id = n.id) AS likes,
        (SELECT COUNT(*) FROM comments WHERE news_id = n.id) AS comments
      FROM news n
      WHERE n.status = 'published'
      ORDER BY n.id DESC
    `);
    res.json(results);
  } catch (err) {
    console.error('Error fetching news:', err.code || err.name || 'InternalError');
    res.status(500).json({ message: 'Failed to fetch news' });
  }
});

// ============================
// ✅ 4. CATEGORY
// ============================
router.get('/category/:category', async (req, res) => {
  const category = req.params.category.trim();
  const validCategories = new Set(['Teknologi', 'Olahraga', 'Ekonomi', 'Kesehatan', 'Politik', 'Hiburan', 'Otomotif', 'Umum']);
  if (!validCategories.has(category)) return res.status(400).json({ message: 'Invalid category' });
  try {
    const [results] = await pool.query(`
      SELECT * FROM news 
      WHERE category = ? AND status = 'published'
      ORDER BY id DESC
    `, [category]);

    res.json(results);
  } catch (err) {
    console.error('Error fetching by category:', err.code || err.name || 'InternalError');
    res.status(500).json({ message: 'Failed to fetch category' });
  }
});

// ============================
// ✅ 5. GET NEWS BY ID (Taruh paling bawah)
// ============================
router.get('/news/:id', async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid news ID' });

  try {
    const [[newsDetail]] = await pool.query(
      "SELECT * FROM news WHERE id = ? AND status = 'published'",
      [id]
    );

    if (!newsDetail) {
      return res.status(404).json({ message: 'News not found' });
    }

    const [[likeResult]] = await pool.query('SELECT COUNT(*) AS likes FROM likes WHERE news_id = ?', [id]);
    const [[commentResult]] = await pool.query('SELECT COUNT(*) AS comments FROM comments WHERE news_id = ?', [id]);

    newsDetail.likes = likeResult.likes || 0;
    newsDetail.comments = commentResult.comments || 0;

    res.json({
      success: true,
      message: 'News fetched successfully',
      data: newsDetail
    });

  } catch (err) {
    console.error('Error fetching news by ID:', err.code || err.name || 'InternalError');
    res.status(500).json({ message: 'Failed to fetch news' });
  }
});

module.exports = router;
