# 開發指南（共編用）

## 一分鐘開始
```bash
git clone <你 fork 的網址> && cd ATS
git remote add upstream https://github.com/jerry940917chen/ATS.git
npm install
npm run dev          # 開 http://localhost:8787
```
不需要資料庫、不需要 Supabase 帳號：`npm run dev` 會啟動一個**記憶體內的模擬後端**（`dev/mock-server.js`），帶 17 位虛構應徵者、排班、發送登記等假資料。登入畫面用「我是」選單挑角色，團隊通關碼 **`ats2026`**：

| 角色 | 帳號 |
|---|---|
| 電話班 HR | 王小明、李小華、張小美 |
| 訊息班 HR | 陳小芳、林小雅 |
| 主管 / 總監 / 管理員 | 測試主管、測試總監、測試管理員 |

- 假資料只在記憶體，重啟或開 `http://localhost:8787/dev/reset` 就還原；日期都是相對今天，行事曆永遠有內容。
- 備份提醒有三種情境，開 `/dev/reset?backup=ok`（3 天前備份過，預設）、`?backup=stale`（12 天前，超過 7 天會警示）、`?backup=none`（從沒做過完整備份）切換，再重新登入。
- 想加情境（例如某階段的人選）：改 `dev/seed.js`。
- 模擬按下 104 書籤：先用訊息班登入，再開 `http://localhost:8787/dev/import`；要模擬「對方回覆後再按一次」開 `/dev/import?r=2`。資料在 `dev/fake-import.js`。
- AI：本機模擬環境用固定樣板假裝訊息分類、履歷預審、面試題、退件分析、週報（畫面會標「本機模擬」）；其他 AI 功能會回「沒有這項功能」。要測真 AI，請另外跑 `server/server.js`（需要自己的金鑰，放 `server/.env`，不可提交）。
- 104 書籤、真實 Supabase 都**不要**在本機測；也不要把任何真實應徵者資料放進來。

## 檔案結構
```
src/head.html      網頁 <head>（字型、meta），CSS 位置用 __CSS__ 代表
src/style.css      全部樣式
src/js/NN-*.js     程式，依檔名順序接起來（同一個作用域，順序有意義）
build.js           建置：把 src 與兩個函式庫組成單一 index.html
dev/               本機模擬後端 + 假資料
api/ server/       AI 後端（Vercel / Cloudflare / 本機）
cloudflare/        Cloudflare 入口與部署準備
*.sql              資料表與權限（改資料表請「新增」一個 .sql，不要改舊的）
index.html         建置出來的成品（正式站直接用它；自動產生，PR 不要改它）
```
`src/js` 的檔案對應功能：`02` 資料同步與全域狀態 `S`、`04` 備份 xlsx、`06–15` 各頁面、`17–19` 104 助手與書籤、`24` HR 成效、`24b` 制式化圖卡、`24c` PDF、`24d` 待確認與面談結果、`24e` 找人、`24f` 歷史人選庫、`16b` 門市座標、`27c` AI 輔助、`29*` 所有按鈕動作（`29a` 104／AI、`29b` 排班、`29c` 電訪預約、`29d` 管理、`29e` 其他，`29f` 審核、找人與歷史人選庫，`29g` AI 輔助，`29z` 點擊分派）。找東西請用搜尋，不要憑印象。

## 常用指令
| 指令 | 做什麼 |
|---|---|
| `npm run dev` | 啟動本機站（每次重新整理都會重新建置，改完存檔按 F5） |
| `npm run check` | 建置並檢查語法 |
| `npm test` | 冒煙測試：起模擬後端，5 種角色登入並逛全頁面（需先 `npx playwright install chromium`） |
| `npm run test:flow` | 全流程測試：假書籤帶入 → 約電訪 → 電訪 → 主管審核 → 面談結果，約 1 分鐘 |
| `npm run build` | 產生正式版 `index.html`（一般不用跑，合併後 CI 會自動做） |

## 程式慣例
- 全域狀態 `S`（`S.cands` 候選人、`S.duty` 排班、`S.outreach` 發送登記…）；改完呼叫 `save()` 再 `render()`。
- 頁面是 `function xxx()` 回傳 HTML 字串，用 `shell('頁名', html)` 包起來；路由用 `location.hash`，在 `28-render-routing.js`。
- 按鈕寫 `data-a="動作"`，動作寫在 `29a`～`29g-actions-*.js`（每檔是一張動作表，用 `ACT_PARTS.push(({e,b,a,c})=>({…}))` 登錄；`29z` 合併後依 `data-a` 執行）；下拉選單變更在同檔的 `change` 監聽。
- 彈窗用 `modal(標題, 內容HTML, 確定callback, 按鈕字)`。
- 角色判斷：`isMsg()`、`isHR()`、`isMgr()`、`isDir()`、`isAdm()`；新功能要想清楚每個角色看不看得到。
- 排班以半小時為單位，9:00–22:00 共 26 格。
- 介面文字用繁體中文；主色 `#EC6C00`。

## 送 PR 的流程
1. `git fetch upstream && git checkout -b feat/xxx upstream/main`
2. 改 `src/`（**不要改、也不要提交 `index.html`**，合併後由 CI 重建）。
3. `npm run check` 通過，並在 `npm run dev` 用相關角色實際操作、確認瀏覽器 Console 沒有錯誤。
4. 改到功能或流程時，同一個 PR 要更新 `docs/` 對應段落。一個 PR 只做一件事；提交訊息用繁體中文。
5. `git push -u origin feat/xxx`，到 GitHub 對上游 `main` 開 PR，說明：做了什麼、為什麼、怎麼測的、動到哪些畫面、有沒有改資料表。

## 資安
- 不提交金鑰、`.env`、真實個資；前端只可使用 anon／publishable key，不可用 service_role。
- 不要關閉或繞過資料庫的 RLS。
