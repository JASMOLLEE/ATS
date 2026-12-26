// 準備 Cloudflare 要放的網頁：把 index.html 複製到 public/，並產生安全標頭
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), out = path.join(root, 'public');
const H = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), geolocation=(), payment=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
};
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(root, 'index.html'), path.join(out, 'index.html'));
fs.writeFileSync(path.join(out, '_headers'), '/*\n' + Object.entries(H).map(([k, v]) => `  ${k}: ${v}\n`).join(''));
console.log('已準備 public/（index.html、_headers）');
