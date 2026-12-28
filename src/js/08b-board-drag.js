/* ---------- 看板拖曳：把卡片拖到別欄就改階段與狀態標籤 ---------- */
/* 需要填資料或會動到審核、面談的移動，先開視窗確認；其他直接改，右下可以復原。手機用卡片上的「移到」選單 */
let kbId='',kbUndo=null;
const kbStage=c=>c.stage==='later'?c.prevStage||'invite':c.stage;
/* 進面試之後的階段要主管通過；主管自己移動不受限 */
const kbPassed=c=>isMgr()||c.review?.state==='pass'||['interview','offer','onboard'].includes(kbStage(c));
const kbStatus=(c,to)=>{const a=c.callAppt;return to==='phone'?({pending:'待主管審核',followup:'主管補問'}[c.review?.state]||(!a?'待聯繫':a.done?'電訪完成':a.confirmed===false?'電訪暫定':'已約電訪')):to==='interview'?(c.interview?.at?'已排面試':'待排面試'):to==='offer'?'待報到':to==='onboard'?(c.onboard?.doneAt?'已到職':'待報到'):'待聯繫'};
function kbSet(c,to){const was=c.stage;setStage(c,to);c.status=kbStatus(c,to);log(c,`看板移動：${SL[was]} → ${SL[to]}，狀態「${c.status}」`)}
function kbRun(a,c){const b=document.createElement('button');b.dataset.id=c.id;const A=Object.assign({},...ACT_PARTS.map(f=>f({e:{target:b},b,a,c})));A[a]()}
function kbMove(id,to){const c=byId(id);if(!c||kbCol(c)===to||!SL[to]||!(isHR()||isMgr()))return;if(ro(c))return toast(roMsg(c));document.getElementById('kbs')?.classList.remove('on');kbUndo=null;
  if(to==='reject')return kbRun('reject',c);
  if(['interview','offer','onboard'].includes(to)&&!kbPassed(c))return kbSay(c.review?.state==='pending'?`${c.name} 還在等主管審核，主管通過後才能移到「${SL[to]}」`:`${c.name} 要先送主管審核，通過後才能移到「${SL[to]}」`);
  if(to==='interview'&&c.review&&c.summary&&['pending','followup'].includes(c.review.state))return kbRun('m-pass',c);
  if(to==='offer'&&!c.offer)return kbRun('ivyes',c);
  const early=to==='invite'||to==='phone',ask=[];
  if(to==='invite'&&c.callAppt&&!c.callAppt.done)ask.push(`取消 ${fmt(c.callAppt.at)} 的電訪預約`);
  if(c.review&&to==='invite')ask.push('撤回送審，電訪回答會保留');
  if(c.review?.state==='pass'&&to==='phone')ask.push('取消「通過」，回到待主管審核');
  if(early&&c.interview?.at)ask.push(`取消 ${fmtIv(c.interview.at)} 的面談`);
  if((early||to==='interview')&&c.offer)ask.push('清除錄取資料');
  if(to==='interview'&&!c.review)ask.push('沒有電訪圖卡，直接進面試');
  if(ask.length)return modal(`${c.name}：移到「${SL[to]}」`,`<p style="margin:0">這樣會：</p><ul style="margin:0;padding-left:20px">${ask.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`,()=>{
    if(to==='invite'){if(c.callAppt&&!c.callAppt.done)c.callAppt=null;c.review=null}
    if(to==='phone'&&c.review?.state==='pass'){rvReset(c)}
    if(early){c.interview=null;c.slotOffer='';c.cfmAt=0}
    if(early||to==='interview'){c.offer=null;c.onboard=null;if(c.mg)c.mg=Object.assign({},c.mg,{result:'',start:null})}
    if(to==='interview'&&!c.review)log(c,'主管審核通過（沒有電訪圖卡）');
    kbSet(c,to);kbSay(`${c.name} 已移到「${SL[to]}」，狀態「${c.status}」`)},'確定移動');
  const old=JSON.stringify(c);
  kbSet(c,to);kbUndo={id,old};save();render();kbSay(`${c.name} 已移到「${SL[to]}」，狀態「${c.status}」`,true)}
/* 看板專用提示：停留久一點，可以帶「復原」 */
function kbSay(m,undo,id=''){let n=document.getElementById('kbs');if(!n){n=document.createElement('div');n.id='kbs';n.setAttribute('role','status');document.body.appendChild(n)}
  n.innerHTML=`<span>${esc(m)}</span>${undo?`<button data-a="${undo===true?'kbundo':undo}" data-id="${id}">復原</button>`:''}`;n.classList.add('on');clearTimeout(kbSay.h);kbSay.h=setTimeout(()=>n.classList.remove('on'),undo?8000:5000)}
function kbBack(){const u=kbUndo,c=u&&byId(u.id);document.getElementById('kbs')?.classList.remove('on');if(!c)return;kbUndo=null;const o=JSON.parse(u.old);for(const k in c)delete c[k];Object.assign(c,o);log(c,'按了復原，回到 '+SL[c.stage]+'，狀態「'+c.status+'」');save();render()}
/* 會改掉審核或階段的動作：改之前先 undoPt(c)，做完呼叫回傳的函式，右下就有「復原」 */
const undoPt=c=>{const old=JSON.stringify(c);return m=>{kbUndo={id:c.id,old};kbSay(m,true)}};
/* 過了才發現點錯：回到上一個階段，電訪、圖卡、面談時間都留著；主管的決定會變回待審核 */
/* 每個角色都能改回：主管未通過的人只會回到待審核，仍由主管決定 */
const undoOk=c=>c.stage==='reject'||c.stage==='later';
const undoLbl=c=>c.review?.state==='fail'?'改回待審核':'恢復到'+SL[c.prevStage&&c.prevStage!=='later'?c.prevStage:'invite'];
function stageBack(c){const p=c.review?.state==='fail'?'phone':c.prevStage&&!['later','reject'].includes(c.prevStage)?c.prevStage:'invite',was=c.reject?.reason||'';
  if(c.review?.state==='fail')rvReset(c);c.reject=c.hist=c.later=null;c.rejAt=0;c.prevStage=null;if(c.mg?.result==='不錄取')c.mg=Object.assign({},c.mg,{result:''});setStage(c,p);{const a=c.callAppt,x=a&&!a.done&&clashOf(a.hr,a.at,c.id);if(x){log(c,`原電訪時段 ${fmt(a.at)} 已排給別人，請重新約`,'系統');c.callAppt=null;if(p==='phone'){c.stage='invite';c.status='待聯繫'}}}if(c.stage===p)c.status=kbStatus(c,p);log(c,`從歷史人選庫恢復到「${SL[p]}」，狀態「${c.status}」${was?'（原本：'+was+'）':''}`)}
function rvReset(c){Object.assign(c.review,{state:'pending',decidedAt:null,snap:null,ask:'',sentAt:Date.now()})}
const kbPick=c=>`<select class="kmv" data-kmv="${c.id}" aria-label="把${esc(c.name)}移到其他階段"><option value="">移到…</option>${KB_ST.concat([['reject','歷史人選庫']]).filter(([s])=>s!==kbCol(c)).map(([s,l])=>`<option value="${s}">${l}</option>`).join('')}</select>`;
const kbClr=()=>document.querySelectorAll('[data-drop].over').forEach(x=>x.classList.remove('over'));
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('.kc[draggable=true]');if(!k)return;kbId=k.dataset.kid;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',kbId);setTimeout(()=>{k.classList.add('drag');document.body.classList.add('kbd')},0)});
document.addEventListener('dragover',e=>{if(!kbId)return;const d=e.target.closest?.('[data-drop]');kbClr();if(!d)return;e.preventDefault();e.dataTransfer.dropEffect='move';if(kbCol(byId(kbId)||{})!==d.dataset.drop)d.classList.add('over')});
document.addEventListener('drop',e=>{if(!kbId)return;const d=e.target.closest?.('[data-drop]'),id=kbId;kbEnd();if(d){e.preventDefault();kbMove(id,d.dataset.drop)}});
const kbEnd=()=>{kbId='';kbClr();document.body.classList.remove('kbd');document.querySelectorAll('.kc.drag').forEach(x=>x.classList.remove('drag'))};
document.addEventListener('dragend',kbEnd);
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.kmv&&t.value){const v=t.value;t.value='';kbMove(t.dataset.kmv,v)}});
