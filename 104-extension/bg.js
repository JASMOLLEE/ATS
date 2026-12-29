// 背景：開 104 分頁、記住目前的工作，並在系統和 104 之間傳話。工作只放在記憶體（storage.session），關掉瀏覽器就沒了。
const S = chrome.storage.session, HOME = 'https://vip.104.com.tw/', LIVE = 15 * 60e3;
const is104 = u => /^https:\/\/(vip|pda)\.104\.com\.tw\//.test(u || '');
const get = async () => (await S.get('job')).job || null, put = job => S.set({ job });
const tabOf = async id => { try { return await chrome.tabs.get(id) } catch (e) { return null } };
// 事件一個一個處理，免得兩則訊息同時改同一份工作
let q = Promise.resolve(); const line = f => q = q.then(f).catch(e => console.warn('ats', e));
const focus = async id => { const t = await tabOf(id); if (t) { await chrome.tabs.update(id, { active: true }); await chrome.windows.update(t.windowId, { focused: true }) } };
const say104 = (tab, m) => chrome.tabs.sendMessage(tab, m).catch(() => {});
// 送給系統；系統還沒登入或正在載入就先排著，等它說 ready
async function toAts(job, m) { let ok = false; try { ok = await chrome.tabs.sendMessage(job.ats, m) } catch (e) {} if (!ok) { (job.q ||= []).push(m); await put(job) } return ok }
async function open104(url) {
  const { tab } = await S.get('tab'), t = tab && await tabOf(tab);
  const n = t ? await chrome.tabs.update(tab, { url, active: true }) : await chrome.tabs.create({ url, active: true });
  if (t && t.url === url) await chrome.tabs.reload(tab);
  await chrome.windows.update(n.windowId, { focused: true }); await S.set({ tab: n.id }); return n.id;
}
// 在 104 頁面執行和書籤同一份的讀取程式。go＝直接開始，不再問
async function read(job, go) {
  const c = (await chrome.storage.local.get('cfg')).cfg || {};
  await chrome.scripting.executeScript({ target: { tabId: job.tab }, world: 'MAIN', args: [{ id: job.id, days: job.days || c.days || 7, jobs: job.jobs || c.jobs || ['全台擴大招募'], app: job.app || '' }, go], func: (cfg, go) => {
    const post = (t, o) => window.postMessage({ to: 'x104', id: cfg.id, t, ...o }, location.origin); let cb = null, over = 0;
    if (window.__atsOn) removeEventListener('message', window.__atsOn);
    addEventListener('message', window.__atsOn = e => { if (e.source === window && e.data?.to === 'p104' && e.data.id === cfg.id && cb) { const f = cb; cb = null; f(e.data.r) } });
    const end = (t, o) => { if (!over) { over = 1; post(t, o) } };
    window.__atsCfg = cfg; window.__atsGo = go ? 1 : 0;
    window.__atsX = { step: s => over || post('step', { text: s }), fail: s => end('fail', { text: s }), check: (rows, f) => { cb = f; post('check', { rows }) }, done: (b, s) => b ? end('data', { b }) : end('none', { text: s }) };
  } });
  await chrome.scripting.executeScript({ target: { tabId: job.tab }, world: 'MAIN', files: ['reader.js'] });
}
const finish = async (job, m) => { job.st = 'end'; await put(job); await toAts(job, m); if (m.t === 'data' || m.t === 'none') await focus(job.ats) };

async function onMsg(m, tab) {
  let job = await get(); const now = Date.now();
  if (m.t === 'ats-ready') {
    await chrome.storage.local.set({ cfg: { days: m.days, jobs: m.jobs, tpl: m.tpl, app: new URL(tab.url).origin + '/' } });
    if (job && job.ats === tab.id && job.q?.length) { const L = job.q; job.q = []; await put(job); for (const x of L) await toAts(job, x) }
    return;
  }
  if (m.t === 'ats-pull') {
    if (job?.kind === 'pull' && job.st === 'read' && now - job.t < LIVE && await tabOf(job.tab)) { await focus(job.tab); return toAts(job, { t: 'step', text: '還在讀取，請看 104 分頁。' }) }
    const { chat } = await chrome.storage.local.get('chat');
    job = { id: crypto.randomUUID(), kind: 'pull', st: 'open', ats: tab.id, app: new URL(tab.url).origin + '/', days: m.days, jobs: m.jobs, url: is104(m.url) ? m.url : is104(chat) ? chat : '', nav: 0, t: now };
    job.tab = await open104(job.url || HOME); return put(job);
  }
  if (m.t === 'ats-fill') {
    if (job?.kind === 'pull' && job.st === 'read' && now - job.t < LIVE && await tabOf(job.tab)) return toAts(job, { t: 'nofill', text: '正在拉取，等讀完再傳訊息。' });
    const { chat } = await chrome.storage.local.get('chat');
    job = { id: m.id, kind: 'fill', st: 'open', ats: tab.id, name: m.name, text: m.text, url: is104(m.url) ? m.url : is104(chat) ? chat : '', nav: 0, t: now };
    job.tab = await open104(job.url || HOME); return put(job);
  }
  if (m.t === 'ats-checked') { if (job && m.id === job.id && job.ats === tab.id) await say104(job.tab, { t: 'checked', id: job.id, r: m.r }); return }

  // 以下是 104 頁面來的
  if (!is104(tab.url)) return;
  if (m.t === 'menu-read') {
    if (job?.kind === 'pull' && job.st === 'read' && now - job.t < LIVE && job.tab === tab.id) return;
    const { cfg } = await chrome.storage.local.get('cfg'), app = cfg?.app;
    if (!app) return say104(tab.id, { t: 'tip', text: '請先開啟特力屋 ATS 並登入一次，再回來按。' });
    let a = (await chrome.tabs.query({ url: app.replace(/:\d+\/$/, '/') + '*' })).find(x => x.url.startsWith(app));
    if (!a) a = await chrome.tabs.create({ url: app, active: false });
    job = { id: crypto.randomUUID(), kind: 'pull', st: 'read', ats: a.id, app, tab: tab.id, nav: 0, t: now }; await put(job); return read(job, false);
  }
  if (m.t === 'menu-inv') { await chrome.scripting.executeScript({ target: { tabId: tab.id }, world: 'MAIN', args: [(await chrome.storage.local.get('cfg')).cfg?.tpl || ''], func: t => { window.__atsTpl = t } }); return chrome.scripting.executeScript({ target: { tabId: tab.id }, world: 'MAIN', files: ['invite.js'] }) }
  if (m.t === 'here' && m.chat && /\/message\//.test(tab.url)) await chrome.storage.local.set({ chat: tab.url.split('#')[0] });
  if (!job || now - job.t > LIVE) return;
  // 登入後 104 可能換到新分頁：原本那頁不在 104 了，就改用這一頁
  if (job.tab !== tab.id) { if (m.t !== 'here' || job.st !== 'open') return; const o = await tabOf(job.tab); if (o && is104(o.url)) return; job.tab = tab.id; await S.set({ tab: tab.id }); await put(job) }
  if (m.t === 'here') {
    if (job.st === 'read' && m.first && job.kind === 'pull') return finish(job, { t: 'fail', text: '104 頁面被重新整理，讀取中斷了，請再按一次「從 104 拉取」。' });
    if (job.st !== 'open') return;
    if (m.login) { if (job.ask !== 'login') { job.ask = 'login'; job.t = now; await put(job); if (job.kind === 'pull') await toAts(job, { t: 'step', text: '請在 104 分頁登入，登入後會自動繼續。' }) } return say104(tab.id, { t: 'tip', text: '請登入 104，登入後會自動繼續。' }) }
    if (m.chat) {
      if (job.kind === 'fill') { job.st = 'fill'; await put(job); return say104(tab.id, { t: 'fill', id: job.id, name: job.name, text: job.text }) }
      job.st = 'read'; job.t = now; await put(job); await toAts(job, { t: 'step', text: '正在讀取 104 對話，請停在 104 分頁。' }); return read(job, true);
    }
    if (m.wait) return;
    // 登入後常停在首頁：帶回聊天頁，最多兩次，再不行就請人點進去
    const to = [job.url, m.link].filter(is104).filter(u => u !== tab.url)[job.nav > 0 ? 1 : 0] || (is104(m.link) && m.link !== tab.url ? m.link : '');
    if (to && job.nav < 2) { job.nav++; await put(job); return chrome.tabs.update(tab.id, { url: to }) }
    if (job.ask !== 'chat') { job.ask = 'chat'; await put(job); if (job.kind === 'pull') await toAts(job, { t: 'step', text: '請在 104 分頁點進聊天（訊息）頁，會自動繼續。' }) }
    return say104(tab.id, { t: 'tip', text: '請點進 104 的聊天（訊息）頁，會自動繼續。' });
  }
  if (m.id !== job.id) return;
  if (job.kind === 'pull' && job.st === 'read') {
    job.t = now;
    if (m.t === 'step') { await put(job); return toAts(job, { t: 'step', text: m.text }) }
    if (m.t === 'check') { await put(job); return toAts(job, { t: 'check', id: job.id, rows: m.rows }) }
    if (m.t === 'data') return finish(job, { t: 'data', b: m.b });
    if (m.t === 'fail' || m.t === 'none') return finish(job, { t: m.t, text: m.text });
  }
  if (job.kind === 'fill') {
    if (m.t === 'sent') { job.st = 'end'; await put(job); await toAts(job, { t: 'sent', id: job.id, text: m.text }); return focus(job.ats) }
    if (m.t === 'nofill') { job.st = 'end'; await put(job); return toAts(job, { t: 'nofill', text: m.text }) }
  }
}
const OK = /^http:\/\/localhost(:\d+)?\/|^https:\/\/ats\.jerry940917\.workers\.dev\//;
chrome.runtime.onMessage.addListener((m, s) => { if (s.id !== chrome.runtime.id || !s.tab || s.frameId || !m?.t) return; if (/^ats-/.test(m.t) !== OK.test(s.tab.url || '')) return; line(() => onMsg(m, s.tab)) });
// 系統還沒 ready 就被排著的訊息，會在 ats-ready 時補送；104 分頁中途被關掉要說一聲
chrome.tabs.onRemoved.addListener(id => line(async () => { const job = await get(); if (job?.tab === id && job.kind === 'pull' && ['open', 'read'].includes(job.st) && Date.now() - job.t < LIVE) await finish(job, { t: 'fail', text: '104 分頁被關掉了，沒有讀完。請再按一次「從 104 拉取」。' }) }));
