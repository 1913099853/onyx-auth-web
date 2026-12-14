const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const KEYS_FILE = path.join(DATA_DIR, 'keys.json');

// token -> { username, expires }
const sessions = new Map();
const SESSION_TTL = 1000 * 60 * 60 * 24 * 7; // 7 天

function ensureDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, '{}', 'utf8');
  if (!fs.existsSync(KEYS_FILE)) fs.writeFileSync(KEYS_FILE, '{}', 'utf8');
}

function loadUsers() {
  try {
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function saveUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

function loadKeys() {
  try {
    return JSON.parse(fs.readFileSync(KEYS_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function saveKeys(keys) {
  fs.writeFileSync(KEYS_FILE, JSON.stringify(keys, null, 2), 'utf8');
}

function hashPassword(password, saltHex) {
  return crypto.pbkdf2Sync(password, Buffer.from(saltHex, 'hex'), 120000, 32, 'sha256').toString('hex');
}

function json(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => {
      raw += c;
      if (raw.length > 64 * 1024) { reject(new Error('body too large')); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch { reject(new Error('invalid json')); }
    });
    req.on('error', reject);
  });
}

function validateCredentials(username, password) {
  const name = (username || '').trim();
  if (name.length < 3 || name.length > 20) return '账号长度需要 3 到 20 个字符';
  if (!password || password.length < 6) return '密码至少 6 位';
  return null;
}

function getSession(req) {
  const auth = req.headers['authorization'] || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7);
  const s = sessions.get(token);
  if (!s) return null;
  if (s.expires < Date.now()) { sessions.delete(token); return null; }
  return { token, username: s.username };
}

// ---------------- 静态文件 ----------------
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function serveStatic(res, urlPath) {
  let rel = urlPath === '/' ? '/index.html' : urlPath;
  if (rel === '/panel' || rel === '/panel/') rel = '/panel.html';
  if (rel === '/menu' || rel === '/menu/') rel = '/menu.html';
  if (rel === '/dashboard' || rel === '/dashboard/') rel = '/dashboard.html';
  if (rel === '/settings' || rel === '/settings/') rel = '/settings.html';
  if (rel === '/download' || rel === '/download/') rel = '/download.html';
  rel = decodeURIComponent(rel).replace(/\.\./g, '');
  const file = path.join(PUBLIC_DIR, rel);
  if (!file.startsWith(PUBLIC_DIR)) { json(res, 403, { ok: false, message: 'forbidden' }); return; }

  fs.readFile(file, (err, data) => {
    if (err) { json(res, 404, { ok: false, message: 'not found' }); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}

// ---------------- 路由 ----------------
async function handleApi(req, res, urlPath) {
  ensureDirs();

  if (req.method === 'POST' && urlPath === '/api/register') {
    try {
      const body = await readBody(req);
      const err = validateCredentials(body.username, body.password);
      if (err) { json(res, 400, { ok: false, message: err }); return; }

      const name = body.username.trim();
      const users = loadUsers();
      if (users[name]) { json(res, 409, { ok: false, message: '账号已存在' }); return; }

      const salt = crypto.randomBytes(16).toString('hex');
      users[name] = { salt, hash: hashPassword(body.password, salt), createdAt: Date.now() };
      saveUsers(users);

      json(res, 200, { ok: true, message: '注册成功，请登录' });
    } catch (e) {
      json(res, 400, { ok: false, message: '请求格式错误' });
    }
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/login') {
    try {
      const body = await readBody(req);
      const err = validateCredentials(body.username, body.password);
      if (err) { json(res, 400, { ok: false, message: err }); return; }

      const name = body.username.trim();
      const users = loadUsers();
      const user = users[name];

      // 统一提示，避免暴露账号是否存在
      if (!user || hashPassword(body.password, user.salt) !== user.hash) {
        json(res, 401, { ok: false, message: '账号或密码不正确' });
        return;
      }

      const token = crypto.randomBytes(32).toString('hex');
      sessions.set(token, { username: name, expires: Date.now() + SESSION_TTL });

      json(res, 200, { ok: true, message: '登录成功，欢迎 ' + name, token, username: name });
    } catch (e) {
      json(res, 400, { ok: false, message: '请求格式错误' });
    }
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/change-password') {
    const s = getSession(req);
    if (!s) { json(res, 401, { ok: false, message: '未登录' }); return; }

    try {
      const body = await readBody(req);
      const users = loadUsers();
      const user = users[s.username];

      if (!user || hashPassword(body.currentPassword || '', user.salt) !== user.hash) {
        json(res, 400, { ok: false, message: '当前密码不正确' });
        return;
      }
      if (!body.newPassword || body.newPassword.length < 6) {
        json(res, 400, { ok: false, message: '新密码至少 6 位' });
        return;
      }

      const salt = crypto.randomBytes(16).toString('hex');
      user.salt = salt;
      user.hash = hashPassword(body.newPassword, salt);
      saveUsers(users);

      // 所有旧会话失效
      for (const [tok, sess] of sessions.entries()) {
        if (sess.username === s.username) sessions.delete(tok);
      }

      json(res, 200, { ok: true, message: '密码已修改' });
    } catch {
      json(res, 400, { ok: false, message: '请求格式错误' });
    }
    return;
  }
  if (req.method === 'POST' && urlPath === '/api/redeem') {
    const s = getSession(req);
    if (!s) { json(res, 401, { ok: false, message: '未登录' }); return; }

    try {
      const body = await readBody(req);
      const key = String(body.key || '').trim().toUpperCase();
      if (!key) { json(res, 400, { ok: false, message: '请输入卡密' }); return; }

      const keys = loadKeys();
      const info = keys[key];
      if (!info) { json(res, 400, { ok: false, message: '卡密不存在' }); return; }
      if (info.used) { json(res, 400, { ok: false, message: '卡密已被使用' }); return; }

      const users = loadUsers();
      const user = users[s.username];
      if (!user) { json(res, 404, { ok: false, message: '账号不存在' }); return; }

      const days = Number(info.days) || 30;
      const now = Date.now();
      let message = '激活成功，增加 ' + days + ' 天';

      if (info.permanent) {
        user.permanent = true;
        user.expiresAt = null;
        message = '激活成功，永久有效';
      } else {
        const base = Math.max(now, Number(user.expiresAt) || 0);
        user.expiresAt = base + days * 86400000;
      }
      saveUsers(users);

      info.used = true;
      info.usedBy = s.username;
      info.usedAt = now;
      saveKeys(keys);

      json(res, 200, {
        ok: true,
        message: message,
        expiresAt: user.expiresAt || null,
        permanent: !!user.permanent,
        days: info.permanent ? null : days,
      });
    } catch {
      json(res, 400, { ok: false, message: '请求格式错误' });
    }
    return;
  }

  if (req.method === 'GET' && urlPath === '/api/me') {
    const s = getSession(req);
    if (!s) { json(res, 401, { ok: false, message: '未登录' }); return; }
    const users = loadUsers();
    const u = users[s.username] || {};
    json(res, 200, {
      ok: true,
      username: s.username,
      expiresAt: u.expiresAt || null,
      permanent: !!u.permanent,
    });
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/logout') {
    const s = getSession(req);
    if (s) sessions.delete(s.token);
    json(res, 200, { ok: true, message: '已退出' });
    return;
  }

  if (req.method === 'GET' && urlPath === '/api/health') {
    json(res, 200, { ok: true, service: 'onyx-auth', time: Date.now() });
    return;
  }

  json(res, 404, { ok: false, message: '未知接口' });
}

const server = http.createServer((req, res) => {
  const urlPath = new URL(req.url, 'http://localhost').pathname;

  if (urlPath.startsWith('/api/')) {
    handleApi(req, res, urlPath).catch(() => json(res, 500, { ok: false, message: '服务器错误' }));
    return;
  }

  serveStatic(res, urlPath);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('ONYX auth server running: http://localhost:' + PORT);
});
