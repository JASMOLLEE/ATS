// 檢查建置出來的 JS 沒有語法錯誤：npm run check
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(require('path').join(__dirname, '../dist/index.dev.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const js = scripts[scripts.length - 1];
try { new vm.Script(js, { filename: 'app.js' }); console.log('語法檢查通過'); }
catch (e) { console.error('語法錯誤：', e.message); process.exit(1); }
