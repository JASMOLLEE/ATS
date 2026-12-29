/* ---------- 刪除紀錄：刪除的人先放這裡，30 天內可復原（同一張 candidates 表，用 c.del 標記，不進 S.cands） ---------- */
/* c.del={at,by,stage,why}；滿 30 天或主管按「永久刪除」後只留 {id,name,del:{…,gone}}，個資與檔案清掉 */
const TR_DAYS=30;
const trOf=id=>S.trash.find(x=>x.id===id);
const trLeft=c=>Math.max(0,Math.ceil((c.del.at+TR_DAYS*D-Date.now())/D));
function trDel(c,why){if(audNow===c.id)audStop();log(c,'刪除候選人'+(why?'：'+why:''));c.del={at:Date.now(),by:me.name,stage:SL[c.stage]||'',why:why||''};S.cands=S.cands.filter(k=>k.id!==c.id);S.trash.unshift(c)}
function trBack(id){const c=trOf(id);if(!c||c.del.gone)return null;S.trash=S.trash.filter(x=>x.id!==id);delete c.del;log(c,'從刪除紀錄復原');S.cands.unshift(c);S.cands.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));return c}
function trPurge(c){const a=c.call?.audio;if(a?.path&&!a.gone)audRemove([a.path]);resRemove(c.resumeFile?.path);const keep={id:c.id,name:c.name,del:{...c.del,gone:Date.now()}};S.trash=S.trash.map(x=>x.id===c.id?keep:x)}
/* 登入時清掉滿 30 天的 */
function trSweep(){const L=S.trash.filter(c=>!c.del.gone&&c.del.at+TR_DAYS*D<=Date.now());L.forEach(trPurge);return L.length}
/* 復原時提醒：系統裡已經有同一個人，或電訪時段已被排走 */
function trWarn(c){const w=[],same=S.cands.find(k=>(c.id104&&k.id104===c.id104)||(c.phone&&k.phone===c.phone)||k.name===c.name),a=c.callAppt;
  if(same)w.push(`候選人裡已經有「${same.name}」，復原後會有兩筆`);
  if(a&&!a.done&&a.at>Date.now()&&S.cands.some(k=>k.callAppt&&!k.callAppt.done&&k.callAppt.hr===a.hr&&Math.abs(k.callAppt.at-a.at)<15*6e4))w.push(`${fmt(a.at)} 的電訪時段已經排給別人，復原後請改約`);return w}
function trashPage(){const q=(view.tq||'').trim(),A=S.trash.slice().sort((a,b)=>b.del.at-a.del.at),L=A.filter(c=>!q||[c.name,c.phone,c.del.by,c.del.why].join(' ').includes(q)),mx=view.tmax||50;
  const row=c=>{const d=c.del;return `<article class="card trr"><div class="row"><b class="nm">${esc(c.name)}</b>${d.stage?`<span class="pill">${esc(d.stage)}</span>`:''}<span class="sp"></span><span class="small mute">${d.gone?'資料已清除，不能復原':`還可復原 ${trLeft(c)} 天`}</span></div>
   <p class="small" style="margin:8px 0 0"><b>${esc(d.by)}</b> 於 ${fmt(d.at)} 刪除${d.why?`｜原因：${esc(d.why)}`:''}${d.gone?'':`<br><span class="mute">${[c.phone,c.owner?'負責 '+UN(c.owner):'',stTxt(c)].filter(Boolean).map(esc).join('｜')}</span>`}</p>
   ${d.gone?'':`<div class="acts"><button class="p" data-a="trback" data-id="${c.id}">復原</button>${isMgr()?`<button data-a="trpurge" data-id="${c.id}">永久刪除</button>`:''}</div>`}</article>`};
  return shell('trash',`<div class="hdr"><h1>刪除紀錄</h1><span class="sp"></span><span class="small mute">${TR_DAYS} 天內可以復原</span></div>
  ${A.length?`<input id="f-tq" type="search" placeholder="搜尋姓名、電話、刪除的人，按 Enter" aria-label="搜尋刪除紀錄" value="${esc(q)}" style="margin-bottom:12px">`:''}
  <div class="stack">${L.slice(0,mx).map(row).join('')||`<p class="mute">${A.length?'沒有符合的紀錄。':'目前沒有刪除紀錄。'}</p>`}</div>${L.length>mx?'<div class="acts"><button data-a="trmore">再看 50 位</button></div>':''}`)}
document.addEventListener('change',e=>{if(e.target.id==='f-tq'){view.tq=e.target.value.trim();save();render()}});
