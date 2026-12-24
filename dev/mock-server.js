// 本機模擬 Supabase（不需要安裝資料庫、不需要網路）：auth、資料表 REST、Realtime 都在記憶體裡跑。
// 啟動：npm run dev → 開 http://localhost:8787 ；資料是 dev/seed.js 產生的假資料，重新啟動就還原。
// 每次重新整理頁面都會重新建置 src/，所以改完程式存檔後按 F5 即可。
const http = require('http'), path = require('path');
const { WebSocketServer } = require('ws');
const { build } = require('../build');
const { make, profiles, PW } = require('./seed');
const PORT = +process.env.PORT || 8787;

// 電訪錄音（Supabase Storage 的 call-audio）：檔案放記憶體，權限與 7 天期限比照 audio.sql
const WEEK = 7 * 864e5, BK = 'call-audio';
function tone(sec = 6) { const sr = 8000, n = sr * sec, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(4000 * Math.sin(i / sr * 2 * Math.PI * 440)), 44 + i * 2); return b }
const seedFiles = db => new Map(db.candidates.map(r => r.data.call.audio).filter(Boolean).map(a => [a.path, { buf: tone(), type: 'audio/wav', at: a.at, by: a.by }]));
const raw = req => new Promise(r => { const L = []; req.on('data', d => L.push(d)); req.on('end', () => r(Buffer.concat(L))) });
function filePart(buf, ct) { const m = /boundary=(.+)$/.exec(ct || ''); if (!m) return { buf, type: ct }; const sep = Buffer.from('--' + m[1]); let i = buf.indexOf(sep), best = null; while (i >= 0) { const j = buf.indexOf(sep, i + sep.length); if (j < 0) break; const h = buf.indexOf('\r\n\r\n', i), head = buf.slice(i, h).toString(); if (/filename=/.test(head)) best = { buf: buf.slice(h + 4, j - 2), type: (/content-type: *([^\r\n]+)/i.exec(head) || [])[1] }; i = j } return best }
let DB = {};
function reset() { DB = make(); DB.chat = []; DB.files = seedFiles(DB) }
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
    if (p === '/api/ai/status') return send(res, 200, { ok: true, model: '本機模擬（不是真的 AI）', stt: false });
    if (p === '/api/ai/classify' && req.method === 'POST') {   // 簡易規則假裝 AI，讓畫面可以測；真的 AI 請看 server/server.js
      const b = await body(req) || {};
      return send(res, 200, { items: (b.items || []).map(x => {
        const t = String(x.text || ''), last = (t.split('\n').filter(l => /^對方：/.test(l)).pop() || t);
        const no = /暫不考慮|不考慮|婉拒|祝您找人順利|謝謝您的邀約|不方便|沒辦法|不用了/.test(last);
        return { i: x.i, cat: no ? 3 : 2, reason: '（本機模擬）', prefer: '', agreed: '', human: false, humanNote: '', reply: no ? '您好，謝謝您撥空回覆，祝您接下來求職順利，也希望未來有機會再與您交流！' : '' };
      }) });
    }
    if (/^\/api\/ai\/(screen|interview|rejects|weekly)$/.test(p) && req.method === 'POST') {   // 固定樣板，只為了測畫面
      const b = await body(req) || {}, k = p.slice(8), M = '（本機模擬）';
      if (k === 'screen') return send(res, 200, { score: /業務|銷售|門市/.test(b.resume) ? 84 : 58, match: [M + '有客戶接觸經驗'], confirm: [M + '能否接受外勤到府'], reason: M + '背景相近，部分條件待確認', questions: [1, 2, 3].map(i => ({ q: `${M}依履歷追問第 ${i} 題？`, why: '履歷沒寫清楚' })) });
      if (k === 'interview') return send(res, 200, { questions: [1, 2, 3, 4].map(i => ({ q: `${M}面試追問第 ${i} 題？`, why: '電訪提到但不具體' })) });
      if (k === 'rejects') return send(res, 200, { n: b.items.length, themes: [{ title: M + '工作條件未確認', advice: '先問清楚外勤與輪班', fail: b.items.filter(x => x.kind !== 'ask').length, ask: b.items.filter(x => x.kind === 'ask').length }], checklist: [M + '外勤、輪班是否確認', M + '期望薪資是否填寫'] });
      return send(res, 200, { text: `${M}本期新增邀約 ${b.stats.本期.新增邀約} 人。`, odd: [] });
    }
    if (p.startsWith('/api/ai/')) return send(res, 503, { error: '本機模擬環境沒有這項 AI 功能，請用真的 server/server.js 測' });
    if (p === '/dev/reset') { reset(); return send(res, 200, { ok: true, msg: '假資料已還原' }) }
    if (p === '/auth/v1/token') {
      const b = await body(req);
      if (u.searchParams.get('grant_type') === 'refresh_token') { const e = String(b.refresh_token).slice(2), x = profiles.find(q => q.email === e); return x ? send(res, 200, session(x)) : send(res, 400, { message: 'bad refresh' }) }
      const x = profiles.find(q => q.email === b.email);
      if (!x || b.password !== PW) return send(res, 400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials', message: 'Invalid login credentials' });
      return send(res, 200, session(x));
    }
    if (p === '/auth/v1/user') { const x = userOf(req.headers.authorization); return x ? send(res, 200, session(x).user) : send(res, 401, { msg: 'bad' }) }
    if (p === '/auth/v1/logout') return send(res, 204);
    if (p.startsWith('/storage/v1/object/')) {
      const who = userOf(req.headers.authorization) || {}, rest = decodeURIComponent(p.slice(19)), live = f => f && Date.now() - f.at < WEEK, hear = f => live(f) && (['mgr', 'adm'].includes(who.role) || f.by === who.id);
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
    if (rp) {
      if (rp[1] === 'login_roster') return send(res, 200, profiles.filter(x => x.active).map(({ name, role, email }) => ({ name, role, email })));
      if (rp[1] === 'expired_audio') return send(res, 200, [...DB.files].filter(([, f]) => Date.now() - f.at >= WEEK).map(([k]) => k));
      return send(res, 200, null);   // snap_if_due 等：本機不做
    }
    const m = p.match(/^\/rest\/v1\/(\w+)$/);
    if (m) {
      const t = m[1], sub = subOf(req.headers.authorization);
      if (!sub) return send(res, 401, { message: 'no jwt' });
      if (t === 'chat') {   // 聊天室：欄位式資料表，群組權限比照 chat.sql
        const can = r => r === 'all' || (userOf(req.headers.authorization) || {}).role === 'hr', q = k => (u.searchParams.get(k) || '').replace(/^eq\./, '');
        if (req.method === 'GET') return send(res, 200, DB.chat.filter(x => can(x.room) && x.room === q('room')).slice(-200).reverse());
        if (req.method === 'POST') {
          const b = await body(req); if (!can(b.room)) return send(res, 403, { message: 'new row violates row-level security policy' });
          const x = { id: b.id, room: b.room, uid: sub, body: b.body, at: new Date().toISOString() }; DB.chat.push(x); broadcast('chat', 'INSERT', x, c => x.room === 'all' || (profiles.find(p => p.id === c.uid) || {}).role === 'hr'); return send(res, 201);
        }
        if (req.method === 'DELETE') { const i = DB.chat.findIndex(x => x.id === q('id') && x.uid === sub); if (i >= 0) broadcast('chat', 'DELETE', { id: DB.chat.splice(i, 1)[0].id }); return send(res, 204) }
      }
      if (t === 'profiles') return send(res, 200, profiles.map(({ id, name, role, base, active, created_at }) => ({ id, name, role, base, active, created_at })));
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
        for (const x of inc) {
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
