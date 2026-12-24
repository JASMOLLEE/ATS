/* ---------- HR 首頁：我的招募成效 ---------- */
function myFunnel(){const R=['invite','phone','interview','offer','onboard'],rk=c=>{const s=c.stage==='reject'?(c.prevStage||'invite'):c.stage,i=R.indexOf(s);return i<0?0:i};
  const mine=S.cands.filter(c=>c.owner===me.id||c.handoff?.from===me.id||c.callAppt?.hr===me.id||c.callAppt?.by===me.id),n=f=>mine.filter(f).length,pc=(a,b)=>b?Math.round(a/b*100)+'%':'—';
  const sentN=(S.outreach||[]).filter(x=>x.u===me.id).reduce((a,x)=>a+(+x.n||0),0),tot=Math.max(sentN,mine.length),noRe=n(c=>c.stage==='invite'&&!c.intent&&!c.callAppt&&!c.sentSlotsAt),decl=n(c=>c.stage==='reject'&&c.reject?.reason==='訊息婉拒'),appt=n(c=>(c.callAppt&&c.callAppt.confirmed!==false)||rk(c)>=1||(c.stage==='reject'&&!!c.callAppt)),wantN=n(c=>c.intent==='yes'&&!c.callAppt&&rk(c)<1&&c.stage==='invite');
  const called=n(c=>c.callAppt?.done||rk(c)>=2),toIv=n(c=>rk(c)>=2),rejPh=n(c=>c.stage==='reject'&&rk(c)===1&&c.reject?.reason!=='訊息婉拒'),wait=n(c=>c.stage==='phone');
  const iv=n(c=>c.stage==='interview'),offer=n(c=>rk(c)>=3),onb=n(c=>rk(c)>=4),rejIv=n(c=>c.stage==='reject'&&rk(c)>=2);
  const col=(t,big,bl,rows)=>`<div style="flex:1;min-width:230px"><div class="mute small">${t}</div><div style="display:flex;align-items:baseline;gap:8px;margin:4px 0 8px"><b style="font-size:34px;line-height:1">${big}</b><span class="small mute">${bl}</span></div>${rows.map(([a,b])=>`<div class="row small" style="justify-content:space-between;padding:3px 0;border-top:1px solid var(--line)"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
  return `<section class="card"><div class="row"><h2>訊息班成效</h2><span class="small mute">分母＝你在發送登記記的傳送數（沒登記就用系統內的人數）</span></div><div style="display:flex;gap:28px;flex-wrap:wrap;margin-top:8px">
  ${col('① 電訪邀約',tot,'則已傳訊息',[['成功約到電訪（對方同意並已安排）',appt+'（'+pc(appt,tot)+'）'],['有意願、待安排時間',wantN],['不能電訪',decl+'（'+pc(decl,tot)+'）'],['尚未回覆',Math.max(0,tot-appt-wantN-decl)]])}
  ${col('② 電訪後情況',called,'人已電訪',[['進面試',toIv+'（'+pc(toIv,called)+'）'],['電訪後淘汰',rejPh],['電訪中／待結果',wait]])}
  ${col('③ 最後錄取',offer,'人錄取',[['面試中',iv],['已報到',onb+'（'+pc(onb,offer)+'）'],['面試後淘汰',rejIv],['邀約到錄取',pc(offer,tot)]])}</div></section>`}
function homeX(){const now=Date.now(),td=dayStart(now),msg=isMsg(),mine=S.cands.filter(c=>c.owner===me.id&&c.stage!=='reject'),T=[];
  S.cands.filter(c=>c.handoff&&c.handoff.to===me.id&&!c.handoff.ack).forEach(c=>T.push([0,'r','交接給我',c,UN(c.handoff.from)+'：'+c.handoff.note]));
  mine.filter(c=>c.callback&&c.callback<=now+4*H&&(msg?c.stage==='invite':c.stage==='phone')).forEach(c=>T.push([c.callback<=now?1:2,c.callback<=now?'r':'a',c.callback<=now?'回撥已到期':'即將回撥',c,fmt(c.callback)]));
  if(!msg){mine.filter(c=>c.review?.state==='pending'&&now-((c.review.esc||[]).slice(-1)[0]?.at||c.review.sentAt)>=24*H).forEach(c=>T.push([1,'r','主管未回覆，需追蹤',c,waitTxt(c)]));
    mine.filter(c=>c.review?.state==='followup').forEach(c=>T.push([1,'r','主管補問',c,c.review.ask||'']));
    S.cands.filter(c=>c.callAppt&&c.callAppt.confirmed!==false&&!c.callAppt.done&&c.callAppt.hr===me.id&&c.stage!=='reject'&&c.callAppt.at<=now).forEach(c=>T.push([0,'r','電訪時間已到',c,fmt(c.callAppt.at)]))}
  let trk=[];
  if(msg){S.cands.filter(c=>c.stage==='invite').forEach(c=>{const a=c.callAppt;
    if(a&&a.confirmed===false&&!a.done)trk.push([2,'a','暫定、待對方確認',c,fmt(a.at),'#calls']);
    else if(!a&&c.intent==='yes'&&!c.amSkip){if(c.replyTime&&!c.sentSlotsAt)trk.push([0,'gr','對方已回時間、待安排',c,'','#import']);else if(c.sentSlotsAt)trk.push([1,'a','已傳時段、待對方回覆',c,fmt(c.sentSlotsAt),'#import']);else trk.push([0,'o','有意願、待傳時段',c,'','#import'])}});
    trk.sort((a,b)=>a[0]-b[0])}
  T.sort((x,y)=>x[0]-y[0]);
  const li=([,k,l,c,d,hr])=>`<li><span class="pill ${k}">${l}</span><a href="${hr||'#cand-'+c.id}">${esc(c.name)}</a><span class="mute small">${esc(d||'')}</span></li>`;
  const calls=S.cands.filter(c=>c.callAppt&&!c.callAppt.done&&c.stage!=='reject'&&dayStart(c.callAppt.at)===td&&callVis(c)).sort((a,b)=>a.callAppt.at-b.callAppt.at);
  const todo=`<section class="card"><div class="row"><h2>待辦事項</h2><span class="pill ${T.length?'a':''}">${T.length}</span></div><ul class="todo">${T.map(li).join('')||'<li class="mute">目前沒有待辦</li>'}</ul></section>`;
  const body=msg?`<section class="card"><div class="row"><h2>待追蹤回覆</h2><span class="pill ${trk.length?'a':''}">${trk.length}</span></div><ul class="todo">${trk.map(li).join('')||'<li class="mute">目前沒有</li>'}</ul></section>${T.length?todo:''}`
   :`<section class="card"><div class="row"><h2>今日電訪</h2><span class="pill">${calls.length}</span><span class="sp"></span>${callSeg()}</div><ul class="todo">${calls.map(c=>`<li><b>${fmt(c.callAppt.at).slice(6)}</b><a href="#phone-${c.id}">${esc(c.name)}</a><span class="pill ${c.callAppt.hr===me.id?'gr':''}">→ ${esc(UN(c.callAppt.hr))}</span>${c.callAppt.confirmed===false?'<span class="pill">暫定</span>':''}</li>`).join('')||'<li class="mute">'+(callAll?'今天沒有電訪':'今天沒有排給你的電訪')+'</li>'}</ul></section>${todo}`;
  return shell('home',`<div class="hdr"><h1>首頁</h1><span class="sp"></span><span class="mute small">${fmtD(now)}｜${esc(me.name)}</span></div><div class="stack">${body}</div>`)}

const PC_DIM=[['背景與相關經歷',['q2','q3','q19']],['轉職原因與期待',['q1','q4','q5']],['工作條件接受度',['q6','q8','q9','q10','q7','q11','q18']],['薪資與到職時程',['q12','q13','q14','q15']]];
function pcAns(c,id){const a=c.call?.answers?.[id];return a?[a.pick,a.text].filter(Boolean).join('｜').replace(/\n+/g,' '):''}
function pcCard(c){const s=c.summary,qs=script(c),key=id=>(qs.find(q=>q.id===id)||{}).key||id,ul=a=>a.length?`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<span style="color:#999">—</span>';
  const bl=ids=>ids.map(id=>{const v=pcAns(c,id);return v?`<b>${esc(key(id))}：</b>${esc(v)}`:''}).filter(Boolean);
  const intent=pcAns(c,'q17'),pend=qs.filter(q=>q.id!=='q17'&&!pcAns(c,q.id)).map(q=>esc(q.key)+'：未填／待確認');
  const ev=evalPC(c),risk=[s.comment?esc(s.comment):'',...ev.cons.map(esc)].filter(Boolean),todo=[s.todo?esc(s.todo):'',...pend].filter(Boolean);
  const no=String(c.id).replace(/\D/g,'')||c.id,hr=c.callAppt?.hr||c.owner;
  return `<div class="pc"><div class="ph"><div><div class="pk">特力屋管家｜電訪紀錄 ${fmtD(s.at||Date.now()).replace(/-/g,'/')}</div><h3>編號 ${esc(no)}｜${esc(c.name)}</h3></div><div class="pb">初判：${esc(s.rec||'待確認')}${intent?`（應徵意願：${esc(intent)}）`:''}</div></div>
  <table class="pc4"><tr><td class="lb">TA 族群</td><td>${esc(c.ta||c.jobType||'—')}</td><td class="lb">電話人員</td><td>${esc(UN(hr))}</td></tr>
  <tr><td class="lb">職缺類型</td><td>${esc(c.jobType||'—')}</td><td class="lb">工作地區／門市</td><td>${esc(locTxt(locOf(c))||'未定')}${locOf(c).sure||!locOf(c).county?'':'（依'+locOf(c).why+'推測）'}${c.interview?.store&&c.interview.store!==locOf(c).store?'<br>面談：'+esc(c.interview.store):''}</td></tr>
  <tr><td class="lb">居住／偏好</td><td>${esc([c.region,pcAns(c,'q11')].filter(Boolean).join('／')||'—')}</td><td class="lb">交通工具</td><td>${esc(pcAns(c,'q7')||'—')}</td></tr></table>
  <table><tr><th style="width:150px">評估維度</th><th>電話重點紀錄與評估摘要</th></tr>${PC_DIM.map(([t,ids])=>`<tr><td class="lb">${t}</td><td>${ul(bl(ids))}</td></tr>`).join('')}
  ${aiQs(c).some(q=>pcAns(c,q.id))?`<tr><td class="lb">AI 追問回答</td><td>${ul(aiQs(c).filter(q=>pcAns(c,q.id)).map(q=>`<b>${esc(q.q)}</b> ${esc(pcAns(c,q.id))}`))}</td></tr>`:''}<tr><td class="lb">優勢亮點</td><td>${ul(ev.pros.map(esc))}</td></tr><tr class="pr"><td class="lb">潛在風險與顧慮</td><td>${ul(risk)}</td></tr><tr class="pr"><td class="lb">待確認事項</td><td>${ul(todo)}</td></tr></table>
  <div class="pf"><span>特力屋管家招募工作台｜候選人電訪圖卡</span><span>匹配度 ${fitOf(c)}${scrOf(c)?.score==null?'':`（電訪 ${s.fit}×70%＋履歷 ${scrOf(c).score}×30%）`}</span></div></div>`}
function rvCard(c,full,rank){const r=c.review,s=c.summary,g=grade(c);const st={pending:['待審核','a'],pass:['已通過','gr'],fail:['不通過','r'],followup:['補問中','o']}[r.state];
  return `<article class="card"><div class="row" style="gap:8px"><span class="gb g${g}" title="評級 ${g}">${g}</span><span class="pill ${st[1]}">${st[0]}</span>${r.state==='pending'?`${light(c)}<span class="small mute">${waitTxt(c)}</span>${escTxt(c)}`:''}${locTag(c)}<span class="small mute">目前：${SL[c.stage]}</span>${resumeLink(c)}</div>${audCard(c)}${chatBox(c)}
 ${screenCard(c)}
 ${pcCard(c)}
 ${ivCard(c)}
 ${r.note?`<p class="small" style="margin:0"><span class="mute">HR 備註：</span>${esc(r.note)}</p>`:''}
 ${r.ask&&r.reply?`<p class="small" style="margin:0"><span class="mute">先前補問：</span>${esc(r.ask)}<br><span class="mute">HR 回覆：</span>${esc(r.reply)}</p>`:''}${r.state==='followup'?`<p class="small" style="margin:0"><span class="mute">已退回補問：</span>${esc(r.ask)}</p>`:''}
 ${r.state==='pending'?`<div class="acts"><button data-a="m-fail" data-id="${c.id}">不通過</button><button data-a="m-ask" data-id="${c.id}">補問</button><button class="p" data-a="m-pass" data-id="${c.id}">通過</button></div>`:''}
 ${full?'':`<a class="small" href="#cand-${c.id}">看完整進度</a>`}</article>`}

function cardPage(){const k=byId(location.hash.slice(6));if(!k||!k.summary||!k.review)return shell('pending','<p class="mute">找不到這張圖卡。</p><p><a href="#pending">回待審核</a></p>');
  return shell('pending',`<p style="margin:0 0 8px"><a class="btn" href="#${k.review.state==='pending'?'pending':'review'}">← 返回</a></p>${rvCard(k,true)}`)}


function phoneFunnel(){const R=['invite','phone','interview','offer','onboard'],rk=c=>{const s=c.stage==='reject'?(c.prevStage||'invite'):c.stage,i=R.indexOf(s);return i<0?0:i};
  const mine=S.cands.filter(c=>c.callAppt?.hr===me.id||c.callAppt?.by===me.id&&!c.callAppt?.hr),n=f=>mine.filter(f).length,pc=(a,b)=>b?Math.round(a/b*100)+'%':'—';
  const tot=mine.length,done=n(c=>c.callAppt?.done||rk(c)>=2||c.review),wait=tot-done-n(c=>c.stage==='reject'&&!c.callAppt?.done&&!c.review);
  const sent=n(c=>c.review),pend=n(c=>c.review?.state==='pending'),ask=n(c=>c.review?.state==='followup'),pass=n(c=>c.review?.state==='pass'||rk(c)>=2),fail=n(c=>c.review?.state==='fail'||(c.reject?.reason==='主管未通過'));
  const iv=n(c=>c.stage==='interview'),offer=n(c=>rk(c)>=3),onb=n(c=>rk(c)>=4),rejIv=n(c=>c.stage==='reject'&&rk(c)>=2);
  const col=(t,big,bl,rows)=>`<div style="flex:1;min-width:230px"><div class="mute small">${t}</div><div style="display:flex;align-items:baseline;gap:8px;margin:4px 0 8px"><b style="font-size:34px;line-height:1">${big}</b><span class="small mute">${bl}</span></div>${rows.map(([a,b])=>`<div class="row small" style="justify-content:space-between;padding:3px 0;border-top:1px solid var(--line)"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
  return `<section class="card"><div class="row"><h2>電話班成效</h2><span class="small mute">分母＝排給你撥打的電訪（含已完成與還沒打的）</span></div><div style="display:flex;gap:28px;flex-wrap:wrap;margin-top:8px">
  ${col('① 撥打',tot,'通排給你的電訪',[['已完成電訪',done+'（'+pc(done,tot)+'）'],['待撥打／未接通',Math.max(0,wait)]])}
  ${col('② 送主管審核',sent,'人已送審',[['主管通過（進面試）',pass+'（'+pc(pass,sent)+'）'],['不通過',fail+'（'+pc(fail,sent)+'）'],['補問中',ask],['待主管審核',pend]])}
  ${col('③ 面試到錄取',offer,'人錄取',[['面試中',iv],['已報到',onb+'（'+pc(onb,offer)+'）'],['面試後淘汰',rejIv],['電訪到錄取',pc(offer,done)]])}</div></section>`}
function perfPage(h){const t=/^perf-(msg|phone)$/.test(h||'')?h.slice(5):(isMsg()?'msg':'phone'),tab=(k,l)=>`<a class="pill ${t===k?'o':''}" href="#perf-${k}" style="padding:6px 16px;font-size:14px">${l}</a>`;
  return shell('perf',`<div class="hdr"><h1>我的招募成效</h1><span class="sp"></span><span class="mute small">${fmtD(Date.now())}｜${esc(me.name)}</span></div><div class="row" style="gap:8px;margin-bottom:12px">${tab('phone','電話班')}${tab('msg','訊息班')}</div>${t==='msg'?myFunnel():phoneFunnel()}`)}
