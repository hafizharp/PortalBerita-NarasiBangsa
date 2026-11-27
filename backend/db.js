// db.js
const mysql = require("mysql2/promise"); // gunakan promise-based pool

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "NarasiBangsa",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

pool
  .getConnection()
  .then((conn) => {
    console.log("✅ Connected to the database.");
    conn.release();
  })
  .catch((err) => {
    console.error("❌ Database connection failed:", err.code || err.name || "InternalError");
  });

module.exports = pool;
