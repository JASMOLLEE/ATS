/* ---------- list ---------- */
/* 手機看板一次看一個階段；沒選過時停在第一個有人的階段 */
const kstOf=L=>SL[view.ks]?view.ks:(STAGES.find(([s])=>L.some(c=>c.stage===s))||STAGES[0])[0];
function filtered(){const q=view.q.trim();return S.cands.filter(c=>(!q||(c.name+c.phone+c.ta+c.bg+c.status).includes(q))&&(view.scope==='all'||(view.scope==='mine'?c.owner===me.id:!c.owner))&&(!view.ch||view.scope==='pool'||(view.ch==='msg')===(c.stage==='invite'))&&(!view.type||c.jobType===view.type)&&(!view.src||c.source===view.src)&&locHit(c))}
function kcard(c){return `<a class="kc" href="#cand-${c.id}"><span class="row"><b>${esc(c.name)}</b>${light(c)}<span class="sp"></span><span class="pill">${c.jobType}</span></span>
 <span class="mute small">${esc(c.ta||'TA 未分類')}${c.bg?'｜'+esc(c.bg):''}</span>
 ${locTag(c,false)?`<span>${locTag(c,false)}</span>`:''}<span class="row small"><span class="pill ${c.owner?'':'a'}">${c.owner?esc(UN(c.owner)):'待認領'}</span><span class="pill">${chName(c)}</span>${c.source==='104 主動邀約'?'<span class="pill o">主動邀約</span>':''}${c.callAppt&&c.callAppt.confirmed===false&&!c.callAppt.done?'<span class="pill">暫定電訪</span>':''}</span>
 <span class="small">${esc(c.status)}</span></a>`}
function list(){const L=filtered();
  return shell('list',`<div class="hdr"><h1>候選人｜${JOB}</h1><span class="mute">${L.length} 位</span><span class="sp"></span>${isHR()?'<button class="p" data-a="newcand">＋ 新增候選人</button>':''}<button data-a="export">匯出清單 (CSV)</button></div>
  <div class="filters"><span class="seg"><button data-a="mode" data-v="kan" class="${view.mode==='kan'?'on':''}">看板</button><button data-a="mode" data-v="tbl" class="${view.mode==='tbl'?'on':''}">表格</button></span>
  <input id="f-q" type="search" placeholder="搜尋姓名、電話、TA、狀態" value="${esc(view.q)}">
  <details class="fltd" id="fltd" ${!isM()||view.fo?'open':''}><summary>篩選${(n=>n?`（${n}）`:'')([view.scope!=='all',view.ch,view.type,view.src,view.lc].filter(Boolean).length)}</summary><div class="fltb"><select id="f-scope"><option value="all">全部負責人</option><option value="mine">我負責</option><option value="pool">待認領</option></select>
  <select id="f-ch"><option value="">全部班別</option><option value="phone">電話班</option><option value="msg">訊息班</option></select>
  <select id="f-type"><option value="">全部類型</option><option>全職</option><option>兼職</option></select>
  <select id="f-src"><option value="">全部來源</option><option>104 應徵</option><option>104 主動邀約</option><option>手動建檔</option></select>${locFilter(S.cands)}</div></details></div>
  ${!S.cands.length?'<section class="card mute">還沒有候選人。按右上角「＋ 新增候選人」，或到「電訪行事曆」登記電訪時直接新增。</section>':''}
  ${view.mode==='kan'?`<label class="kst">階段<select id="f-kst">${STAGES.map(([s,l])=>`<option value="${s}" ${kstOf(L)===s?'selected':''}>${l}（${L.filter(c=>c.stage===s).length}）</option>`).join('')}</select></label><div class="kan">${STAGES.map(([s,l])=>{const cs=L.filter(c=>c.stage===s);return `<section class="col ${kstOf(L)===s?'on':''}"><h3><span>${l}</span><span class="mute">${cs.length}</span></h3>${cs.map(kcard).join('')}</section>`}).join('')}</div>`
  :`<div class="tw"><table id="tbl" class="stack"><thead><tr><th>姓名</th><th>階段</th><th>狀態</th><th>類型</th><th>TA 族群</th><th>工作地區／門市</th><th>負責</th><th>班別</th><th>來源</th><th>聯繫日期</th></tr></thead><tbody>${L.map(c=>`<tr data-go="${c.id}"><td><b>${esc(c.name)}</b> ${light(c)}</td><td>${SL[c.stage]}</td><td>${esc(c.status)}</td><td>${c.jobType}</td><td>${esc(c.ta||'—')}</td><td>${locTag(c,false)||'—'}</td><td>${c.owner?esc(UN(c.owner)):'<span class="pill a">待認領</span>'}</td><td>${chName(c)}</td><td>${esc(c.source)}</td><td>${fmtD(c.contactAt)}</td></tr>`).join('')}</tbody></table></div>`}`)}

