# Cloudflare 部署

網頁、AI、104 擴充功能後端、每日刪錄音都在同一個 Cloudflare Worker：`ats`，網址 https://ats.jerry940917.workers.dev 。資料在 Supabase。2026-12-27 起不再使用 Vercel。

> 這個網址接的是**正式的 Supabase 資料**。在上面新增或刪除人選都是真的。

## 一、更新網站
在有登入 Cloudflare 的電腦，到專案資料夾執行：

```
npx wrangler deploy
```

目前沒有接 GitHub 自動部署，推程式後要手動執行一次。想改成自動：Cloudflare → Workers → `ats` → Settings → Build → 連接這個 repo，Deploy command 填 `npx wrangler deploy`，正式分支選 `main`。

金鑰放在 **Settings → Variables and Secrets → Add**，類型選 **Secret**，新增後按 **Deploy**：

| 名稱 | 必要 | 用途 |
|---|:-:|---|
| `ANTHROPIC_API_KEY` | ✓ | AI 功能 |
| `ANTHROPIC_MODEL` | | 更換模型 |
| `STT_API_KEY` | | 錄音轉文字 |
| `CRON_SECRET` | | 自訂一串亂碼，只讓排程能呼叫刪錄音 |

金鑰只在 Cloudflare 後台填，不要寫進 `wrangler.jsonc` 或貼到對話裡。

## 二、更新後確認
- 開 `/api/ai/status`，看到 `"host":"Cloudflare"` 和 `"configured":true`。
- 登入，看得到原本的資料。
- 用一份逐字稿按 AI 填答。出現 403 或地區限制，先回報。
- 到 Worker 的 **Metrics** 看有沒有「Exceeded CPU」。免費版每次請求 10 毫秒，常出現就要升級付費版。
- 播放一段電訪錄音、下載一份履歷 PDF。

## 三、每個人要做的事（從舊網址換過來）
1. 改用新網址登入，舊的 Vercel 網址不要再用，它不會再更新。
2. 到新網址的「104 一鍵帶入」重新拖一次書籤（書籤裡記著網址），舊書籤刪掉。
3. 有裝 104 擴充功能的人，更新成 1.8.0 版，後端網址會自動換成新的。
4. 大家都換好後，由管理者到 Vercel 停用舊專案。舊網址停用前，仍連著同一份正式資料。

## 給工程師
- `cloudflare/worker.js` 只做格式轉換，功能仍在 `api/` 與 `server/ai-core.js`。
- `cloudflare/build.js` 部署時產生 `public/` 和安全標頭。
- `vercel.json` 只剩一行設定，用來讓 Vercel 不再自動部署這個 repo；Vercel 專案刪除後就可以刪掉。
- 排程寫在 `wrangler.jsonc` 的 `crons`（19:00 UTC＝台北 03:00）。
- 不記錄請求網址，因為 104 擴充功能的網址帶有姓名與登入憑證。
- 本機試跑：`npx wrangler dev`，金鑰放 `.dev.vars`（已在 `.gitignore`）。沒有設定 `SUPABASE_URL` 時會連正式資料庫，共編者請繼續用 `npm run dev`。
