/* ---------- AI 輔助：履歷預審＋追問、面試題、退件分析、每週週報（端點定義在 server/ai-core.js 的 EXTRA） ---------- */
/* 都只給建議，不會自動改階段或淘汰。結果存在 c.ai.screen、c.ai.iv、S.aiRej；週報只存在總監自己的瀏覽器（總監對資料庫唯讀） */
const AI_TAG='<span class="aitag">AI 生成</span>';
const aiBusy=new Set();
async function aiJob(key,fn){if(aiBusy.has(key))return;aiBusy.add(key);render();try{await fn()}catch(e){toast('AI 失敗：'+(e.message||e))}finally{aiBusy.delete(key);render()}}
/* 履歷預審 */
const FIT_W=.3;/* 匹配度＝電訪 70%＋履歷預審 30%；沒有預審分數時只看電訪 */
const scrOf=c=>c.ai?.screen||null;
const fitOf=c=>{const f=+c.summary?.fit||0,r=scrOf(c)?.score;return r==null?f:Math.round(f*(1-FIT_W)+r*FIT_W)};
const fitNote=c=>{const r=scrOf(c)?.score;return r==null||!c.summary?'':`<div class="small mute">電訪 ${c.summary.fit}×70%＋履歷 ${r}×30%</div>`};
const resumeSrc=c=>[c.resumeText,c.pre].map(x=>String(x||'').trim()).filter(Boolean).join('\n').split(c.name).join('');
const canScreen=c=>resumeSrc(c).length>=30;
const rvLocked=c=>!!c.review&&c.review.state!=='followup';
const aiQs=c=>(scrOf(c)?.qs||[]).map(x=>({id:x.id,key:'AI 追問｜'+x.q.slice(0,40),q:x.q,why:x.why,ai:true}));
async function screenOne(id){const c=byId(id);if(!c||!canScreen(c))return false;
  const r=await aiCall('/api/ai/screen',{jobType:c.jobType,resume:resumeSrc(c),chat:((c.msgHist||[]).slice(-1)[0]?.text||'').split(c.name).join('')});
  const k=byId(id);if(!k)return false;const A=k.call?.answers||{};
  /* 重新預審時，已經有答案的追問題要留著 */
  const keep=(scrOf(k)?.qs||[]).filter(q=>A[q.id]?.text),room=Math.max(0,5-keep.length);
  const qs=keep.concat(rvLocked(k)?[]:r.questions.slice(0,room).map(q=>({id:uid('aq'),q:q.q,why:q.why})));
  k.ai=Object.assign({},k.ai,{screen:{at:Date.now(),by:me.name,score:r.score,match:r.match,confirm:r.confirm,reason:r.reason,qs}});
  log(k,`AI 履歷預審（${r.score==null?'資料不足，未評分':'履歷 '+r.score+' 分'}，僅供參考）`,'AI');save();return true}
const scrLv=s=>s.score==null?['資料不足','']:s.score>=75?['優先聯絡','gr']:s.score>=55?['一般','a']:['先確認條件','r'];
const scrBody=s=>`<div class="row" style="gap:8px;margin-top:8px"><span class="pill ${scrLv(s)[1]}">${scrLv(s)[0]}</span><b>${s.score==null?'未評分':'履歷 '+s.score+' 分'}</b><span class="small">${esc(s.reason)}</span></div>
  <div class="pcn" style="margin-top:8px"><div><h4>符合</h4>${s.match.length?`<ul class="pp">${s.match.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<span class="mute small">—</span>'}</div><div><h4>待確認</h4>${s.confirm.length?`<ul class="pq">${s.confirm.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<span class="mute small">—</span>'}</div></div>`;
function screenCard(c){const s=scrOf(c),busy=aiBusy.has('scr'+c.id),ok=canScreen(c),show=isHR()||isMgr();
  const btn=show&&(!s||!rvLocked(c))?`<button class="s" data-a="aiscreen" data-id="${c.id}" ${busy||!ok?'disabled':''}>${busy?'AI 預審中…':s?'重新預審':'開始預審'}</button>`:'';
  return `<section class="aibox" style="margin-top:10px"><div class="row"><b>AI 履歷預審</b>${AI_TAG}<span class="sp"></span>${btn}</div>${s?scrBody(s):`<p class="small mute" style="margin:6px 0 0">${ok?'讀已存的履歷，列出符合與待確認的地方'+(rvLocked(c)?'。':'，並產生 3 到 5 題追問。'):'還沒有履歷內容。請按「補上」貼上履歷文字，或用 104 書籤帶入。'}</p>`}<p class="small mute" style="margin:6px 0 0">只給建議，不會自動淘汰。</p></section>`}
function screenRank(L){const done=L.filter(scrOf).sort((a,b)=>(scrOf(b).score??-1)-(scrOf(a).score??-1)),todo=L.filter(c=>!scrOf(c)&&canScreen(c)),no=L.filter(c=>!scrOf(c)&&!canScreen(c)),busy=aiBusy.has('scrall');
  return `<details class="card" style="margin-bottom:12px" ${view.rankOpen?'open':''} id="rankdet"><summary style="cursor:pointer"><b>優先聯絡順序</b> ${AI_TAG} <span class="small mute">已預審 ${done.length}／${L.length} 人</span></summary>
  <div class="row" style="margin-top:8px"><span class="small mute">依履歷預審分數排序，約好的時間仍要準時打。${no.length?`${no.length} 人沒有履歷內容，無法預審。`:''}</span><span class="sp"></span>${todo.length?`<button class="s p" data-a="aiscreenall" ${busy?'disabled':''}>${busy?'AI 預審中…':'預審其餘 '+todo.length+' 人'}</button>`:''}</div>
  <ul class="todo">${done.map((c,i)=>{const s=scrOf(c);return `<li><b>${i+1}</b><a href="#phone-${c.id}">${esc(c.name)}</a><span class="pill ${scrLv(s)[1]}">${scrLv(s)[0]}${s.score==null?'':' '+s.score}</span><span class="small mute">${c.callAppt?fmt(c.callAppt.at)+'｜':''}${esc(s.reason)}</span></li>`}).join('')||'<li class="mute">還沒有人做過預審</li>'}</ul></details>`}
/* 面試題 */
function ivCard(c){if(!isMgr()||!c.summary)return '';const v=c.ai?.iv,busy=aiBusy.has('iv'+c.id);
  return `<section class="aibox"><div class="row"><b>面試題建議</b>${AI_TAG}<span class="sp"></span><button class="s" data-a="aiiv" data-id="${c.id}" ${busy?'disabled':''}>${busy?'AI 整理中…':v?'重新產生':'產生面試題'}</button></div>${v?`<ol style="margin:8px 0 0;padding-left:20px">${v.qs.map(q=>`<li style="margin-bottom:6px">${esc(q.q)}<div class="small mute">${esc(q.why)}</div></li>`).join('')}</ol>`:'<p class="small mute" style="margin:6px 0 0">依電訪摘要，列出面試時要追問的重點。</p>'}</section>`}
async function ivOne(id){const c=byId(id),e=evalPC(c),r=await aiCall('/api/ai/interview',{points:(c.summary.points||[]).concat(c.summary.comment||[]).map(x=>x.split(c.name).join('')),cons:e.cons,todo:(c.summary.todo||'').split(c.name).join(''),resume:resumeSrc(c)});
  if(!r.questions.length)throw new Error('沒有產生題目，請再按一次');const k=byId(id);if(!k)return;k.ai=Object.assign({},k.ai,{iv:{at:Date.now(),qs:r.questions}});log(k,`AI 產生面試題建議（${r.questions.length} 題）`,'AI');save()}
/* 退件分析 */
const rejItems=()=>mgrMsgList().map(m=>({kind:m.k,text:m.text.split(m.c.name).join('')}));
const rejBlank=()=>S.cands.filter(c=>c.reject?.reason==='主管未通過'&&!c.reject.note).length;
function rejCard(){const r=S.aiRej||{},n=rejItems().length,bl=rejBlank(),busy=aiBusy.has('rej');
  return `<section class="aibox" style="margin-bottom:14px"><div class="row"><b>主管退件分析</b>${AI_TAG}<span class="sp"></span><button class="s" data-a="airej" ${busy||!n?'disabled':''}>${busy?'AI 整理中…':r.at?'重新分析':'開始分析'}</button></div>
  <p class="small mute" style="margin:4px 0 0">${n?`目前有 ${n} 則未通過或補問說明`:'還沒有主管寫的未通過或補問說明'}${bl?`，另有 ${bl} 人未通過但沒寫理由，無法納入`:''}。${r.at?`上次分析 ${fmt(r.at)}，依據 ${r.n} 則${n!==r.n?'，之後內容有變，可重新分析':''}。`:''}</p>
  ${r.at?`<ul class="todo" style="margin-top:8px">${r.themes.map(t=>`<li><b>${esc(t.title)}</b>${t.fail?`<span class="pill r">未通過 ${t.fail}</span>`:''}${t.ask?`<span class="pill a">補問 ${t.ask}</span>`:''}<span class="small">${esc(t.advice)}</span></li>`).join('')}</ul>${rejCheck()}`:''}</section>`}
const rejCheck=()=>{const L=S.aiRej?.checklist||[];return L.length?`<div class="aibox" style="margin-top:8px"><b>送審前先確認</b> ${AI_TAG}<ul style="margin:6px 0 0;padding-left:20px">${L.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''};
async function rejRun(){const items=rejItems().slice(0,80),r=await aiCall('/api/ai/rejects',{items});S.aiRej={at:Date.now(),by:me.name,n:rejItems().length,themes:r.themes,checklist:r.checklist};save()}
/* 每週週報：數字全部在這裡算，AI 只寫文字 */
function weekStats(which){const now=Date.now(),t0=dayStart(now),wk0=t0-((new Date(now).getDay()+6)%7)*D,cur=which!=='last',a=cur?wk0:wk0-7*D,b=cur?now:wk0,pa=a-7*D,pb=b-7*D;
  const n=f=>S.cands.filter(f).length,made=c=>c.contactAt||c.timeline?.[c.timeline.length-1]?.t||0,offAt=c=>c.offer?(c.timeline.find(x=>/^錄取：/.test(x.text))||{}).t||0:0;
  const M=(x,y)=>{const i=t=>t>=x&&t<y,pass=n(c=>['pass'].includes(c.review?.state)&&i(c.review.decidedAt)),fail=n(c=>c.review?.state==='fail'&&i(c.review.decidedAt));
    return {新增邀約:n(c=>i(made(c))),約到電訪:n(c=>c.callAppt&&i(c.callAppt.t||c.callAppt.at)),完成電訪:n(c=>i(c.callAppt?.doneAt||c.summary?.at||0)),送主管審核:n(c=>i(c.review?.sentAt||0)),主管通過:pass,主管未通過:fail,主管通過率:pass+fail?Math.round(pass/(pass+fail)*100)+'%':'無審核結果',門市面談:n(c=>i(c.interview?.at||0)&&c.interview.at<=now),錄取:n(c=>i(offAt(c))),到職:n(c=>i(c.mg?.actual||c.onboard?.doneAt||0))}};
  const st=twStats(),ar=Object.entries(st).map(([k,g])=>[k,g.need,g.focus]),pend=S.cands.filter(c=>c.review?.state==='pending'),h=pend.map(c=>Math.floor((now-c.review.sentAt)/H));
  return {key:which+toLocalDate(a),期間:`${fmtD(a)} 至 ${fmtD(cur?now:b-1)}`,本期:M(a,b),前期同長度:M(pa,pb),
    各地缺額:{總缺額:ar.reduce((x,y)=>x+y[1],0),缺額最多:ar.filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,5).map(x=>({地區:x[0],缺:x[1]})),主管重點地區:ar.filter(x=>x[2]).map(x=>x[0])},
    目前卡關:{待主管審核:pend.length,等主管超過24小時:h.filter(x=>x>=24).length,等主管最久小時數:h.length?Math.max(...h):0,主管補問待回覆:n(c=>c.review?.state==='followup'),有意願還沒約電訪:n(c=>c.stage==='invite'&&c.intent==='yes'&&!c.callAppt),電訪時間已過還沒完成:n(c=>c.stage==='phone'&&c.callAppt&&!c.callAppt.done&&c.callAppt.confirmed!==false&&c.callAppt.at<now),通過後還沒排面試:n(c=>c.stage==='interview'&&!c.interview?.at)}}}
const weekKey=k=>'tlw-week-'+me.id+'-'+k;
const weekGet=k=>{try{return JSON.parse(localStorage.getItem(weekKey(k))||'null')}catch(e){return null}};
function weekPane(){const w=view.wkr==='last'?'last':'cur',s=weekStats(w),r=weekGet(s.key),busy=aiBusy.has('week'),g=s.各地缺額;
  return dsec('每週招募週報',s.期間,`<div class="seg" style="margin:0 0 12px">${[['cur','本週至今'],['last','上週']].map(([v,l])=>`<button data-a="wkr" data-v="${v}" class="${w===v?'on':''}">${l}</button>`).join('')}</div>
  <div class="dcard" style="margin-top:0"><div class="row"><h3>週報文字</h3>${AI_TAG}<span class="sp"></span>${r?'<button class="s" data-a="wkcopy">複製</button>':''}<button class="s p" data-a="aiweek" ${busy?'disabled':''}>${busy?'AI 撰寫中…':r?'重新撰寫':'產生週報'}</button></div>
  ${r?`<p style="white-space:pre-wrap;line-height:1.8;margin:10px 0 0" id="wktext">${esc(r.text)}</p><p class="small mute">${fmt(r.at)} 產生，依當時數字撰寫；下表是現在的數字。</p>${r.odd?.length?`<div class="banner r">文字裡有系統沒提供的數字：${r.odd.join('、')}。請核對下表或重新撰寫。</div>`:''}`:'<p class="mute small">按「產生週報」，AI 會用下面的數字寫成一段文字。</p>'}</div>`)
  +`<div class="d2"><div class="dcard"><h3>漏斗</h3>${dtbl(['項目','本期','前期同長度'],Object.keys(s.本期).map(k=>[k,s.本期[k],s.前期同長度[k]]))}</div><div><div class="dcard"><h3>目前卡關</h3>${dtbl(['項目','數量'],Object.entries(s.目前卡關))}</div><div class="dcard"><h3>各地缺額　<span class="small mute">共缺 ${g.總缺額} 人</span></h3>${dtbl(['地區','缺額'],g.缺額最多.map(x=>[x.地區,x.缺]),'目前沒有缺額')}</div></div></div>`}
async function weekRun(){const s=weekStats(view.wkr==='last'?'last':'cur'),{key,...stats}=s,r=await aiCall('/api/ai/weekly',{stats});try{localStorage.setItem(weekKey(key),JSON.stringify({at:Date.now(),text:r.text,odd:r.odd}))}catch(e){}}
