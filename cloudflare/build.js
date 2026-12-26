// 準備 Cloudflare 要放的網頁：把 index.html 複製到 public/，並產生安全標頭（內容直接取自 vercel.json，只維護一份）
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), out = path.join(root, 'public');
const H = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')).headers[0].headers;
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(root, 'index.html'), path.join(out, 'index.html'));
fs.writeFileSync(path.join(out, '_headers'), '/*\n' + H.map(h => `  ${h.key}: ${h.value}\n`).join(''));
console.log('已準備 public/（index.html、_headers）');
