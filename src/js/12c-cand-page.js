/* ---------- 候選人頁：各角色共用的內容。電話班、訊息班、主管看到的順序與資料一樣，只有能按的按鈕不同 ---------- */
/* 1. 姓名、階段、聯絡資訊。acts＝這個角色能做的事 */
function candHead(c,acts=''){const n=(c.phone||'').replace(/[^\d+]/g,''),a=c.callAppt,none='<span class="mute">未填</span>';
  const steps=FLOW.map(s=>`<span class="${c.stage===s?'c':c.reached.includes(s)?'d':''}">${SL[s]}</span>`).join('')+(c.stage==='reject'?'<span class="c">歷史人選</span>':'');
  const F=[['電話',n?`<a href="tel:${n}">${esc(c.phone)}</a>`:none],['負責',c.owner?esc(UN(c.owner)):'<span class="pill a">待認領</span>'],['電訪時間',a?`${fmt(a.at)}｜${esc(UN(a.hr))}`:'<span class="mute">未預約</span>'],['TA 族群',c.ta?esc(c.ta):none],['職缺類型',esc(c.jobType||'')||none],['來源',esc(c.source||'')||none]];
  return `<section class="card cdh"><div class="row"><h1>${esc(c.name)}</h1>${locPick(c)}<span class="pill">${esc(stTxt(c))}</span><span class="sp"></span>${acts}</div><div class="steps">${steps}</div>
  <dl class="cdf">${F.map(([l,v])=>`<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>${c.note?`<p class="cbn"><b>備註</b>\n${esc(c.note)}</p>`:''}${mnShow(c)}</section>`}
/* 2. 電訪紀錄、履歷、圖卡。送審後和審核頁用同一份內容；推薦點與疑慮點只有主管看得到 */
function candBody(c){if(c.review&&c.summary)return rvZones(c,true);
  const n=script(c).filter(q=>pcAns(c,q.id)).length,a=c.callAppt;
  return `<div class="zones"><section class="card"><div class="row"><h2><i>1</i>電訪紀錄</h2><span class="pill ${a?.done||a?.conn?'gr':''}">${a?.done?'已撥打':a?.conn?'已接通':a?'還沒打':'還沒約'}</span><span class="small mute">已填 ${n}／${script(c).length} 題</span></div>${c.call?.audio||a?.conn||a?.done?audCard(c,!isHR()):''}${n?`<details class="zd"><summary><b>看電訪內容</b></summary>${qaAll(c)}</details>`:''}</section>
  <section class="card"><div class="row"><h2><i>2</i>履歷</h2><span class="sp"></span>${resBtn(c)}${resUrlBtn(c)}</div>${resZone(c)}</section></div>`}
/* 3. 進度紀錄。AI 初判、推薦點與疑慮點、主管的凍結分數只給主管看，實習生這裡拿掉 */
const LOG_MGR=/AI 建議|AI 整理(重點)?摘要|推薦點與疑慮點/;
const logFor=c=>isHR()?c.timeline.filter(e=>!LOG_MGR.test(e.text)).map(e=>({...e,text:String(e.text).replace(/（凍結分數[^）]*）/,'')})):c.timeline;
const candLog=c=>`<section class="card"><h2>進度紀錄</h2><ul class="tl">${logFor(c).slice(0,8).map(e=>`<li><span class="small mute">${fmt(e.t)}｜${esc(e.by)}</span><br>${esc(e.text)}</li>`).join('')}</ul>${pastBox(c)}</section>`;
