/* ---------- candidate detail ---------- */
const script=c=>(S.scripts[c.jobType]||[]).map(id=>S.bank.find(b=>b.id===id)).filter(Boolean).concat(aiQs(c));/* 公版題目＋這個人的 AI 追問題 */
function contactPanel(c){
  return `<section class="card"><h2>撥打記錄與回撥</h2>
   <div class="row" style="margin-top:10px"><button data-a="callres" data-v="接通">記錄：已接通</button><button data-a="callres" data-v="未接">記錄：未接</button></div>
   <div class="row" style="margin-top:10px"><label style="flex:1 1 220px" class="small mute">回撥提醒時間<input type="datetime-local" id="f-cb" value="${c.callback?toLocalInput(c.callback):''}"></label><button data-a="setcb" style="align-self:end">設定回撥</button>${c.callback?`<button class="g" data-a="clrcb" style="align-self:end">清除</button>`:''}</div>
   ${c.callback?`<p class="small ${c.callback<=Date.now()?'':'mute'}" style="margin-bottom:0">${c.callback<=Date.now()?'<span class="pill r">回撥已到期</span> ':''}回撥：${fmt(c.callback)}</p>`:''}</section>`}
function callPanel(c){const qs=script(c);const A=c.call.answers;const filled=qs.filter(q=>A[q.id]?.text||A[q.id]?.pick).length;const locked=!!c.review&&c.review.state!=='followup';
  return `<section class="card"><div class="row"><h2>通話記錄｜${c.jobType}</h2><span class="sp"></span><span class="small mute">已填 ${filled}／${qs.length} 題</span></div>
  ${audCard(c)}${locked||!isHR()?'':aiBox()}
  ${qs.map((q,i)=>{const a=A[q.id]||{text:'',pick:''};const low=a.conf!=null&&a.conf<.75&&!a.ok;return `<div class="qa ${low?'low':''} ${q.ai?'aiq':''}"><div class="qq"><span class="qn">${i+1}</span>${q.ai?AI_TAG:''}<b style="white-space:pre-line">${esc(q.q)}</b>${q.ai&&q.why?`<span class="small mute">（${esc(q.why)}）</span>`:''}${a.conf!=null?`<span class="pill ${a.conf<.75?'a':'gr'}">AI 信心 ${Math.round(a.conf*100)}%</span>`:''}</div>
   ${q.opts&&q.id==='q17'?`<select data-pick="${q.id}" ${locked?'disabled':''}>${opts(q.opts,a.pick,'請選擇')}</select>`:''}
   <textarea data-ans="${q.id}" ${locked?'disabled':''} placeholder="在這裡記下對方的回答">${esc(a.text)}</textarea>${a.conf!=null?`<label><input type="checkbox" data-ok="${q.id}" ${a.ok?'checked':''} ${locked?'disabled':''}> 已核對 AI 填的內容</label>`:''}</div>`}).join('')}
  ${locked||c.review?'':`${judgeBox(c)}<div class="row" style="margin-top:10px"><span class="sp"></span><button class="p" data-a="sendmgr">確認送出給主管</button></div>`}</section>`}
/* 電訪初判：存在 c.call.judge（c.call.rec 是錄音檔名，不要混用） */
const judgeBox=c=>{const j=c.call.judge||{};return `<div class="aibox" style="margin-top:14px"><h3 style="margin:0 0 8px">初判：是否推薦給主管</h3>
  <label class="small mute">初判結果<select data-judge="rec">${opts(REC,j.rec||'',aiInfo.ok&&aiInfo.configured?'未選（由 AI 依通話記錄判斷）':'未選（以「待確認」送出）')}</select></label>
  <label class="small mute" style="display:block;margin-top:8px">初判原因<textarea data-judge="comment" placeholder="例如：有門市銷售經驗，可配合外勤與輪班">${esc(j.comment||'')}</textarea></label></div>`};
const aiBox=()=>{const on=aiInfo.ok&&aiInfo.configured;
  const why=!aiInfo.ok?'找不到 AI 服務（/api/ai）。請確認 Vercel 已部署最新版並 Redeploy；本機使用則要先啟動 server。':!aiInfo.configured?'AI 服務已連上，但後端還沒有金鑰。請到 Vercel → Settings → Environment Variables 新增 ANTHROPIC_API_KEY，存檔後 Redeploy。':'';
  return `<div class="aibox"><p class="small" style="margin:0 0 6px"><b>AI 依逐字稿填答</b>${aiInfo.ok?`　<span class="pill ${aiInfo.configured?'gr':'a'}">${aiInfo.configured?esc(aiInfo.provider+'｜'+aiInfo.model):'後端未設定金鑰'}</span>`:'　<span class="pill a">AI 服務未連線</span>'}</p>
  ${on?'':`<div class="banner" style="margin:0 0 8px"><b>目前不能使用「AI 填入各題」：</b>${why}</div>`}
  <textarea id="f-tr" rows="4" placeholder="貼上逐字稿" ${on?'':'disabled'}></textarea><div class="row" style="margin-top:6px"><input type="file" id="f-trf" accept=".txt,.srt,.vtt,text/plain" style="flex:1 1 180px" ${on?'':'disabled'}><span class="small mute">.txt／.srt／.vtt</span><button class="p" data-a="aifill" ${on?'':'disabled title="'+esc(why)+'"'}>AI 填入各題</button></div></div>`};
const fld=(k,l,v,ph)=>`<label class="small mute">${l}<input data-f="${k}" value="${esc(v||'')}" placeholder="${esc(ph||'')}"></label>`;
const fldD=(k,l,v)=>`<label class="small mute">${l}<input type="date" data-fd="${k}" value="${v?toLocalDate(v):''}"></label>`;
const fldS=(k,l,v,L,blank)=>`<label class="small mute">${l}<select data-f="${k}">${opts(L,v,blank)}</select></label>`;
const basicForm=c=>`<div class="fgrid" style="margin-top:12px">${fld('phone','電話',c.phone)}${fld('id104','104 人選識別碼',c.id104,'同名人選辨識用')}${fldS('jobType','職缺類型',c.jobType,['全職','兼職'])}${fldS('ta','TA 族群',c.ta,TAS,'（未分類）')}<div class="small mute">工作地區／門市${geoSel(c.county||(c.store?'':locOf(c).county),c.store,{cid:c.id,id:'f-geo'})}</div>${fld('bg','背景細項',c.bg,'例：專櫃、房仲、系統櫃銷售')}${fld('resume','履歷連結（104 或 Google 雲端）',c.resume)}${fld('card','電訪圖卡連結（Google 雲端）',c.card,'貼上 Google 雲端連結')}${fldD('contactAt','聯繫日期',c.contactAt)}${fldD('firstReply','首次回覆日',c.firstReply)}${fldS('stay90','到職滿 90 天是否在職',c.stay90,['是','否'],'（未滿 90 天）')}</div>
<label class="small mute" style="display:block;margin-top:8px">電訪前提醒（電話班打之前先看）<textarea data-f="pre">${esc(c.pre||'')}</textarea></label><label class="small mute" style="display:block;margin-top:8px">備註<textarea data-f="note">${esc(c.note||'')}</textarea></label>`;
function sumPanel(c){const s=c.summary;if(!s)return '';const r=c.review;const editable=!r||r.state==='followup';
  return `<section class="card"><div class="row"><h2>重點摘要（給主管）</h2><span class="sp"></span>${r?`<span class="pill ${r.state==='pending'?'a':r.state==='pass'?'gr':'r'}">${{pending:'審核中',pass:'主管通過',fail:'主管不通過',followup:'主管補問'}[r.state]}</span>`:''}</div>
  ${r?.state==='followup'?`<div class="banner r" style="margin-top:10px"><b>主管補問：</b>${esc(r.ask)}</div>`:''}
  ${editable?`<label class="small mute" style="display:block;margin-top:10px">重點（一行一點）<textarea id="f-pts" rows="5">${esc(s.points.join('\n'))}</textarea></label>
   <div class="grid2" style="margin-top:8px;gap:10px"><label class="small mute">電訪匹配度 <b id="fitv" style="color:var(--ink)">${s.fit}</b><input type="range" id="f-fit" min="0" max="100" value="${s.fit}" style="padding:0;min-height:44px;accent-color:var(--red)"></label>
   <label class="small mute">初判<select id="f-rec">${REC.map(x=>`<option ${x===s.rec?'selected':''}>${x}</option>`).join('')}</select></label></div>
   <label class="small mute" style="display:block;margin-top:8px">初判原因<textarea id="f-cmt">${esc(s.comment||'')}</textarea></label>
   <label class="small mute" style="display:block;margin-top:8px">待確認問題（要問主管或回覆候選人的事）<textarea id="f-todo">${esc(s.todo||'')}</textarea></label>
   ${r?.state==='followup'?`<label class="small mute" style="display:block;margin-top:8px">補問回覆（會一併給主管）<textarea id="f-reply" placeholder="例如：已再致電確認…">${esc(r.reply||'')}</textarea></label>`:''}
   <div class="row" style="margin-top:10px"><span class="sp"></span><button data-a="savesum">儲存</button><button class="p" data-a="toMgr">${r?.state==='followup'?'回覆並重新送審':'完成電訪並送主管'}</button></div>`
  :`${sumView(c)}${r.state==='pending'?`<p class="small mute">${light(c)} ${waitTxt(c)} ${escTxt(c)} ${escBtn(c)}</p>`:''}`}</section>`}
function sumView(c){const s=c.summary,r=c.review||{};
  return `<ul style="margin:10px 0;padding-left:20px">${s.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>
  <div class="row"><span class="small mute">匹配度</span><b style="font-size:24px">${fitOf(c)}</b></div><div class="fit"><i style="width:${fitOf(c)}%"></i></div>${fitNote(c)}
  <p style="margin:10px 0 0"><span class="pill ${recCls(s.rec)}">初判：${esc(s.rec)}</span> ${esc(s.comment||'')}</p>${s.todo?`<p class="small" style="margin:6px 0 0"><span class="mute">待確認：</span>${esc(s.todo)}</p>`:''}
  ${r.note?`<p class="small" style="margin:6px 0 0"><span class="mute">交接備註：</span>${esc(r.note)}</p>`:''}
  ${r.ask&&r.reply?`<p class="small" style="margin:6px 0 0"><span class="mute">先前補問：</span>${esc(r.ask)}<br><span class="mute">實習生 回覆：</span>${esc(r.reply)}</p>`:''}`}
function stagePanel(c){const s=c.stage;
  if(s==='invite')return isMsg()?`${contactPanel(c)}${bookPanel(c)}`:`<section class="card"><h2>邀約</h2><p class="mute" style="margin:4px 0 0">已發出電訪邀約。對方回覆後，由訊息班登記電訪時間，電話班會在電訪行事曆看到。</p></section>${contactPanel(c)}`;
  if(s==='phone')return `${apptCard(c)}${screenCard(c)}${callPanel(c)}${c.summary&&c.review?sumPanel(c):''}${contactPanel(c)}`;
  if(s==='interview'){const iv=c.interview?.at;return `${c.summary?`<section class="card"><h2>主管已通過的摘要</h2>${sumView(c)}${c.review?.note?'':''}</section>`:''}
   <section class="card"><h2>面試</h2>${iv?`<p>主管已排定：<b>${fmt(iv)}</b>（${esc(c.interview.store||'門市待定')}）</p><div class="row"><button data-a="reject">面試未通過</button><span class="sp"></span><button class="p" data-a="offer">錄取</button></div>`:'<p class="mute" style="margin:4px 0 0">主管已通過，等主管在面試行事曆安排時間。</p>'}</section>${contactPanel(c)}`}
  if(s==='offer')return `<section class="card"><h2>錄取</h2><p>原因：<b>${esc(c.offer.reason)}</b>${c.offer.note?'｜'+esc(c.offer.note):''}<br>預計到職：<b>${fmtD(c.offer.start)}</b></p>
   <div class="row"><button data-a="reject">候選人婉拒／未報到</button><span class="sp"></span><button class="p" data-a="to-onboard">進入報到追蹤</button></div></section>${contactPanel(c)}`;
  if(s==='onboard'){const o=c.onboard;const n=DOCS.filter(d=>o.docs[d]).length;return `<section class="card"><div class="row"><h2>報到追蹤</h2><span class="sp"></span>${o.done?'<span class="pill gr">已完成報到</span>':`<span class="pill ${n===DOCS.length?'gr':'a'}">文件 ${n}/${DOCS.length}</span>`}</div>
   <div class="row" style="margin:10px 0"><label class="small mute" style="flex:1 1 200px">到職日<input type="date" id="f-start" value="${toLocalDate(o.start)}" ${o.done?'disabled':''}></label>${o.done?'':'<button data-a="setstart" style="align-self:end">更新到職日</button>'}</div>
   <div class="docs">${DOCS.map((d,i)=>`<label><input type="checkbox" data-doc="${i}" ${o.docs[d]?'checked':''} ${o.done?'disabled':''}> ${d}</label>`).join('')}</div>
   ${o.done?'':`<div class="row" style="margin-top:10px"><button data-a="reject">未報到</button><span class="sp"></span><button class="p" data-a="done" ${n===DOCS.length?'':'disabled'}>完成報到</button></div>`}</section>${o.done?'':contactPanel(c)}`}
  if(s==='later'){const l=c.later||{};return `<section class="card"><div class="row"><h2>後續聯絡</h2><span class="sp"></span><span class="pill ${l.mgr==='keep'?'gr':l.mgr==='drop'?'r':'a'}">${l.mgr==='keep'?'主管：保留追蹤':l.mgr==='drop'?'主管：不再追蹤':'待主管決定'}</span></div><p>預計可再聯絡／到職：<b>${l.date?fmtD(l.date):'未定'}</b>${l.tag?` <span class="pill">${esc(l.tag)}</span>`:''}<br>${esc(l.note||'')}<br><span class="small mute">原階段：${SL[c.prevStage]||'—'}</span></p><div class="row"><button data-a="setlater">改日期／備註</button><span class="sp"></span><button class="p" data-a="laterback">已聯絡，回到流程</button></div></section>`}
  if(s==='reject')return `<section class="card"><h2>已淘汰</h2><p>原因：<b>${esc(c.reject.reason)}</b>${c.reject.note?'｜'+esc(c.reject.note):''}<br><span class="small mute">淘汰前階段：${SL[c.prevStage]||'—'}</span></p><button data-a="revive">重新啟用</button></section>`;
  return ''}
function detail(id){const c=byId(id);if(!c)return shell('list','<p>找不到此候選人。<a href="#list">回列表</a></p>');
  if(!isHR())return mgrDetail(c);
  const steps=FLOW.map(s=>`<span class="${c.stage===s?'c':c.reached.includes(s)?'d':''}">${SL[s]}</span>`).join('')+(c.stage==='reject'?'<span class="c">淘汰</span>':'');
  const ho=c.handoff&&!c.handoff.ack&&c.handoff.to===me.id?`<div class="banner"><b>交接：</b>${esc(UN(c.handoff.from))} 交給你｜${esc(c.handoff.note)} <button class="s" data-a="ack">知道了</button></div>`:'';
  return shell('list',`<p style="margin:0 0 10px"><a href="#list">← 候選人列表</a></p>
  <div class="det"><div>${ho}
  <section class="card"><div class="row"><h1>${esc(c.name)}</h1>${locTag(c)}<span class="pill">${c.jobType}｜${JOB}</span><span class="pill">來源 ${c.source}</span><span class="sp"></span>
   ${c.owner?`<span class="small">負責：<b>${esc(UN(c.owner))}</b></span>`:'<span class="pill a">待認領</span>'}
   ${!c.owner?`<button class="p" data-a="claim">認領</button>`:c.stage!=='reject'?`<button data-a="handoff">交班</button>`:''}${c.stage!=='reject'&&c.stage!=='later'&&c.stage!=='screen'?`<button data-a="setlater">設為後續聯絡</button>`:''}${c.stage!=='reject'&&c.stage!=='screen'?`<button data-a="reject">淘汰</button>`:''}<button data-a="delcand" style="color:#E60012">刪除</button></div>
   <div class="steps">${steps}</div>${recontactBar(c)}
   <details class="more" ${matchMedia('(min-width:901px)').matches?'open':''}><summary>基本資料與狀態</summary>
   <div class="row" style="margin-top:12px"><label class="small mute" style="flex:1 1 180px">狀態（可自訂）<select id="f-status">${[...new Set([c.status,...S.statuses])].map(x=>`<option ${x===c.status?'selected':''}>${esc(x)}</option>`).join('')}</select></label>
</div>
   ${basicForm(c)}</details></section>
  ${stagePanel(c)}</div></div>`)}

