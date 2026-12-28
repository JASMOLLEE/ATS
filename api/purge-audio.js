// 每日排程（wrangler.jsonc 的 crons）：刪除超過保留期限的電訪錄音（結果出來滿 7 天，規則見 audio-keep.sql）。
// 只用公開金鑰；能刪哪些檔由資料庫規則決定（audio.sql），所以就算被外人呼叫，也只會刪掉本來就過期的檔案。
const URL_ = (process.env.SUPABASE_URL || 'https://cvgsdmljfytzywkogxxi.supabase.co').replace(/\/+$/, '');
const KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_GSB6d1t23ZY_ijBbN09Qbw_-ASj5uKc';
const call = async (method, path, body) => {
  const r = await fetch(URL_ + path, { method, headers: { apikey: KEY, 'content-type': 'application/json', authorization: 'Bearer ' + KEY }, body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
  const t = await r.text(); if (!r.ok) throw new Error(`${path} ${r.status} ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
};
module.exports = async (req, res) => {
  res.setHeader('cache-control', 'no-store');
  // 若在 Cloudflare 設了 CRON_SECRET，只接受排程帶的 Authorization: Bearer <CRON_SECRET>（cloudflare/worker.js 會自動帶）；沒設則維持原行為
  if (process.env.CRON_SECRET && req.headers.authorization !== 'Bearer ' + process.env.CRON_SECRET) return res.status(401).json({ ok: false, error: '未授權' });
  try {
    let deleted = 0, left = 0;
    for (let i = 0; i < 5; i++) {
      const names = await call('POST', '/rest/v1/rpc/expired_audio', {}); left = names.length;
      if (!left) break;
      const done = await call('DELETE', '/storage/v1/object/call-audio', { prefixes: names }); deleted += done.length;
      if (!done.length) break;
      left -= done.length;
    }
    if (left > 0) console.error('purge-audio 還有過期錄音沒刪掉', left);
    res.status(left > 0 ? 500 : 200).json({ ok: left <= 0, deleted, left: Math.max(0, left) });
  } catch (e) { console.error('purge-audio', e.message); res.status(500).json({ ok: false, error: '清除失敗，請看伺服器紀錄' }) }
};
