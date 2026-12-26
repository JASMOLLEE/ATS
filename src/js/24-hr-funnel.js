/* ---------- HR 首頁：我的招募成效 ---------- */
function myFunnel(){const R=['invite','phone','interview','offer','onboard'],rk=c=>{const s=c.stage==='reject'?(c.prevStage||'invite'):c.stage,i=R.indexOf(s);return i<0?0:i};
  const mine=S.cands.filter(c=>c.owner===me.id||c.handoff?.from===me.id||c.callAppt?.hr===me.id||c.callAppt?.by===me.id),n=f=>mine.filter(f).length,pc=(a,b)=>b?Math.round(a/b*100)+'%':'—';
  const sentN=(S.outreach||[]).filter(x=>x.u===me.id).reduce((a,x)=>a+(+x.n||0),0),tot=Math.max(sentN,mine.length),noRe=n(c=>c.stage==='invite'&&!c.intent&&!c.callAppt&&!c.sentSlotsAt),decl=n(c=>c.stage==='reject'&&c.reject?.reason==='訊息婉拒'),appt=n(c=>(c.callAppt&&c.callAppt.confirmed!==false)||rk(c)>=1||(c.stage==='reject'&&!!c.callAppt)),wantN=n(c=>c.intent==='yes'&&!c.callAppt&&rk(c)<1&&c.stage==='invite');
  const called=n(c=>c.callAppt?.done||rk(c)>=2),toIv=n(c=>rk(c)>=2),rejPh=n(c=>c.stage==='reject'&&rk(c)===1&&c.reject?.reason!=='訊息婉拒'),wait=n(c=>c.stage==='phone');
  const iv=n(c=>c.stage==='interview'),offer=n(c=>rk(c)>=3),onb=n(c=>rk(c)>=4),rejIv=n(ivEnded);
  const col=(t,big,bl,rows)=>`<div style="flex:1;min-width:230px"><div class="mute small">${t}</div><div style="display:flex;align-items:baseline;gap:8px;margin:4px 0 8px"><b style="font-size:34px;line-height:1">${big}</b><span class="small mute">${bl}</span></div>${rows.map(([a,b])=>`<div class="row small" style="justify-content:space-between;padding:3px 0;border-top:1px solid var(--line)"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
  return `<section class="card"><div class="row"><h2>訊息班成效</h2><span class="small mute">分母＝你在發送登記記的傳送數（沒登記就用系統內的人數）</span></div><div style="display:flex;gap:28px;flex-wrap:wrap;margin-top:8px">
  ${col('① 電訪邀約',tot,'則已傳訊息',[['成功約到電訪（對方同意並已安排）',appt+'（'+pc(appt,tot)+'）'],['有意願、待安排時間',wantN],['不接受電訪',decl+'（'+pc(decl,tot)+'）'],['尚未回覆',Math.max(0,tot-appt-wantN-decl)]])}
  ${col('② 電訪後情況',called,'人已電訪',[['進面試',toIv+'（'+pc(toIv,called)+'）'],['電訪後未錄用',rejPh],['電訪中／待結果',wait]])}
  ${col('③ 最後錄取',offer,'人錄取',[['面試中',iv],['已報到',onb+'（'+pc(onb,offer)+'）'],['面試後未錄用',rejIv],['邀約到錄取',pc(offer,tot)]])}</div></section>`}
/* 實習生的待辦：首頁與右上角鈴鐺共用。每筆是 [順序, 顏色, 標題, 人選, 說明, 連結, 時間] */
function hrTodo(){const now=Date.now(),msg=isMsg(),mine=S.cands.filter(c=>c.owner===me.id&&c.stage!=='reject'),T=[];
  S.cands.filter(c=>hoOpen(c)&&c.handoff.to===me.id).forEach(c=>T.push([0,'r','交接給我',c,UN(c.handoff.from)+'：'+c.handoff.note,'',c.handoff.t]));
  mine.filter(c=>c.callback&&c.callback<=now+4*H&&(msg?c.stage==='invite':c.stage==='phone')).forEach(c=>T.push([c.callback<=now?1:2,c.callback<=now?'r':'a',c.callback<=now?'回撥已到期':'即將回撥',c,fmt(c.callback),'',c.callback]));
  tellWait().forEach(c=>T.push([1,'r','沒錄取，請傳婉拒訊息',c,'','#hist',c.rejAt]));
  if(msg)askWait().forEach(c=>T.push([1,'r','主管補問',c,c.review.ask||'','#ask',c.review.decidedAt]));
  if(!msg){
    mine.filter(c=>c.review?.state==='followup').forEach(c=>T.push([1,'r','主管補問',c,c.review.ask||'','',c.review.sentAt]));
    mine.filter(c=>c.review?.state==='pending'&&!c.call?.audio).forEach(c=>T.push([2,'a','還沒放電訪錄音',c,'主管審核時要聽','',c.review.sentAt]));
    bellList().forEach(c=>T.push([1,'r','通過後滿 2 天，確認面談日期',c,days(passAt(c))+'通過','#confirm',passAt(c)]));
    S.cands.filter(c=>c.callAppt&&c.callAppt.confirmed!==false&&!c.callAppt.done&&!c.callAppt.conn&&c.callAppt.hr===me.id&&c.stage!=='reject'&&c.callAppt.at<=now).forEach(c=>T.push([0,'r','電訪時間已到',c,fmt(c.callAppt.at),'#phone-'+c.id,c.callAppt.at]))}
  S.cands.filter(c=>c.callAppt&&!c.callAppt.done&&c.stage!=='reject'&&c.callAppt[msg?'by':'hr']===me.id&&!c.resumeText&&!c.resumeFile?.path).forEach(c=>T.push([2,'a','已約電訪，還沒有履歷',c,'在 104 打開履歷按書籤就會存檔','',c.callAppt.at]));
  let trk=[];
  if(msg){S.cands.filter(c=>c.stage==='invite').forEach(c=>{const a=c.callAppt;
    if(a&&a.confirmed===false&&!a.done)trk.push([2,'a','暫定、待對方確認',c,fmt(a.at),'#calls',a.at]);
    else if(!a&&c.intent==='yes'&&!c.amSkip){if(c.lastReply)trk.push([0,'gr',amDecl(c)?'不接受電訪、待禮貌回覆':'待確認：對方已回覆',c,'','#import',c.contactAt]);else if(c.sentSlotsAt)trk.push([1,'a','待確認：已傳時段',c,fmt(c.sentSlotsAt),'#import',c.sentSlotsAt]);else trk.push([0,'o','待確認：待給時段',c,'','#import',c.contactAt])}});
    trk.sort((a,b)=>a[0]-b[0])}
  T.sort((x,y)=>x[0]-y[0]);
  return {T,trk}}
function homeX(){const now=Date.now(),td=dayStart(now),msg=isMsg(),{T,trk}=hrTodo();
  const li=([,k,l,c,d,hr])=>`<li><span class="pill ${k}">${l}</span><a href="${hr||cHref(c)}">${esc(c.name)}</a><span class="mute small">${esc(d||'')}</span></li>`;
  const calls=S.cands.filter(c=>c.callAppt&&!c.callAppt.done&&c.stage!=='reject'&&dayStart(c.callAppt.at)===td&&callVis(c)).sort((a,b)=>a.callAppt.at-b.callAppt.at);
  const todo=`<section class="card"><div class="row"><h2>待辦事項</h2><span class="pill ${T.length?'a':''}">${T.length}</span></div><ul class="todo">${T.map(li).join('')||'<li class="mute">目前沒有待辦</li>'}</ul></section>`;
  const body=msg?`<section class="card"><div class="row"><h2>待追蹤回覆</h2><span class="pill ${trk.length?'a':''}">${trk.length}</span></div><ul class="todo">${trk.map(li).join('')||'<li class="mute">目前沒有</li>'}</ul></section>${T.length?todo:''}`
   :`<section class="card"><div class="row"><h2>今日電訪</h2><span class="pill">${calls.length}</span><span class="sp"></span>${callSeg()}</div><ul class="todo">${calls.map(c=>`<li><b>${fmt(c.callAppt.at).slice(6)}</b><a href="#phone-${c.id}">${esc(c.name)}</a><span class="pill ${c.callAppt.hr===me.id?'gr':''}">→ ${esc(UN(c.callAppt.hr))}</span>${c.callAppt.confirmed===false?'<span class="pill">暫定</span>':''}</li>`).join('')||'<li class="mute">'+(callAll?'今天沒有電訪':'今天沒有排給你的電訪')+'</li>'}</ul></section>${todo}`;
  return shell('home',`<div class="hdr"><h1>首頁</h1></div><div class="stack">${body}</div>`)}

function phoneFunnel(){const R=['invite','phone','interview','offer','onboard'],rk=c=>{const s=c.stage==='reject'?(c.prevStage||'invite'):c.stage,i=R.indexOf(s);return i<0?0:i};
  const mine=S.cands.filter(c=>c.callAppt?.hr===me.id||c.callAppt?.by===me.id&&!c.callAppt?.hr),n=f=>mine.filter(f).length,pc=(a,b)=>b?Math.round(a/b*100)+'%':'—';
  const tot=mine.length,done=n(c=>c.callAppt?.done||rk(c)>=2||c.review),wait=tot-done-n(c=>c.stage==='reject'&&!c.callAppt?.done&&!c.review);
  const sent=n(c=>c.review),pend=n(c=>c.review?.state==='pending'),ask=n(c=>c.review?.state==='followup'),pass=n(c=>c.review?.state==='pass'||rk(c)>=2),fail=n(c=>c.review?.state==='fail'||(c.reject?.reason==='主管未通過'));
  const iv=n(c=>c.stage==='interview'),offer=n(c=>rk(c)>=3),onb=n(c=>rk(c)>=4),rejIv=n(ivEnded);
  const col=(t,big,bl,rows)=>`<div style="flex:1;min-width:230px"><div class="mute small">${t}</div><div style="display:flex;align-items:baseline;gap:8px;margin:4px 0 8px"><b style="font-size:34px;line-height:1">${big}</b><span class="small mute">${bl}</span></div>${rows.map(([a,b])=>`<div class="row small" style="justify-content:space-between;padding:3px 0;border-top:1px solid var(--line)"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
  return `<section class="card"><div class="row"><h2>電話班成效</h2></div><div style="display:flex;gap:28px;flex-wrap:wrap;margin-top:8px">
  ${col('① 撥打',tot,'通排給你的電訪',[['已完成電訪',done+'（'+pc(done,tot)+'）'],['待撥打／未接通',Math.max(0,wait)]])}
  ${col('② 送主管審核',sent,'人已送審',[['主管通過（進面試）',pass+'（'+pc(pass,sent)+'）'],['不通過',fail+'（'+pc(fail,sent)+'）'],['補問中',ask],['待主管審核',pend]])}
  ${col('③ 面試到錄取',offer,'人錄取',[['面試中',iv],['已報到',onb+'（'+pc(onb,offer)+'）'],['面試後未錄用',rejIv],['電訪到錄取',pc(offer,done)]])}</div></section>`}
function perfPage(h){const t=/^perf-(msg|phone)$/.test(h||'')?h.slice(5):(isMsg()?'msg':'phone'),tab=(k,l)=>`<a class="pill ${t===k?'o':''}" href="#perf-${k}" style="padding:6px 16px;font-size:14px">${l}</a>`;
  return shell('perf',`<div class="hdr"><h1>我的招募成效</h1><span class="sp"></span><span class="mute small">${fmtD(Date.now())}｜${esc(me.name)}</span></div><div class="row" style="gap:8px;margin-bottom:12px">${tab('phone','電話班')}${tab('msg','訊息班')}</div>${t==='msg'?myFunnel():phoneFunnel()}`)}
