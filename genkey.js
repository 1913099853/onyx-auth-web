// ONYX 卡密生成工具
//
// 用法：
//   node genkey.js 30          生成 1 张 30 天的月卡
//   node genkey.js 30 5        生成 5 张 30 天的月卡
//   node genkey.js permanent   生成 1 张永久卡
//   node genkey.js permanent 5 生成 5 张永久卡
//   node genkey.js list        查看所有卡密
//
// 卡密保存在 data/keys.json，一次性使用，激活后写入 used=true。

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA = path.join(__dirname, 'data');
const KEYS_FILE = path.join(DATA, 'keys.json');

function ensure() {
  fs.mkdirSync(DATA, { recursive: true });
  if (!fs.existsSync(KEYS_FILE)) fs.writeFileSync(KEYS_FILE, '{}', 'utf8');
}

function load() {
  try { return JSON.parse(fs.readFileSync(KEYS_FILE, 'utf8')); }
  catch { return {}; }
}

function save(keys) {
  fs.writeFileSync(KEYS_FILE, JSON.stringify(keys, null, 2), 'utf8');
}

function makeKey() {
  const hex = crypto.randomBytes(6).toString('hex').toUpperCase();
  return 'ONYX-' + hex.slice(0, 4) + '-' + hex.slice(4, 8) + '-' + hex.slice(8, 12);
}

const args = process.argv.slice(2);

if (args[0] === 'list') {
  ensure();
  const keys = load();
  const list = Object.keys(keys);
  if (!list.length) { console.log('还没有卡密。'); process.exit(0); }

  console.log('卡密              类型   状态      使用者        激活时间');
  for (const k of list) {
    const info = keys[k];
    const type = info.permanent ? '永久' : (info.days || 30) + ' 天';
    const used = info.used ? '已使用' : '未使用';
    const by = info.usedBy || '-';
    const at = info.usedAt ? new Date(info.usedAt).toLocaleString('zh-CN') : '-';
    console.log(k.padEnd(20), String(type).padEnd(6), used.padEnd(8), String(by).padEnd(12), at);
  }
  process.exit(0);
}

let permanent = false;
let days = 30;
let count = 1;

if (args[0] === 'permanent' || args[0] === 'perm' || args[0] === '0') {
  permanent = true;
  count = Math.max(1, parseInt(args[1] || '1', 10));
} else {
  days = Math.max(1, parseInt(args[0] || '30', 10));
  count = Math.max(1, parseInt(args[1] || '1', 10));
}

ensure();
const keys = load();
const created = [];

for (let i = 0; i < count; i++) {
  let key;
  do { key = makeKey(); } while (keys[key]);

  if (permanent) {
    keys[key] = { permanent: true, used: false, createdAt: Date.now() };
  } else {
    keys[key] = { days, used: false, createdAt: Date.now() };
  }
  created.push(key);
}

save(keys);

console.log('生成 ' + created.length + ' 张' + (permanent ? '永久卡' : '月卡（' + days + ' 天）') + '：');
for (const k of created) console.log('  ' + k);
