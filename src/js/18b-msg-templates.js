/* ---------- 訊息範本放在用得到的地方：104 回覆視窗、電訪頁（感謝、未接通）、歷史人選庫（婉拒） ---------- */
const tplBy=n=>(S.templates||[]).concat(DEF_TPL).find(t=>t?.text&&String(t.name).startsWith(n+' '))?.text||'';
const tplFill=(s,nm)=>String(s||'').replace(/\[(求職者名字|求職者姓名|候選人姓名|姓名)\]/g,nm);
const slotL=t=>fmtD(t).slice(5)+'（週'+WK[wdOf(t)]+'）'+fmt(t).slice(6);
const NO_SLOT='（請先選時段）';
/* 複製訊息並開對方的 104 對話；送出一定由人自己按 */
function chatOpen(k,t){const u=/^https?:\/\//i.test(k.chatUrl||'')?k.chatUrl:'';navigator.clipboard.writeText(t).then(()=>toast(u?'已複製，在 104 對話貼上後自己按傳送':'已複製。系統沒有他的 104 對話連結，請到 104 找到他再貼上'),()=>toast('無法自動複製，請用「看內容」手動選取'));
  if(u&&!window.open(u+'#atsfill='+encodeURIComponent(t),'_blank'))toast('瀏覽器擋住了新分頁，請允許彈出視窗')}
const tplSee=t=>`<details class="tpls"><summary class="small">看內容</summary><p>${esc(t)}</p></details>`;
/* 電訪頁：沒接通就傳訊息問方便的時間；打完的人列在最上面，傳完感謝訊息就消失 */
const TPL_K={thanks:[3,'電訪後感謝'],miss:[4,'未接通']};
/* 自己打完、24 小時內、還沒傳感謝的人。對方婉拒或已結案的不列；時間存 c.sentMsg.thanks */
const thxTxt=c=>tplFill(tplBy(TPL_K.thanks[0]),c.name);
const thxWait=()=>isHR()&&!isMsg()?S.cands.filter(c=>{const a=c.callAppt;return a?.done&&a.hr===me.id&&a.doneAt>Date.now()-D&&c.stage!=='reject'&&!c.sentMsg?.thanks}).sort((a,b)=>a.callAppt.doneAt-b.callAppt.doneAt):[];
function thxCard(){const L=thxWait();return L.length?`<section class="card thx" style="margin-bottom:16px"><div class="row"><h2>待傳感謝訊息</h2><span class="pill a">${L.length}</span></div>${L.map(c=>`<div class="tlr"><div class="row"><a href="#cand-${c.id}"><b>${esc(c.name)}</b></a><span class="small mute">${fmt(c.callAppt.doneAt)} 打完</span><span class="sp"></span><button class="s p" data-a="thxsend" data-id="${c.id}">複製並開 104 對話</button><button class="s" data-a="thxdone" data-id="${c.id}">已傳送</button><button class="s" data-a="thxdone" data-v="skip" data-id="${c.id}">不用傳</button></div>${tplSee(thxTxt(c))}</div>`).join('')}</section>`:''}
/* 電訪沒接、訊息送出後：回到訊息班「待確認」等對方回覆。主管補問中或已面試的人只記未接，不搬動 */
function missSent(c){log(c,'撥打電話：未接，已在 104 傳訊息');c.callback=null;
  if(c.review||!['phone','invite'].includes(c.stage)){toast('已記錄未接');return}
  c.callAppt=null;c.stage='invite';c.intent='yes';c.amSkip=0;c.status='未接，已傳訊息';c.missAt=c.sentSlotsAt=Date.now();c.offeredSlots=[];c.offeredHr={};c.pendSlots=[];
  c.missSaid=chatLastTheirs((c.msgHist||[]).slice(-1)[0]?.text);c.sentKey=c.msgKey||'';c.lastReply=null;c.replyTime=false;toast('已移到訊息班「待確認」')}
/* 主管確認沒錄取（審核不通過、面談後不錄取）→ 負責的實習生要傳婉拒訊息。對方自己婉拒的不用傳 */
const rejTell=c=>{if(c.reject)c.reject.tell=1};
const tellWait=()=>isHR()?S.cands.filter(c=>c.stage==='reject'&&c.reject?.tell&&!c.reject.told&&cfmMine(c)).sort((a,b)=>(a.rejAt||0)-(b.rejAt||0)):[];
const tellTxt=c=>{const t=tplFill(tplBy(7),c.name).replace(/ {2,}/,' ');return c.reject?.reason==='面試未通過'?t.replace('進行電話訪談','面談'):t};
function tellCard(){const L=tellWait();return L.length?`<section class="card" style="margin-bottom:16px"><div class="row"><h2>待傳婉拒訊息</h2><span class="pill r">${L.length}</span></div>${L.map(c=>`<div class="tlr"><div class="row"><a href="#cand-${c.id}"><b>${esc(c.name)}</b></a><span class="pill">${c.reject.reason==='面試未通過'?'面談後不錄取':'電訪後不通過'}</span><span class="small mute">${c.rejAt?fmt(c.rejAt):''}</span><span class="sp"></span><button class="s p" data-a="tellsend" data-id="${c.id}">複製並開 104 對話</button><button class="s" data-a="told" data-id="${c.id}">已傳送</button></div>${tplSee(tellTxt(c))}</div>`).join('')}</section>`:''}
/* 104 回覆視窗的可約時段：直的是時間、橫的是日期，和電訪行事曆同一種看法 */
/* 由誰電訪：同一格有兩位以上有空就要人選，只有一位就直接是他；沒人排班時從全部電話班選。選的人存在 __impHr（時間 → 人） */
const whoFree=t=>{const L=dutyList(t);if(!L.length)return callers();const F=L.filter(u=>!callBusy(u,t,window.__impCid));return F.length?F:L};
const whoOf=t=>{const L=whoFree(t),u=window.__impHr?.[t];return L.includes(u)?u:L.length===1?L[0]:''};
const whoMiss=()=>(window.__impSel||[]).filter(t=>!whoOf(t));
/* 給時段的訊息送出前，每一格都要先選好由誰電訪 */
const whoStop=()=>{const m=window.__impMode==='slots'?whoMiss():[];if(m.length)toast(whoAsk(m[0]));return m.length>0};
const whoAsk=t=>`請先選 ${slotL(t)} 由誰電訪`;
function whoRows(){const one=window.__impMode==='one';return ['slots','one'].includes(window.__impMode)?(window.__impSel||[]).map(t=>{const L=whoFree(t),w=whoOf(t);return L.length<2&&!one?'':`<div class="whr${w?'':' need'}" role="group" aria-label="${slotL(t)} 由誰電訪"><b>${slotL(t)}</b><span>由誰電訪</span>${L.map(u=>`<button type="button" class="s" data-a="impwho" data-t="${t}" data-u="${u}" aria-pressed="${u===w}">${esc(UN(u))}</button>`).join('')}</div>`}).join(''):''}
const slNames=(t,on)=>{const w=on&&whoOf(t);return (w?[w]:whoFree(t)).map(u=>`<i>${esc(UN(u))}</i>`).join('')};
function slotCal(pool,taken,sel){const t0=dayStart(Date.now()),far=sel.length?Math.round((dayStart(sel[sel.length-1])-t0)/D):0,d0=t0+Math.max(0,far-6)*D,ds=[...Array(7)].map((_,i)=>d0+i*D),P=new Set(pool),on=ds.flatMap(d=>[...Array(26)].map((_,q)=>d+9*H+q*H/2)).filter(t=>P.has(t));
  if(!on.length)return '<p class="small mute" style="margin:6px 0 0">近 7 天排班沒有空檔，請先到「排班」登記上班時段</p>';
  const qs=on.map(slotIdx),a=Math.min(...qs),z=Math.max(...qs);
  return `<div class="scal"><div class="h"></div>${ds.map(d=>`<div class="h${d===t0?' t':''}">週${WK[wdOf(d)]}<b>${new Date(d).getMonth()+1}/${new Date(d).getDate()}</b></div>`).join('')}${[...Array(z-a+1)].map((_,i)=>{const q=a+i;return `<div class="tm">${slotTxt(q)}</div>${ds.map(d=>{const t=d+9*H+q*H/2,L=dutyList(t);if(!P.has(t))return `<div>${L.length&&t>Date.now()+H?'<span class="fl0">已約滿</span>':''}</div>`;
    return `<div><button type="button" class="sl${sel.includes(t)?' on':''}" data-a="impslot" data-t="${t}" ${taken.has(t)?'disabled':''} aria-pressed="${sel.includes(t)}" aria-label="${slotL(t)} ${esc(whoFree(t).map(UN).join('、'))}${taken.has(t)?'，已給別人':''}">${L.length?slNames(t,sel.includes(t)):'<i>可約</i>'}</button></div>`}).join('')}`}).join('')}</div>`}
const oneTxt=()=>{const t=(window.__impSel||[])[0];return t?'登記電訪 '+slotL(t):'請先在日曆選時段'};
const impPaint=()=>{const o=document.getElementById('onebtn'),h=document.getElementById('whob');if(o)o.textContent=oneTxt();if(h)h.innerHTML=whoRows();document.querySelectorAll('.scal .sl').forEach(x=>{const y=(window.__impSel||[]).includes(+x.dataset.t);x.classList.toggle('on',y);x.setAttribute('aria-pressed',y);if(dutyList(+x.dataset.t).length)x.innerHTML=slNames(+x.dataset.t,y)})};
/* 選好的時段寫進訊息（最多 4 個） */
function impWrite(){const ta=document.getElementById('f-chat'),s=window.__impSel||[];if(!ta)return;if(window.__impMode==='slots')ta.value=window.__impMk(s)}
const impMode=m=>{window.__impMode=m};
/* 自己打字時跳出範本：已經放到別的地方的（邀約、確認時間、感謝、未接通、電訪後婉拒）不列 */
const tplList=()=>(S.templates||[]).filter(t=>t?.text&&!/^[12347]\s/.test(t.name)).map(t=>({t,l:/^其他/.test(t.name)&&t.when?t.when.replace(/^婉拒原因：/,''):t.name.replace(/^\d\s*/,'')}));
let tplI=-1;
function tplHit(ta){const v=ta.value,at=ta.selectionStart??v.length,s=v.lastIndexOf('\n',at-1)+1,q=v.slice(s,at).trim(),all=!v.trim();if(!all&&(!q||q.length>12))return [];
  return tplList().filter(({t,l})=>all||(l+(t.when||'')+t.name).includes(q)||v.trim()===q&&t.text.includes(q))}
function tplDraw(ta,hide){const p=document.getElementById('tplp');if(!p)return;const L=hide?[]:tplHit(ta);tplI=-1;p.hidden=!L.length;p.innerHTML=L.map(({t,l})=>`<button type="button" data-tpl="${esc(t.id)}"><b>${esc(l)}</b><small>${esc(t.text.replace(/\s+/g,' ').slice(0,46))}…</small></button>`).join('');if(L.length)p.scrollIntoView({block:'nearest'})}
function tplPick(id){const ta=document.getElementById('f-chat'),t=(S.templates||[]).find(x=>x.id===id);if(!ta||!t)return;const v=ta.value,at=ta.selectionStart??v.length,s=v.lastIndexOf('\n',at-1)+1;ta.value=v.slice(0,s)+tplFill(t.text,window.__impNm)+v.slice(at);impMode('tpl');tplDraw(ta,true);ta.focus()}
for(const ev of ['input','focusin'])document.addEventListener(ev,e=>{if(e.target.id==='f-chat')tplDraw(e.target)});
document.addEventListener('mousedown',e=>{const b=e.target.closest('[data-tpl]');if(b){e.preventDefault();tplPick(b.dataset.tpl)}});
document.addEventListener('focusout',e=>{if(e.target.id==='f-chat')tplDraw(e.target,true)});
document.addEventListener('keydown',e=>{const p=document.getElementById('tplp');if(e.target.id!=='f-chat'||!p||p.hidden||e.isComposing)return;const L=[...p.children];
  if(e.key==='Escape'){e.preventDefault();tplDraw(e.target,true)}
  else if(/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();tplI=(tplI+(e.key==='ArrowDown'?1:-1)+L.length)%L.length;L.forEach((x,i)=>x.classList.toggle('on',i===tplI));L[tplI].scrollIntoView({block:'nearest'})}
  else if(e.key==='Enter'&&L[tplI]){e.preventDefault();tplPick(L[tplI].dataset.tpl)}},true);
