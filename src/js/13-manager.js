/* ---------- manager ---------- */
function rvCard(c,full,rank){const r=c.review,s=c.summary,g=grade(c);const st={pending:['待審核','a'],pass:['已通過','gr'],fail:['不通過','r'],followup:['補問中','o']}[r.state];
  return `<article class="card"><div class="row" style="flex-wrap:nowrap;gap:12px"><span class="gb g${g}" title="評級 ${g}">${g}</span><div style="flex:1 1 auto"><h2>${rank?`<span class="mute" style="font-weight:500">#${rank}　</span>`:''}${esc(c.name)}</h2><span class="small mute">${c.jobType}｜${esc(c.ta||'未分類')}｜負責 實習生：${esc(UN(c.owner))}</span></div><div style="text-align:right;flex:none"><b style="font-size:30px;line-height:1">${s.fit}</b><br><span class="small mute">匹配度</span></div></div>
 <div class="fit"><i style="width:${s.fit}%"></i></div>
 <div class="row" style="gap:6px"><span class="pill ${st[1]}">${st[0]}</span><span class="pill ${recCls(s.rec)}">初判：${esc(s.rec)}</span>${r.state==='pending'?`${light(c)}<span class="small mute">${waitTxt(c)}</span>`:''}<span class="small mute">目前：${SL[c.stage]}</span></div>
 <ul style="margin:0;padding-left:20px">${s.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>
 ${s.comment?`<p class="small" style="margin:0"><span class="mute">初判原因：</span>${esc(s.comment)}</p>`:''}${s.todo?`<p class="small" style="margin:0"><span class="mute">待確認：</span>${esc(s.todo)}</p>`:''}${r.note?`<p class="small" style="margin:0"><span class="mute">實習生 備註：</span>${esc(r.note)}</p>`:''}
 ${r.ask&&r.reply?`<p class="small" style="margin:0"><span class="mute">先前補問：</span>${esc(r.ask)}<br><span class="mute">實習生 回覆：</span>${esc(r.reply)}</p>`:''}${r.state==='followup'?`<p class="small" style="margin:0"><span class="mute">已退回補問：</span>${esc(r.ask)}</p>`:''}
 ${r.state==='pending'?`<div class="acts"><button data-a="m-fail" data-id="${c.id}">不通過</button><button data-a="m-ask" data-id="${c.id}">補問</button><button class="p" data-a="m-pass" data-id="${c.id}">通過</button></div>`:''}
 ${full?'':`<a class="small" href="#cand-${c.id}">看完整進度</a>`}</article>`}
function review(){const all=S.cands.filter(c=>c.summary&&c.review);const tab=view.mt||'pending';
  const cnt=k=>k==='all'?all.length:all.filter(c=>c.review.state===k).length;
  const laterL=S.cands.filter(c=>c.stage==='later');const L=tab==='later'?laterL:all.filter(c=>tab==='all'||c.review.state===tab).sort((a,b)=>grade(a).localeCompare(grade(b))||b.summary.fit-a.summary.fit||a.review.sentAt-b.review.sentAt);
  const st=outStats();
  return shell('review',`<div class="hdr"><h1>已完成電訪名單</h1><span class="sp"></span><span class="small mute">依評級、匹配度排序</span></div>
  <div class="kpi"><div><span class="mute small">近 7 天發送</span><b>${st.w7}</b></div><div><span class="mute small">約到電訪</span><b>${st.appts}</b></div><div><span class="mute small">已完成電訪</span><b>${all.length}</b></div><div><span class="mute small">待審核</span><b>${cnt('pending')}</b></div></div>
  <details class="card" ${matchMedia('(min-width:901px)').matches?'open':''} style="margin-bottom:14px"><summary style="cursor:pointer"><b style="font-size:19px">訊息班發送概況（近 7 天）</b></summary><p class="small mute" style="margin:8px 0 10px">主動邀約 ${st.inv} 人｜回覆應徵 ${st.rep} 人｜約到電訪 ${st.appts} 人（約成率 ${st.rate}%）</p>${outBars(st)}</details>
  <div class="seg" style="max-width:100%;overflow-x:auto;margin-bottom:10px">${[['pending','待審核'],['followup','補問中'],['pass','已通過'],['fail','不通過'],['later','後續聯絡'],['all','全部']].map(([k,l])=>`<button data-a="mtab" data-v="${k}" class="${tab===k?'on':''}">${l} ${k==='later'?laterL.length:cnt(k)}</button>`).join('')}</div>
  
  ${tab!=='later'?mrView(L):''}<div class="rv">${tab==='later'?L.map(c=>`<article class="card"><div class="row"><h2><a href="#cand-${c.id}">${esc(c.name)}</a></h2></div>${laterCard(c)}</article>`).join(''):''}${L.length?'':'<p class="mute">這個分類目前沒有人。</p>'}</div>`)}
function mgrDetail(c){const body=c.review?rvCard(c,true):`<article class="card"><h2>${esc(c.name)}</h2><p class="small mute" style="margin:4px 0">${c.jobType}｜${esc(c.ta||'未分類')}｜負責 實習生：${esc(UN(c.owner))}</p><p>目前：<b>${SL[c.stage]}</b>｜${esc(c.status)}</p><p class="mute" style="margin:0">尚未完成電訪，完成後會出現在「已完成電訪」名單。</p></article>`;
  return shell('list',`<p style="margin:0 0 10px"><a href="#list">← 候選人列表</a></p><div class="grid2"><div class="rv" style="grid-template-columns:minmax(0,1fr)">${body}${mgCards(c)}</div>
 <section class="card"><h2>進度</h2><p>目前階段：<b>${SL[c.stage]}</b>${c.interview?.at?`｜面試 ${fmt(c.interview.at)}`:''}</p><ul class="tl">${c.timeline.slice(0,8).map(e=>`<li><span class="small mute">${fmt(e.t)}｜${esc(e.by)}</span><br>${esc(e.text)}</li>`).join('')}</ul></section></div>`)}

