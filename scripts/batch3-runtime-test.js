const mysql = require('../backend/node_modules/mysql2/promise');

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3001';
const NEWS_ID = process.env.TEST_NEWS_ID || '25';
const USER_A_ID = 59;
const USER_B_ID = 60;

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'NarasiBangsa',
  waitForConnections: true,
  connectionLimit: 4,
});

const results = [];

function record(name, status, detail) {
  results.push({ name, status, detail });
  console.log(`${status.padEnd(7)} ${name}${detail ? ` — ${detail}` : ''}`);
}

function readPassword(prompt) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) {
      reject(new Error('secure prompt requires an interactive terminal (run this script directly in PowerShell)'));
      return;
    }
    let value = '';
    process.stdout.write(prompt);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');
    const finish = (error) => {
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdin.removeListener('data', onData);
      process.stdout.write('\n');
      error ? reject(error) : resolve(value);
    };
    const onData = (chunk) => {
      for (const char of chunk) {
        if (char === '\u0003') return finish(new Error('cancelled'));
        if (char === '\r' || char === '\n') return finish(null);
        if (char === '\u007f' || char === '\b') {
          if (value.length) {
            value = value.slice(0, -1);
            process.stdout.write('\b \b');
          }
          continue;
        }
        value += char;
        process.stdout.write('*');
      }
    };
    process.stdin.on('data', onData);
  });
}

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, options);
  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  return { status: response.status, body };
}

async function loadAccounts() {
  const [rows] = await pool.query('SELECT id, email FROM users WHERE id IN (?, ?) ORDER BY id', [USER_A_ID, USER_B_ID]);
  if (rows.length !== 2) throw new Error(`expected 2 dummy users, found ${rows.length}`);
  const userA = rows.find((row) => Number(row.id) === USER_A_ID);
  const userB = rows.find((row) => Number(row.id) === USER_B_ID);
  if (!userA || !userB) throw new Error('dummy user IDs not found');
  return { userA, userB };
}

async function login(row, password, label, expectedUserId) {
  const response = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: row.email, password }),
  });
  const ok = response.status === 200 && Number(response.body?.userId) === expectedUserId && Boolean(response.body?.token);
  record(label, ok ? 'PASS' : 'FAIL', `HTTP ${response.status}`);
  if (!ok) throw new Error(`${label} failed with HTTP ${response.status}`);
  return { token: response.body.token, userId: Number(response.body.userId) };
}

function auth(token) {
  return { Authorization: 'Bearer ' + token };
}

async function expectStatus(name, path, expected, options) {
  const response = await request(path, options);
  const passed = response.status === expected;
  record(name, passed ? 'PASS' : 'FAIL', `HTTP ${response.status}, expected ${expected}`);
  return response;
}

async function getLike(token) {
  return request(`/api/news/${NEWS_ID}/likes`, { headers: auth(token) });
}

async function getBookmark(token) {
  return request(`/api/news/${NEWS_ID}/bookmarks`, { headers: auth(token) });
}

async function toggle(path, token) {
  return request(path, {
    method: 'POST',
    headers: { ...auth(token), 'Content-Type': 'application/json' },
    body: '{}',
  });
}

async function restoreToggle(path, token, initialState, stateReader) {
  const current = await stateReader(token);
  if (current.status !== 200) throw new Error(`state read failed with HTTP ${current.status}`);
  const currentState = Boolean(current.body?.liked ?? current.body?.bookmarked);
  if (currentState !== initialState) {
    const restored = await toggle(path, token);
    if (restored.status !== 200 || !restored.body?.success) {
      throw new Error(`restore failed with HTTP ${restored.status}`);
    }
  }
}

async function scopedRowCount(table, userId) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS n FROM ${table} WHERE user_id = ? AND news_id = ?`,
    [userId, NEWS_ID]
  );
  return Number(rows[0].n);
}

async function main() {
  const password = await readPassword('Temporary password: ');
  if (!password) throw new Error('empty password');

  const { userA, userB } = await loadAccounts();
  console.log(`Dummy user IDs: A=${USER_A_ID}, B=${USER_B_ID}; article ID=${NEWS_ID}; base URL=${BASE_URL}`);

  const a = await login(userA, password, 'User A login', USER_A_ID);
  await login(userB, password, 'User B login', USER_B_ID);

  await expectStatus('like status without JWT', `/api/news/${NEWS_ID}/likes`, 401);
  await expectStatus('like mutation without JWT', `/api/news/${NEWS_ID}/like`, 401, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  await expectStatus('like status invalid JWT', `/api/news/${NEWS_ID}/likes`, 401, {
    headers: { Authorization: 'Bearer invalid-test-token' },
  });
  await expectStatus('like status expired JWT', `/api/news/${NEWS_ID}/likes`, 401, {
    headers: { Authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NTksImV4cCI6MX0.invalid' },
  });
  await expectStatus('like legacy path mismatch', `/api/news/${NEWS_ID}/likes/${USER_B_ID}`, 403, {
    headers: auth(a.token),
  });
  await expectStatus('like status with JWT', `/api/news/${NEWS_ID}/likes`, 200, {
    headers: auth(a.token),
  });

  const initialLike = await getLike(a.token);
  if (initialLike.status !== 200) throw new Error(`like state failed with HTTP ${initialLike.status}`);
  const initialLiked = Boolean(initialLike.body?.liked);

  try {
    const toggledLike = await toggle(`/api/news/${NEWS_ID}/like`, a.token);
    record('own like toggle', toggledLike.status === 200 && toggledLike.body?.success ? 'PASS' : 'FAIL', `HTTP ${toggledLike.status}`);

    const concurrentLike = await Promise.all([
      toggle(`/api/news/${NEWS_ID}/like`, a.token),
      toggle(`/api/news/${NEWS_ID}/like`, a.token),
    ]);
    const concurrentLikeOk = concurrentLike.every((response) => response.status === 200 || response.status === 409);
    record('concurrent like requests', concurrentLikeOk ? 'PASS' : 'FAIL', concurrentLike.map((response) => response.status).join(','));

    const likeRows = await scopedRowCount('likes', USER_A_ID);
    record('like rows consistent after concurrent', likeRows <= 1 ? 'PASS' : 'FAIL', `rows=${likeRows}`);
  } finally {
    try {
      await restoreToggle(`/api/news/${NEWS_ID}/like`, a.token, initialLiked, getLike);
      record('like fixture restored', 'PASS');
    } catch (error) {
      record('like fixture restored', 'FAIL', error.message);
    }
  }

  await expectStatus('bookmark status without JWT', `/api/news/${NEWS_ID}/bookmarks`, 401);
  await expectStatus('bookmark mutation without JWT', `/api/news/${NEWS_ID}/bookmark`, 401, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  await expectStatus('bookmark status invalid JWT', `/api/news/${NEWS_ID}/bookmarks`, 401, {
    headers: { Authorization: 'Bearer invalid-test-token' },
  });
  await expectStatus('bookmark list without JWT', '/api/bookmarks', 401);
  await expectStatus('bookmark legacy path mismatch', `/api/news/${NEWS_ID}/bookmarks/${USER_B_ID}`, 403, {
    headers: auth(a.token),
  });
  await expectStatus('bookmark list legacy path mismatch', `/api/bookmarks/${USER_B_ID}`, 403, {
    headers: auth(a.token),
  });
  await expectStatus('bookmark list self', '/api/bookmarks', 200, { headers: auth(a.token) });

  const initialBookmark = await getBookmark(a.token);
  if (initialBookmark.status !== 200) throw new Error(`bookmark state failed with HTTP ${initialBookmark.status}`);
  const initialBookmarked = Boolean(initialBookmark.body?.bookmarked);

  try {
    const toggledBookmark = await toggle(`/api/news/${NEWS_ID}/bookmark`, a.token);
    record('own bookmark toggle', toggledBookmark.status === 200 && toggledBookmark.body?.success ? 'PASS' : 'FAIL', `HTTP ${toggledBookmark.status}`);

    const concurrentBookmark = await Promise.all([
      toggle(`/api/news/${NEWS_ID}/bookmark`, a.token),
      toggle(`/api/news/${NEWS_ID}/bookmark`, a.token),
    ]);
    const concurrentBookmarkOk = concurrentBookmark.every((response) => response.status === 200 || response.status === 409);
    record('concurrent bookmark requests', concurrentBookmarkOk ? 'PASS' : 'FAIL', concurrentBookmark.map((response) => response.status).join(','));

    const bookmarkRows = await scopedRowCount('bookmarks', USER_A_ID);
    record('bookmark rows consistent after concurrent', bookmarkRows <= 1 ? 'PASS' : 'FAIL', `rows=${bookmarkRows}`);
  } finally {
    try {
      await restoreToggle(`/api/news/${NEWS_ID}/bookmark`, a.token, initialBookmarked, getBookmark);
      record('bookmark fixture restored', 'PASS');
    } catch (error) {
      record('bookmark fixture restored', 'FAIL', error.message);
    }
  }

  await expectStatus('public comment GET without JWT', `/api/comments/news/${NEWS_ID}`, 200);
  await expectStatus('comment POST without JWT', `/api/comments/news/${NEWS_ID}`, 401, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'spoof-test', comment: 'should not insert' }),
  });
  await expectStatus('comment POST invalid JWT', `/api/comments/news/${NEWS_ID}`, 401, {
    method: 'POST',
    headers: { ...auth('invalid-test-token'), 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'spoof-test', comment: 'should not insert' }),
  });
  await expectStatus('empty comment', `/api/comments/news/${NEWS_ID}`, 400, {
    method: 'POST',
    headers: { ...auth(a.token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ comment: '' }),
  });
  await expectStatus('whitespace comment', `/api/comments/news/${NEWS_ID}`, 400, {
    method: 'POST',
    headers: { ...auth(a.token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ comment: '   \t\n' }),
  });
  await expectStatus('comment over 1000 chars', `/api/comments/news/${NEWS_ID}`, 400, {
    method: 'POST',
    headers: { ...auth(a.token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ comment: 'x'.repeat(1001) }),
  });
  await expectStatus('invalid news ID comment', '/api/comments/news/not-a-number', 404, {
    method: 'POST',
    headers: { ...auth(a.token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ comment: 'should not insert' }),
  });
  await expectStatus('missing news ID comment', '/api/comments/news/999999999', 404, {
    method: 'POST',
    headers: { ...auth(a.token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ comment: 'should not insert' }),
  });

  record('valid comment POST username provenance', 'NOT RUN', 'requires explicit approval; no comment created');

  const summary = {
    PASS: results.filter((result) => result.status === 'PASS').length,
    FAIL: results.filter((result) => result.status === 'FAIL').length,
    NOT_RUN: results.filter((result) => result.status === 'NOT RUN').length,
  };
  console.log(`\nCompleted: ${summary.PASS} PASS, ${summary.FAIL} FAIL, ${summary.NOT_RUN} NOT RUN`);
  if (summary.FAIL > 0) process.exitCode = 1;
}

main()
  .catch((error) => {
    console.error(`BLOCKED — ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
