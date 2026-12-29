// 本機模擬 Supabase（不需要安裝資料庫、不需要網路）：auth、資料表 REST、Realtime 都在記憶體裡跑。
// 啟動：npm run dev → 開 http://localhost:8787 ；資料是 dev/seed.js 產生的假資料，重新啟動就還原。
// 每次重新整理頁面都會重新建置 src/，所以改完程式存檔後按 F5 即可。
const http = require('http'), path = require('path');
const { WebSocketServer } = require('ws');
const { build } = require('../build');
const { make, profiles, PW } = require('./seed');
const fake = require('./fake-import');
const PORT = +process.env.PORT || 8787;

// 電訪錄音（Supabase Storage 的 call-audio）：檔案放記憶體，權限與 7 天期限比照 audio.sql
const WEEK = 7 * 864e5, BK = 'call-audio', RK = 'resume-files';
// 比照 audio-keep.sql：有人指到的錄音，結果出來滿 7 天才過期；沒人指到的上傳滿 7 天過期
function expired(f) { const a = DB.candidates.map(r => r.data.call?.audio).find(x => x && DB.files.get(x.path) === f); return a ? !!a.doneAt && Date.now() - Math.max(a.doneAt, a.at) >= WEEK : Date.now() - f.at >= WEEK }
function tone(sec = 6) { const sr = 8000, n = sr * sec, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(4000 * Math.sin(i / sr * 2 * Math.PI * 440)), 44 + i * 2); return b }
const seedFiles = db => new Map(db.candidates.map(r => r.data.call.audio).filter(Boolean).map(a => [a.path, { buf: tone(), type: 'audio/wav', at: a.at, by: a.by }]));
// 假的 AI 推薦點與疑慮點：照圖卡判斷組字，沒有圖卡就用電訪紀錄的前幾條
const pcFake = b => { const L = b.card || [], f = (b.facts || []).map(x => x.k + '：' + x.t), pick = (ok, n) => L.filter(x => (x.判斷 === '符合') === ok).slice(0, n).map(x => ok ? `${x.項目.split('、')[0]}符合：${x.內容}` : x.判斷 === '沒提到' ? `電訪沒提到${x.項目}，面談要問` : `${x.項目}要再確認：${x.內容}`); const cons = L.length ? pick(false, 4) : f.slice(3, 5); return { pros: L.length ? pick(true, 4) : f.slice(0, 3), cons: cons.length ? cons : ['離職原因和穩定度，面談要再確認'] } };
const raw = req => new Promise(r => { const L = []; req.on('data', d => L.push(d)); req.on('end', () => r(Buffer.concat(L))) });
function filePart(buf, ct) { const m = /boundary=(.+)$/.exec(ct || ''); if (!m) return { buf, type: ct }; const sep = Buffer.from('--' + m[1]); let i = buf.indexOf(sep), best = null; while (i >= 0) { const j = buf.indexOf(sep, i + sep.length); if (j < 0) break; const h = buf.indexOf('\r\n\r\n', i), head = buf.slice(i, h).toString(); if (/filename=/.test(head)) best = { buf: buf.slice(h + 4, j - 2), type: (/content-type: *([^\r\n]+)/i.exec(head) || [])[1] }; i = j } return best }
const h = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function chatPage(d) {
  const L = (d.msgHist || []).flatMap(x => String(x.text).split('\n')).map(t => `<p class="${t.startsWith('我方') ? 'me' : ''}"><span>${h(t.replace(/^(我方|對方)：/, ''))}</span></p>`).join('');
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>模擬 104 對話</title>
<style>body{font:15px/1.6 system-ui;max-width:640px;margin:0 auto;padding:16px}p{display:flex;margin:8px 0}p.me{justify-content:flex-end}span{background:#f1ede8;border-radius:10px;padding:8px 12px;max-width:80%;white-space:pre-wrap}.me span{background:#fdeede}textarea{width:100%;box-sizing:border-box;min-height:110px;padding:8px;font:inherit}button{font:inherit;padding:8px 20px;margin-top:8px}small{color:#777}</style>
<h3>模擬 104 對話｜${h(d.name)}</h3><small>本機假資料，按「傳送」不會送給任何人，也不會存檔。</small><div id="log">${L}</div><textarea id="t"></textarea><button id="s">傳送</button>
<script>t.value=decodeURIComponent((location.hash.match(/atsfill=([^&]*)/)||[])[1]||'');s.onclick=()=>{if(!t.value.trim())return;const p=document.createElement('p'),x=document.createElement('span');p.className='me';x.textContent=t.value;p.append(x);log.append(p);t.value=''}</script>`;
}
let DB = {};
function reset(o) { DB = make(Date.now(), o); DB.files = seedFiles(DB); DB.resume = new Map(); DB.sessions = seedSessions(Date.now()) }
// 假的登入紀錄（比照 login-log.sql）：前三天每個帳號各一次，最後一天的沒按登出
function seedSessions(now) { const L = []; profiles.filter(p => p.active !== false).forEach((p, i) => [3, 2, 1].forEach(d => { const a = now - d * 864e5 + i * 6e5, iso = t => new Date(t).toISOString(); L.push({ id: L.length + 1, uid: p.id, login_at: iso(a), last_at: iso(a + 3 * 36e5), logout_at: d === 1 ? null : iso(a + 3 * 36e5) }) })); return L }
reset();
const TABLES = ['candidates', 'duty', 'outreach', 'offers', 'msgs', 'app_kv'];

const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const exp = () => Math.floor(Date.now() / 1e3) + 3600;
const jwt = (u) => `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: u.id, email: u.email, role: 'authenticated', aud: 'authenticated', exp: exp() })}.dev`;
const subOf = h => { try { return JSON.parse(Buffer.from((h || '').replace('Bearer ', '').split('.')[1], 'base64url')).sub } catch (e) { return null } };
const userOf = h => profiles.find(p => p.id === subOf(h));
const session = u => ({ access_token: jwt(u), token_type: 'bearer', expires_in: 3600, expires_at: exp(), refresh_token: 'r-' + u.email,
  user: { id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, app_metadata: {}, user_metadata: {}, created_at: u.created_at } });

const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); res.end(obj === undefined ? '' : JSON.stringify(obj)) };
const body = req => new Promise(r => { let s = ''; req.on('data', d => s += d); req.on('end', () => { try { r(s ? JSON.parse(s) : null) } catch (e) { r(null) } }) });

const clients = new Set();
const enc = (c, o) => c.v2 ? JSON.stringify([o.join_ref ?? null, o.ref ?? null, o.topic, o.event, o.payload]) : JSON.stringify(o);
function broadcast(table, type, rec, may = () => true) {
  for (const c of clients) if (may(c)) for (const b of c.binds) if (b.table === table && (b.event === '*' || b.event === type))
    c.ws.send(enc(c, { topic: b.topic, event: 'postgres_changes', payload: { ids: [b.id], data: { schema: 'public', table, commit_timestamp: new Date().toISOString(), type, record: type === 'DELETE' ? {} : rec, old_record: type === 'DELETE' ? rec : {}, columns: [], errors: null } }, ref: null }));
}

const srv = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), p = u.pathname;
  if (req.method === 'OPTIONS') { res.writeHead(204, { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }); return res.end() }
  try {
    if (p === '/' || p === '/index.html') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); return res.end(build({ dev: true, port: PORT })) }
    if (/^\/vendor\/pdf\/(cmaps\/)?[\w.-]+$/.test(p)) {   // 讀履歷 PDF 的工具；正式站由 cloudflare/build.js 複製
      const q = p.slice(12), f = require('path').join(__dirname, '../node_modules/pdfjs-dist', q.startsWith('cmaps/') ? q : 'legacy/build/' + q);
      if (!require('fs').existsSync(f)) return send(res, 404, { error: '請先執行 npm install' });
      res.writeHead(200, { 'content-type': q.endsWith('.mjs') ? 'text/javascript' : 'application/octet-stream' }); return res.end(require('fs').readFileSync(f));
    }
    if (p === '/api/ai/status') return send(res, 200, { ok: true, configured: true, provider: '本機模擬', model: '不是真的 AI', stt: false });
    if (p === '/api/ai/classify' && req.method === 'POST') {   // 簡易規則假裝 AI，讓畫面可以測；真的 AI 請看 server/server.js
      const b = await body(req) || {};
      return send(res, 200, { items: (b.items || []).map(x => {
        const t = String(x.text || ''), last = (t.split('\n').filter(l => /^對方：/.test(l)).pop() || t);
        const no = /暫不考慮|不考慮|婉拒|祝您找人順利|謝謝您的邀約|不方便|沒辦法|不用了/.test(last) && !/改|時段|時間/.test(last);
        const ours = t.split(/\n(?=對方：)/).slice(-2, -1)[0] || '', yes = !no && /以下時段|\d{1,2}\/\d{1,2}[^\n]*\d{1,2}[:：]\d{2}/.test(ours.split('\n').filter(l => /^我方：/.test(l)).pop() || '') && /可以|好的|沒問題|方便/.test(last) && !/改|換|別的/.test(last);
        return { i: x.i, cat: no ? 3 : yes ? 4 : 2, reason: '（本機模擬）', prefer: '', agreed: '', human: false, humanNote: '', reply: no ? '您好，謝謝您撥空回覆，祝您工作順心，也希望未來有機會再與您交流！' : '' };
      }) });
    }
    if (/^\/api\/ai\/(screen|interview|rejects|weekly)$/.test(p) && req.method === 'POST') {   // 固定樣板，只為了測畫面
      const b = await body(req) || {}, k = p.slice(8), M = '（本機模擬）';
      if (k === 'screen') { const hit = (String(b.resume).match(/[^\n]*(?:業務|銷售|門市)[^\n]*/) || [''])[0].trim().slice(0, 40), C = [['exp', '面對客人、銷售或商品介紹經驗', 40, hit ? 'yes' : 'ask', hit], ['mode', '外勤到府、業績制或輪班經驗', 25, 'yes', M + '到府'], ['diy', '居家修繕、裝修、施工或相關商品背景', 20, 'ask', ''], ['care', '處理客人問題或客訴的具體例子', 15, 'ask', '']].map(([k, t, w, m, e]) => ({ k, t, w, m, e }));
      return send(res, 200, { crit: C, score: Math.round(C.reduce((a, x) => a + x.w * (x.m === 'yes' ? 1 : .5), 0)), match: [M + '有客戶接觸經驗'], confirm: [M + '能否接受外勤到府'], reason: M + '背景相近，部分條件待確認', questions: [1, 2, 3].map(i => ({ q: `${M}依履歷追問第 ${i} 題？`, why: '履歷沒寫清楚' })) }) }
      if (k === 'interview') return send(res, 200, { questions: [1, 2, 3, 4].map(i => ({ q: `${M}面試追問第 ${i} 題？`, why: '電訪提到但不具體' })) });
      if (k === 'rejects') return send(res, 200, { n: b.items.length, themes: [{ title: M + '工作條件未確認', advice: '先問清楚外勤與輪班', fail: b.items.filter(x => x.kind !== 'ask').length, ask: b.items.filter(x => x.kind === 'ask').length }], checklist: [M + '外勤、輪班是否確認', M + '期望薪資是否填寫'] });
      return send(res, 200, { text: `${M}本期新增邀約 ${b.stats.本期.新增邀約} 人。`, odd: [] });
    }
    if (p === '/api/ai/rcard' && req.method === 'POST') { const b = await body(req) || {}, L = String(b.resume).split('\n').map(x => x.trim()).filter(Boolean), g = r => L.find(x => r.test(x)) || ''; return send(res, 200, { v: { work: g(/\d\s*年/), exp: g(/業務|銷售|門市|專櫃/), mode: g(/到府|外勤|業績|輪班/), area: g(/希望地點/), diy: g(/修繕|水電|五金|系統櫃/) }, live: (m => m ? { county: m[1], dist: m[2] || '' } : null)(String(b.resume).match(/(?:目前住在|現居於)\s*([^\s，。]{2}[市縣])([^\s，。]{1,3}[區鄉鎮市])?/)), ta: g(/五金|家飾|系統櫃|修繕/) ? '3 居家產業' : g(/門市|專櫃/) ? '1 門市服務' : g(/業務|銷售/) ? '2 業務' : '' }) }
    if (p === '/api/ai/fill' && req.method === 'POST') {   // 逐字稿每一行含題目短標籤就填進去，例：「交通工具：有機車」
      const b = await body(req) || {}, answers = {};
      for (const q of b.questions || []) { const k = String(q.q).split('：')[0], l = String(b.transcript || '').split('\n').find(x => x.startsWith(k)); if (l) answers[q.id] = { text: l.replace(/^[^：:]*[：:]/, '').trim(), pick: q.opts && q.opts.includes('有') ? '有' : '', conf: .9 } }
      return send(res, 200, { answers });
    }
    if (p === '/api/ai/summary' && req.method === 'POST') return send(res, 200, { points: ['（本機模擬）電訪重點'], rec: '推薦', fit: 80, pros: ['（本機模擬）摘要優點'], cons: ['（本機模擬）摘要顧慮'], comment: '（本機模擬）', todo: '' });
    if (p === '/api/ai/record' && req.method === 'POST') { const b = await body(req) || {}; return send(res, 200, { items: String(b.transcript || '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 40).map((x, i) => ({ k: ['工作經歷', '業績與獎金', '薪資'][i % 3], t: '（本機模擬）整理：' + x, s: x.slice(0, 40) })) }) }
    if (p === '/api/ai/card' && req.method === 'POST') { const b = await body(req) || {}, pc = !!b.card; return send(res, 200, { v: pc ? {} : { heart: '（本機模擬）提到會主動幫客人找商品', talk: '（本機模擬）回答清楚', drive: '（本機模擬）可以接受目標' }, r: pc || !b.facts ? {} : { heart: [0], talk: [0, 1].filter(i => i < b.facts.length) }, m: pc ? {} : { exp: 'ask', car: 'ask', heart: 'yes', talk: 'yes' }, ...pcFake(b) }) }
    if (p.startsWith('/api/ai/')) return send(res, 503, { error: '本機模擬環境沒有這項 AI 功能，請用真的 server/server.js 測' });
    if (p === '/dev/import') { res.writeHead(302, { location: '/#imp=' + fake.encode(fake.batch(+u.searchParams.get('r') || 1)), 'cache-control': 'no-store' }); return res.end() }   // 假裝按了書籤
    if (p === '/dev/104chat') {   // 模擬的 104 對話頁：只顯示假對話，「傳送」不會送出任何東西
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); return res.end(chatPage((DB.candidates.find(r => r.id === u.searchParams.get('id')) || {}).data || {}))
    }
    if (p === '/dev/reset') { reset({ backup: u.searchParams.get('backup') || 'ok' }); return send(res, 200, { ok: true, msg: '假資料已還原' }) }
    if (p === '/auth/v1/token') {
      const b = await body(req);
      if (u.searchParams.get('grant_type') === 'refresh_token') { const e = String(b.refresh_token).slice(2), x = profiles.find(q => q.email === e); return x ? send(res, 200, session(x)) : send(res, 400, { message: 'bad refresh' }) }
      const x = profiles.find(q => q.email === b.email);
      if (!x || b.password !== PW) return send(res, 400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials', message: 'Invalid login credentials' });
      return send(res, 200, session(x));
    }
    if (p === '/auth/v1/user') { const x = userOf(req.headers.authorization); return x ? send(res, 200, session(x).user) : send(res, 401, { msg: 'bad' }) }
    if (p === '/auth/v1/logout') return send(res, 204);
    if (p.startsWith('/storage/v1/object/' + RK)) {   // 履歷原檔：權限比照 resume.sql（實習生、主管、管理員）
      const who = userOf(req.headers.authorization) || {}, k = decodeURIComponent(p.slice(20 + RK.length)); if (!['hr', 'mgr', 'adm'].includes(who.role)) return send(res, 400, { statusCode: '403', error: 'Unauthorized', message: 'new row violates row-level security policy' });
      if (req.method === 'POST') { const b = filePart(await raw(req), req.headers['content-type']); DB.resume.set(k, b); return send(res, 200, { Id: k, Key: RK + '/' + k }) }
      if (req.method === 'DELETE') { const b = await body(req); b.prefixes.forEach(x => DB.resume.delete(x)); return send(res, 200, b.prefixes.map(name => ({ name }))) }
      const f = DB.resume.get(k); if (!f) return send(res, 400, { statusCode: '404', error: 'not_found', message: 'Object not found' });
      res.writeHead(200, { 'content-type': f.type || 'application/octet-stream', 'content-length': f.buf.length }); return res.end(f.buf);
    }
    if (p.startsWith('/storage/v1/object/')) {
      const who = userOf(req.headers.authorization) || {}, rest = decodeURIComponent(p.slice(19)), live = f => f && !expired(f), hear = f => live(f) && (['mgr', 'adm'].includes(who.role) || f.by === who.id);
      const deny = () => send(res, 400, { statusCode: '403', error: 'Unauthorized', message: 'new row violates row-level security policy' }), none = () => send(res, 400, { statusCode: '404', error: 'not_found', message: 'Object not found' });
      if (req.method === 'GET' && rest.startsWith('sign/' + BK + '/')) {
        const f = DB.files.get(rest.slice(6 + BK.length)); if (!f || !u.searchParams.get('token')) return none();
        const m = /bytes=(\d+)-(\d*)/.exec(req.headers.range || ''), a = m ? +m[1] : 0, z = m && m[2] ? +m[2] : f.buf.length - 1;
        res.writeHead(m ? 206 : 200, { 'content-type': f.type, 'accept-ranges': 'bytes', 'content-length': z - a + 1, ...(m ? { 'content-range': `bytes ${a}-${z}/${f.buf.length}` } : {}) }); return res.end(f.buf.slice(a, z + 1));
      }
      if (req.method === 'POST' && rest.startsWith('sign/' + BK + '/')) { const k = rest.slice(6 + BK.length), f = DB.files.get(k); await raw(req); return hear(f) ? send(res, 200, { signedURL: `/object/sign/${BK}/${k}?token=dev` }) : none() }
      if (req.method === 'POST' && rest.startsWith(BK + '/')) { const b = filePart(await raw(req), req.headers['content-type']); if (!['hr', 'mgr', 'adm'].includes(who.role)) return deny(); const k = rest.slice(BK.length + 1); DB.files.set(k, { buf: b.buf, type: b.type, at: Date.now(), by: who.id }); return send(res, 200, { Id: k, Key: BK + '/' + k }) }
      if (req.method === 'DELETE' && rest === BK) { const b = await body(req), out = []; for (const k of b.prefixes) { const f = DB.files.get(k); if (f && (!live(f) || hear(f))) { DB.files.delete(k); out.push({ name: k }) } } return send(res, 200, out) }
      if (req.method === 'GET' && rest === 'dev-list') return send(res, 200, [...DB.files.keys()]);
    }
    const rp = p.match(/^\/rest\/v1\/rpc\/(\w+)$/);
    if (p === '/rest/v1/login_sessions') { const x = userOf(req.headers.authorization); return send(res, 200, x && ['mgr', 'adm'].includes(x.role) ? [...DB.sessions].sort((a, b) => a.login_at < b.login_at ? 1 : -1) : []) }
    if (rp) {
      if (/^session_(start|ping|end)$/.test(rp[1])) {
        const x = userOf(req.headers.authorization), b = await body(req) || {}, now = new Date().toISOString(); if (!x) return send(res, 401, { message: 'not allowed' })
        if (rp[1] === 'session_start') { const id = DB.sessions.length + 1; DB.sessions.push({ id, uid: x.id, login_at: now, last_at: now, logout_at: null }); return send(res, 200, id) }
        const s = DB.sessions.find(r => r.id === b.p && r.uid === x.id && !r.logout_at); if (s) { s.last_at = now; if (rp[1] === 'session_end') s.logout_at = now } return send(res, 200, null)
      }
      if (rp[1] === 'set_store_hc') {   // 比照 store-accounts.sql：只改自己門市那一間
        const x = userOf(req.headers.authorization) || {}, b = await body(req) || {}, bad = m => send(res, 400, { message: m });
        if (x.role !== 'hr' || !x.store) return bad('這個帳號沒有設定門市'); if (!['cur', 'target', 'note'].includes(b.k)) return bad('不能改這個欄位');
        const r = DB.app_kv.find(q => q.id === 'storeHC'), row = r && r.data.rows.find(q => q.code === x.store); if (!row) return bad('找不到門市');
        row[b.k] = b.k === 'note' ? b.v : +b.v; broadcast('app_kv', 'UPDATE', { id: 'storeHC', data: r.data }); return send(res, 200, r.data);
      }
      if (rp[1] === 'login_roster') return send(res, 200, profiles.filter(x => x.active).map(({ name, role, email }) => ({ name, role, email })));
      if (rp[1] === 'expired_audio') return send(res, 200, [...DB.files].filter(([, f]) => expired(f)).map(([k]) => k));
      return send(res, 200, null);   // snap_if_due 等：本機不做
    }
    const m = p.match(/^\/rest\/v1\/(\w+)$/);
    if (m) {
      const t = m[1], sub = subOf(req.headers.authorization);
      if (!sub) return send(res, 401, { message: 'no jwt' });
      if (t === 'profiles') return send(res, 200, profiles.map(({ email, ...x }) => x));
      if (!TABLES.includes(t)) return send(res, req.method === 'GET' ? 200 : 201, req.method === 'GET' ? [] : null);   // snapshots、ai_usage 等：本機回空
      const rows = DB[t];
      if (req.method === 'GET') {
        const lim = +u.searchParams.get('limit') || 1000, off = +u.searchParams.get('offset') || 0;
        let r = rows.slice().sort((a, b) => a.id < b.id ? -1 : 1);
        for (const [k, v] of u.searchParams) {
          if (k === 'id') r = r.filter(x => x.id === v.replace(/^eq\./, ''));
          else if (k.startsWith('data->>')) r = r.filter(x => String(x.data[k.slice(7)]) === v.replace(/^eq\./, ''));
        }
        return send(res, 200, r.slice(off, off + lim));
      }
      if (req.method === 'POST') {
        const inc = await body(req) || [];
        const hr = (profiles.find(q => q.id === sub) || {}).role === 'hr';
        for (const x of inc) {
          if (t === 'app_kv' && hr && ['storeHC', 'regions'].includes(x.id)) continue;   // 比照 store-accounts.sql：實習生不能直接改編制
          const i = rows.findIndex(r => r.id === x.id), type = i >= 0 ? 'UPDATE' : 'INSERT';
          if (i >= 0) rows[i] = { id: x.id, data: x.data }; else rows.push({ id: x.id, data: x.data });
          broadcast(t, type, { id: x.id, data: x.data });
        }
        return send(res, 201);
      }
      if (req.method === 'DELETE') {
        const f = u.searchParams.get('id') || '';
        const ids = [...f.replace(/^in\.\(|\)$/g, '').matchAll(/"((?:[^"\\]|\\.)*)"|([^,]+)/g)].map(a => (a[1] ?? a[2]).replace(/\\(.)/g, '$1'));
        DB[t] = rows.filter(r => !ids.includes(r.id)); ids.forEach(id => broadcast(t, 'DELETE', { id }));
        return send(res, 204);
      }
    }
    send(res, 404, { message: 'not found ' + p });
  } catch (e) { console.error('ERR', req.method, req.url, e.message); send(res, 500, { message: e.message }) }
});

const wss = new WebSocketServer({ server: srv, path: '/realtime/v1/websocket' });
wss.on('connection', (ws, rq) => {
  const c = { ws, binds: [], uid: null, v2: /vsn=2/.test(rq.url) }; clients.add(c);
  ws.on('close', () => clients.delete(c));
  ws.on('message', m => {
    let d = JSON.parse(m); if (Array.isArray(d)) d = { join_ref: d[0], ref: d[1], topic: d[2], event: d[3], payload: d[4] };
    if (d.event === 'heartbeat') return ws.send(enc(c, { topic: 'phoenix', event: 'phx_reply', payload: { status: 'ok', response: {} }, ref: d.ref }));
    if (d.event === 'phx_join') {
      c.uid = subOf(d.payload.access_token); const pc = (d.payload.config && d.payload.config.postgres_changes) || [];
      const mine = pc.map((x, i) => ({ id: i + 1, topic: d.topic, table: x.table, event: x.event })); c.binds = c.binds.filter(b => b.topic !== d.topic).concat(mine);
      ws.send(enc(c, { topic: d.topic, event: 'phx_reply', payload: { status: 'ok', response: { postgres_changes: mine.map(b => ({ id: b.id, event: b.event, schema: 'public', table: b.table })) } }, ref: d.ref, join_ref: d.join_ref }));
    }
    if (d.event === 'phx_leave') { c.binds = c.binds.filter(b => b.topic !== d.topic); ws.send(enc(c, { topic: d.topic, event: 'phx_reply', payload: { status: 'ok', response: {} }, ref: d.ref, join_ref: d.join_ref })) }
  });
});
srv.listen(PORT, () => {
  console.log(`\n特力屋 ATS 本機開發站：http://localhost:${PORT}`);
  console.log('登入：用「我是」選單挑任一測試帳號，團隊通關碼 ' + PW);
  console.log('帳號：' + profiles.map(p => `${p.name}（${p.role === 'hr' ? (p.base === 'phone' ? '電話班' : '訊息班') : p.role === 'mgr' ? '主管' : p.role === 'dir' ? '總監' : '管理員'}）`).join('、'));
  console.log('假資料只存在記憶體，重新啟動或開 http://localhost:' + PORT + '/dev/reset 就還原。\n');
});
