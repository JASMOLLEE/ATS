# 搬到 Cloudflare

網頁、AI、104 擴充功能後端、每日刪錄音都放在同一個 Cloudflare Worker。資料仍在 Supabase，不用搬。切換前 Vercel 保留不動，兩邊可以同時運作。

> 測試網址接的是**正式的 Supabase 資料**。在上面新增或刪除人選，正式網站也會看到。

## 一、先架測試網址
1. 登入 Cloudflare，開 **Workers & Pages → Create application → GitHub**，授權並選這個 repo。
2. 設定：
   - 名稱：`ats`（要和 `wrangler.jsonc` 的 `name` 一樣，不然會失敗）
   - Git branch：先選 `dev`
   - Build command：留空
   - Deploy command：`npx wrangler deploy`（預設值）
3. 按 **Save and Deploy**，完成後會得到 `https://ats.<你的帳號>.workers.dev`。
4. 到這個 Worker 的 **Settings → Variables and Secrets → Add**，類型選 **Secret**，新增後按 **Deploy**：

| 名稱 | 必要 | 用途 |
|---|:-:|---|
| `ANTHROPIC_API_KEY` | ✓ | AI 功能 |
| `ANTHROPIC_MODEL` | | 更換模型 |
| `STT_API_KEY` | | 錄音轉文字 |
| `CRON_SECRET` | | 自訂一串亂碼，只讓排程能呼叫刪錄音 |

金鑰只在 Cloudflare 後台填，不要寫進 `wrangler.jsonc` 或貼到對話裡。

## 二、在測試網址確認
- 開 `/api/ai/status`，看到 `"host":"Cloudflare"` 和 `"configured":true`。
- 登入，資料和正式網站一樣。
- 用一份逐字稿按 AI 填答。出現 403 或地區限制，先不要切換。
- 到 Worker 的 **Metrics** 看有沒有「Exceeded CPU」。免費版每次請求 10 毫秒，常出現就要升級付費版。
- 播放一段電訪錄音、下載一份履歷 PDF。

## 三、正式切換
1. `dev` 併入 `main` 後，把 **Settings → Build → Branch control** 的正式分支改成 `main`。
2. 每個人到新網址的「104 一鍵帶入」重新拖一次書籤（書籤裡記著網址）。
3. 104 擴充功能的後端網址改成 `https://新網址/api/bridge`。
4. 用幾天沒問題，再到 Vercel 停用舊網站。先不要刪除，出問題可以馬上改回去。

## 給工程師
- `cloudflare/worker.js` 只做格式轉換，功能仍在 `api/` 與 `server/ai-core.js`，兩個平台共用。
- `cloudflare/build.js` 部署時產生 `public/`；安全標頭取自 `vercel.json`，只維護一份。Vercel 停用後也不要刪 `vercel.json`。
- 排程寫在 `wrangler.jsonc` 的 `crons`（19:00 UTC＝台北 03:00）。
- 不記錄請求網址，因為 104 擴充功能的網址帶有姓名與登入憑證。
- 本機試跑：`npx wrangler dev`，金鑰放 `.dev.vars`（已在 `.gitignore`）。沒有設定 `SUPABASE_URL` 時會連正式資料庫，共編者請繼續用 `npm run dev`。
