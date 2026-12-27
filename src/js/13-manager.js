/* ---------- manager ---------- */
function review(){const all=S.cands.filter(c=>c.summary&&c.review);const tab=view.mt||'pending';
  const cnt=k=>k==='all'?all.length:all.filter(c=>c.review.state===k).length;
  const laterL=S.cands.filter(c=>c.stage==='later');const L0=tab==='later'?laterL:all.filter(c=>tab==='all'||c.review.state===tab),L=L0.filter(locHit).sort((a,b)=>(tab==='pending'&&byWait(a,b))||grade(a).localeCompare(grade(b))||fitOf(b)-fitOf(a)||a.review.sentAt-b.review.sentAt);
  const st=outStats();
  return shell('review',`<div class="hdr"><h1>已完成電訪名單</h1></div>
  <div class="kpi"><div><span class="mute small">近 7 天發送</span><b>${st.w7}</b></div><div><span class="mute small">約到電訪</span><b>${st.appts}</b></div><div><span class="mute small">已完成電訪</span><b>${all.length}</b></div><div><span class="mute small">待審核</span><b>${cnt('pending')}</b></div></div>
  <details class="card" style="margin-bottom:14px"><summary style="cursor:pointer"><b style="font-size:19px">訊息班發送概況（近 7 天）</b></summary><p class="small mute" style="margin:8px 0 10px">主動邀約 ${st.inv} 人｜回覆應徵 ${st.rep} 人｜約到電訪 ${st.appts} 人（約成率 ${st.rate}%）</p>${outBars(st)}</details>
  <div class="seg" style="max-width:100%;overflow-x:auto;margin-bottom:10px">${[['pending','待審核'],['followup','補問中'],['pass','已通過'],['fail','不通過'],['later','後續聯絡'],['all','全部']].map(([k,l])=>`<button data-a="mtab" data-v="${k}" class="${tab===k?'on':''}">${l} ${k==='later'?laterL.length:cnt(k)}</button>`).join('')}</div>
  ${locBar(L0,L.length)}
  ${tab!=='later'?mrView(L):''}<div class="rv">${tab==='later'?L.map(c=>`<article class="card"><div class="row"><h2><a href="#cand-${c.id}">${esc(c.name)}</a></h2></div>${laterCard(c)}</article>`).join(''):''}${L.length?'':'<p class="mute">這個分類目前沒有人。</p>'}</div>`)}
function mgrDetail(c){const go=c.review?.state==='pending'?`<a class="btn p" href="#card-${c.id}">去審核</a>`:'';
  return shell('list',`<p style="margin:0 0 10px"><a href="#list">← 候選人列表</a></p><div class="stack">${candHead(c,go)}${candBody(c)}${isMgr()?mnForm(c):''}${c.review?.state==='pass'?pdfBar(c):''}<div class="rv" style="grid-template-columns:minmax(0,1fr)">${c.stage==='reject'?`<article class="card"><p style="margin:0 0 10px">${esc([c.reject?.reason,c.reject?.cat||c.reject?.hrCat,c.reject?.note].filter(Boolean).join('｜'))}</p><div class="acts" style="margin:0"><button class="p" data-a="undoend" data-id="${c.id}">${undoLbl(c)}</button><button data-a="histback" data-id="${c.id}">重新聯絡</button></div></article>`:mgCards(c)}</div>${candLog(c)}</div>`)}
