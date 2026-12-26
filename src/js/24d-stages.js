/* ---------- 通過後的兩個階段：待確認（等對方回覆，滿 2 天鈴鐺提醒）→ 面談結果 ---------- */
const CFM_DAYS=2;
const passAt=c=>c.review?.decidedAt||c.timeline.find(x=>/審核通過/.test(x.text))?.t||c.review?.sentAt||c.createdAt||0;
const cfmList=()=>S.cands.filter(c=>c.stage==='interview'&&!c.interview?.at).sort((a,b)=>passAt(a)-passAt(b));
const cfmMine=c=>isMgr()||c.owner===me.id||c.callAppt?.hr===me.id;
const cfmDue=c=>Date.now()>=Math.max(passAt(c),c.cfmAt||0)+CFM_DAYS*D;
const bellList=()=>cfmList().filter(c=>cfmMine(c)&&cfmDue(c));
const days=t=>{const n=Math.floor((Date.now()-t)/D);return n<1?'今天':n+' 天前'};
/* 每人一排：對方有回覆才按狀態。填面談日期後按「已約好」就移到面談結果 */
function cfmRow(c){const o=S.offers.find(x=>x.id===c.slotOffer),due=cfmDue(c),pl=phoneLoc(c),said=o?.answeredAt&&!o.chosen?'對方說時間不方便'+(o.reply?'：'+o.reply:''):o?.reply?'對方留言：'+o.reply:'';
  return `<article class="card cfr one ${due?'due':''}"><a href="#${isMgr()&&c.review?'card':'cand'}-${c.id}"><b class="nm">${esc(c.name)}</b></a>${geoSel(pl.county,pl.store,{id:'f-ivs-'+c.id,iv:c.id})}<input type="date" id="f-ivd-${c.id}" aria-label="${esc(c.name)} 的面談日期" title="面談日期">${said?`<span class="pill r" title="${esc(said)}">${esc(said.length>16?said.slice(0,16)+'…':said)}</span>`:''}<span class="small cft">${due?`<b class="cfd">滿 ${CFM_DAYS} 天</b>`:`<span class="mute">${days(passAt(c))}通過</span>`}</span>
  <div class="acts"><button class="p" data-a="cfmok" data-id="${c.id}">已約好</button><button data-a="cfmlater" data-id="${c.id}" title="${CFM_DAYS} 天後再提醒">還沒回覆</button><button data-a="ivno" data-id="${c.id}">婉拒</button></div></article>`}
function confirmPage(){const A=cfmList().filter(cfmMine),L=A.filter(locHit).sort((a,b)=>cfmDue(b)-cfmDue(a)||passAt(a)-passAt(b));
  return shell('confirm',`<div class="hdr"><h1>待確認</h1></div>${locBar(A,L.length)}<div class="stack">${L.map(cfmRow).join('')||'<p class="mute">目前沒有待確認的人選。</p>'}</div>`)}
/* 面談結果 */
const resOf=c=>c.mg?.result||ivResult(c);
const resAll=()=>S.cands.filter(c=>(c.stage==='interview'?c.interview?.at:['offer','onboard'].includes(c.stage)||ivEnded(c)));
const resDue=c=>!!c.interview?.at&&c.interview.at+(dayOnly(c.interview.at)?D:0)<=Date.now();
const resTodo=()=>resAll().filter(c=>!resOf(c)&&resDue(c));
const resWait=()=>resAll().filter(c=>!resOf(c)); /* 選單人數：已約面談、還沒有結果的人 */
const resT=c=>c.interview?.at||passAt(c);
function resultPage(){const A=resAll(),G={todo:A.filter(c=>!resOf(c)&&resDue(c)),soon:A.filter(c=>!resOf(c)&&!resDue(c)),done:A.filter(resOf)},tab=G[view.rst]?view.rst:'todo';
  const L=G[tab].filter(locHit).sort((a,b)=>tab==='done'?resT(b)-resT(a):resT(a)-resT(b));
  const row=c=>{const r=resOf(c),why=c.reject?.hrCat||c.reject?.reason||'',s=c.mg?.start||c.onboard?.start||c.offer?.start,ac=c.mg?.actual||c.onboard?.doneAt;
   const t=r==='錄取'?`預計報到 ${s?fmtD(s):'未填'}${ac?`｜實際到職 ${fmtD(ac)}`:''}`:r?[why,c.reject?.note].filter(Boolean).join('｜')||'沒有填原因':fmtIv(c.interview.at)+' 面談';
   return `<article class="card cfr one"><a href="#cand-${c.id}"><b class="nm">${esc(c.name)}</b></a>${locPick(c)}${r?`<span class="pill ${r==='錄取'?'gr':'r'}">${esc(r)}</span>`:''}<span class="small mute cft">${esc(t)}</span>${r?'':`
   <div class="acts"><button class="p" data-a="ivyes" data-id="${c.id}">錄取</button><button data-a="ivno" data-r="1" data-id="${c.id}">不錄取</button><button data-a="ivmove" data-id="${c.id}">改期</button></div>`}</article>`};
  return shell('result',`<div class="hdr"><h1>面談結果</h1></div><div class="seg" style="margin-bottom:10px">${[['todo','待填結果'],['soon','還沒面談'],['done','已有結果']].map(([k,l])=>`<button data-a="rstab" data-v="${k}" class="${tab===k?'on':''}">${l} ${G[k].length}</button>`).join('')}</div>${locBar(G[tab],L.length)}<div class="stack">${L.map(row).join('')||'<p class="mute">這個分類目前沒有人。</p>'}</div>`)}
