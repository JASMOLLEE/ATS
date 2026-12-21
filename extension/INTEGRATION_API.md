# 104 後台側邊欄擴充功能（v1.5.0）— 系統串接指南

本資料夾包含可直接載入 Chrome 的 Manifest V3 擴充功能，以及供你自建系統（Next.js / Node.js / FastAPI / GAS 等）接入的標準 API 規格。

---

## 一、如何載入到 Chrome

1. 解壓縮本 ZIP，取得 `chrome-extension-104/` 資料夾。
2. 開啟 Chrome 網址列輸入 `chrome://extensions/`，打開右上角 **開發人員模式**。
3. 點擊 **載入未封裝項目**，選擇 `chrome-extension-104` 資料夾。
4. 前往 `https://vip.104.com.tw/`（搜尋結果頁或訊息中心），右側會出現側邊欄；填入你的後端 API 網址與帳號／PIN 即可連線。

---

## 二、連線機制與協定

- **單一端點設計**：擴充功能所有請求皆打向使用者填入的同一個 URL（例如 `https://your-ats.com/api/104-bridge` 或 `http://localhost:3005/api/104-bridge`）。
- **免處理頁面 CORS**：所有 `fetch` 由 `background.js`（Service Worker）代理發出，不受 `vip.104.com.tw` 頁面 CORS 限制。
- **標頭自動適配**：
  - 若網址為自建系統（非 `script.google.com`）：`POST` 會自動帶 `Content-Type: application/json;charset=utf-8`，且若帶有 `token` 會同時在 Header 附上 `Authorization: Bearer <token>`。
  - 若網址為 GAS：`POST` 會使用 `text/plain;charset=utf-8` 避免預檢請求。
- **統一回應格式**：所有端點皆回傳 JSON：
  ```json
  { "ok": true, "data": { ... } }
  // 或失敗時：
  { "ok": false, "message": "錯誤說明文字" }
  ```

---

## 三、完整 API 規格（共 5 個 Action）

### 1. 登入驗證（`POST`）
**Request Body**
```json
{
  "action": "login",
  "username": "特力屋HR",
  "pin": "1234"
}
```
**Response**
```json
{
  "ok": true,
  "data": {
    "token": "your-jwt-or-session-token",
    "user": {
      "username": "特力屋HR",
      "role": "HR"
    }
  }
}
```
> **角色權限提示**：當 `user.role` 為 `"HR"`、`"Ally"` 或 `"管理員"` 時，查重命中既有候選人後，側邊欄會自動展開 **HR 專屬面談與結果回寫面板**。

---

### 2. 即時查重（`GET`）
**Query Parameters**
```
?action=checkDuplicate&token=<token>&id104=<idno>&name=<姓名>&resumeUrl=<104履歷網址>
```
**Response（三種狀態）**
- **綠燈（查無紀錄，可建檔）**
  ```json
  { "ok": true, "data": { "status": "NEW" } }
  ```
- **紅燈（曾婉拒）**
  ```json
  {
    "ok": true,
    "data": {
      "status": "EXISTS_DECLINED",
      "record": { "declineReason": "薪資落差" }
    }
  }
  ```
- **黃燈（系統已有紀錄）**
  ```json
  {
    "ok": true,
    "data": {
      "status": "EXISTS",
      "record": {
        "id": "974",
        "callStatus": "待約電訪",
        "initialJudge": "推薦",
        "taGroup": "門市服務",
        "workExp": "零售門市 3 年",
        "conditions": "可配合輪班、具機車駕照",
        "expectedSalary": "40,000",
        "earliestStart": "兩週內",
        "initialReason": "溝通流暢、具銷售經驗",
        "toConfirm": "晚班交通方式",
        "hrStore": "內湖店",
        "hrInterviewDate": "2026/12/25 14:00",
        "hrResult": "",
        "hrDeclineReason": "",
        "onboardDate": ""
      }
    }
  }
  ```

---

### 3. 一鍵帶入／更新候選人（`POST`）
**Request Body**
```json
{
  "action": "upsertFrom104",
  "token": "<token>",
  "payload": {
    "name": "王小明",
    "id104": "1234567890",
    "resumeUrl": "https://vip.104.com.tw/search/SearchResumeMaster?idno=1234567890",
    "recentExperience": "門市銷售 3 年",
    "preferredArea": "台北市內湖區、新北市汐止區",
    "contactMethod": "104 主動邀約"
  }
}
```
> 合規白名單：擴充功能已刻意排除 104 頁面中的年齡（`.year`）與性別（`.gender`），僅送出上述欄位。

**Response**
```json
{
  "ok": true,
  "data": {
    "mode": "CREATED",
    "candidateId": "975"
  }
}
```

---

### 4. 標記訊息婉拒（`POST`）
**Request Body**
```json
{
  "action": "addDeclinedFrom104",
  "token": "<token>",
  "payload": {
    "name": "王小明",
    "id104": "1234567890",
    "resumeUrl": "https://vip.104.com.tw/search/SearchResumeMaster?idno=1234567890",
    "reasonCategory": "訊息婉拒"
  }
}
```
**Response**
```json
{ "ok": true, "data": { "recorded": true } }
```

---

### 5. HR 回寫面談排程與結果（`POST`）
**Request Body**
```json
{
  "action": "updateStoreFeedback",
  "token": "<token>",
  "payload": {
    "candidateId": "974",
    "hrStore": "內湖店",
    "hrInterviewDate": "2026/12/25 14:00",
    "hrResult": "錄取",
    "hrDeclineReason": "",
    "onboardDate": "2027/01/04"
  }
}
```
**Response**
```json
{ "ok": true, "data": { "candidateId": "974", "updated": true } }
```

---

## 四、自建系統快速接入範例（Next.js App Router）

在你的專案新增 `src/app/api/104-bridge/route.ts`：

```ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const action = sp.get('action');
  const token = sp.get('token') || req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');

  if (action === 'checkDuplicate') {
    const id104 = sp.get('id104') || '';
    const name = sp.get('name') || '';
    // TODO: 查詢你的資料庫（依 id104 或 name）
    return NextResponse.json({ ok: true, data: { status: 'NEW' } });
  }

  return NextResponse.json({ ok: false, message: 'Unsupported GET action' }, { status: 400 });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { action, token, username, pin, payload } = body;

  switch (action) {
    case 'login':
      // TODO: 驗證 username / pin，簽發 token
      return NextResponse.json({
        ok: true,
        data: { token: 'demo-token', user: { username, role: 'HR' } },
      });
    case 'upsertFrom104':
      // TODO: 寫入或更新候選人資料表
      return NextResponse.json({ ok: true, data: { mode: 'CREATED', candidateId: '1001' } });
    case 'addDeclinedFrom104':
      // TODO: 寫入婉拒紀錄表
      return NextResponse.json({ ok: true, data: { recorded: true } });
    case 'updateStoreFeedback':
      // TODO: 更新面談門市、時間、結果與到職日
      return NextResponse.json({ ok: true, data: { candidateId: payload?.candidateId, updated: true } });
    default:
      return NextResponse.json({ ok: false, message: `Unknown action: ${action}` }, { status: 400 });
  }
}
```
