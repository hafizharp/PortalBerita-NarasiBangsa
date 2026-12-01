const mysql = require('../backend/node_modules/mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'NarasiBangsa',
});

(async () => {
  try {
    const [[bookmarkCount]] = await pool.query('SELECT COUNT(*) AS count FROM bookmarks');
    const [uniqueIndex] = await pool.query("SHOW INDEX FROM bookmarks WHERE Key_name = 'uq_bookmarks_user_news'");
    const [duplicates] = await pool.query(
      'SELECT user_id, news_id, COUNT(*) AS count FROM bookmarks GROUP BY user_id, news_id HAVING count > 1'
    );
    console.log(JSON.stringify({
      bookmarkCount: bookmarkCount.count,
      uniqueIndexPresent: uniqueIndex.length > 0,
      duplicatePairs: duplicates.length,
    }));
  } finally {
    await pool.end();
  }
})().catch((error) => {
  console.error(`BLOCKED — ${error.code || 'database error'}`);
  process.exitCode = 1;
});
