import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// ONYX 账号接口 —— Netlify Functions v2（默认导出）+ Netlify Blobs
// 路由通过 netlify.toml 的 /api/* 重写到本函数。

const SESSION_TTL = 7 * 24 * 60 * 60 * 1000; // 7 天

async function createStore() {
  // 本地测试用：ONYX_DEV_BLOBS_DIR 指向一个目录，用文件模拟 Blobs
  if (process.env.ONYX_DEV_BLOBS_DIR) {
    const dir = process.env.ONYX_DEV_BLOBS_DIR;
    const fileOf = (key) => path.join(dir, String(key).replace(/[^a-zA-Z0-9_-]/g, '_') + '.json');
    return {
      async get(key) {
        try { return fs.readFileSync(fileOf(key), 'utf8'); } catch { return null; }
      },
      async set(key, value) {
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(fileOf(key), value, 'utf8');
      },
    };
  }

  const { getStore } = await import('@netlify/blobs');
  // 强一致性：避免注册/改密后立刻登录读不到刚写入的数据
  return getStore({ name: 'onyx', consistency: 'strong' });
}

function json(status, obj) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function routeOf(pathname) {
  const m = pathname.match(/\/api(\/.*)?$/);
  const r = m ? (m[1] || '/') : pathname;
  return r.startsWith('/') ? r : '/' + r;
}

function hashPassword(password, saltHex) {
  return crypto.pbkdf2Sync(password, Buffer.from(saltHex, 'hex'), 120000, 32, 'sha256').toString('hex');
}

async function loadJson(store, key) {
  const raw = await store.get(key);
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

async function saveJson(store, key, obj) {
  await store.set(key, JSON.stringify(obj));
}

function validateCredentials(username, password) {
  const name = (username || '').trim();
  if (name.length < 3 || name.length > 20) return '账号长度需要 3 到 20 个字符';
  if (!password || password.length < 6) return '密码至少 6 位';
  return null;
}

function makeKey() {
  const hex = crypto.randomBytes(6).toString('hex').toUpperCase();
  return 'ONYX-' + hex.slice(0, 4) + '-' + hex.slice(4, 8) + '-' + hex.slice(8, 12);
}

async function getSession(store, request) {
  const auth = request.headers.get('authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7);
  if (!token) return null;

  const sessions = await loadJson(store, 'sessions');
  const s = sessions[token];
  if (!s) return null;
  if (s.expires < Date.now()) {
    delete sessions[token];
    await saveJson(store, 'sessions', sessions);
    return null;
  }
  return { token, username: s.username, sessions };
}

// 账号是否被封禁：账号本身的 banned 标记，或该账号用过的卡密被封禁
async function isAccountBanned(store, username) {
  const users = await loadJson(store, 'users');
  const user = users[username];
  if (!user) return false;
  if (user.banned) return true;

  const keys = await loadJson(store, 'keys');
  for (const k of Object.keys(keys)) {
    const info = keys[k];
    if (info && info.usedBy === username && info.banned) return true;
  }
  return false;
}

async function readJson(request) {
  try {
    const raw = await request.text();
    return raw ? JSON.parse(raw) : {};
  } catch {
    return null;
  }
}

export default async function handler(request) {
  try {
    const url = new URL(request.url);
    const route = routeOf(url.pathname);
    const method = request.method.toUpperCase();

    if (method === 'GET' && route === '/health') {
      return json(200, { ok: true, service: 'onyx-auth', time: Date.now() });
    }

    const store = await createStore();

    // 公开统计：注册用户数 + 最近用户（只返回用户名）
    if (method === 'GET' && route === '/stats') {
      const users = await loadJson(store, 'users');
      const names = Object.keys(users).sort(function (a, b) {
        return (Number(users[b] && users[b].createdAt) || 0) - (Number(users[a] && users[a].createdAt) || 0);
      });
      return json(200, { ok: true, count: names.length, users: names.slice(0, 30) });
    }

    if (method === 'POST' && route === '/register') {
      const body = await readJson(request);
      if (!body) return json(400, { ok: false, message: '请求格式错误' });

      const err = validateCredentials(body.username, body.password);
      if (err) return json(400, { ok: false, message: err });

      const name = body.username.trim();
      const users = await loadJson(store, 'users');
      if (users[name]) return json(409, { ok: false, message: '账号已存在' });

      const salt = crypto.randomBytes(16).toString('hex');
      users[name] = { salt, hash: hashPassword(body.password, salt), createdAt: Date.now() };
      await saveJson(store, 'users', users);

      return json(200, { ok: true, message: '注册成功，请登录' });
    }

    if (method === 'POST' && route === '/login') {
      const body = await readJson(request);
      if (!body) return json(400, { ok: false, message: '请求格式错误' });

      const err = validateCredentials(body.username, body.password);
      if (err) return json(400, { ok: false, message: err });

      const name = body.username.trim();
      const users = await loadJson(store, 'users');
      const user = users[name];
      if (!user || hashPassword(body.password, user.salt) !== user.hash) {
        return json(401, { ok: false, message: '账号或密码不正确' });
      }

      if (await isAccountBanned(store, name)) {
        return json(403, { ok: false, message: '账号已被封禁，禁止登录' });
      }

      const now = Date.now();
      const sessions = await loadJson(store, 'sessions');
      for (const tok of Object.keys(sessions)) {
        if (!sessions[tok] || sessions[tok].expires < now) delete sessions[tok];
      }
      const token = crypto.randomBytes(32).toString('hex');
      sessions[token] = { username: name, expires: now + SESSION_TTL };
      await saveJson(store, 'sessions', sessions);

      return json(200, { ok: true, message: '登录成功，欢迎 ' + name, token, username: name });
    }

    if (method === 'POST' && route === '/change-password') {
      const s = await getSession(store, request);
      if (!s) return json(401, { ok: false, message: '未登录' });
      if (await isAccountBanned(store, s.username)) {
        return json(403, { ok: false, message: '账号已被封禁，禁止登录' });
      }

      const body = await readJson(request);
      if (!body) return json(400, { ok: false, message: '请求格式错误' });

      const users = await loadJson(store, 'users');
      const user = users[s.username];
      if (!user || hashPassword(body.currentPassword || '', user.salt) !== user.hash) {
        return json(400, { ok: false, message: '当前密码不正确' });
      }
      if (!body.newPassword || body.newPassword.length < 6) {
        return json(400, { ok: false, message: '新密码至少 6 位' });
      }

      const salt = crypto.randomBytes(16).toString('hex');
      user.salt = salt;
      user.hash = hashPassword(body.newPassword, salt);
      await saveJson(store, 'users', users);

      const sessions = s.sessions;
      for (const tok of Object.keys(sessions)) {
        if (sessions[tok] && sessions[tok].username === s.username) delete sessions[tok];
      }
      await saveJson(store, 'sessions', sessions);

      return json(200, { ok: true, message: '密码已修改' });
    }

    if (method === 'POST' && route === '/redeem') {
      const s = await getSession(store, request);
      if (!s) return json(401, { ok: false, message: '未登录' });
      if (await isAccountBanned(store, s.username)) {
        return json(403, { ok: false, message: '账号已被封禁，禁止登录' });
      }

      const body = await readJson(request);
      if (!body) return json(400, { ok: false, message: '请求格式错误' });

      const key = String(body.key || '').trim().toUpperCase();
      if (!key) return json(400, { ok: false, message: '请输入卡密' });

      const keys = await loadJson(store, 'keys');
      const info = keys[key];
      if (!info) return json(400, { ok: false, message: '卡密不存在' });
      if (info.banned) return json(400, { ok: false, message: '卡密已被封禁' });
      if (info.used) return json(400, { ok: false, message: '卡密已被使用' });

      const users = await loadJson(store, 'users');
      const user = users[s.username];
      if (!user) return json(404, { ok: false, message: '账号不存在' });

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
      await saveJson(store, 'users', users);

      info.used = true;
      info.usedBy = s.username;
      info.usedAt = now;
      await saveJson(store, 'keys', keys);

      return json(200, {
        ok: true,
        message,
        expiresAt: user.expiresAt || null,
        permanent: !!user.permanent,
        days: info.permanent ? null : days,
      });
    }

    if (method === 'GET' && route === '/me') {
      const s = await getSession(store, request);
      if (!s) return json(401, { ok: false, message: '未登录' });
      if (await isAccountBanned(store, s.username)) {
        const sessions = await loadJson(store, 'sessions');
        delete sessions[s.token];
        await saveJson(store, 'sessions', sessions);
        return json(403, { ok: false, message: '账号已被封禁，禁止登录' });
      }
      const users = await loadJson(store, 'users');
      const u = users[s.username] || {};
      return json(200, {
        ok: true,
        username: s.username,
        expiresAt: u.expiresAt || null,
        permanent: !!u.permanent,
      });
    }

    if (method === 'POST' && route === '/logout') {
      const s = await getSession(store, request);
      if (s) {
        const sessions = await loadJson(store, 'sessions');
        delete sessions[s.token];
        await saveJson(store, 'sessions', sessions);
      }
      return json(200, { ok: true, message: '已退出' });
    }

    // 管理员生成卡密（需在 Netlify 环境变量里设置 ONYX_ADMIN_TOKEN）
    if (method === 'GET' && route === '/admin/keys') {
      const expected = process.env.ONYX_ADMIN_TOKEN || '';
      const provided = request.headers.get('x-admin-token') || '';
      if (!expected || provided !== expected) {
        return json(403, { ok: false, message: '管理员令牌不正确' });
      }
      const keys = await loadJson(store, 'keys');
      return json(200, { ok: true, keys });
    }

    // 管理员封禁 / 解封卡密
    if (method === 'POST' && route === '/admin/keys/ban') {
      const expected = process.env.ONYX_ADMIN_TOKEN || '';
      const provided = request.headers.get('x-admin-token') || '';
      if (!expected || provided !== expected) {
        return json(403, { ok: false, message: '管理员令牌不正确' });
      }

      const body = (await readJson(request)) || {};
      const key = String(body.key || '').trim().toUpperCase();
      const banned = !!body.banned;
      if (!key) return json(400, { ok: false, message: '缺少卡密' });

      const keys = await loadJson(store, 'keys');
      const info = keys[key];
      if (!info) return json(404, { ok: false, message: '卡密不存在' });
      info.banned = banned;
      await saveJson(store, 'keys', keys);
      return json(200, { ok: true, message: banned ? '已封禁' : '已解封', key, banned });
    }

    // 管理员删除卡密
    if (method === 'POST' && route === '/admin/keys/delete') {
      const expected = process.env.ONYX_ADMIN_TOKEN || '';
      const provided = request.headers.get('x-admin-token') || '';
      if (!expected || provided !== expected) {
        return json(403, { ok: false, message: '管理员令牌不正确' });
      }

      const body = (await readJson(request)) || {};
      const key = String(body.key || '').trim().toUpperCase();
      if (!key) return json(400, { ok: false, message: '缺少卡密' });

      const keys = await loadJson(store, 'keys');
      if (!keys[key]) return json(404, { ok: false, message: '卡密不存在' });
      delete keys[key];
      await saveJson(store, 'keys', keys);
      return json(200, { ok: true, message: '已删除', key });
    }

    // 管理员生成卡密（需在 Netlify 环境变量里设置 ONYX_ADMIN_TOKEN）
    if (method === 'POST' && route === '/admin/keys') {
      const expected = process.env.ONYX_ADMIN_TOKEN || '';
      const provided = request.headers.get('x-admin-token') || '';
      if (!expected || provided !== expected) {
        return json(403, { ok: false, message: '管理员令牌不正确' });
      }

      const body = (await readJson(request)) || {};
      const permanent = !!body.permanent;
      const days = Math.max(1, parseInt(body.days, 10) || 30);
      const count = Math.min(100, Math.max(1, parseInt(body.count, 10) || 1));

      const keys = await loadJson(store, 'keys');
      const created = [];
      for (let i = 0; i < count; i++) {
        let k;
        do { k = makeKey(); } while (keys[k]);
        keys[k] = permanent
          ? { permanent: true, used: false, createdAt: Date.now() }
          : { days, used: false, createdAt: Date.now() };
        created.push(k);
      }
      await saveJson(store, 'keys', keys);

      return json(200, {
        ok: true,
        message: '生成 ' + created.length + ' 张' + (permanent ? '永久卡' : '（' + days + ' 天）'),
        keys: created,
      });
    }

    return json(404, { ok: false, message: '未知接口' });
  } catch {
    return json(500, { ok: false, message: '服务器错误' });
  }
}
