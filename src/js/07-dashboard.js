/* ---------- dashboard ---------- */
function funnel(){const cnt=FLOW.map(s=>S.cands.filter(c=>c.reached.includes(s)).length);const max=cnt[0]||1;
  return `<div class="fun">${FLOW.map((s,i)=>`<div class="fr"><b>${SL[s]}</b><div class="bar"><i style="width:${cnt[i]/max*100}%"></i></div><span>${cnt[i]} 人${i?`<span class="mute small">　${Math.round(cnt[i]/(cnt[i-1]||1)*100)}%</span>`:''}</span></div>`).join('')}
  <div class="fr"><b class="mute">淘汰</b><div class="mute small">各階段累計淘汰</div><span>${S.cands.filter(c=>c.stage==='reject').length} 人</span></div></div>`}
function home(){
  const now=Date.now();
  const mine=S.cands.filter(c=>c.owner===me.id&&c.stage!=='reject');
  const T=[];
  S.cands.filter(c=>c.handoff&&c.handoff.to===me.id&&!c.handoff.ack).forEach(c=>T.push([0,'r','交接給我',c,`${UN(c.handoff.from)}：${c.handoff.note}`]));
  mine.filter(c=>c.callback&&c.callback<=now+4*H&&(isMsg()?c.stage==='invite':c.stage==='phone')).forEach(c=>T.push([c.callback<=now?1:2,c.callback<=now?'r':'a',c.callback<=now?'回撥已到期':'即將回撥',c,fmt(c.callback)]));
  if(!isMsg())S.cands.filter(c=>c.callAppt&&c.callAppt.confirmed!==false&&!c.callAppt.done&&c.callAppt.hr===me.id&&c.stage!=='reject'&&c.callAppt.at<dayStart(now)+D).forEach(c=>T.push([c.callAppt.at<=now?0:1,c.callAppt.at<=now?'r':'a',c.callAppt.at<=now?'電訪時間已到':'今日電訪',c,fmt(c.callAppt.at)+(c.callAppt.note?'｜'+c.callAppt.note:''),'#phone-'+c.id]));
  if(isMsg())S.cands.filter(c=>c.callAppt&&c.callAppt.confirmed===false&&!c.callAppt.done&&c.stage!=='reject'&&(c.callAppt.by===me.id||c.owner===me.id)).forEach(c=>T.push([c.callAppt.at-now<D?1:3,c.callAppt.at-now<D?'r':'a','追蹤電訪是否約成',c,fmt(c.callAppt.at)+'｜暫定，待對方在 104 確認','#cand-'+c.id]));
  if(isMsg())mine.filter(c=>c.stage==='invite'&&!c.callAppt&&!c.recontact).forEach(c=>c.intent==='yes'||c.source==='104 應徵'?T.push([2,'','待約電訪',c,'對方有意願，登記電訪預約']):T.push([5,'','待確認',c,(c.sentAt?fmt(c.sentAt)+' 已發信｜':'')+'等對方在 104 回覆']));
  if(isMsg())S.cands.filter(c=>c.recontact&&c.stage==='invite'&&(c.owner===me.id||!c.owner)&&c.recontact<=now+7*D).forEach(c=>T.push([c.recontact<=now?0:3,c.recontact<=now?'r':'a',c.recontact<=now?'到期請聯絡':'即將再聯絡',c,fmtD(c.recontact)+(c.recontactNote?'｜'+c.recontactNote:'')]));
  mine.filter(c=>c.stage==='later'&&c.later?.date&&c.later.date<=now+7*D).forEach(c=>T.push([c.later.date<=now?0:3,c.later.date<=now?'r':'a','後續聯絡到期',c,fmtD(c.later.date)+(c.later.tag?'｜'+c.later.tag:'')]));
  mine.filter(c=>c.review?.state==='followup').forEach(c=>T.push([1,'r','主管補問',c,c.review.ask]));
  mine.filter(c=>c.stage==='onboard'&&!c.onboard?.done&&!docsDone(c)).forEach(c=>T.push([4,'','報到文件未齊',c,`${DOCS.filter(d=>c.onboard.docs[d]).length}/${DOCS.length}｜到職 ${fmtD(c.onboard.start)}`]));
  T.splice(0,T.length,...T.filter(t=>/電訪|回撥|聯絡/.test(t[2])));
  T.sort((a,b)=>a[0]-b[0]);
  const pool=S.cands.filter(c=>!c.owner&&c.stage!=='reject');
  const pend=S.cands.filter(c=>c.review?.state==='pending');
  const td=dayStart(now),calls=S.cands.filter(c=>c.callAppt&&!c.callAppt.done&&c.stage!=='reject'&&dayStart(c.callAppt.at)===td).sort((a,b)=>a.callAppt.at-b.callAppt.at);
  const st=outStats();
  const tiles=isMsg()?[['待辦',T.length,'',T.length>0],['我負責中',mine.length],['待認領',pool.length,'#list'],['今日發送',st.today,'#sent'],['近 7 天約到電訪',st.appts,'#calls']]:[['待辦',T.length,'',T.length>0],['今日電訪',calls.length,'#calls'],['我負責中',mine.length],['等主管審核',pend.length],['本月已到職',S.cands.filter(c=>c.onboard?.done).length]];
  return shell('home',`<div class="hdr"><h1>首頁</h1><span class="sp"></span><span class="mute small">${fmtD(now)}｜${esc(me.name)}</span></div>
  <div class="kpi k5">${tiles.map(([l,v,h,hot])=>`<div>${h?`<a href="${h}" ${h==='#list'?'data-a="poolview"':''}>`:''}<span class="mute small">${l}</span><b class="${hot?'hot':''}">${v}</b>${h?'</a>':''}</div>`).join('')}</div>
  <div class="dash"><div class="stack"><section class="card"><div class="row"><h2>今日電訪</h2><span class="pill">${calls.length}</span></div><ul class="todo">${calls.map(c=>`<li><b>${fmt(c.callAppt.at).slice(6)}</b><a href="${isMsg()?'#cand-':'#phone-'}${c.id}">${esc(c.name)}</a><span class="pill ${c.callAppt.hr===me.id?'gr':''}">→ ${esc(UN(c.callAppt.hr))}</span>${c.callAppt.confirmed===false?'<span class="pill">暫定</span>':''}</li>`).join('')||'<li class="mute">今天沒有電訪</li>'}</ul></section>
  <section class="card"><div class="row"><h2>我的待辦</h2><span class="pill ${T.length?'a':''}">${T.length}</span></div><ul class="todo">${T.map(([,k,l,c,d,hr])=>`<li><span class="pill ${k}">${l}</span><a href="${hr||'#cand-'+c.id}">${esc(c.name)}</a><span class="mute small">${esc(d)}</span></li>`).join('')||'<li class="mute">沒有待辦</li>'}</ul>
  ${pool.length?`<p style="margin-bottom:0"><a href="#list" data-a="poolview">還有 ${pool.length} 位待認領 →</a></p>`:''}</section></div>
  <div class="stack"><section class="card"><h2>招募漏斗</h2>${funnel()}</section>
  <section class="card"><h2>等待主管審核</h2><ul class="todo">${pend.map(c=>`<li>${light(c)}<a href="#cand-${c.id}">${esc(c.name)}</a><span class="mute small">${waitTxt(c)}｜${UN(c.owner)}</span> ${escTxt(c)} ${escBtn(c)}</li>`).join('')||'<li class="mute">無</li>'}</ul></section></div></div>`)}

