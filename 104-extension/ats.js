// 特力屋 ATS 頁面 ↔ 擴充功能。系統登入好（訊息班或電話班帳號）才會回 ready，之後才交資料。
let ready = false;
const V = chrome.runtime.getManifest().version, page = o => postMessage({ to: 'ats', ...o }, location.origin);
const bg = m => { try { return chrome.runtime.sendMessage(m).catch(() => {}) } catch (e) { clearInterval(tm) } };   // 擴充功能剛更新時，舊的這一份會失效
const hi = () => page({ t: 'hi', v: V }), tm = setInterval(hi, 1500); hi();
addEventListener('message', e => {
  if (e.source !== window || e.origin !== location.origin || e.data?.to !== 'atsx') return;
  const d = e.data;
  if (d.t === 'ready') { if (!ready) { ready = true; bg({ t: 'ats-ready', tpl: d.tpl, days: d.days, jobs: d.jobs }) } return }
  if (['pull', 'fill', 'checked'].includes(d.t)) bg({ ...d, to: undefined, t: 'ats-' + d.t });
});
// 還沒登入時回 false，背景會先留著，等 ready 再送
chrome.runtime.onMessage.addListener((m, s, re) => { if (ready) page(m); re(ready) });
