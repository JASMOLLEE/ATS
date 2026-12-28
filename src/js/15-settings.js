/* ---------- settings ---------- */
const phoneList=()=>S.cands.filter(c=>c.stage==='phone'&&(!c.review||c.review.state==='followup')&&(!c.callAppt?.done||c.review?.state==='followup')&&callVis(c));
const phoneLine=c=>{const p=(c.phone||'').trim(),n=p.replace(/[^\d+]/g,'');return n?`<p style="margin:6px 0 0">電話：<a href="tel:${n}" style="font-size:20px;font-weight:700">${esc(p)}</a></p>`
  :`<label class="small mute" style="display:block;margin-top:8px;max-width:320px">電話（尚未填寫，填了會自動儲存）<input data-f="phone" inputmode="tel" placeholder="0912-555-000"></label>`};
/* 頁首選單的字；打到一半變成已接通時，connMark 只換這一項 */
const phLab=x=>{const a=x.callAppt;return `${esc(x.name)}｜${callSt(a)[0]}${a?'｜'+fmt(a.at)+' → '+esc(UN(a.hr)):''}`};
const phOpt=c=>{const s=document.getElementById('f-phsel'),o=s&&[...s.options].find(o=>o.value===c.id);if(o){o.innerHTML=phLab(c);cbSync()}};
function phonePage(sel){
  const L=phoneList().sort((a,b)=>((b.callAppt?.hr===me.id)-(a.callAppt?.hr===me.id))||((a.callAppt?.at||9e15)-(b.callAppt?.at||9e15)));
  const c=byId(sel)&&byId(sel).stage==='phone'?byId(sel):L[0];phoneSel=c?c.id:null;
  if(c)rcAuto(c);
  return shell('phone',`<div class="hdr"><h1>電訪頁</h1><select id="f-phsel" aria-label="電訪名單">${c&&!L.includes(c)?`<option value="${c.id}" selected>${esc(c.name)}｜不在目前名單</option>`:''}${L.map(x=>`<option value="${x.id}" ${c&&x.id===c.id?'selected':''}>${phLab(x)}</option>`).join('')||'<option value="">沒有電訪</option>'}</select><span class="sp"></span>${callSeg()}</div>
  <div class="phr">${c?`${roBar(c)}${callBox(c)}${callPanel(c)}${c.summary?sumPanel(c):''}`:'<section class="card mute">'+(callAll?'目前沒有人可電訪。':'目前沒有排給你的電訪。')+'</section>'}</div>`)}
/* 題庫與腳本：放在左下角設定選單 */
const scriptPage=()=>shell('script',`<div class="hdr"><h1>題庫與腳本</h1></div>${cfgPanel()}`);
