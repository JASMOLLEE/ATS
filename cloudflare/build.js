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
// 另開一個站接別的資料庫：Cloudflare 的 Build variables 設 SUPABASE_URL、SUPABASE_ANON_KEY（只能用 publishable／anon key）。兩個要一起設
const { SUPABASE_URL: U, SUPABASE_ANON_KEY: K } = process.env;
if (U || K) {
  if (!U || !K) throw new Error('SUPABASE_URL 和 SUPABASE_ANON_KEY 要一起設定');
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(U) || !/^[A-Za-z0-9._-]+$/.test(K) || /^sb_secret_/.test(K) || /service_role/.test(Buffer.from(K.split('.')[1] || '', 'base64').toString())) throw new Error('SUPABASE 設定格式不對，或用到了不能公開的金鑰');
  const f = path.join(out, 'index.html');
  let h = fs.readFileSync(f, 'utf8');
  for (const [n, v] of [['SUPABASE_URL', U.replace(/\/$/, '')], ['SUPABASE_ANON_KEY', K]]) {
    const re = new RegExp(`const ${n}='[^']*';`);
    if (!re.test(h)) throw new Error('找不到 ' + n);
    h = h.replace(re, () => `const ${n}='${v}';`);
  }
  fs.writeFileSync(f, h);
}
// 讀履歷 PDF 的工具：用到時才下載，不放進 index.html
const pd = path.dirname(require.resolve('pdfjs-dist/package.json')), vd = path.join(out, 'vendor/pdf');
fs.mkdirSync(vd, { recursive: true });
for (const f of ['pdf.min.mjs', 'pdf.worker.min.mjs', 'pdf.renderer.min.mjs']) fs.copyFileSync(path.join(pd, 'legacy/build', f), path.join(vd, f));
fs.copyFileSync(path.join(pd, 'LICENSE'), path.join(vd, 'LICENSE'));
fs.cpSync(path.join(pd, 'cmaps'), path.join(vd, 'cmaps'), { recursive: true });
console.log('資料庫：' + (U || '預設（原本的正式站）'));
fs.writeFileSync(path.join(out, '_headers'), '/*\n' + Object.entries(H).map(([k, v]) => `  ${k}: ${v}\n`).join(''));
console.log('已準備 public/（index.html、_headers）');
