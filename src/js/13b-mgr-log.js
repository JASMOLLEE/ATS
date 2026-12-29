/* ---------- 不通過與補問：每一則都存在 c.mlog，不會被下一次補問蓋掉；修改時舊內容留在 edits（HR 可看，主管可改可刪） ---------- */
/* 舊資料沒有 mlog：從時間軸找回以前的補問、回覆與不通過，最新一則以審核欄位為準 */
function mlogOld(c){const L=[],T=[...(c.timeline||[])].reverse(),r=c.review,j=c.reject;let m;
  T.forEach((e,i)=>{const x=String(e.text||''),add=(k,text)=>L.push({id:'t'+e.t+'-'+i,k,text,at:e.t,by:e.by||'',edits:[]}),last=k=>[...L].reverse().find(y=>y.k===k);
    if(m=/^補問：([\s\S]*)$/.exec(x))add('ask',m[1]);else if(m=/^審核不通過(?:：([\s\S]*))?$/.exec(x))add('fail',m[1]||'');
    else if(m=/^回覆補問「([\s\S]*)」並重新送審/.exec(x)){const a=last('ask');if(a&&!a.reply){a.reply=m[1];a.rAt=e.t;a.rBy=e.by||''}}
    else if(/^主管訊息已刪除/.test(x)){const a=last('ask'),f=last('fail');if(a&&!r?.ask)L.splice(L.indexOf(a),1);else if(f&&!j?.note)f.text=''}});
  const fix=(k,text,reply)=>{let a=[...L].reverse().find(y=>y.k===k);if(!a)L.push(a={id:k+'0',k,text,at:r?.decidedAt||0,by:'',edits:[]});else if(a.text!==text&&text){a.edits.push({text:a.text,at:a.at,by:a.by});a.text=text}if(reply)a.reply=reply};
  if(r?.ask)fix('ask',r.ask,r.reply);if(j?.reason==='主管未通過')fix('fail',j.note||'');return L.sort((a,b)=>a.at-b.at)}
const mlogOf=c=>c.mlog||mlogOld(c);
const mlogAdd=(c,k,text)=>{c.mlog=mlogOf(c).concat({id:uid('g'),k,text:text||'',at:Date.now(),by:me.name,edits:[]})};
const mlogLast=(c,k)=>[...mlogOf(c)].reverse().find(m=>m.k===k);
function mlogReply(c,text){c.mlog=mlogOf(c);const a=mlogLast(c,'ask');if(a){a.reply=text;a.rAt=Date.now();a.rBy=me.name}}
function mgrMsgList(){const L=[];S.cands.forEach(c=>mlogOf(c).forEach(m=>(ASK_ON||m.k!=='ask')&&L.push({...m,c,kind:m.k==='ask'?'補問':'不通過',
  open:m.k==='ask'&&rvSt(c.review)==='followup'&&mlogLast(c,'ask')?.id===m.id,back:m.k==='fail'&&!(c.reject?.reason==='主管未通過'&&mlogLast(c,'fail')?.id===m.id)})));
  return L.sort((a,b)=>b.at-a.at)}
const histList=(L,t)=>L?.length?`<details class="edh"><summary>${t} ${L.length} 次</summary><ol>${[...L].reverse().map(e=>`<li><span class="small mute">${e.at?fmt(e.at):''} ${esc(e.by||'')}</span><p>${esc(e.text)||'（沒有填）'}</p></li>`).join('')}</ol></details>`:'';
const mlogRows=(L,none)=>{const ed=isMgr()||isAdm();return L.map(m=>`<article class="card mlc"><div class="row" style="gap:8px"><a href="#cand-${m.c.id}"><b>${esc(m.c.name)}</b></a><span class="pill ${m.k==='fail'?'r':'a'}">${m.kind}</span>${m.open?'<span class="pill o">等實習生回覆</span>':''}${m.back?'<span class="pill">後來改回</span>':''}<span class="small mute">${m.at?fmt(m.at):''} ${esc(m.by||'')}</span><span class="sp"></span>${ed?`<span class="mlb"><button class="s" data-a="mlogedit" data-id="${m.c.id}" data-m="${esc(m.id)}">編輯</button><button class="s" data-a="mlogdel" data-id="${m.c.id}" data-m="${esc(m.id)}" style="color:#E60012">刪除</button></span>`:''}</div>
  <p style="margin:8px 0 0;white-space:pre-wrap">${m.text?esc(m.text):'<span class="mute">沒有填原因</span>'}</p>${histList(m.edits,'修改過')}${m.reply?`<p class="small" style="margin:6px 0 0;white-space:pre-wrap"><span class="mute">實習生回覆${m.rAt?`（${fmt(m.rAt)}${m.rBy?' '+esc(m.rBy):''}）`:''}：</span>${esc(m.reply)}</p>`:''}</article>`).join('')||`<p class="mute">${none}</p>`};
/* 不通過的人都在歷史人選庫：主管寫的原因、修改紀錄與退件分析收在那一頁最下面 */
const failBox=()=>{const L=mgrMsgList().filter(m=>m.k==='fail');return L.length||rejItems().length?`<details class="zd" style="margin-top:22px"><summary><b>不通過原因與分析</b></summary><div style="margin-top:12px">${rejCard()}${mlogRows(L,'目前沒有紀錄。')}</div></details>`:''};
/* 補問：主管退回的問題由訊息班問對方，回覆後直接回到主管的待審核（標示「補問完」）。主管沒有另外的頁面，過去的補問在圖卡頁 */
const askWait=()=>S.cands.filter(c=>c.stage==='phone'&&rvSt(c.review)==='followup').sort((a,b)=>(a.review.decidedAt||0)-(b.review.decidedAt||0));
const askDraft={};/* 打到一半的回覆，畫面重畫時留著 */
document.addEventListener('input',e=>{const id=e.target.dataset?.askr;if(id)askDraft[id]=e.target.value});
const askTxt=c=>`${c.name} 您好，想再跟您確認：${c.review.ask}\n再麻煩您回覆，謝謝！`;
function askPage(){const W=askWait(),R=mgrMsgList().filter(m=>m.k==='ask'&&!m.open);
  return shell('ask',`<div class="hdr"><h1>補問</h1></div>${W.map(c=>`<article class="card mlc"><div class="row" style="gap:8px"><a href="#cand-${c.id}"><b>${esc(c.name)}</b></a><span class="small mute">${c.review.decidedAt?fmt(c.review.decidedAt):''}｜負責 ${esc(UN(callHr(c)||c.owner))}</span></div>
  <p style="margin:8px 0;white-space:pre-wrap"><b>${esc(c.review.ask)}</b></p><textarea data-askr="${c.id}" rows="2" aria-label="${esc(c.name)} 的補問回覆" placeholder="對方的回覆">${esc(askDraft[c.id]??c.review.reply??'')}</textarea>
  <div class="acts"><button class="p" data-a="askreply" data-id="${c.id}">回覆並送主管</button><button data-a="askchat" data-id="${c.id}">複製問題並開 104 對話</button></div></article>`).join('')||'<p class="mute">目前沒有要補問的人。</p>'}
  ${R.length?`<details class="zd" style="margin-top:22px"><summary><b>過去的補問</b></summary><div style="margin-top:12px">${mlogRows(R,'')}</div></details>`:''}`)}
/* 主管圖卡頁：這個人過去的補問，可編輯、刪除 */
const askPast=c=>{const L=mgrMsgList().filter(m=>m.k==='ask'&&m.c.id===c.id);return L.length?`<section class="card"><details class="zd" style="margin:0"><summary><b>補問紀錄</b></summary><div style="margin-top:12px">${mlogRows(L,'')}</div></details></section>`:''};
/* 招募方向：每次儲存在 msgs 表新增一列（kind:'goal'），不移除列；使用者刪除時清空內容並標 del */
function goalLog(){const L=S.msgs.filter(x=>x.kind==='goal').sort((a,b)=>b.at-a.at),g=S.goal;if(g?.at&&!L.some(x=>x.at===g.at))L.push({id:'',text:g.text,by:g.by,at:g.at});return L.filter(x=>!x.del).sort((a,b)=>b.at-a.at)}
function goalSave(text){const g=S.goal;if(text===(g?.text||''))return false;
  if(g?.at&&!S.msgs.some(x=>x.kind==='goal'&&x.at===g.at))S.msgs.push({id:uid('g'),kind:'goal',text:g.text,by:g.by,at:g.at});
  const at=Date.now();S.goal={text,by:me.name,at};S.msgs.push({id:uid('g'),kind:'goal',text,by:me.name,at});return true}
const goalHist=()=>{const L=goalLog();return `<section class="card"><h2>儲存紀錄</h2>${L.length?`<ol class="ghl">${L.map(x=>`<li><div class="row" style="gap:8px"><span class="small mute">${fmtD(x.at)} ${fmt(x.at).slice(6)} ${esc(x.by||'')}</span>${x.at===S.goal?.at?'<span class="pill gr">目前顯示</span>':''}<span class="sp"></span><button class="s" data-a="goaldel" data-t="${x.at}" style="color:#E60012">刪除</button></div><p>${x.text?esc(x.text):'<span class="mute">清空內容</span>'}</p></li>`).join('')}</ol>`:'<p class="mute" style="margin:6px 0 0">還沒有紀錄。儲存後會往下記在這裡。</p>'}</section>`};
