/* ---------- AI 輔助：履歷預審＋追問、面試題、退件分析、每週週報（端點定義在 server/ai-core.js 的 EXTRA） ---------- */
/* 都只給建議，不會自動改階段或淘汰。結果存在 c.ai.screen、c.ai.iv、S.aiRej；週報只存在總監自己的瀏覽器（總監對資料庫唯讀） */
const AI_TAG='<span class="aitag">AI 生成</span>';
const aiBusy=new Set();
async function aiJob(key,fn){if(aiBusy.has(key))return;aiBusy.add(key);render();try{await fn()}catch(e){toast('AI 失敗：'+(e.message||e))}finally{aiBusy.delete(key);render()}}
/* 履歷預審 */
/* 配分、比重、門檻都來自評分標準（27b-rubric.js），改了標準，分數立刻跟著變 */
const scrOf=(c,R)=>{const s=c.ai?.screen;return !s?null:s.crit?{...s,score:rbScr(s.crit,rbR(R))}:s};
/* 電訪分數：由圖卡九項判斷加總，符合拿滿分、待確認依評分標準、不符 0 分。改判斷，分數跟著變 */
const phRub=c=>!!(c.kc?.aiAt||kcHas(c));
const phFit=(c,R)=>{if(!phRub(c))return +c.summary?.fit||0;const m=kcOf(c).m,r=rbR(R);return Math.round(RB_PH.reduce((a,[k])=>a+rbPt(m[k],r.ph[k],r),0))};
function fitWhy(c){const B=rb(),rows=[],J=m=>`<span class="pill ${KC_M[m][1]}">${KC_M[m][0]}</span>`,row=(t,m,w,ev)=>`<tr><td><b>${esc(t)}</b></td><td>${J(m)}</td><td class="nw">${rbN(rbPt(m,w,B))}／${w}</td><td>${ev}</td></tr>`,tb=r=>`<table class="keep fwt"><thead><tr><th>項目</th><th>判斷</th><th>得分</th><th>依據</th></tr></thead><tbody>${r.join('')}</tbody></table>`,sc=scrOf(c),f=phFit(c);
  if(phRub(c)){const d=kcOf(c),R=c.kc?.r||{},E=c.kc?.ed||{};KC_CRIT.forEach(([k,t])=>{const ev=(!E[k]&&R[k]||[]).map(x=>`<div>${esc(x.t)}${x.s?`<span class="mute">原話「${esc(x.s)}」</span>`:''}</div>`).join('')||(d.v[k]?esc(d.v[k]):'<span class="mute">電訪沒有提到</span>');rows.push(row(t,d.m[k],B.ph[k],ev+(E['m_'+k]?`<div class="mute">${esc(c.kc.by||'')} 改過判斷</div>`:'')))})}
  return `<details class="zd fww" data-kid="${c.id}"><summary><b>分數怎麼算</b></summary><h4>電訪 ${f} 分</h4>${rows.length?tb(rows):'<p class="small mute">這是舊的 AI 分數，沒有逐項依據。貼上逐字稿整理圖卡後，會改成逐項計分。</p>'}
  ${sc?.score!=null?`<h4>履歷 ${sc.score} 分</h4>${sc.crit?tb(sc.crit.map(x=>row(x.t,x.m,B.rs[x.k]??x.w,x.e?`履歷寫「${esc(x.e)}」`:'<span class="mute">履歷沒有寫到</span>'))):'<p class="small mute">這是舊的 AI 分數，沒有逐項依據。按「重新預審」會改成逐項計分。</p>'}`:''}
  <p class="small mute">符合拿滿分，待確認（有提到但不清楚）拿 ${B.ask}%，不符和電訪沒提到都是 0 分，由系統加總。${sc?.score!=null?`匹配度＝電訪 ${f}×${100-B.rw}%＋履歷 ${sc.score}×${B.rw}%＝${fitOf(c)}。`:'還沒有履歷分數，匹配度就是電訪分數。'}<a href="#rubric">${isMgr()?'調整評分標準':'看評分標準'}</a></p></details>`}
const fitOf=(c,R)=>{const B=rbR(R),f=phFit(c,B),r=scrOf(c,B)?.score;return r==null?f:Math.round((f*(100-B.rw)+r*B.rw)/100)};
const fitNote=c=>{const r=scrOf(c)?.score;return r==null||!c.summary?'':`<div class="small mute">電訪 ${phFit(c)}×${100-rb().rw}%＋履歷 ${r}×${rb().rw}%</div>`};
const resumeSrc=c=>[c.resumeText,c.pre].map(x=>String(x||'').trim()).filter(Boolean).join('\n').split(c.name).join('');
const canScreen=c=>resumeSrc(c).length>=30;
const rvLocked=c=>!!c.review&&c.review.state!=='followup';
const aiQs=c=>(scrOf(c)?.qs||[]).map(x=>({id:x.id,key:'AI 追問｜'+x.q.slice(0,40),q:x.q,why:x.why,ai:true}));
async function screenOne(id){const c=byId(id);if(!c||!canScreen(c))return false;
  const r=await aiCall('/api/ai/screen',{jobType:c.jobType,resume:resumeSrc(c),std:rb().rt,chat:((c.msgHist||[]).slice(-1)[0]?.text||'').split(c.name).join('')});
  const k=byId(id);if(!k)return false;const A=k.call?.answers||{};
  /* 重新預審時，已經有答案的追問題要留著 */
  const keep=(scrOf(k)?.qs||[]).filter(q=>A[q.id]?.text),room=Math.max(0,5-keep.length);
  const qs=keep.concat(rvLocked(k)?[]:r.questions.slice(0,room).map(q=>({id:uid('aq'),q:q.q,why:q.why})));
  k.ai=Object.assign({},k.ai,{screen:{at:Date.now(),by:me.name,score:r.score,crit:r.crit||null,match:r.match,confirm:r.confirm,reason:r.reason,qs}});
  log(k,`AI 履歷預審（${scrOf(k).score==null?'資料不足，未評分':'履歷 '+scrOf(k).score+' 分'}，僅供參考）`,'AI');save();return true}
const scrLv=s=>s.score==null?['資料不足','']:s.score>=75?['優先聯絡','gr']:s.score>=55?['一般','a']:['先確認條件','r'];
const scrBody=s=>`<div class="row" style="gap:8px;margin-top:8px"><span class="pill ${scrLv(s)[1]}">${scrLv(s)[0]}</span><b>${s.score==null?'未評分':'履歷 '+s.score+' 分'}</b><span class="small">${esc(s.reason)}</span></div>
  <div class="pcn" style="margin-top:8px"><div><h4>符合</h4>${s.match.length?`<ul class="pp">${s.match.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<span class="mute small">—</span>'}</div><div><h4>待確認</h4>${s.confirm.length?`<ul class="pq">${s.confirm.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<span class="mute small">—</span>'}</div></div>`;
function screenCard(c){const s=scrOf(c),busy=aiBusy.has('scr'+c.id),ok=canScreen(c),show=isHR()||isMgr();
  const btn=show&&(!s||!s.crit||!rvLocked(c))?`<button class="s" data-a="aiscreen" data-id="${c.id}" ${busy||!ok?'disabled':''}>${busy?'AI 預審中…':s?'重新預審':'開始預審'}</button>`:'';
  return `<section class="aibox" style="margin-top:10px"><div class="row"><b>AI 履歷預審</b>${AI_TAG}<span class="sp"></span>${btn}</div>${s?scrBody(s):`<p class="small mute" style="margin:6px 0 0">${ok?'列出符合、待確認的地方'+(rvLocked(c)?'。':'，並產生追問題。只給建議，不會淘汰。'):'還沒抓到履歷。'}</p>`}</section>`}
/* 面試題 */
function ivCard(c){if(!isMgr()||!c.summary)return '';const v=c.ai?.iv,busy=aiBusy.has('iv'+c.id);
  return `<section class="aibox"><div class="row"><b>面試題建議</b>${AI_TAG}<span class="sp"></span><button class="s" data-a="aiiv" data-id="${c.id}" ${busy?'disabled':''}>${busy?'AI 整理中…':v?'重新產生':'產生面試題'}</button></div>${v?`<ol class="ivl">${v.qs.map((q,i)=>`<li><textarea rows="2" data-iv="q" data-i="${i}" data-id="${c.id}" aria-label="第 ${i+1} 題">${esc(q.q)}</textarea><textarea rows="1" class="small" data-iv="why" data-i="${i}" data-id="${c.id}" aria-label="第 ${i+1} 題：想確認什麼" placeholder="想確認什麼">${esc(q.why)}</textarea><button type="button" class="s" data-a="ivdel" data-i="${i}" data-id="${c.id}" aria-label="刪除第 ${i+1} 題">刪除</button></li>`).join('')}</ol><button type="button" class="s" data-a="ivadd" data-id="${c.id}">＋ 加一題</button>${v.ed?`<span class="small mute">　${esc(v.by||'')} 改過</span>`:''}`:'<p class="small mute" style="margin:6px 0 0">依電訪摘要，列出面試時要追問的重點。</p>'}</section>`}
async function ivOne(id){const c=byId(id),e=evalPC(c),r=await aiCall('/api/ai/interview',{points:(c.summary.points||[]).concat(c.summary.comment||[]).map(x=>x.split(c.name).join('')),cons:e.cons,todo:(c.summary.todo||'').split(c.name).join(''),resume:resumeSrc(c)});
  if(!r.questions.length)throw new Error('沒有產生題目，請再按一次');const k=byId(id);if(!k)return;k.ai=Object.assign({},k.ai,{iv:{at:Date.now(),qs:r.questions}});log(k,`AI 產生面試題建議（${r.questions.length} 題）`,'AI');save()}
document.addEventListener('change',e=>{const t=e.target,k=t.dataset.iv;if(!k||!isMgr())return;const v=byId(t.dataset.id)?.ai?.iv,q=v?.qs[+t.dataset.i];if(!q)return;q[k]=t.value.trim();v.ed=Date.now();v.by=me.name;save()});
/* 退件分析 */
const rejItems=()=>mgrMsgList().filter(m=>m.text).map(m=>({kind:m.k,text:m.text.split(m.c.name).join('')}));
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
