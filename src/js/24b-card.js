/* ---------- 制式化圖卡：篩選標準、工作條件、推薦點／疑慮點／備註 ---------- */
/* 沒改過的欄位即時由電訪回答帶出；AI 整理的與人改過的存在 c.kc：v 內容、m 判斷、pros／cons／memo、ed 人改過的欄位（AI 重跑不會蓋掉） */
const KC_CRIT=[['exp','業務銷售／服務消費者經驗','直接面對消費者，了解需求並建議商品或方案（含打工、兼職）'],['mode','工作型態經驗','外勤、到府服務、業績制、輪班'],['heart','服務熱忱',''],['field','可否外勤、體力負荷',''],['drive','業績企圖心',''],['car','自備交通工具',''],['shift','可否配合輪班',''],['diy','DIY 經驗','自己修繕、組裝家具、居家設計'],['talk','溝通能力順暢','']];
const KC_INFO=[['area','可配合的地區'],['payNow','目前／上一份工作薪資'],['payWant','期待薪資'],['payBase','底薪範圍'],['start','最快可到職日期']];
const KC_M={yes:['符合','gr'],ask:['待確認','a'],no:['不符','r'],none:['沒提到','r']};
const KC_NAME=Object.fromEntries(KC_CRIT.concat(KC_INFO).map(x=>[x[0],x[1]]).concat([['pros','推薦點'],['cons','疑慮點'],['memo','備註']]));
function pcAns(c,id){const a=c.call?.answers?.[id];return a?[a.pick,a.text].filter(Boolean).join('｜').replace(/\n+/g,' '):''}
const kcHas=c=>Object.values(c.call?.answers||{}).some(a=>a.text||a.pick);
/* 各欄位由電訪回答帶出的內容 */
function kcVal(c){const A=id=>pcAns(c,id),J=(...x)=>x.filter(Boolean).join('；');
  const md=(A('q2')+'，'+A('q3')).split(/[，。；,;\n]/).filter(x=>/外勤|到府|跑外|業績|目標|輪班|晚班|早班|排班/.test(x)).map(x=>x.trim()).join('，');
  const pay=A('q12'),want=A('q13'),bp=/底薪(?:[^，。；,;\n]|,(?=\d{3}))*/,base=(want.match(bp)||pay.match(bp)||[''])[0];
  return {exp:J(A('q3'),A('q2')),mode:J(md,A('q22')),heart:A('q20'),field:J(A('q6'),A('q21')),drive:A('q8'),car:A('q7'),shift:A('q9'),diy:A('q10'),talk:A('q19'),area:A('q11'),payNow:pay,payWant:want,payBase:base,start:A('q14')}}
function kcAuto(c){const v=kcVal(c),e=evalPC0(c);return {v,pros:e.pros,cons:e.cons,memo:c.review?.note||''}}
/* 沒內容，或只寫「沒有提到、沒問」都算沒提到：0 分，也不能送審 */
const kcBlank=t=>{t=String(t||'').replace(/[\s。.、，,｜—–\-…？?／/]/g,'');return !t||/^(電訪|對話|逐字稿|資料|對方|候選人|本人)?(中|裡)?(都|完全)?(沒有?|未|尚未|還沒有?|忘記|忘了)(被)?(提到|提及|提|談到|談|問到|問|確認)(到|過)?$|^(待確認|待補|待問|再問|N\/?A)$/i.test(t)};
function kcJudge(k,t){t=String(t||'').trim();
  const no=/^(沒有|無|否|不)|無法|不能|不行|不接受|沒辦法|不願|沒有(車|機車|汽車|經驗)|不清楚|不佳/,maybe=/考慮|看情況|不確定|再確認|希望|擔心|但/;
  const car=/(^|[^沒])有(自己的|自備)?(機車|汽車|車)|騎(機)?車|自己開車/;
  return k==='car'&&car.test(t)?'yes':no.test(t)?(maybe.test(t)?'ask':'no'):'yes'}
const kcOf=c=>{const a=kcAuto(c),k=c.kc||{},v={...a.v,...k.v},m={};KC_CRIT.forEach(([x])=>{m[x]=kcBlank(v[x])?'none':k.m?.[x]&&k.m[x]!=='none'?k.m[x]:kcJudge(x,v[x])});return {v,m,pros:k.pros||a.pros,cons:k.cons||a.cons,memo:k.memo??a.memo}};
/* 評分項目沒提到的清單；送審前要是空的 */
const kcMiss=c=>{const m=kcOf(c).m;return KC_CRIT.filter(([x])=>m[x]==='none')};
const kcMissBox=c=>{const L=kcMiss(c);return `<div class="kcmiss" data-kid="${c.id}" aria-live="polite">${L.length?`<div class="banner r"><b>還有 ${L.length} 項沒提到，補齊才能送出。</b>點項目會跳到要補的題目：<div class="row" style="margin-top:8px">${L.map(([k,t])=>`<button type="button" class="s" data-a="kcgo" data-k="${k}">${t}</button>`).join('')}</div></div>`:c.call?.judge?.rec||c.review?'<p class="small" style="margin:0;color:var(--grn)"><b>評分項目都有提到，可以送出。</b></p>':'<p class="small" style="margin:0;color:var(--red)"><b>還沒選初判結果。</b></p>'}</div>`};
function kcGo(k){const q=KC_ASK[k],el=[document.querySelector(`[data-ans="${q}"]:not([disabled])`),document.querySelector(`#kcp [data-kc="${k}"]`)].find(Boolean);if(!el)return toast('請到電訪頁補上');el.scrollIntoView({block:'center'});el.focus({preventScroll:true})}
/* 有缺就擋下並跳到第一個要補的地方；沒缺回傳 false */
function kcStop(c){const L=kcMiss(c);if(!L.length)return false;save();render();kcGo(L[0][0]);toast(`還不能送出，沒提到：${L.map(x=>x[1]).join('；')}`);return true}
/* 初判必選 */
function jgStop(c){if(c.call.judge?.rec)return false;const x=document.querySelector('[data-judge="rec"]');x?.scrollIntoView({block:'center'});x?.focus({preventScroll:true});toast('請先選初判結果');return true}
/* 填寫當下只更新標示，不整頁重畫，避免打字或按鈕中斷 */
function kcLive(id){const c=byId(id);if(!c)return;const d=kcOf(c),el=h=>{const x=document.createElement('div');x.innerHTML=h;return x.firstElementChild};
  document.querySelectorAll(`[data-need][data-kid="${id}"]`).forEach(x=>{x.outerHTML=kcNeed(c,x.dataset.need,d)});
  document.querySelectorAll(`.kcmiss[data-kid="${id}"]`).forEach(x=>x.replaceWith(el(kcMissBox(c))));
  document.querySelectorAll(`.qbar[data-kid="${id}"]`).forEach(x=>{const h=qBar(c);h?x.replaceWith(el(h)):x.remove()});
  document.querySelectorAll(`.fcj[data-kid="${id}"]`).forEach(x=>{if(!x.contains(document.activeElement))x.innerHTML=kcJ(c,x.dataset.j,d,view.kcEd===id)});
  document.querySelectorAll(`.kccnt[data-kid="${id}"]`).forEach(x=>{x.textContent=kcCnt(d)});
  document.querySelectorAll(`.fww[data-kid="${id}"]`).forEach(x=>{const o=x.open,n=el(fitWhy(c));n.open=o;x.replaceWith(n)})}
/* 題目旁的標示：這題會計分，還沒提到是紅色 */
const kcNeed=(c,k,d)=>`<span class="pill ${(d||kcOf(c)).m[k]==='none'?'r':'gr'}" data-need="${k}" data-kid="${c.id}" title="評分項目：${KC_NAME[k]}">必填</span>`;
const kcCnt=d=>{const n=k=>KC_CRIT.filter(([x])=>d.m[x]===k).length;return `符合 ${n('yes')}｜待確認 ${n('ask')}｜不符 ${n('no')}｜沒提到 ${n('none')}`};
const kcJ=(c,k,d,ed)=>{const j=d.m[k];return ed&&j!=='none'?`<select data-kc="m_${k}" data-kid="${c.id}" class="j-${j}" aria-label="${KC_NAME[k]}：判斷">${Object.entries(KC_M).filter(([a])=>a!=='none').map(([a,[b]])=>`<option value="${a}" ${a===j?'selected':''}>${b}</option>`).join('')}</select>`:j==='none'&&rcV(c,k)?'<span class="pill a">待電話確認</span>':`<span class="pill ${KC_M[j][1]}">${KC_M[j][0]}</span>`};
const kcCan=c=>isMgr()||(isHR()&&!rvLocked(c));
const kcTa=(c,k,val,rows=1,ph='電訪沒有提到')=>`<textarea data-kc="${k}" data-kid="${c.id}" rows="${rows}" aria-label="${KC_NAME[k]}" placeholder="${ph}">${esc(val)}</textarea>`;
/* 圖卡本體：姓名電話＋篩選標準＋工作條件。ed＝可編輯 */
function kcBody(c,ed){const d=kcOf(c),none='<span class="mute">—</span>';
  const row=([k,t,s],crit)=>{return `<div class="fcr ${crit?'':'nf'}"><div class="fcl" ${s?`title="${s}"`:''}><b>${t}</b></div>${crit?`<div class="fcj" data-j="${k}" data-kid="${c.id}">${kcJ(c,k,d,ed)}</div>`:''}<div class="fct">${ed?kcTa(c,k,d.v[k]):crit&&d.m[k]!=='none'||!crit&&d.v[k]?esc(d.v[k]):rcV(c,k)?`<span class="rsv">履歷：${esc(rcV(c,k))}</span>`:none}</div></div>`};
  return `<div class="fc"><h4><span class="small mute kccnt" data-kid="${c.id}">${kcCnt(d)}</span></h4><div class="fcg">${KC_CRIT.map(x=>row(x,true)).join('')}</div><h4>地區、薪資與到職</h4><div class="fcg">${KC_INFO.map(x=>row(x,false)).join('')}</div></div>`}
/* 推薦點、疑慮點、備註 */
function kcPts(c,ed){const d=kcOf(c),busy=aiBusy.has('kc'+c.id),on=aiInfo.ok&&aiInfo.configured!==false,k=c.kc||{},ul=(a,cl)=>a.length?`<ul class="${cl}">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<span class="mute small">—</span>';
  const src=!ed?'':k.ed?.pros||k.ed?.cons?`<span class="small mute">${esc(k.by||'')} 改過</span>`:k.aiAt||c.summary?.pros?AI_TAG:'<span class="small mute">依電訪回答帶出</span>';
  return `<div class="fcp"><div class="row" ${ed?'style="margin-top:10px"':''}>${src}${busy&&!ed?'<span class="small mute">AI 整理中…</span>':''}<span class="sp"></span>${ed?`<button class="s" data-a="kcai" data-id="${c.id}" ${busy||!on?'disabled':''}>${busy?'AI 思考中…':'AI 重新思考'}</button>`:''}</div>
  <div class="fcp2"><div class="g"><h4>推薦點</h4>${ed?kcTa(c,'pros',d.pros.join('\n'),5,'一行一點'):ul(d.pros,'pp')}</div><div class="w"><h4>疑慮點</h4>${ed?kcTa(c,'cons',d.cons.join('\n'),5,'一行一點'):ul(d.cons,'pq')}</div></div>
  ${ed||d.memo?'<h4>備註</h4>':''}${ed?kcTa(c,'memo',d.memo,3,'選填'):d.memo?`<p style="margin:0;white-space:pre-wrap">${esc(d.memo)}</p>`:''}</div>`}
/* 電訪頁最後一段：送出前核對，實習生判斷後送主管 */
function kcPanel(c){if(!isHR()||rvLocked(c))return '';const has=kcHas(c),on=rcAi(),b1=rcBusy.has(c.id),b2=aiBusy.has('kc'+c.id),ed=view.kcEd===c.id,rc=c.ai?.rc;
  return `<section class="card" id="kcp" data-kid="${c.id}"><div class="row"><h2>核對圖卡</h2>${b1?'<span class="small mute">AI 讀履歷中…</span>':b2?'<span class="small mute">AI 整理中…</span>':rc?AI_TAG:''}<span class="sp"></span>${rcCan(c)&&!rc?`<button class="s p" data-a="rcai" data-id="${c.id}" ${b1?'disabled':''}>用履歷產生</button>`:''}${has?`<button class="s" data-a="kcfill" data-id="${c.id}" ${b2||!on?'disabled':''}>依電訪更新</button>`:''}<button class="s" data-a="kced" data-id="${c.id}">${ed?'完成編輯':'編輯'}</button></div>
  ${kcBody(c,ed)}${recOf(c)?`<details class="zd"><summary><b>電訪紀錄</b></summary>${recView(c)}</details>`:''}</section>`}
function kcRefresh(c){const sw=(id,h)=>{const p=document.getElementById(id);if(!p||p.dataset.kid!==c.id||p.contains(document.activeElement)||!h)return;
  const o=[...p.querySelectorAll('details[open]>summary')].map(x=>x.textContent.slice(0,4));p.outerHTML=h;document.getElementById(id).querySelectorAll('details>summary').forEach(x=>{if(o.includes(x.textContent.slice(0,4)))x.parentNode.open=true})};
  sw('kcp',kcPanel(c));sw('kcs',kcSend(c))}
/* AI：依回答、逐字稿、履歷整理圖卡。只補沒有人改過的欄位；only='pc' 只重想推薦點與疑慮點 */
const kcTr={};
/* 電訪紀錄：逐字稿太長就分段給 AI，再依主題合併。存在 c.call.rec */
const recOf=c=>c.call?.rec&&c.call.rec.items?.length?c.call.rec:null;
function recCut(t){const out=[];let s='';for(let l of t.split('\n')){while(l.length>8000){if(s){out.push(s);s=''}out.push(l.slice(0,8000));l=l.slice(8000)}if(s.length+l.length>8000){out.push(s);s=''}s+=(s?'\n':'')+l}if(s.trim())out.push(s);return out.filter(x=>x.trim().length>=20)}
async function recRun(id){const c=byId(id),t=String(c?.call?.tr||kcTr[id]||'').split(c?.name||'\n\n').join('對方');if(!c||t.trim().length<20)return;const P=recCut(t),out=[];
  for(let i=0;i<P.length;i+=3)out.push(...await Promise.all(P.slice(i,i+3).map(x=>aiCall('/api/ai/record',{transcript:x}))));
  const k=byId(id),items=out.flatMap(r=>r.items||[]);if(!k)return;if(!items.length)throw new Error('逐字稿整理不出電訪紀錄');k.call.rec={at:Date.now(),items};log(k,`AI 整理電訪紀錄（${items.length} 條）`,'AI');save()}
function recView(c){const r=recOf(c);if(!r)return '';const K=[...new Set(r.items.map(x=>x.k))];
  return `<div class="recv">${isHR()?`<div class="row">${AI_TAG}</div>`:''}${K.map(k=>`<h4>${esc(k)}</h4><ul>${r.items.filter(x=>x.k===k).map(x=>`<li>${esc(x.t)}</li>`).join('')}</ul>`).join('')}</div>`}
async function kcAI(id,o={}){const c=byId(id);if(!c)return;const un=t=>String(t||'').split(c.name).join(''),A=c.call?.answers||{},rec=recOf(c);
  const answers=script(c).map(q=>({key:q.ai?q.q:q.key,text:un(A[q.id]?.text),pick:A[q.id]?.pick||''})).filter(x=>x.text||x.pick),d=kcOf(c);
  /* 圖卡只依電訪得出：AI 整理的電訪紀錄＋電訪人員填的回答 */
  const src=(rec?rec.items.map(x=>({k:x.k,t:x.t,s:x.s})):[]).concat(answers.length?answers.map(x=>({k:x.key,t:[x.pick,x.text].filter(Boolean).join('｜')})):rec?[]:(c.summary?.points||[]).map(x=>({k:'電訪重點',t:x}))).slice(0,120);
  if(!src.length)throw new Error('還沒有電訪回答或逐字稿');
  const r=await aiCall('/api/ai/card',{std:rb().pt,facts:src.map(x=>({k:x.k,t:un(x.t)})),...(o.only==='pc'?{card:KC_CRIT.map(([k,t])=>({項目:t,判斷:KC_M[d.m[k]][0],內容:un(d.v[k])}))}:{})});
  const k=byId(id);if(!k)return;const q=k.kc||(k.kc={}),ed=q.ed||(q.ed={});
  if(o.only!=='pc'){q.v={...q.v};q.m={...q.m};KC_CRIT.concat(KC_INFO).forEach(([x])=>{if(!ed[x]&&r.v[x])q.v[x]=r.v[x];if(!ed['m_'+x]&&r.m[x]&&(r.v[x]||!d.v[x]))q.m[x]=r.m[x]})}
  if(o.only!=='pc'&&r.r)q.r=Object.fromEntries(Object.entries(r.r).map(([x,L])=>[x,L.map(i=>src[i]).filter(Boolean).map(y=>({t:y.t,s:y.s||''}))]));
  for(const x of ['pros','cons'])if((o.force||!ed[x])&&r[x].length){q[x]=r[x];delete ed[x]}
  q.aiAt=Date.now();log(k,o.only==='pc'?'AI 重新整理推薦點與疑慮點':'AI 整理制式化圖卡','AI');save()}
/* 改了某題回答：由那題帶出的圖卡欄位改回跟著新的回答，人改過的欄位不動 */
const KC_ASK={exp:'q3',mode:'q22',heart:'q20',field:'q6',drive:'q8',car:'q7',shift:'q9',diy:'q10',talk:'q19'};/* 每個評分項目主要問哪一題 */
const KC_NQ=Object.fromEntries(Object.entries(KC_ASK).map(([k,q])=>[q,k]));
const KC_Q={q2:['exp','mode'],q3:['exp','mode'],q22:['mode'],q20:['heart'],q21:['field'],q6:['field'],q7:['car'],q8:['drive'],q9:['shift'],q10:['diy'],q11:['area'],q12:['payNow','payBase'],q13:['payWant','payBase'],q14:['start'],q19:['talk']};
function kcDrop(c,id){const k=c.kc;if(!k)return;for(const x of KC_Q[id]||[]){if(k.v&&!k.ed?.[x])delete k.v[x];if(k.r)delete k.r[x];if(k.m&&!k.ed?.['m_'+x])delete k.m[x]}}
document.addEventListener('change',e=>{const t=e.target,k=t.dataset.kc;
  if(!k){if(t.dataset.ans||t.dataset.pick){const c=cur();if(c){kcDrop(c,t.dataset.ans||t.dataset.pick);setTimeout(()=>{const k=byId(c.id);if(k)kcRefresh(k);kcLive(c.id)},350)/* 晚一點才重畫，手機上打完直接按送出才不會按空 */}}return}
  const c=byId(t.dataset.kid);if(!c||!kcCan(c))return;
  if(k==='phone'){c.phone=t.value.trim();save();return}
  const was=kcOf(c).m[k],q=c.kc||(c.kc={});(q.ed||(q.ed={}))[k]=1;q.by=me.name;q.at=Date.now();
  if(k.startsWith('m_')){q.m={...q.m,[k.slice(2)]:t.value};t.className='j-'+t.value}else if(k==='pros'||k==='cons')q[k]=t.value.split('\n').map(x=>x.trim()).filter(Boolean);else if(k==='memo')q.memo=t.value;else{q.v={...q.v,[k]:t.value.trim()};if(was==='none'&&!q.ed['m_'+k]&&q.m)delete q.m[k]}setTimeout(()=>kcLive(c.id),350);
  if(isMgr()){const s='主管修改圖卡：'+KC_NAME[k.replace(/^m_/,'')];if(c.timeline[0]?.text!==s)log(c,s)}save()});
/* 電訪逐題回答 */
/* 電訪紀錄：逐題回答直接攤開；有存逐字稿的可以展開看全文 */
const qaAll=c=>{const L=script(c).filter(q=>pcAns(c,q.id)),t=c.call?.tr,rec=recOf(c),busy=aiBusy.has('kc'+c.id),qa=(L.length?`<dl class="qal">${L.map(q=>`<div><dt>${q.ai&&isHR()?AI_TAG+' ':''}${esc(q.ai?q.q:q.key)}</dt><dd>${esc(pcAns(c,q.id))}</dd></div>`).join('')}</dl>`:'<p class="mute" style="margin:12px 0 0">沒有逐題回答。</p>');
  return (rec?recView(c)+`<details class="zd"><summary><b>逐題回答</b></summary>${qa}</details>`:`${t&&aiInfo.ok?`<p style="margin:12px 0 0"><button class="s" data-a="recai" data-id="${c.id}" ${busy?'disabled':''}>${busy?'AI 整理中…':'AI 整理電訪紀錄'}</button></p>`:''}${qa}`)+(t?`<details class="zd"><summary><b>逐字稿全文</b></summary><div class="rst">${esc(t)}</div></details>`:'')};
/* 主管看的四區：電訪紀錄、履歷、制式化圖卡、推薦點與疑慮點；圖卡與推薦點各自有編輯按鈕 */
/* 履歷全文：點開就是完整內容，不在框裡再捲 */
const resFull=c=>c.resumeText?`<details class="zd"><summary><b>看履歷內容</b></summary><div class="rst" tabindex="0">${rzHtml(c)}</div></details>`:'';
const resZone=c=>{const sc=scrOf(c);return `${resFull(c)}${chatOnly(c)}${isHR()&&(sc||canScreen(c))?`<details class="zd"><summary><b>AI 履歷預審</b>${sc?.score==null?'':`（${sc.score} 分）`}</summary>${screenCard(c)}</details>`:''}`};
/* 主管打開待審核的人，還沒有 AI 推薦點與疑慮點就自動整理一次；做好前先顯示依回答帶出的 */
const pcTried=new Set();
function pcAuto(c){const s=c.summary||{},k=c.kc||{};if(!isMgr()||!['pending','followup'].includes(c.review?.state)||!aiInfo.ok||aiInfo.configured===false||k.pros||k.cons||s.recAI&&s.pros?.length||pcTried.has(c.id)||!(kcHas(c)||recOf(c)))return;
  pcTried.add(c.id);const id='kc'+c.id;aiBusy.add(id);kcAI(c.id,{only:'pc'}).catch(e=>console.warn('pc',e.message)).finally(()=>{aiBusy.delete(id);laterRender()})}
/* cd＝候選人頁：姓名地區已在上面，不重複；錄音讓實習生補傳 */
function rvZones(c,cd){pcAuto(c);const aiOnly=isHR()&&c.summary?.recAI&&!c.summary.recHR;/* 只有 AI 初判時，實習生不顯示 */const r=c.review,s=c.summary||{},g=grade(c),mg=isMgr(),ed=mg&&view.kcEd===c.id,pe=mg&&view.ptEd===c.id,lr=ed||mg&&!c.county,st={pending:['待審核','a'],pass:['已通過','gr'],fail:['不通過','r'],followup:['補問中','o']}[r.state];
  return `<section class="card rvh"><div class="row"><span class="gb g${g}" title="評級 ${g}">${g}</span>${cd?'<h2>審核</h2>':`<h1>${esc(c.name)}</h1>`}<span class="rvf"><b>${fitOf(c)}</b> 匹配度</span>${aiOnly?'':`<span class="pill ${recCls(s.rec)}">${s.recAI&&!s.recHR?'AI 初判':'初判'}：${esc(s.rec||'待確認')}</span>`}${r.state==='pending'?'':`<span class="pill ${st[1]}">${st[0]}</span>`}${askTag(c)}${lr||cd?'':locPick(c)}<span class="sp"></span><span class="small mute nw">${r.state==='pending'?light(c)+' ':''}${esc(c.jobType)}｜${esc(UN(c.owner))}</span></div>
   ${lr&&!cd?`<div class="locrow"><b class="small">居住地區</b>${liveSel(locOf(c),{cid:c.id})}${liveNote(c)}</div>`:''}${s.comment&&!aiOnly?`<p style="margin:10px 0 0">${esc(s.comment)}</p>`:''}
   ${r.ask&&r.reply?`<p class="small" style="margin:8px 0 0"><span class="mute">補問：</span>${esc(r.ask)}<br><span class="mute">回覆：</span>${esc(r.reply)}</p>`:''}${r.state==='followup'?`<p class="small" style="margin:8px 0 0"><span class="mute">已退回補問：</span>${esc(r.ask)}</p>`:''}</section>
  <div class="zones"><section class="card"><h2><i>1</i>電訪紀錄</h2>${audCard(c,!(cd&&isHR()))}<details class="zd"><summary><b>看電訪內容</b></summary>${qaAll(c)}</details></section>
  <section class="card"><div class="row"><h2><i>2</i>履歷</h2><span class="sp"></span>${resBtn(c)}${resUrlBtn(c)}</div>${resZone(c)}</section>
  <section class="card"><div class="row"><h2><i>3</i>制式化圖卡</h2><span class="sp"></span>${mg?`<button class="s" data-a="kced" data-id="${c.id}">${ed?'完成編輯':'編輯'}</button>`:''}</div>${kcBody(c,ed)}${fitWhy(c)}</section>
  ${isHR()?'':`<section class="card"><div class="row"><h2><i>4</i>推薦點與疑慮點</h2><span class="sp"></span>${mg?`<button class="s" data-a="pted" data-id="${c.id}">${pe?'完成編輯':'編輯'}</button>`:''}</div>${s.recAI&&s.recHR?`<div class="row" style="margin:10px 0"><span class="pill ${recCls(s.recAI)}">AI 初判：${esc(s.recAI)}</span>${s.cmtAI?`<span class="small">${esc(s.cmtAI)}</span>`:''}</div>`:''}${kcPts(c,pe)}</section>`}</div>`}
const pdfBar=c=>`<section class="card"><div class="row"><b>兩份 PDF</b><span class="small mute">${c.resumeText||resHas(c)?'':'沒有履歷原檔也沒有文字，只能產生圖卡'}</span><span class="sp"></span>${resHas(c)||c.resumeText?`<button class="s" data-a="pdfres" data-id="${c.id}">下載履歷 PDF</button>`:''}<button class="s" data-a="pdfcard" data-id="${c.id}">下載完整圖卡 PDF</button></div></section>`;
function cardPage(){const k=byId(location.hash.slice(6));if(!k||!k.review)return shell('pending','<p class="mute">找不到這張圖卡。</p><p><a href="#pending">回待審核</a></p>');
  const p=k.review.state,back=p==='pending'?['pending','待審核']:p==='pass'?(k.stage==='interview'&&!k.interview?.at?['confirm','待確認']:['result','面談結果']):['review','已完成電訪'];
  return shell(back[0],`<p style="margin:0 0 8px"><a class="btn" href="#${back[0]}">← ${back[1]}</a></p><div class="stack">${rvZones(k)}${askPast(k)}${p==='pass'?pdfBar(k):''}</div>${p==='pending'?`<div class="dbtn"><button data-a="m-fail" data-id="${k.id}">不通過</button><button data-a="m-ask" data-id="${k.id}">補問</button><button class="p" data-a="m-pass" data-id="${k.id}">通過</button></div>`:`<section class="card" style="margin-top:14px"><div class="row"><b>${{pass:'已通過',fail:'不通過',followup:'已退回補問'}[p]||''}</b><span class="sp"></span>${k.offer?'<span class="small mute">已錄取，不能改回待審核</span>':`<button data-a="rvback" data-id="${k.id}">改回待審核</button>`}</div></section><p><a href="#cand-${k.id}">看完整進度與面談欄位</a></p>`}`)}
