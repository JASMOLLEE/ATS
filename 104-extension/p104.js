// 104 頁面：回報目前是登入頁、聊天頁或其他頁；填訊息（不會送出）；右側邊的小選單。
const $$ = s => [...document.querySelectorAll(s)], bg = m => { try { return chrome.runtime.sendMessage(m).catch(() => {}) } catch (e) { clearInterval(tm) } };
const norm = s => String(s || '').replace(/\s+/g, ''), txt = e => e.textContent.trim().replace(/\s+/g, ' ');
/* ---- 畫面 ---- */
const host = document.createElement('div'); host.id = 'atsx'; const root = host.attachShadow({ mode: 'open' });
root.innerHTML = `<style>:host{all:initial}div,button{font:15px/1.6 sans-serif}#b{position:fixed;right:0;top:38%;z-index:2147483646;display:flex;align-items:flex-start}#o{border-radius:9px 0 0 9px;padding:10px 8px;font-size:13px}button{border:1px solid #C25700;background:#C25700;color:#fff;border-radius:9px;padding:8px 14px;cursor:pointer;font-weight:700}
#m{display:grid;gap:8px;margin-right:8px;background:#fff;padding:12px;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,.3)}#m[hidden],#t[hidden]{display:none}#m button{background:#fff;color:#222;border-color:#ccc}
#t{pointer-events:none;position:fixed;right:16px;top:16px;z-index:2147483647;max-width:min(320px,calc(100vw - 40px));background:#222;color:#fff;border-radius:12px;padding:14px 18px;box-shadow:0 8px 32px rgba(0,0,0,.4);white-space:pre-line}#t button{pointer-events:auto;margin:10px 8px 0 0;padding:6px 12px}</style>
<div id="t" role="status" hidden></div><div id="b"><div id="m" hidden><button id="r">帶入這一頁到系統</button><button id="i">填入邀約訊息</button></div><button id="o" aria-label="特力屋 ATS 選單" title="特力屋 ATS" aria-expanded="false">ATS</button></div>`;
const el = id => root.getElementById(id);
function tip(text, B = [['知道了']]) { const t = el('t'); t.textContent = text || ''; t.hidden = !text; if (!text) return; const d = document.createElement('div'); B.forEach(([n, f]) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { t.hidden = true; f?.() }; d.append(b) }); t.append(d) }
const menu = v => { el('m').hidden = !v; el('o').setAttribute('aria-expanded', v) };
el('o').onclick = () => menu(el('m').hidden); el('r').onclick = () => { menu(false); bg({ t: 'menu-read' }) }; el('i').onclick = () => { menu(false); bg({ t: 'menu-inv' }) };
document.documentElement.append(host);
/* ---- 目前是哪種頁面：每秒看一次，換頁不用重新整理也接得上 ---- */
const T0 = Date.now(); let first = true, last = '', at = 0;
function here() {
  const chat = !!document.querySelector('.chat-list-title'), login = !chat && $$('input[type=password]').some(e => e.offsetParent), wait = !chat && !login && Date.now() - T0 < 6000;
  const k = [chat, login, wait, location.href].join(); if (k === last && Date.now() - at < 5000) return; last = k; at = Date.now();
  const a = $$('a[href*="/message"]').find(e => /^https:\/\/vip\.104\.com\.tw\/message/.test(e.href));
  bg({ t: 'here', first, chat, login, wait, link: a?.href || '' }); first = false;
}
const tm = setInterval(here, 1000); here();
/* ---- 讀取程式（頁面裡）↔ 背景 ---- */
addEventListener('message', e => { if (e.source !== window || e.data?.to !== 'x104') return; const { t, id, text, rows, b } = e.data; if (['step', 'check', 'fail', 'none', 'data'].includes(t)) bg({ t, id, text, rows, b }) });
chrome.runtime.onMessage.addListener(m => { if (m.t === 'checked') window.postMessage({ to: 'p104', id: m.id, r: m.r }, location.origin); if (m.t === 'tip' && el('t').textContent.indexOf(m.text) !== 0) tip(m.text); if (m.t === 'fill') fill(m) });
/* ---- 填訊息：右側標題確定是這個人才填；填完只看有沒有送出，不代按 ---- */
const nameOf = e => (e.getAttribute('title') || '').split(/\s+/)[0];
function isOpen(nm) { // 排除左側清單，標題要剛好是名字，或「名字＋職缺」
  const L = $$('.chat-list-title'); let box = L.length > 1 ? L[0] : null; while (box && !box.contains(L[L.length - 1])) box = box.parentElement;
  return $$('h1,h2,h3,h4,h5,span,div,p,a,strong,b').some(x => { if (x.childElementCount > 3 || box?.contains(x) || x.closest('li,[class*="list-item"],.chat-dialog-text,#atsnote') || x.querySelector('.chat-list-title,.chat-dialog-text')) return false; const s = txt(x); return s === nm || (s.startsWith(nm + ' ') && s.length < 200 && /特力屋管家/.test(s)) });
}
const box = () => document.querySelector('textarea.inputbox-textarea');
function put(ta, v) { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(ta, v); ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus() }
let run = 0;
function fill({ id, name, text }) {
  const me = ++run; let n = 0, hit = 0, clicked = false; tip(`正在開啟「${name}」的對話…`, []);
  const copy = () => navigator.clipboard.writeText(text).catch(() => {});
  const f = () => {
    if (me !== run) return; n++; const same = $$('.chat-list-title').filter(e => nameOf(e) === name), ta = box();
    if (ta && isOpen(name)) hit++; else { hit = 0; if (!clicked && n > 8 && same.length === 1) { clicked = true; same[0].click() } }
    if (hit >= 3) { const go = () => { if (!isOpen(name) || !box()) return bad(); put(box(), text); tip(`已填好給「${name}」的訊息。\n請看過後，自己按 104 的傳送。`); watch(me, id, name) };
      if (ta.value.trim() && norm(ta.value) !== norm(text)) return tip('輸入框裡已經有文字，要換成系統的訊息嗎？', [['換掉', go], ['不要', () => bg({ t: 'nofill', id, text: '沒有填入，104 輸入框原本的文字保留。' })]]); return go() }
    if (n > 60) return bad(); setTimeout(f, 300);
  };
  const bad = () => { tip(`沒辦法確認右側是「${name}」的對話，所以沒有填。\n請點進對方的對話，再貼上訊息。`, [['複製訊息', copy], ['關閉']]); bg({ t: 'nofill', id, text: `沒辦法確認是「${name}」的對話，沒有填入。請到 104 手動貼上，送出後在系統按「我已在 104 送出」。` }) };
  f();
}
/* 輸入框清空、而且對話多了一則一樣的內容，才算送出 */
function watch(me, id, name) {
  const cnt = k => $$('.chat-dialog-text').filter(e => norm(e.textContent).includes(k)).length; let v = box().value, base = cnt(norm(v).slice(0, 60)), n = 0;
  const f = () => {
    if (me !== run || n++ > 4500) return; if (!isOpen(name)) return setTimeout(f, 400);
    const c = box()?.value ?? ''; if (c.trim()) { if (c !== v) { v = c; base = cnt(norm(v).slice(0, 60)) } }
    else if (norm(v) && cnt(norm(v).slice(0, 60)) > base) { run++; tip(`已送出，正在記錄到系統。`); return bg({ t: 'sent', id, text: v }) }
    setTimeout(f, 400);
  };
  f();
}
