/* ---------- list ---------- */
/* 手機看板一次看一個階段；沒選過時停在第一個有人的階段 */
/* 看板四欄。「報到」的人併在「錄取」欄，狀態標籤會寫待報到或已報到；「後續聯絡」的人在歷史人選庫 */
const KB_ST=STAGES.filter(([s])=>!['onboard','later','reject'].includes(s)),kbCol=c=>c.stage==='onboard'?'offer':c.stage;
const kstOf=L=>KB_ST.some(([s])=>s===view.ks)?view.ks:(KB_ST.find(([s])=>L.some(c=>kbCol(c)===s))||KB_ST[0])[0];
function filtered(){const q=view.q.trim();return S.cands.filter(c=>(!q||(c.name+c.phone+c.ta+c.bg+c.status+locTxt(locOf(c))).includes(q))&&(view.scope==='all'||(view.scope==='mine'?c.owner===me.id:!c.owner))&&(!view.ch||view.scope==='pool'||(view.ch==='msg')===(c.stage==='invite'))&&(!view.type||c.jobType===view.type)&&(!view.src||c.source===view.src)&&locHit(c))}
function kcard(c){return `<article class="kc" draggable="${isHR()||isMgr()}" data-kid="${c.id}"><span class="row"><a class="mgo" href="#cand-${c.id}" draggable="false"><b>${esc(c.name)}</b></a>${light(c)}${idlePill(c)}${dupPill(c)}</span>
 <span class="kst1">${esc(c.status)}</span>
 <span class="small mute">${locOf(c).sure?esc(locTxt(locOf(c)))+'｜':''}${c.owner?esc(UN(c.owner)):'待認領'}</span>${kbPick(c)}</article>`}
function list(){dupScan();const all=filtered(),L=all.filter(c=>c.stage!=='reject'&&c.stage!=='later').sort(byWait),ST=KB_ST,nh=all.length-L.length;
  return shell('list',`<div class="hdr"><h1>候選人｜${JOB}</h1><span class="mute">${L.length} 位</span><span class="sp"></span>${isHR()?'<button class="p" data-a="newcand">＋ 新增候選人</button>':''}<a class="btn" href="#hist">歷史人選庫 ${nh}</a><button data-a="export">匯出清單 (CSV)</button></div>
  <div class="filters"><span class="seg"><button data-a="mode" data-v="kan" class="${view.mode==='kan'?'on':''}">看板</button><button data-a="mode" data-v="tbl" class="${view.mode==='tbl'?'on':''}">表格</button></span>
  <input id="f-q" type="search" placeholder="搜尋姓名、電話、TA、狀態" value="${esc(view.q)}">
  <select id="f-scope" aria-label="負責人"><option value="all">全部負責人</option><option value="mine">我負責</option><option value="pool">待認領</option></select>
  <details class="fltd" id="fltd" ${view.fo?'open':''}><summary>更多篩選${(n=>n?`（${n}）`:'')([view.ch,view.type,view.src,view.lc].filter(Boolean).length)}</summary><div class="fltb">
  <select id="f-ch"><option value="">全部班別</option><option value="phone">電話班</option><option value="msg">訊息班</option></select>
  <select id="f-type"><option value="">全部類型</option><option>全職</option><option>兼職</option></select>
  <select id="f-src"><option value="">全部來源</option><option>104 應徵</option><option>104 主動邀約</option><option>手動建檔</option></select>${locFilter(S.cands)}</div></details></div>
  ${!S.cands.length?'<section class="card mute">還沒有候選人。按右上角「＋ 新增候選人」，或到「電訪行事曆」登記電訪時直接新增。</section>':''}
  ${view.mode==='kan'?`<label class="kst">階段<select id="f-kst">${ST.map(([s,l])=>`<option value="${s}" ${kstOf(L)===s?'selected':''}>${l}（${L.filter(c=>kbCol(c)===s).length}）</option>`).join('')}</select></label><p class="small mute kbh">拖曳卡片可以改階段。</p><div class="kbz" aria-hidden="true"><span data-drop="reject">歷史人選庫</span></div><div class="kan">${ST.map(([s,l])=>{const cs=L.filter(c=>kbCol(c)===s);return `<section class="col ${kstOf(L)===s?'on':''}" data-drop="${s}"><h3><span>${l}</span><span class="mute">${cs.length}</span></h3>${cs.map(kcard).join('')}</section>`}).join('')}</div>`
  :`<div class="tw"><table id="tbl" class="stack"><thead><tr><th>姓名</th><th>階段</th><th>狀態</th><th>居住地區</th><th>負責</th><th>聯繫日期</th></tr></thead><tbody>${L.map(c=>`<tr data-go="${c.id}"><td><b>${esc(c.name)}</b> ${light(c)}${idlePill(c)}${dupPill(c)}</td><td>${SL[c.stage]}</td><td>${esc(c.status)}</td><td>${esc(locTxt(locOf(c)))||'<span class="mute">—</span>'}</td><td>${c.owner?esc(UN(c.owner)):'<span class="pill a">待認領</span>'}</td><td>${fmtD(c.contactAt)}</td></tr>`).join('')}</tbody></table></div>`}`)}

