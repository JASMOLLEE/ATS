// 一鍵建置：把 src/ 的 head.html、style.css、js/*.js 與兩個函式庫組成單一 index.html
//   npm run build        → index.html（正式版，連正式 Supabase）
//   npm run build:dev    → dist/index.dev.html（連本機模擬後端，見 dev/）
const fs = require('fs'), path = require('path');
const R = p => path.join(__dirname, p);
const read = p => fs.readFileSync(p, 'utf8');
const esc = s => s.replace(/<\/script/g, '<\\/script');

function build({ dev = false, port = 8787 } = {}) {
  const css = read(R('src/style.css'));
  const head = read(R('src/head.html')).replace('__CSS__', () => css);
  const parts = fs.readdirSync(R('src/js')).filter(f => f.endsWith('.js')).sort().map(f => read(R('src/js/' + f)));
  let js = '{\n' + parts.join('') + '}';
  if (dev) {
    js = js.replace(/const SUPABASE_URL='[^']*';/, `const SUPABASE_URL='http://localhost:${port}';`)
           .replace(/const SUPABASE_ANON_KEY='[^']*';/, "const SUPABASE_ANON_KEY='dev-anon-key';");
  }
  const lib1 = read(require.resolve('@supabase/supabase-js/dist/umd/supabase.js'));
  const lib2 = read(R('node_modules/exceljs/dist/exceljs.min.js'));
  return head + '\n<div id="app"><p style="padding:24px">載入中…</p></div>\n<dialog id="dlg"><form method="dialog" id="dlgf"></form></dialog>\n<div id="toast" role="status"></div>\n<script>'
    + esc(lib1) + '</script>\n<script>' + esc(lib2) + '</script>\n<script>\n' + js + '\n</script>\n</body>\n</html>\n';
}

// 104 擴充功能用的讀取程式：和書籤同一份原始碼，免得兩邊規則不同
function buildExt() {
  const src = read(R('src/js/19-104-bookmarklet.js')), cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('找不到 ' + a); return src.slice(i + a.length, j) };
  const top = '// 自動產生，請改 src/js/19-104-bookmarklet.js 後執行 npm run build\n';
  const bm = cut('const BM_SRC=', '.toString();').replace("'__APP__'", 'window.__atsCfg.app').replace('__DAYS__', 'window.__atsCfg.days').replace('__JOBS__', 'window.__atsCfg.jobs');
  const inv = cut('const BM2_SRC=', '.toString();').replace('__TPL__', 'window.__atsTpl||' + JSON.stringify(cut('const INV_TPL=`', '`;')));
  if (/__(APP|DAYS|JOBS|TPL)__/.test(bm + inv)) throw new Error('擴充功能還有沒換掉的設定');
  fs.writeFileSync(R('104-extension/reader.js'), top + '(' + bm + ')();\n'); fs.writeFileSync(R('104-extension/invite.js'), top + '(' + inv + ')();\n');
}

module.exports = { build };

if (require.main === module) {
  const dev = process.argv.includes('--dev');
  const out = dev ? R('dist/index.dev.html') : R('index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const html = build({ dev });
  fs.writeFileSync(out, html);
  if (!dev) buildExt();
  console.log('已建置', path.relative(__dirname, out), (html.length / 1024).toFixed(0) + ' KB');
}
