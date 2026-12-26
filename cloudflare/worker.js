// Cloudflare 入口：把 api/ 底下原本給 Vercel 用的三支程式接到 Cloudflare Workers。
// 功能邏輯都在 api/ 與 server/ai-core.js，兩個平台共用同一份；這裡只做格式轉換。
// 網頁（public/index.html）由 Cloudflare 直接回應，不經過這支程式（見 wrangler.jsonc 的 run_worker_first）。
import ai from '../api/ai/[action].js';
import bridge from '../api/bridge.js';
import purge from '../api/purge-audio.js';

const MAX_BODY = 4.5 * 1024 * 1024; // 和 Vercel 的上限一致
const json = (code, o) => new Response(JSON.stringify(o), { status: code, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });

/* 用 Vercel 的 (req, res) 寫法執行一支程式，回傳標準的 Response */
async function run(handler, request, query) {
  let body;
  if (!['GET', 'HEAD'].includes(request.method)) {
    if (+request.headers.get('content-length') > MAX_BODY) return json(413, { error: '內容太大' });
    const buf = Buffer.from(await request.arrayBuffer());
    if (buf.length > MAX_BODY) return json(413, { error: '內容太大' });
    if (/^application\/json/i.test(request.headers.get('content-type') || '')) {
      try { body = buf.length ? JSON.parse(buf.toString('utf8')) : {} } catch (e) { return json(400, { error: 'JSON 格式不正確' }) }
    } else body = /^text\//i.test(request.headers.get('content-type') || '') ? buf.toString('utf8') : buf;
  }
  const req = { method: request.method, url: request.url, headers: Object.fromEntries(request.headers), query, body };
  const headers = new Headers({ 'x-content-type-options': 'nosniff' });
  return new Promise((resolve, reject) => {
    const res = {
      statusCode: 200,
      setHeader(k, v) { headers.set(k, String(v)) },
      status(c) { res.statusCode = c; return res },
      json(o) { headers.set('content-type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)) },
      end(t) { resolve(new Response(t ?? null, { status: res.statusCode, headers })) },
    };
    Promise.resolve(handler(req, res)).then(() => reject(new Error('沒有回應')), reject);
  });
}

export default {
  async fetch(request, env) {
    const u = new URL(request.url), query = Object.fromEntries(u.searchParams);
    try {
      const m = /^\/api\/ai\/([\w-]+)$/.exec(u.pathname);
      if (m) return await run(ai, request, { ...query, action: m[1] });
      if (u.pathname === '/api/bridge') return await run(bridge, request, query);
      if (u.pathname === '/api/purge-audio') return await run(purge, request, query);
      if (u.pathname.startsWith('/api/')) return json(404, { error: 'not found' });
      return env.ASSETS.fetch(request);
    } catch (e) { console.error('worker', e.message); return json(500, { error: '伺服器錯誤' }) }
  },
  /* 每天台北時間凌晨 3 點：刪除滿 7 天的錄音 */
  async scheduled(event, env) {
    const headers = env.CRON_SECRET ? { authorization: 'Bearer ' + env.CRON_SECRET } : {};
    const r = await run(purge, new Request('https://cron.local/api/purge-audio', { headers }), {});
    if (!r.ok) throw new Error('刪除過期錄音失敗：' + r.status);
  },
};
