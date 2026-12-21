/**
 * Background Service Worker — 代理所有後端 API 請求（支援 GAS Web App 與自建系統 API）
 * 原因：Chrome MV3 規定 content script 受限於宿主頁面 (vip.104.com.tw) 的 CORS 政策，
 *       透過 background service worker 發出 fetch 可繞過頁面 CORS 並完整處理 302 轉址。
 */
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || msg.type !== 'GAS_FETCH') return;

  (async () => {
    try {
      const { method, gasUrl, paramsOrBody } = msg;
      const isGas = /script\.google\.com/i.test(gasUrl || '');
      const payload = paramsOrBody || {};
      const headers = {};

      if (!isGas && payload.token) {
        headers['Authorization'] = `Bearer ${payload.token}`;
      }

      let res;
      if (method === 'GET') {
        const qs = new URLSearchParams(payload);
        const sep = gasUrl.includes('?') ? '&' : '?';
        res = await fetch(`${gasUrl}${sep}${qs.toString()}`, {
          method: 'GET',
          redirect: 'follow',
          headers,
        });
      } else {
        headers['Content-Type'] = isGas
          ? 'text/plain;charset=utf-8'
          : 'application/json;charset=utf-8';
        res = await fetch(gasUrl, {
          method: 'POST',
          redirect: 'follow',
          headers,
          body: JSON.stringify(payload),
        });
      }

      const rawText = await res.text();
      try {
        const json = JSON.parse(rawText);
        sendResponse(json);
      } catch {
        const isLoginHtml = rawText.includes('accounts.google.com') || rawText.includes('ServiceLogin');
        sendResponse({
          ok: false,
          message: isLoginHtml
            ? '後端回傳了 Google 登入頁：請將 GAS 部署權限「誰可以存取」改為「所有人」'
            : `後端回傳非 JSON（HTTP ${res.status}），請確認 API 網址與回傳格式正確`,
        });
      }
    } catch (err) {
      sendResponse({
        ok: false,
        message: '背景連線失敗：' + (err && err.message ? err.message : String(err)),
      });
    }
  })();

  return true; // 保持非同步 sendResponse 通道開啟
});
