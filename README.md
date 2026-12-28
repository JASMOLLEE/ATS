# 特力屋ATS

門市招募系統（單一 `index.html`，後端用 Supabase）。HR 分電話班／訊息班，主管看重點摘要。資料全在 Supabase，登入後才讀得到。

> **功能規格與使用流程**：見 [docs/](docs/README.md)。

## 一、第一次設定（約 10 分鐘）

1. **建資料表**：Supabase 後台 → SQL Editor → 貼上 `schema.sql` 全部內容 → Run（可重複執行）。
2. **建帳號**：Authentication → Users → Add user（填 Email、密碼，勾 Auto Confirm User）。
3. **設定角色**：回 SQL Editor，每個人執行一次（改 Email、姓名、角色、班別）：
   ```sql
   insert into public.profiles (id, name, role, base)
   select id, '王小明', 'hr', 'phone' from auth.users where email = 'someone@example.com'
   on conflict (id) do update set name = excluded.name, role = excluded.role, base = excluded.base, active = true;
   ```
   `role`：`hr`（實習生）或 `mgr`（主管）；`base`：`phone`（電話班）或 `msg`（訊息班）。沒設角色的帳號登入後會被擋下。
4. **開 GitHub Pages**：repo → Settings → Pages → Branch 選 `main`、資料夾 `/ (root)` → Save。網址是 `https://<帳號>.github.io/ATS/`。
5. 第一次開網頁，若看到「連線設定」，貼上 Supabase 的 **anon（publishable）key**（Project Settings → API Keys）。**不要貼 service_role／secret 金鑰**，網頁會拒絕。

## 二、備份

右上角「備份」→「下載備份檔」，得到與「特力屋管家招募工作台」同格式的 `.xlsx`（候選人紀錄、訊息婉拒清單、排班與當班回報等）。備份檔不能匯回系統，要還原請用管理員的「版本還原」。

## 三、AI（選用，本機後端）

AI 填答／摘要要經過本機後端，金鑰只放在你電腦的 `server/.env`：

```bash
cd server
cp .env.example .env     # 填金鑰與 SUPABASE_ANON_KEY
node server.js           # 需要 Node 18+，無須 npm install
```

- `AI_PROVIDER=lab`：實驗室 Qwen（Anthropic 相容）；`AI_PROVIDER=anthropic`：Claude Console。改完重啟即可切換。
- 網頁放 GitHub Pages 時，用 Chrome 開網頁即可連本機後端；也可以直接開 `http://localhost:8787`（後端會順便提供網頁）。
- 後端只接受「已登入 ATS 的使用者」的請求，只綁 127.0.0.1。
- AI 吃的是**逐字稿文字**，語音轉文字需另外處理。

## 注意

- 同一位候選人同時被兩人修改時，以最後存檔為準；其他人的修改會即時顯示。
- 履歷僅依公司核准流程使用；電訪與紀錄請略過年齡和家庭狀況。

## 新增：主管欄位、面試時段邀約、總監帳號
- 主管在「通過」時選門市＋最多 5 個面試時段，系統產生選時間連結；通知訊息可複製（104／LINE／Email）或用 Email 寄出（開啟本機郵件軟體）。應徵者不需登入，點連結選時間或留言；選定後自動存為面談時間。
- 主管在候選人頁可填：下一步行動、面談門市、面談日期、面試結果、婉拒原因、到職日、90 天是否在職，備份 Excel 會帶出。
- 總監帳號：profiles.role 設 `dir`，只看整體儀表板（資料表為唯讀）。主管在「訊息」頁寫招募目標方向，會顯示在實習生首頁。
- 升級舊資料庫：重新執行最新 schema.sql 即可（可重複執行）。

## 登入：選人＋團隊通關碼
登入畫面直接點名字、輸入全隊共用的通關碼。做法：在 Supabase 建好每個人的帳號時，密碼都設成同一組通關碼（建議 8 碼以上、不要用簡單數字）。換通關碼就是把大家的密碼改成新的一組。登入名單（名字、角色、登入 Email）未登入也看得到，所以不要把 Email 當機密。

## 預設測試帳號
`seed_users.sql` 一次建立 Ally（主管）、陳宏哲、胡心菱、張睿恩、李沂薫、李妍儒（實習生）、總監 七個帳號，通關碼 `ats2026`。正式使用前請更換通關碼。

## 部署到 Cloudflare
見 `docs/Cloudflare部署.md`。

## AI（Cloudflare）
Cloudflare → Workers → `ats` → Settings → Variables and Secrets，用 **Secret** 新增 `ANTHROPIC_API_KEY`（Claude Console 的金鑰），按 Deploy。網站會呼叫同網域的 `/api/ai/*`（`api/ai/[action].js`，Supabase 登入驗證後才能用），金鑰不會進網頁。功能：電訪逐字稿填答、重點摘要、104 訊息助手。本機也可用 `server/server.js` 接實驗室 Qwen。

## 104 書籤小工具（免安裝擴充功能）
系統「104 一鍵帶入」頁有一顆橘色按鈕，拖到瀏覽器書籤列即可。在 104 搜尋結果頁／履歷頁點書籤，會開啟系統的確認頁（查重後一鍵建檔或標記訊息婉拒）。只抓姓名、識別碼、履歷連結、最近經歷、希望工作地，不含年齡與性別。

## 通話錄音轉逐字稿（選填）
在 Cloudflare 同一個地方用 Secret 新增 `STT_API_KEY`（OpenAI 金鑰，用 Whisper 轉中文），按 Deploy。電訪頁選錄音檔後，瀏覽器會先轉成 16kHz 單聲道、每 75 秒切一段傳到 `/api/ai/transcribe`，轉完的逐字稿直接交給 AI 填入各題。逐字稿不會另外保存。音檔會存到 Supabase 的私有空間供主管播放，7 天後自動刪除，見下一節。

## 電訪錄音（結果出來後保留 7 天）
1. Supabase SQL Editor 執行 `audio.sql`（建立私有空間 `call-audio` 與讀寫權限，可重複執行）。接著執行 `audio-keep.sql`（不通過或錄取後再保留 7 天）。
2. 刪檔排程寫在 `wrangler.jsonc` 的 `crons`，部署後自動生效，每天台北凌晨 3 點執行一次。可在 Cloudflare → Workers → `ats` → Settings → Triggers 查看。
3. 沒有設定 `STT_API_KEY` 也能上傳與播放。

## 履歷原檔
Supabase SQL Editor 執行 `resume.sql`（建立私有空間 `resume-files` 與讀寫權限，可重複執行）。沒執行時仍可使用，履歷 PDF 會改用文字排版。

## 管理員與版本還原
1. Supabase SQL Editor 先執行 `admin.sql`（新增管理員角色與 `snapshots` 版本表），再重跑 `seed_users.sql`（會建立 `管理員` 帳號，通關碼同 `ats2026`）。
2. 管理員登入後有「版本還原」頁：系統在有人修改資料前會自動存檔（間隔至少 30 分鐘，保留 60 份），也可手動建立還原點；還原前會自動再存一份目前資料。
3. 主管與管理員都有「操作紀錄」頁（彙整各候選人時間軸：時間、操作人、內容，可篩選與搜尋）。


### AI 用量（管理員頁）
在 Supabase SQL Editor 執行 `admin2.sql`，管理員的「AI 用量與設定」頁就會累計每次 AI 呼叫（功能、使用者、tokens）。

## 開發與共編
原始碼在 `src/`，用 `npm run dev` 即可在本機跑起來（模擬後端加假資料，不需要 Supabase）。詳見 [DEV.md](DEV.md)。
