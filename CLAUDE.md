# 給 Claude Code 的專案說明（clone 後自動讀取）

「特力屋 ATS」：特力屋管家招募人選追蹤系統。繁體中文溝通與介面。

## 一、clone 之後，先把本機環境部署好（照順序做）
1. 確認 Node.js 20 以上（`node -v`）。
2. `npm install`
3. `npm run check`（建置 dev 版並檢查語法，必須通過）。
4. `npx playwright install chromium`，再 `npm test`（冒煙測試：5 種角色登入並逛全頁面，必須全部 PASS）。
5. `npm run dev` 開 http://localhost:8787。這是記憶體模擬的假後端加假資料，**不需要任何 Supabase 帳號或金鑰**。登入選單任選一人，通關碼 `ats2026`。
6. 做完後用三句話告訴使用者你理解的架構，再問這次要做什麼。

## 二、絕對不要做
- 不要提交或印出任何金鑰、`.env`、`server/.env`、真實應徵者資料、Excel／CSV 備份檔。`.gitignore` 已擋，不要用 `git add -f` 繞過。
- **履歷一律不交給 AI**（專案擁有者 2026-12-29 指定）：履歷只用程式規則在使用者電腦上擷取（`rzParse`、`rzCard`）。不可新增會把履歷內容送給模型的端點或欄位；伺服器 `resumeBlock`、網頁 `aiCall` 兩道擋下不可移除，改 AI 相關程式後要跑 `npm run test:ai`。
- 不要連正式 Supabase 或正式 AI；本機一律用 `npm run dev` 的假資料。要新情境就改 `dev/seed.js`。
- 前端只可用 anon／publishable key，絕不可用 service_role。AI 金鑰只放環境變數（`server/.env`、Cloudflare Secret）。
- 不要改、不要提交 `index.html`（自動產生的成品，合併後由 CI 重建）。
- 不要碰資料表的 RLS；要改資料表就「新增」一個 `.sql` 檔，不改舊檔。
- 不要直接改 `main`，不要自己合併 PR。

## 三、程式結構
- 原始碼在 `src/`：`head.html`、`style.css`、`js/NN-*.js`（依檔名順序接成同一個作用域）。`node build.js` 組成單檔。
- 全域狀態 `S`；改完 `save()` 再 `render()`。頁面是回傳 HTML 的函式，用 `shell('頁名', html)` 包；路由是 `location.hash`（`28-render-routing.js`）。
- 按鈕寫 `data-a="動作"`，動作在 `29a`～`29g-actions-*.js`（每檔用 `ACT_PARTS.push(({e,b,a,c})=>({…}))` 登錄，`29z` 合併分派）。彈窗用 `modal(標題, HTML, 確定callback, 按鈕字)`。
- 角色：`isMsg()`、`isHR()`、`isMgr()`、`isDir()`、`isAdm()`；新功能要想清楚每個角色看不看得到。
- 排班半小時一格，9:00–22:00 共 26 格。主色 `#EC6C00`。改之前先搜尋，不要憑印象。
- 新 AI 端點加在 `server/ai-core.js` 的 `EXTRA`，Cloudflare 與本機後端會自動接上。
- 功能規格與使用流程在 `docs/`，改功能時一起更新。更多細節見 `DEV.md`。

## 四、工作流程
1. fork 後從 `upstream/main` 開 `feat/簡短英文` 分支；一個 PR 只做一件事。
2. 改完 `npm run check` 與 `npm test` 都要過，再用 `npm run dev` 以會看到該功能的每個角色各操作一次，瀏覽器 Console 不可有錯。
3. 提交訊息用繁體中文。推到自己的 fork，對上游 `main` 開 PR，寫：做了什麼、為什麼、怎麼測的、動到哪些畫面、有無改資料表、已知限制。把連結貼給使用者。

## 五、修改與合併 PR 的說明規定（專案擁有者指定）
- 之後每次修改程式，或審查、合併 PR，都要整理「改了什麼、為何而改」，用白話繁體中文回報給專案擁有者；有出現取捨或推測原作者意圖的地方，一併寫明。
- 同時在 `docs/修改紀錄.md` 最上方新增一筆（日期、PR 或主題、改了什麼、修改理由、處理衝突時做的判斷），讓寫設計說明書的工程師查得到。
- 合併前先取得擁有者明確同意；rebase 或解衝突的判斷要寫進上述紀錄。
