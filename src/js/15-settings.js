/* ---------- settings ---------- */
function settingsInner(){return `
 <div class="grid2"><section class="card"><h2>通話腳本（依職缺類型）</h2><p class="small mute" style="margin:4px 0 8px">勾選要用的題目，箭頭調整順序。</p>
  ${['全職','兼職'].map(t=>`<h3 style="margin:14px 0 4px">${t}</h3>${[...S.scripts[t].map(id=>S.bank.find(b=>b.id===id)).filter(Boolean),...S.bank.filter(b=>!S.scripts[t].includes(b.id))].map(b=>{const on=S.scripts[t].includes(b.id);return `<div class="sq"><input type="checkbox" data-scr="${t}" data-q="${b.id}" ${on?'checked':''} aria-label="使用此題"><span class="sp ${on?'':'mute'}">${esc(b.q)}</span>${on?`<button class="s" data-a="mv" data-t="${t}" data-q="${b.id}" data-v="-1" aria-label="上移">↑</button><button class="s" data-a="mv" data-t="${t}" data-q="${b.id}" data-v="1" aria-label="下移">↓</button>`:''}</div>`}).join('')}`).join('')}</section>
 <div style="display:flex;flex-direction:column;gap:16px"><section class="card"><h2>題庫</h2>${S.bank.map(b=>`<div class="sq"><span class="pill">${esc(b.key)}</span><span class="sp">${esc(b.q)}</span><button class="s g" data-a="delq" data-q="${b.id}">刪除</button></div>`).join('')}
  <div class="row" style="margin-top:10px"><input id="f-qk" placeholder="短標籤，例：證照" style="flex:1 1 110px"><input id="f-qq" placeholder="題目內容" style="flex:3 1 200px"><button data-a="addq">新增題目</button></div></section>
 <section class="card"><h2>狀態清單</h2><div class="chips" style="margin-top:10px">${S.statuses.map((s,i)=>`<span>${esc(s)}<button data-a="delst" data-i="${i}" aria-label="刪除 ${esc(s)}">×</button></span>`).join('')}</div>
  <div class="row" style="margin-top:10px"><input id="f-st" placeholder="新增狀態，例：待複試" style="flex:1"><button data-a="addst">新增</button></div></section></div></div>`}

const phoneList=()=>S.cands.filter(c=>c.stage==='phone'&&(!c.review||c.review.state==='followup')&&(!c.callAppt?.done||c.review?.state==='followup')&&callVis(c));
const phoneLine=c=>{const p=(c.phone||'').trim(),n=p.replace(/[^\d+]/g,'');return n?`<p style="margin:6px 0 0">電話：<a href="tel:${n}" style="font-size:20px;font-weight:700">${esc(p)}</a></p>`
  :`<label class="small mute" style="display:block;margin-top:8px;max-width:320px">電話（尚未填寫，填了會自動儲存）<input data-f="phone" inputmode="tel" placeholder="0912-555-000"></label>`};
function phonePage(sel){
  const L=phoneList().sort((a,b)=>((b.callAppt?.hr===me.id)-(a.callAppt?.hr===me.id))||((a.callAppt?.at||9e15)-(b.callAppt?.at||9e15)));
  const c=byId(sel)&&byId(sel).stage==='phone'?byId(sel):L[0];phoneSel=c?c.id:null;
  if(c)rcAuto(c);
  return shell('phone',`<div class="hdr"><h1>電訪頁</h1><select id="f-phsel" aria-label="電訪名單">${c&&!L.includes(c)?`<option value="${c.id}" selected>${esc(c.name)}｜不在目前名單</option>`:''}${L.map(x=>{const a=x.callAppt;return `<option value="${x.id}" ${c&&x.id===c.id?'selected':''}>${esc(x.name)}｜${a?.done?'已撥打':a?(a.confirmed===false?'暫定':'待撥打'):'未預約'}${a?'｜'+fmt(a.at)+' → '+esc(UN(a.hr)):''}</option>`}).join('')||'<option value="">沒有電訪</option>'}</select><span class="sp"></span>${callSeg()}</div>
  <div class="phr">${c?`${roBar(c)}${callBox(c)}${callPanel(c)}${c.summary?sumPanel(c):''}`:'<section class="card mute">'+(callAll?'目前沒有人可電訪。':'目前沒有排給你的電訪。')+'</section>'}</div>
  <details class="more" id="setdet" ${view.setOpen?'open':''} style="margin-top:16px"><summary>題庫與腳本設定</summary>${cfgPanel()}</details>`)}
