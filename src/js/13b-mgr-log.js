/* ---------- 主管訊息紀錄：主管對候選人的補問、不通過說明（HR 可看，主管可改可刪） ---------- */
function mgrMsgList(){const L=[];S.cands.forEach(c=>{const r=c.review;
  if(r&&r.ask)L.push({c,k:'ask',kind:'補問',text:r.ask,reply:r.reply||'',at:r.decidedAt||0,open:r.state==='followup'});
  if(c.reject&&c.reject.reason==='主管未通過'&&c.reject.note)L.push({c,k:'fail',kind:'不通過',text:c.reject.note,reply:'',at:c.review?.decidedAt||0,open:false})});
  return L.sort((a,b)=>b.at-a.at)}
function mlogPage(){const L=mgrMsgList(),ed=isMgr()||isAdm();
  return shell('mlog',`<div class="hdr"><h1>主管訊息紀錄</h1><span class="sp"></span><span class="small mute">共 ${L.length} 則${ed?'｜可編輯、刪除':''}</span></div>
  ${rejCard()}${L.map(m=>`<article class="card" style="margin-bottom:10px"><div class="row" style="gap:8px"><a href="#cand-${m.c.id}"><b>${esc(m.c.name)}</b></a><span class="pill ${m.k==='fail'?'r':'a'}">${m.kind}</span>${m.open?'<span class="pill o">等 HR 回覆</span>':''}<span class="small mute">${m.at?fmt(m.at):''}</span><span class="sp"></span>${ed?`<button class="s" data-a="mlogedit" data-id="${m.c.id}" data-k="${m.k}">編輯</button><button class="s" data-a="mlogdel" data-id="${m.c.id}" data-k="${m.k}" style="color:#E60012">刪除</button>`:''}</div>
  <p style="margin:8px 0 0;white-space:pre-wrap">${esc(m.text)}</p>${m.reply?`<p class="small" style="margin:6px 0 0"><span class="mute">HR 回覆：</span>${esc(m.reply)}</p>`:''}</article>`).join('')||'<p class="mute">目前沒有主管留言。</p>'}`)}
