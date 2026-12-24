// 本機開發用的「假資料」：全是虛構的姓名與電話，日期都相對「今天」，每次啟動重新產生。
// 之後要加情境，直接在下面 cands 陣列新增即可，欄位格式比照 src/js/02-data-supabase.js 的 mk()。
const PW = 'ats2026'; // 所有測試帳號共用的「團隊通關碼」
const P = {
  mgr: '00000000-0000-4000-8000-000000000001',
  p1: '00000000-0000-4000-8000-000000000011', p2: '00000000-0000-4000-8000-000000000012', p3: '00000000-0000-4000-8000-000000000013',
  m1: '00000000-0000-4000-8000-000000000021', m2: '00000000-0000-4000-8000-000000000022',
  dir: '00000000-0000-4000-8000-000000000031', adm: '00000000-0000-4000-8000-000000000041',
};
const profiles = [
  { id: P.mgr, name: '測試主管', role: 'mgr', base: 'phone', email: 'mgr@dev.local' },
  { id: P.p1, name: '王小明', role: 'hr', base: 'phone', email: 'phone1@dev.local' },
  { id: P.p2, name: '李小華', role: 'hr', base: 'phone', email: 'phone2@dev.local' },
  { id: P.p3, name: '張小美', role: 'hr', base: 'phone', email: 'phone3@dev.local' },
  { id: P.m1, name: '陳小芳', role: 'hr', base: 'msg', email: 'msg1@dev.local' },
  { id: P.m2, name: '林小雅', role: 'hr', base: 'msg', email: 'msg2@dev.local' },
  { id: P.dir, name: '測試總監', role: 'dir', base: 'phone', email: 'dir@dev.local' },
  { id: P.adm, name: '測試管理員', role: 'adm', base: 'phone', email: 'admin@dev.local' },
].map(p => ({ ...p, active: true, created_at: new Date().toISOString() }));

function make(now = Date.now()) {
  const H = 3600e3, D = 24 * H;
  const t0 = new Date(now); t0.setHours(0, 0, 0, 0); const day0 = +t0;
  const ymd = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
  const at = (dayOff, h, m = 0) => day0 + dayOff * D + h * H + m * 60e3;
  let n = 0;
  const base = (o) => ({
    source: '104 主動邀約', jobType: '全職', stage: 'invite', status: '待聯繫', owner: null, phone: '', email: '', ta: '', bg: '', resume: '', pre: '', card: '',
    id104: '', via: '104 訊息邀約', contactAt: now - 2 * D, firstReply: null, note: '', stay90: '', createdAt: now - 2 * D, callback: null, callAppt: null, handoff: null,
    call: { rec: '', answers: {} }, summary: null, review: null, interview: null, offer: null, onboard: null, reject: null, prevStage: null, reached: ['invite'], timeline: [], ...o,
  });
  const C = (name, o = {}) => { n++; return base({ id: 'cdev' + String(n).padStart(4, '0'), name, phone: '09' + String(10000000 + n * 137211).slice(0, 8), id104: 'DEV' + (1000 + n), ...o }) };
  const tl = (...xs) => xs.map(([t, by, text]) => ({ t, by, text }));
  const appt = (dayOff, h, m, hr, by, extra = {}) => ({ at: at(dayOff, h, m), t: now - D, hr, by, auto: false, done: false, note: '', confirmed: true, info: null, ...extra });

  const cands = [
    // 邀約階段
    C('陳大文', { owner: P.m1, status: '待聯繫', contactAt: now - 3 * H }),
    C('林美玲', { owner: P.m1, status: '已傳邀約', contactAt: now - 20 * H }),
    C('黃志豪', { owner: P.m2, intent: 'yes', status: '有意願，待約電訪', firstReply: now - 2 * H, replyTime: true, lastReply: { text: '平日晚上六點後都可以', at: now - 2 * H }, respKind: '有意願' }),
    C('吳佩珊', { owner: P.m2, intent: 'yes', status: '有意願，待約電訪', sentSlotsAt: now - 5 * H, offeredSlots: [at(1, 14, 0)], pendSlots: [at(1, 14, 0)], firstReply: now - 6 * H, respKind: '有意願' }),
    C('蔡宗翰', { owner: P.m1, intent: 'yes', status: '有意願，待約電訪', firstReply: now - 30 * 60e3, respKind: '有意願' }),
    // 電訪階段
    C('鄭雅婷', { resumeText: '最高學歷 虛構大學 企業管理系\n工作經歷\n家電門市 銷售專員 3 年：接待客戶、需求了解、商品介紹\n希望地點 台北市、新北市', owner: P.p1, stage: 'phone', status: '已約電訪', reached: ['invite', 'phone'], callAppt: appt(1, 15, 0, P.p1, P.m1) }),
    C('周冠宇', { resumeText: '最高學歷 虛構高工 室內配線科\n工作經歷\n水電行 技師 5 年：到府安裝、維修估價\n希望地點 桃園市', owner: P.p2, stage: 'phone', status: '已約電訪', reached: ['invite', 'phone'], callAppt: appt(1, 19, 0, P.p2, P.m2) }),
    C('許家豪', { owner: P.p1, stage: 'phone', status: '電訪暫定', reached: ['invite', 'phone'], callAppt: appt(2, 10, 30, P.p1, P.m1, { confirmed: false }) }),
    C('楊淑芬', { owner: P.p3, stage: 'phone', status: '已約電訪', reached: ['invite', 'phone'], callAppt: appt(0, Math.min(21, new Date(now).getHours() + 1), 0, P.p3, P.m1) }),
    C('劉俊傑', { owner: P.p1, stage: 'phone', status: '電訪完成，待主管審核', reached: ['invite', 'phone'], callAppt: appt(-1, 14, 0, P.p1, P.m1, { done: true }),
      summary: { points: ['有居家修繕與業務經驗', '可配合外勤與輪班', '期望月薪 4 萬'], fit: 82, rec: '推薦', comment: '經驗相符，溝通清楚', todo: '確認到職日', at: now - 20 * H },
      review: { state: 'pending', sentAt: now - 19 * H, note: '' } }),
    // 面試／錄取／報到
    C('謝佳穎', { owner: P.p2, stage: 'interview', status: '面試中', reached: ['invite', 'phone', 'interview'], interview: { at: at(2, 14, 0), store: '內湖店' },
      summary: { points: ['門市經驗 3 年'], fit: 78, rec: '推薦', comment: '', todo: '', at: now - 2 * D }, review: { state: 'pass', sentAt: now - 2 * D, note: '' } }),
    C('邱柏翰', { owner: P.p1, stage: 'offer', status: '已錄取', reached: ['invite', 'phone', 'interview', 'offer'], interview: { at: at(-3, 14, 0), store: '中和店' }, offer: { reason: '經驗符合', note: '', start: at(7, 9, 0) } }),
    C('曾怡君', { owner: P.p3, stage: 'onboard', status: '已報到', reached: ['invite', 'phone', 'interview', 'offer', 'onboard'], interview: { at: at(-9, 14, 0), store: '北屯店' }, offer: { reason: '經驗符合', note: '', start: at(-2, 9, 0) }, onboard: { start: at(-2, 9, 0), docs: {} } }),
    // 淘汰
    C('賴建良', { owner: P.m1, stage: 'reject', prevStage: 'invite', status: '已結案', firstReply: now - 2 * D, reject: { reason: '訊息婉拒', note: '目前暫不考慮此機會，造成不便，敬請見諒', cat: '暫不考慮', hrCat: '' } }),
    C('沈芳瑜', { owner: P.m2, stage: 'reject', prevStage: 'invite', status: '已結案', firstReply: now - D, reject: { reason: '訊息婉拒', note: '薪水理想是 40000 起，謝謝您的邀約', cat: '薪資', hrCat: '' } }),
    C('孫立群', { owner: P.p1, stage: 'reject', prevStage: 'phone', status: '已結案', reached: ['invite', 'phone'], callAppt: appt(-3, 15, 0, P.p1, P.m1, { done: true, doneAt: now - 3 * D }), summary: { points: ['有餐飲經驗'], fit: 52, rec: '待確認', comment: '', todo: '', at: now - 3 * D }, review: { state: 'fail', sentAt: now - 3 * D, decidedAt: now - D, note: '' }, reject: { reason: '主管未通過', note: '沒有問清楚能不能接受外勤到府，薪資期待也沒寫', cat: '', hrCat: '' } }),
    C('葉冠廷', { owner: P.p2, stage: 'reject', prevStage: 'phone', status: '已結案', reached: ['invite', 'phone'], callAppt: appt(-2, 11, 0, P.p2, P.m1, { done: true }), reject: { reason: '電訪後不推薦', note: '無法配合外勤', cat: '', hrCat: '工作內容不符期待' } }),
  ];
  cands.forEach(c => { if (!c.timeline.length) c.timeline = tl([c.createdAt, '系統', '假資料建立']) });

  // 排班：這週與下週，電話班三人輪流（半小時一格，9:00–22:00 共 26 格，s=0 是 9:00）
  const duty = [];
  const mon = (() => { const d = new Date(day0); const w = (d.getDay() + 6) % 7; return day0 - w * D })();
  for (let w = 0; w < 14; w++) {
    const day = mon + w * D, wd = w % 7; if (wd === 6) continue;
    const k = ymd(day);
    const blocks = [[P.p1, 8, 16], [P.p2, 4, 12], [P.p3, 12, 26], [P.p1, 16, 22]]; // [人, 起始格, 結束格)
    blocks.forEach(([u, a, z]) => { for (let s = a; s < z; s++) if (!duty.some(x => x.u === u && x.d === k && x.s === s)) duty.push({ u, d: k, s }) });
    [[P.m1, 0, 10], [P.m2, 10, 26]].forEach(([u, a, z]) => { for (let s = a; s < z; s++) duty.push({ u, d: k, s, g: 'm' }) });
  }
  const outreach = [];
  for (let i = 0; i < 7; i++) {
    const k = ymd(day0 - i * D);
    outreach.push({ id: 'odev' + i + 'a', d: k, u: P.m1, n: 18 + (i * 5) % 11, kind: 'invite', note: '' });
    outreach.push({ id: 'odev' + i + 'b', d: k, u: P.m2, n: 12 + (i * 7) % 9, kind: i % 2 ? 'reply' : 'invite', note: '' });
  }
  return { profiles, candidates: cands.map(c => ({ id: c.id, data: c })), duty: duty.map(x => ({ id: `${x.u}|${x.d}|${x.s}${x.g ? '|' + x.g : ''}`, data: x })), outreach: outreach.map(x => ({ id: x.id, data: x })), offers: [], msgs: [], app_kv: [] };
}
module.exports = { make, profiles, PW };
