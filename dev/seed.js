// 本機開發用的「假資料」：全是虛構的姓名與電話，日期都相對「今天」，每次啟動重新產生。
// 之後要加情境，直接在下面 cands 陣列新增即可，欄位格式比照 src/js/02-data-supabase.js 的 mk()。
const { fillAll } = require('./seed-full');
const PW = 'ats2026'; // 所有測試帳號共用的「團隊通關碼」
const P = {
  mgr: '00000000-0000-4000-8000-000000000001',
  p1: '00000000-0000-4000-8000-000000000011', p2: '00000000-0000-4000-8000-000000000012',
  m1: '00000000-0000-4000-8000-000000000021', m2: '00000000-0000-4000-8000-000000000022',
  dir: '00000000-0000-4000-8000-000000000031', adm: '00000000-0000-4000-8000-000000000041',
};
const profiles = [
  { id: P.mgr, name: '測試主管', role: 'mgr', base: 'phone', email: 'mgr@dev.local' },
  { id: P.p1, name: '王小明', role: 'hr', base: 'phone', email: 'phone1@dev.local' },
  { id: P.p2, name: '李小華', role: 'hr', base: 'phone', email: 'phone2@dev.local' },
  { id: P.m1, name: '陳小芳', role: 'hr', base: 'msg', email: 'msg1@dev.local' },
  { id: P.m2, name: 'karen', role: 'hr', base: 'msg', email: 'msg2@dev.local' },
  // 門市 HR 帳號：store 是店號，各地招募只能改自己這間
  { id: '00000000-0000-4000-8000-000000000051', name: '內湖店', role: 'hr', base: 'phone', store: '1A07', email: '1a07@dev.local' },
  { id: '00000000-0000-4000-8000-000000000052', name: '士林店', role: 'hr', base: 'phone', store: '1A09', email: '1a09@dev.local' },
  { id: '00000000-0000-4000-8000-000000000053', name: '台南店', role: 'hr', base: 'phone', store: '1A06', email: '1a06@dev.local' },
  { id: P.dir, name: '測試總監', role: 'dir', base: 'phone', email: 'dir@dev.local' },
  { id: P.adm, name: '測試管理員', role: 'adm', base: 'phone', email: 'admin@dev.local' },
].map(p => ({ ...p, active: true, created_at: new Date().toISOString() }));

// 備份紀錄（管理中心「備份」分頁與頂端提醒用）。情境：ok＝3 天前才做過完整備份、stale＝12 天前（超過 7 天會警示）、none＝從沒做過完整備份。
// 網址 /dev/reset?backup=stale 可以切換。誰做的、做哪一種，各角色都放一些，才看得到紀錄表的每種類型與角色。
function backupKv(now, n, scenario = 'ok') {
  const D = 24 * 3600e3, e = (ago, by, role, kind) => ({ at: now - ago * D, by, role, kind, n });
  const full = scenario === 'none' ? [] : scenario === 'stale' ? [e(12, '測試管理員', 'adm', 'full'), e(20, '測試主管', 'mgr', 'full')] : [e(3, '測試管理員', 'adm', 'full'), e(10, '測試主管', 'mgr', 'full')];
  const list = [e(1, '陳小芳', 'hr', 'excel'), e(5, '王小明', 'hr', 'excel'), e(6, '測試主管', 'mgr', 'excel'), e(8, '測試管理員', 'adm', 'excel'), ...full].sort((a, b) => b.at - a.at);
  return [{ id: 'bklog', data: { at: list[0].at, list } }];
}

// 門市編制：直接用 src 的預設值，跟畫面同一份
const storeHC = () => JSON.parse(JSON.stringify(new Function(require('fs').readFileSync(require('path').join(__dirname, '../src/js/01b-store-hc.js'), 'utf8') + ';return DEF_STOREHC')()));

function make(now = Date.now(), opt = {}) {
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
    C('陳大文', { owner: P.m1, status: '待聯繫', contactAt: now - 9 * D, createdAt: now - 9 * D }),
    // 和陳大文同一支電話：看「可能重複」；兩人分別 9 天、4 天沒動作
    C('林美玲', { owner: P.m1, status: '已傳邀約', phone: '0910137211', contactAt: now - 4 * D, createdAt: now - 4 * D }),
    C('黃志豪', { owner: P.m1, intent: 'yes', status: '有意願，待約電訪', firstReply: now - 2 * H, replyTime: true, lastReply: { text: '平日晚上六點後都可以', at: now - 2 * H }, respKind: '有意願' }),
    C('測試等一天', { owner: P.m1, intent: 'yes', status: '已回覆，待對方回覆', sentSlotsAt: now - 1 * D, firstReply: now - 2 * D, msgHist: [{ at: now - 1 * D, text: '對方：平日早上可以聯絡\n我方：好的，確認後再回覆您' }] }),
    C('測試等三天', { owner: P.m1, intent: 'yes', status: '已回覆，待對方回覆', sentSlotsAt: now - 3 * D, firstReply: now - 4 * D, msgHist: [{ at: now - 3 * D, text: '對方：平日早上可以聯絡\n我方：好的，確認後再回覆您' }] }),
    C('測試等六天', { owner: P.m1, intent: 'yes', status: '已回覆，待對方回覆', sentSlotsAt: now - 6 * D, firstReply: now - 7 * D, msgHist: [{ at: now - 6 * D, text: '對方：平日早上可以聯絡\n我方：好的，確認後再回覆您' }] }),
    C('測試超過七天', { owner: P.m1, intent: 'yes', status: '已回覆，待對方回覆', sentSlotsAt: now - 9 * D, firstReply: now - 10 * D, msgHist: [{ at: now - 9 * D, text: '對方：平日早上可以聯絡\n我方：好的，確認後再回覆您' }] }),
    C('吳佩珊', { owner: P.m1, intent: 'yes', status: '有意願，待約電訪', sentSlotsAt: now - 5 * H, offeredSlots: [at(1, 14, 0)], pendSlots: [at(1, 14, 0)], firstReply: now - 6 * H, respKind: '有意願' }),
    C('蔡宗翰', { owner: P.m1, intent: 'yes', status: '有意願，待約電訪', firstReply: now - 30 * 60e3, respKind: '有意願' }),
    // 電訪階段
    C('鄭雅婷', { resumeText: '最高學歷 虛構大學 企業管理系\n工作經歷\n家電門市 銷售專員 3 年：接待客戶、需求了解、商品介紹\n希望地點 台北市、新北市', owner: P.p1, stage: 'phone', status: '已約電訪', reached: ['invite', 'phone'], callAppt: appt(1, 15, 0, P.p1, P.m1) }),
    C('周冠宇', { resumeText: '最高學歷 虛構高工 室內配線科\n工作經歷\n水電行 技師 5 年：到府安裝、維修估價\n希望地點 桃園市', owner: P.p2, stage: 'phone', status: '已約電訪', reached: ['invite', 'phone'], callAppt: appt(1, 19, 0, P.p2, P.m1) }),
    C('許家豪', { owner: P.p1, stage: 'phone', status: '已約電訪', reached: ['invite', 'phone'], callAppt: appt(2, 10, 30, P.p1, P.m1) }),
    C('楊淑芬', { owner: P.p2, stage: 'phone', status: '已約電訪', reached: ['invite', 'phone'], callAppt: appt(0, Math.min(21, new Date(now).getHours() + 1), 0, P.p2, P.m1) }),
    // 長內容＋錄音＋已確認地區：用來檢查排版
    C('歐陽芷涵', { resumeText: '最高學歷 虛構科大 流通管理系\n工作經歷\n百貨家飾專櫃 專櫃人員 4 年：寢具、窗簾銷售與客製化訂單，月目標 45 萬\n早餐店 工讀 1 年：接待客人、點餐收銀\n專長 門市銷售、客訴處理、窗簾丈量\n希望地點 新北市', owner: P.p2, stage: 'phone', status: '待主管審核', region: '新北市新莊區', county: '新北市', store: '新莊幸福店', ta: '1 門市服務', reached: ['invite', 'phone'], callAppt: appt(-1, 11, 0, P.p2, P.m1, { done: true }),
      call: { rec: 'demo.wav', audio: { path: 'dev/demo.wav', name: '20261223_電訪錄音_歐陽芷涵.wav', size: 96044, dur: 6, at: now - 2 * D, by: P.p2 }, answers: {
        q1: { text: '原本以為是門市銷售，聽完覺得到府丈量很新鮮，但會擔心前三個月的業績壓力', pick: '' }, q2: { text: '百貨家飾專櫃 4 年，負責寢具、窗簾與客製化訂單，旺季一天要接待 30 組以上客人', pick: '' }, q3: { text: '主要銷售寢具與窗簾，客戶多為自來客，月目標 45 萬，達成率約九成', pick: '' },
        q4: { text: '百貨營業時間長，輪班到晚上十點，加上品牌縮編，希望找產品線更廣、可以長期發展的公司，也想離家近一點', pick: '' }, q5: { text: '重視底薪穩定、主管願意帶人，希望有完整教育訓練', pick: '' }, q6: { text: '可以外出，但希望集中在新北市', pick: '可' }, q7: { text: '有機車，沒有汽車；外縣市會搭大眾運輸再轉乘', pick: '機車' }, q8: { text: '可以接受，但希望新人期目標能逐步增加', pick: '可' }, q9: { text: '平日晚上可以，假日每月希望能休一個週末', pick: '可' },
        q11: { text: '新莊、三重、板橋都可以，基隆太遠沒辦法', pick: '' }, q13: { text: '期望底薪 38,000 到 42,000', pick: '' }, q14: { text: '需要一個月交接，最快二月初', pick: '' }, q17: { text: '', pick: '有' } } },
      summary: { points: ['百貨家飾專櫃 4 年，熟悉客製化訂單', '可配合外勤與平日晚班', '最快二月初到職'], pros: ['百貨家飾專櫃 4 年，熟悉寢具、窗簾等客製化訂單，能獨立處理客訴', '有機車，新莊、三重、板橋皆可到府服務，不排斥外勤', '業績達成率約九成，表達清楚有條理'], cons: ['假日希望每月固定休一個週末，需確認門市排班彈性', '到職時間較晚，需要一個月交接', '沒有汽車，丈量工具與樣品攜帶方式待確認'], fit: 78, rec: '推薦', comment: '經驗相符，假日排班需再確認', todo: '確認每月可休假日數與樣品運送方式', at: now - 30 * H },
      review: { state: 'pending', sentAt: now - 30 * H, note: '本人很積極，希望本週內知道結果' } }),
    C('范姜士傑', { owner: P.p1, stage: 'phone', status: '待主管審核', region: '高雄市三民區', county: '高雄市', reached: ['invite', 'phone'], callAppt: appt(-9, 11, 0, P.p1, P.m1, { done: true }),
      call: { rec: 'old.wav', audio: { path: 'dev/old.wav', name: 'old.wav', size: 96044, dur: 6, at: now - 8 * D, by: P.p1 }, answers: {} },
      summary: { points: ['水電工班 6 年'], fit: 61, rec: '待確認', comment: '', todo: '', at: now - 8 * D }, review: { state: 'pending', sentAt: now - 60 * H, note: '' } }),
    C('劉俊傑', { owner: P.p1, stage: 'phone', status: '電訪完成，待主管審核', reached: ['invite', 'phone'], callAppt: appt(-1, 14, 0, P.p1, P.m1, { done: true }),
      summary: { points: ['有居家修繕與業務經驗', '可配合外勤與輪班', '期望月薪 4 萬'], fit: 82, rec: '推薦', comment: '經驗相符，溝通清楚', todo: '確認到職日', at: now - 20 * H },
      review: { state: 'pending', sentAt: now - 19 * H, note: '' } }),
    // 等主管審核的時間差很多：看「等多久」的文字與「等越久越上面」的排序（4 天、50、10、2 小時；上面三筆是 60、30、19 小時）
    ...[['鍾佩珊', 96, P.p2, '台中市', '西屯區', '寢具門市 銷售 3 年：床墊與寢具介紹、到府量測', '推薦', 80],
      ['涂家豪', 50, P.p2, '台南市', '東區', '系統家具 業務 2 年：到府丈量、報價與簽約', '推薦', 76],
      ['簡郁婷', 10, P.p1, '桃園市', '桃園區', '電信門市 銷售 4 年：櫃台接待、方案說明', '待確認', 68],
      ['古承翰', 2, P.p2, '新北市', '板橋區', '水電材料行 門市 5 年：材料介紹、客訴處理', '推薦', 84]].map(([n, h, o, county, dist, exp, rec, fit]) =>
      C(n, { owner: o, stage: 'phone', status: '待主管審核', county, dist, region: county + dist, resumeText: '工作經歷\n' + exp, reached: ['invite', 'phone'],
        callAppt: appt(-Math.ceil(h / 24) - 1, 14, 0, o, P.m1, { done: true }),
        call: { rec: '', answers: { q2: { text: exp, pick: '' }, q6: { text: '可以外出到客戶家', pick: '可' }, q9: { text: '平日晚上和假日都可以', pick: '可' }, q11: { text: '住' + county + dist, pick: '' } } },
        summary: { points: [exp], pros: [exp], cons: ['到職時間待確認'], fit, rec, comment: '', todo: '確認到職日', at: now - h * H },
        review: { state: 'pending', sentAt: now - h * H, note: '' } })),
    // 待確認（通過後還沒排面談，滿 2 天會提醒）、面談結果
    C('方思穎', { owner: P.p1, ta: '3 居家產業', region: '桃園市中壢區', resumeText: '工作經歷\n五金行 門市人員 2 年：油漆、工具、水電材料銷售\n系統櫃公司 業務助理 1 年', stage: 'interview', status: '待排面試', reached: ['invite', 'phone', 'interview'], interview: { at: 0, store: '' }, callAppt: appt(-4, 11, 0, P.p1, P.m1, { done: true }),
      summary: { points: ['五金行門市 2 年', '可配合輪班'], fit: 81, rec: '推薦', comment: '', todo: '', at: now - 4 * D }, review: { state: 'pass', sentAt: now - 4 * D, decidedAt: now - 3 * D, note: '' } }),
    C('潘柏安', { owner: P.p2, county: '臺中市', store: '北屯店', stage: 'interview', status: '待排面試', reached: ['invite', 'phone', 'interview'], interview: { at: 0, store: '北屯店' },
      summary: { points: ['直銷業務 3 年'], fit: 74, rec: '推薦', comment: '', todo: '', at: now - D }, review: { state: 'pass', sentAt: now - D, decidedAt: now - 5 * H, note: '' } }),
    C('石雅文', { owner: P.p2, stage: 'interview', status: '已排面試', reached: ['invite', 'phone', 'interview'], interview: { at: at(-1, 14, 0), store: '台南店' },
      summary: { points: ['房仲業務 2 年'], fit: 77, rec: '推薦', comment: '', todo: '', at: now - 6 * D }, review: { state: 'pass', sentAt: now - 6 * D, decidedAt: now - 5 * D, note: '' } }),
    // 面談前就婉拒 vs 面談後不錄取：「面談結果」的「已有結果」與 HR 漏斗的「面試後未錄用」只能算後者
    C('曾子豪', { owner: P.p1, stage: 'reject', prevStage: 'interview', status: '已結案', reached: ['invite', 'phone', 'interview'], rejAt: now - 5 * D, callAppt: appt(-9, 10, 0, P.p1, P.m1, { done: true }), interview: { at: 0, store: '內湖店' },
      summary: { points: ['門市經驗 2 年'], fit: 76, rec: '推薦', comment: '', todo: '', at: now - 9 * D }, review: { state: 'pass', sentAt: now - 8 * D, decidedAt: now - 7 * D, note: '' }, reject: { reason: '候選人婉拒', note: '還沒排面談就婉拒', cat: '職涯規劃', hrCat: '' } }),
    C('范家銘', { owner: P.p1, stage: 'reject', prevStage: 'interview', status: '已結案', reached: ['invite', 'phone', 'interview'], rejAt: now - 3 * D, callAppt: appt(-12, 14, 0, P.p1, P.m1, { done: true }), interview: { at: at(-4, 14, 0), store: '北屯店' }, mg: { result: '不錄取' },
      summary: { points: ['業務經驗 3 年'], fit: 72, rec: '推薦', comment: '', todo: '', at: now - 12 * D }, review: { state: 'pass', sentAt: now - 11 * D, decidedAt: now - 10 * D, note: '' }, reject: { reason: '面試未錄取', note: '', cat: '', hrCat: '與職缺條件不符' } }),
    // 面試／錄取／報到
    C('謝佳穎', { owner: P.p2, stage: 'interview', status: '面試中', reached: ['invite', 'phone', 'interview'], interview: { at: at(2, 14, 0), store: '內湖店' },
      summary: { points: ['門市經驗 3 年'], fit: 78, rec: '推薦', comment: '', todo: '', at: now - 2 * D }, review: { state: 'pass', sentAt: now - 2 * D, note: '' } }),
    C('邱柏翰', { owner: P.p1, stage: 'offer', status: '已錄取', reached: ['invite', 'phone', 'interview', 'offer'], interview: { at: at(-3, 14, 0), store: '中和店' }, offer: { reason: '經驗符合', note: '', start: at(7, 9, 0) } }),
    C('曾怡君', { owner: P.p2, stage: 'onboard', status: '已報到', reached: ['invite', 'phone', 'interview', 'offer', 'onboard'], interview: { at: at(-9, 14, 0), store: '北屯店' }, offer: { reason: '經驗符合', note: '', start: at(-2, 9, 0) }, onboard: { start: at(-2, 9, 0), docs: {} } }),
    // 凍結分數：通過（A 級）、不通過（C 級）、凍結功能上線前就決定的（沒有凍結）。時間軸上會看到「凍結分數 N、X 級」那一行
    C('郭立偉', { owner: P.p1, ta: '1 門市服務', stage: 'interview', status: '待排面試', reached: ['invite', 'phone', 'interview'], interview: { at: 0, store: '中和店' }, callAppt: appt(-6, 10, 0, P.p1, P.m1, { done: true }),
      summary: { points: ['門市經驗 4 年'], fit: 90, rec: '推薦', comment: '', todo: '', at: now - 5 * D },
      review: { state: 'pass', sentAt: now - 5 * D, decidedAt: now - 2 * D, note: '', snap: { at: now - 2 * D, fit: 86, grade: 'A', ph: 86, rec: '推薦', rw: 30, a: 80, b: 65, rub: 0 } },
      timeline: tl([now - 2 * D, '測試主管', '審核通過（凍結分數 86、A 級）']) }),
    C('馬雅芳', { owner: P.p2, stage: 'reject', prevStage: 'phone', status: '已結案', reached: ['invite', 'phone'], rejAt: now - D, callAppt: appt(-5, 15, 0, P.p2, P.m1, { done: true }),
      summary: { points: ['無銷售經驗'], fit: 52, rec: '待確認', comment: '', todo: '', at: now - 4 * D },
      review: { state: 'fail', sentAt: now - 3 * D, decidedAt: now - D, note: '', snap: { at: now - D, fit: 52, grade: 'C', ph: 52, rec: '待確認', rw: 30, a: 80, b: 65, rub: 0 } },
      reject: { reason: '主管未通過', note: '沒有業務經驗，也不想跑外勤', cat: '', hrCat: '' }, timeline: tl([now - D, '測試主管', '審核不通過（凍結分數 52、C 級）：沒有業務經驗，也不想跑外勤']) }),
    C('梁文傑', { owner: P.p2, stage: 'interview', status: '待排面試', reached: ['invite', 'phone', 'interview'], interview: { at: 0, store: '台南店' }, callAppt: appt(-14, 10, 0, P.p2, P.m1, { done: true }),
      summary: { points: ['業務經驗 2 年'], fit: 75, rec: '推薦', comment: '', todo: '', at: now - 14 * D },
      review: { state: 'pass', sentAt: now - 13 * D, decidedAt: now - 12 * D, note: '' }, timeline: tl([now - 12 * D, '測試主管', '審核通過']) }),
    // 歷史人選庫
    C('高子晴', { owner: P.p2, stage: 'reject', prevStage: 'phone', status: '已結案', region: '桃園市桃園區', resumeText: '工作經歷\n直銷公司 業務 5 年：陌生開發、客戶經營\n專長 銷售談判', contactAt: now - 120 * D, firstReply: now - 119 * D, reached: ['invite', 'phone'], reject: { reason: '候選人婉拒', note: '已接受其他工作機會', cat: '職涯規劃', hrCat: '接受其他工作機會' }, timeline: tl([now - 110 * D, '李小華', '移到歷史人選庫（電訪）：候選人婉拒']) }),
    C('賴建良', { owner: P.m1, stage: 'reject', prevStage: 'invite', status: '已結案', firstReply: now - 2 * D, reject: { reason: '訊息婉拒', note: '目前暫不考慮此機會，造成不便，敬請見諒', cat: '暫不考慮', hrCat: '' } }),
    C('沈芳瑜', { owner: P.m1, stage: 'reject', prevStage: 'invite', status: '已結案', firstReply: now - D, reject: { reason: '訊息婉拒', note: '薪水理想是 40000 起，謝謝您的邀約', cat: '薪資', hrCat: '' } }),
    C('孫立群', { owner: P.p1, stage: 'reject', prevStage: 'phone', status: '已結案', reached: ['invite', 'phone'], callAppt: appt(-3, 15, 0, P.p1, P.m1, { done: true, doneAt: now - 3 * D }), summary: { points: ['有餐飲經驗'], fit: 52, rec: '待確認', comment: '', todo: '', at: now - 3 * D }, review: { state: 'fail', sentAt: now - 3 * D, decidedAt: now - D, note: '' }, reject: { reason: '主管未通過', note: '沒有問清楚能不能接受外勤到府，薪資期待也沒寫', cat: '', hrCat: '' } }),
    C('葉冠廷', { owner: P.p2, stage: 'reject', prevStage: 'phone', status: '已結案', reached: ['invite', 'phone'], callAppt: appt(-2, 11, 0, P.p2, P.m1, { done: true }), reject: { reason: '電訪後不推薦', note: '無法配合外勤', cat: '', hrCat: '工作內容不符期待' } }),
  ];

  // ---- 錄取分析情境：讓「錄取分析」頁的每個部分都有資料可看（凍結分數各等級、各種結果、90 天在職、各種結束原因、樣本太少） ----
  // [姓名, TA 族群, 凍結分數, 結果, 備註]。結果：
  //   onk=到職且 90 天在職、onl=到職但 90 天內離職、off=已錄取、no=面談後不錄取、dcl=錄取後婉拒、pre=還沒排面談就婉拒、wait=已排面談、fail=主管不通過
  // 凍結分數在 snap 裡（主管按通過／不通過當下存的）；cur 是「現在重算」的分數，故意和凍結的不同，用來看出標準改過之後的差別。
  // legacy＝凍結功能上線前就決定的人，沒有 snap（會顯示「未凍結」）。
  const stores = ['中和店', '北屯店', '台南店', '內湖店', '新莊幸福店'];
  const reasonNo = ['與職缺條件不符', '溝通表達不足', '期望薪資差距大', '外勤意願不足'];
  const reasonDcl = ['接受其他工作機會', '家人反對', '通勤太遠'];
  const failNote = ['沒有問清楚能不能接受外勤到府', '業績企圖心不明確', '輪班意願不足', '經驗與職缺差距大', '回答過於簡短，無法判斷'];
  const cohort = [
    ['趙心怡', '1 門市服務', 92, 'onk'], ['錢俊宏', '2 業務', 88, 'onk'], ['孫子翔', '1 門市服務', 85, 'onk'], ['李佩珊', '3 居家產業', 90, 'onk'], ['周家瑋', '2 業務', 83, 'onk'], ['吳宗憲', '1 門市服務', 81, 'onk'],
    ['鄭怡婷', '3 居家產業', 86, 'onl'], ['王柏翰', '2 業務', 84, 'off'], ['馮雅婷', '1 門市服務', 87, 'no'], ['陳冠宇', '3 居家產業', 82, 'wait'], ['褚品妍', '', 89, 'fail'],
    ['衛志明', '2 業務', 78, 'onk'], ['蔣淑惠', '1 門市服務', 74, 'onk'], ['沈政憲', '1 門市服務', 72, 'onl'], ['韓孟潔', '3 居家產業', 70, 'onl'], ['楊雅筑', '2 業務', 68, 'onl'],
    ['朱建宏', '4 重返職場', 76, 'off'], ['秦思妤', '1 門市服務', 71, 'no'], ['尤俊賢', '5 修繕愛好者', 69, 'no'], ['許雅涵', '2 業務', 66, 'no'], ['何佳蓉', '6 應屆生', 77, 'dcl'],
    ['呂冠霖', '1 門市服務', 73, 'pre'], ['施怡君', '3 居家產業', 79, 'wait'], ['張志偉', '2 業務', 67, 'fail'], ['孔品潔', '', 65, 'fail'],
    ['曹瑞庭', '1 門市服務', 58, 'fail'], ['嚴詩涵', '2 業務', 61, 'fail'], ['華家銘', '3 居家產業', 55, 'fail'], ['金柏諺', '其他', 49, 'fail'], ['魏欣怡', '1 門市服務', 63, 'fail'],
    ['陶育誠', '2 業務', 60, 'no'], ['姜佩君', '6 應屆生', 57, 'onl'], ['戚凱文', '1 門市服務', 62, 'pre'],
    ['譚淑芬', '1 門市服務', 76, 'onk', 'legacy'], ['邵俊傑', '2 業務', 70, 'no', 'legacy'], ['湯雅惠', '3 居家產業', 54, 'fail', 'legacy'],
  ];
  cohort.forEach(([name, ta, fit, kind, flag], i) => {
    const grade = fit >= 80 ? 'A' : fit >= 65 ? 'B' : 'C', dAt = now - (130 - i * 3) * D, store = stores[i % stores.length];
    const snap = flag === 'legacy' ? undefined : { at: dAt, fit, grade, ph: fit, rec: '推薦', rw: 30, a: 80, b: 65, rub: 0 };
    const cur = fit + (i % 4 === 0 ? 7 : i % 5 === 0 ? -6 : 0); // 每隔幾位，「現在重算」和凍結的不一樣
    const review = { state: kind === 'fail' ? 'fail' : 'pass', sentAt: dAt - D, decidedAt: dAt, note: '', ...(snap ? { snap } : {}) };
    const reached = ['invite', 'phone'].concat(kind === 'fail' ? [] : ['interview'], ['onk', 'onl', 'off', 'dcl'].includes(kind) ? ['offer'] : [], ['onk', 'onl'].includes(kind) ? ['onboard'] : []);
    const ivAt = dAt + 4 * D, offerStart = ivAt + 10 * D;
    const o = { owner: [P.p1, P.p2][i % 2], ta, summary: { points: ['假資料：分析情境'], fit: cur, rec: '推薦', comment: '', todo: '', at: dAt - D }, review, reached, prevStage: null,
      callAppt: appt(-130 + i * 3, 11, 0, [P.p1, P.p2][i % 2], P.m1, { done: true, doneAt: dAt - 2 * D }), contactAt: dAt - 7 * D, createdAt: dAt - 7 * D };
    if (kind === 'fail') Object.assign(o, { stage: 'reject', prevStage: 'phone', status: '已結案', rejAt: dAt, reject: { reason: '主管未通過', note: failNote[i % failNote.length], cat: '', hrCat: '' } });
    if (kind === 'pre') Object.assign(o, { stage: 'reject', prevStage: 'interview', status: '已結案', rejAt: dAt + 2 * D, interview: { at: 0, store }, reject: { reason: '候選人婉拒', note: '還沒排面談就婉拒', cat: '職涯規劃', hrCat: '' } });
    if (kind === 'no') Object.assign(o, { stage: 'reject', prevStage: 'interview', status: '已結案', rejAt: ivAt, interview: { at: ivAt, store }, mg: { result: '不錄取' }, reject: { reason: '面試未錄取', note: '', cat: '', hrCat: reasonNo[i % reasonNo.length] } });
    if (kind === 'dcl') Object.assign(o, { stage: 'reject', prevStage: 'offer', status: '已結案', rejAt: ivAt + 3 * D, interview: { at: ivAt, store }, offer: { reason: '經驗符合', note: '', start: offerStart }, reject: { reason: '候選人婉拒', note: '', cat: '', hrCat: reasonDcl[i % reasonDcl.length] } });
    if (kind === 'off') Object.assign(o, { stage: 'offer', status: '已錄取', interview: { at: ivAt, store }, offer: { reason: '經驗符合', note: '', start: now + 5 * D } });
    if (kind === 'wait') Object.assign(o, { stage: 'interview', status: '已排面試', interview: { at: at(3 + (i % 3), 14, 0), store }, review: { ...review, decidedAt: now - (i % 3 + 1) * D, sentAt: now - (i % 3 + 2) * D, ...(snap ? { snap: { ...snap, at: now - (i % 3 + 1) * D } } : {}) } });
    if (kind === 'onk' || kind === 'onl') {
      const st = now - (95 + (i % 5) * 4) * D; // 到職超過 90 天，已回報是否在職
      Object.assign(o, { stage: 'onboard', status: '已報到', interview: { at: st - 14 * D, store }, offer: { reason: '經驗符合', note: '', start: st }, onboard: { start: st, doneAt: st, docs: {} }, mg: { actual: st }, stay90: kind === 'onk' ? '是' : '否' });
    }
    cands.push(C(name, o));
  });
  // 其他結束的人：用來看「結束原因 × 結束在哪一步」
  cands.push(
    C('柳明哲', { owner: P.p1, stage: 'reject', prevStage: 'invite', status: '已結案', reached: ['invite'], reject: { reason: '候選人婉拒', note: '住太遠', cat: '工作地點', hrCat: '' } }),
    C('酆美玲', { owner: P.m1, stage: 'reject', prevStage: 'invite', status: '已結案', firstReply: now - 3 * D, reject: { reason: '訊息婉拒', note: '薪水不符期待', cat: '薪資', hrCat: '' } }),
    C('鮑建國', { owner: P.m1, stage: 'reject', prevStage: 'invite', status: '已結案', firstReply: now - 4 * D, reject: { reason: '訊息婉拒', note: '目前不考慮', cat: '暫不考慮', hrCat: '' } }),
    C('洪淑貞', { owner: P.p2, stage: 'reject', prevStage: 'phone', status: '已結案', reached: ['invite', 'phone'], callAppt: appt(-6, 15, 0, P.p2, P.m1, { done: true }), reject: { reason: '電訪後不推薦', note: '住在外縣市', cat: '', hrCat: '工作地點不便' } }),
    C('顏志遠', { owner: P.p2, stage: 'reject', prevStage: 'phone', status: '已結案', reached: ['invite', 'phone'], callAppt: appt(-7, 10, 0, P.p2, P.m1, { done: true }), reject: { reason: '候選人婉拒', note: '時間無法配合', cat: '時間無法配合', hrCat: '' } }),
  );
  // 可再聯絡：有意願，只是時間還沒到（1 位日期已到）
  [['紀雅雯', 45, '過年後可上班', '面談後說年後才能到職'], ['唐偉翔', 75, '合約到期', '目前合約做到 3 月，之後可以'], ['駱怡安', -2, '搬家後再聯絡', '說這個月搬家，之後可以談']].forEach(([name, d, tag, note], i) => cands.push(
    C(name, { owner: [P.p1, P.p2, P.p1][i], stage: 'later', prevStage: i < 2 ? 'interview' : 'phone', status: '後續聯絡', reached: ['invite', 'phone'].concat(i < 2 ? ['interview'] : []), callAppt: appt(-12 - i, 14, 0, [P.p1, P.p2, P.p1][i], P.m1, { done: true }), contactAt: now - 20 * D, createdAt: now - 20 * D, later: { date: now + d * D, tag, note }, timeline: tl([now - (3 + i) * D, '測試主管', '設為後續聯絡：' + tag]) })));
  // 原本的幾位人選補上「主管審核」與凍結分數（真實流程裡，走到面談以後的人一定經過主管審核）。
  // 只有上面標 legacy 的 3 位保留「未凍結」，用來示範功能上線前就決定的人。
  const freeze = (name, fit, decidedAgo) => {
    const c = cands.find(x => x.name === name), dAt = now - decidedAgo * D, grade = fit >= 80 ? 'A' : fit >= 65 ? 'B' : 'C';
    const snap = { at: dAt, fit, grade, ph: fit, rec: '推薦', rw: 30, a: 80, b: 65, rub: 0 };
    c.summary = c.summary || { points: ['假資料'], fit, rec: '推薦', comment: '', todo: '', at: dAt - D };
    c.review = { ...(c.review || {}), state: c.review?.state || 'pass', sentAt: c.review?.sentAt || dAt - D, decidedAt: c.review?.decidedAt || dAt, note: '', snap };
  };
  [['邱柏翰', 84, 12], ['曾怡君', 79, 20], ['方思穎', 81, 3], ['潘柏安', 74, 0.2], ['石雅文', 77, 5], ['謝佳穎', 78, 2]].forEach(([n, f, d]) => freeze(n, f, d));
  { const c = cands.find(x => x.name === '孫立群'); const dAt = c.review?.decidedAt || now - 3 * D; c.review = { ...c.review, snap: { at: dAt, fit: 52, grade: 'C', ph: 52, rec: '待確認', rw: 30, a: 80, b: 65, rub: 0 } }; }
  // 每位電話班再多 5 通還沒送出的電訪：前 2 位昨天已經講完（有錄音和回答，等送主管）、今天稍晚、明天、未接待回撥
  const hNow = new Date(now).getHours(), late = k => Math.min(21, Math.max(9, hNow + k));
  const EXP = ['手機門市 銷售 2 年：櫃台接待、方案介紹', '房仲 業務 3 年：帶看、簽約', '家具賣場 門市 4 年：沙發與收納櫃銷售', '油漆工班 師傅 5 年：到府粉刷、估價', '飯店 櫃台 2 年：接待客人、處理客訴'];
  [[P.p1, P.m1, 9, ['葉柏廷', '宋雨潔', '蕭景文', '程家瑜', '溫志明']], [P.p2, P.m1, 11, ['姚佳蓉', '康庭瑋', '魯思涵', '施冠廷', '卓雅芬']], [0, P.m1, 16, ['盧建宏', '丁曉薇', '常俊維', '白依庭', '侯國豪']]].forEach(([u0, m, h, L]) =>
    L.forEach((name, i) => {
      const u = u0 || [P.p1, P.p2][i % 2]; // 第三組分給前兩位
      const miss = i === 4, had = i < 2, t = [appt(-1, h, 30, u, m, { conn: now - D }), appt(-1, h + 1, 30, u, m, { conn: now - D }), appt(0, late(2), 30, u, m), appt(1, h + 1, 0, u, m), appt(0, 9, 0, u, m)][i];
      cands.push(C(name, { owner: u, stage: 'phone', status: miss ? '未接待回撥' : had ? '已接通' : '已約電訪', callback: miss ? now + 2 * H : null, reached: ['invite', 'phone'], callAppt: t, resumeText: '工作經歷\n' + EXP[i] + '\n希望地點 台北市、新北市' }));
    }));
  // 已完成電訪的人把沒有計分的題目補滿，讓電訪紀錄看起來完整（不動計分題，分數不變）
  const MORE = { q1: '聽完介紹覺得到府服務很有挑戰，想多了解教育訓練', q4: '前公司組織調整，想找可以長期發展的工作', q5: '重視穩定、主管願意帶人，也希望收入能跟著業績成長', q12: '目前月薪大約 36,000', q13: '期望底薪 35,000 以上，加上業績獎金', q14: '需要兩週交接，最快下個月初可以到職', q15: '還有一家在等通知，下週會有結果', q16: '想知道新人前三個月會不會有人帶' };
  cands.filter(c => c.stage === 'phone' && c.review).forEach(c => { for (const q in MORE) if (!c.call.answers[q]?.text) c.call.answers[q] = { text: MORE[q], pick: '' } });
  fillAll(cands, now);
  cands.forEach(c => { if (!c.timeline.length) c.timeline = tl([c.createdAt, '系統', '假資料建立']) });

  // 排班：這週與下週，電話班兩人輪流（半小時一格，9:00–22:00 共 26 格，s=0 是 9:00）
  const duty = [];
  const mon = (() => { const d = new Date(day0); const w = (d.getDay() + 6) % 7; return day0 - w * D })();
  for (let w = 0; w < 14; w++) {
    const day = mon + w * D, wd = w % 7; if (wd === 6) continue;
    const k = ymd(day);
    const blocks = [[P.p1, 8, 16], [P.p2, 4, 12], [P.p2, 16, 26], [P.p1, 16, 22]]; // [人, 起始格, 結束格)
    blocks.forEach(([u, a, z]) => { for (let s = a; s < z; s++) if (!duty.some(x => x.u === u && x.d === k && x.s === s)) duty.push({ u, d: k, s }) });
    [[P.m1, 0, 26]].forEach(([u, a, z]) => { for (let s = a; s < z; s++) duty.push({ u, d: k, s, g: 'm' }) });
  }
  const outreach = [];
  for (let i = 0; i < 7; i++) {
    const k = ymd(day0 - i * D);
    outreach.push({ id: 'odev' + i + 'a', d: k, u: P.m1, n: 18 + (i * 5) % 11, kind: 'invite', note: '' });
    outreach.push({ id: 'odev' + i + 'b', d: k, u: P.m1, n: 12 + (i * 7) % 9, kind: i % 2 ? 'reply' : 'invite', note: '' });
  }
  return { profiles, candidates: cands.map(c => ({ id: c.id, data: c })), duty: duty.map(x => ({ id: `${x.u}|${x.d}|${x.s}${x.g ? '|' + x.g : ''}`, data: x })), outreach: outreach.map(x => ({ id: x.id, data: x })), offers: [], msgs: [], app_kv: [{ id: 'storeHC', data: storeHC() }, ...backupKv(now, cands.length, opt.backup), { id: 'goal', data: { text: '可以搜尋的方向：\n居家修繕、房仲、保險、飯店\n\n地點：內湖、南崁、新竹', by: '測試主管', at: now - D } }] };
}
module.exports = { make, profiles, PW };
