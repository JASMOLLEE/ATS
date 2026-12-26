/* ---------- 歷史人選庫：以「能不能再聯絡」為主分類，系統先分好，實習生與主管可改（存在 c.hist） ---------- */
const HC_L={ok:['可再聯絡','gr','條件不合或原因已過，有合適的門市、職缺就能再找'],wait:['暫不聯絡','a','對方現在不方便，到日期會自動回到「可再聯絡」'],never:['不再聯絡','r','評估後不適合，或對方要求不要再聯絡']};
const HC_WAIT=90;
const endAt=c=>c.rejAt||c.timeline.find(x=>/淘汰|歷史人選庫|不通過|婉拒/.test(x.text))?.t||c.review?.decidedAt||c.firstReply||c.contactAt||c.createdAt||0;
function histAuto(c){const now=Date.now();
  if(c.stage==='later'){const l=c.later||{};return l.mgr==='drop'?{cls:'never',why:'主管決定不再追蹤'}:l.date>now?{cls:'wait',until:l.date,why:'約好之後再聯絡'}:{cls:'ok',why:'約定的日期到了'}}
  const r=c.reject||{},t=[r.reason,r.cat,r.hrCat,r.note].filter(Boolean).join(' '),w=(why,n=HC_WAIT)=>{const u=endAt(c)+n*D;return u>now?{cls:'wait',until:u,why}:{cls:'ok',why:why+'，已過 '+n+' 天'}};
  if(/(勿|不要|不用|別)再?(聯絡|聯繫|打|來電|傳)|請勿|拒絕聯絡/.test(t))return {cls:'never',why:'對方要求不要再聯絡'};
  if(/電訪後不推薦|主管未通過|店長未通過|面試未通過/.test(r.reason||''))return {cls:'never',why:r.reason};
  if(/接受其他|其他工作機會|已有工作|找到工作|續留/.test(t))return w('已有工作');
  if(/未報到|錄取後婉拒/.test(r.reason||''))return w(r.reason);
  if(/家庭|個人|無法聯繫|暫不|暫時|目前/.test(t))return w(/無法聯繫/.test(t)?'聯絡不上':'對方暫時不方便');
  return {cls:'ok',why:r.cat||r.hrCat||r.reason||'沒有填原因'}}
function histCls(c){const h=c.hist;if(!h)return {...histAuto(c),auto:true};if(h.cls==='wait'&&h.until&&h.until<=Date.now())return {cls:'ok',why:'約定的日期到了',by:h.by};return {cls:h.cls,until:h.until,why:h.by+' 改的',by:h.by}}
const histAll=()=>S.cands.filter(c=>c.stage==='reject'||c.stage==='later');
/* 重新聯絡：這一輪的紀錄收進 c.past，再從邀約開始 */
function histBack(c){(c.past=c.past||[]).push({at:Date.now(),by:me.name,stage:c.prevStage||'',end:endAt(c),reject:c.reject,later:c.later||null,review:c.review,summary:c.summary,kc:c.kc||null,answers:c.call?.answers||{},callAppt:c.callAppt,interview:c.interview,offer:c.offer,onboard:c.onboard,mg:c.mg||null});
  c.call=Object.assign({},c.call,{answers:{}});c.review=c.summary=c.callAppt=c.interview=c.offer=c.onboard=c.reject=c.later=c.kc=c.mg=c.hist=null;c.slotOffer='';c.endSeen='';c.intent='';c.sentSlotsAt=0;c.cfmAt=0;c.recontact=0;c.rejAt=0;c.reached=['invite'];c.stage='invite';c.prevStage=null;c.status='待聯繫';if(isHR())c.owner=me.id;log(c,'從歷史人選庫重新聯絡')}
const pastBox=c=>(c.past||[]).length?`<details class="zd"><summary><b>前次紀錄</b>（${c.past.length} 次）</summary>${c.past.slice().reverse().map(p=>`<div class="small" style="margin-top:8px"><b>${fmtD(p.end||p.at)} ${esc([p.reject?.reason,p.reject?.cat||p.reject?.hrCat,p.reject?.note].filter(Boolean).join('｜')||'後續聯絡')}</b>${p.summary?`<ul style="margin:4px 0 0;padding-left:18px">${(p.summary.points||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>`).join('')}</details>`:'';
/* 走到哪一步結束 */
const histStep=c=>({invite:'邀約時',phone:'電訪後',interview:'面談後',offer:'錄取後',onboard:'報到後'}[c.prevStage]||'');
function histPage(){const A=histAll(),W=new Map(A.map(c=>[c.id,histCls(c)])),tab=HC_L[view.hc]?view.hc:'ok',tag=view.ftag||'',P=fdParse(view.hq||'');
  const T=A.filter(c=>W.get(c.id).cls===tab),L=T.filter(c=>locHit(c)&&(!tag||expTags(c).includes(tag))&&(!(view.hq||'').trim()||fdMatch(c,P,false))).sort((a,b)=>tab==='wait'?(W.get(a.id).until||9e15)-(W.get(b.id).until||9e15):endAt(b)-endAt(a)),mx=view.hmax||40;
  const row=c=>{const h=W.get(c.id),tg=expTags(c),r=c.reject||{};return `<article class="card fdc"><div class="row"><a href="#cand-${c.id}"><b class="nm">${esc(c.name)}</b></a>${locPick(c)}${tg.map(x=>`<span class="pill o">${x}</span>`).join('')}<span class="sp"></span><span class="small mute">${fmtD(endAt(c))} ${histStep(c)}結束</span></div>
   <p class="small" style="margin:8px 0 0">${c.stage==='later'?'後續聯絡'+(c.later?.tag?'｜'+esc(c.later.tag):'')+(c.later?.note?'｜'+esc(c.later.note):''):esc([r.reason,r.cat||r.hrCat,r.note].filter(Boolean).join('｜')||'沒有填原因')}</p>
   <div class="hcr"><label><span class="small mute">能不能再聯絡</span><select data-hcls="${c.id}">${Object.entries(HC_L).map(([k,[l]])=>`<option value="${k}" ${k===h.cls?'selected':''}>${l}</option>`).join('')}</select></label><span class="small mute">${h.auto?'系統判斷：':''}${esc(h.why)}${h.cls==='wait'&&h.until?`，${fmtD(h.until)} 後可再聯絡`:''}</span><span class="sp"></span>${resumeUrl(c)?resumeLink(c):''}${undoOk(c)?`<button data-a="undoend" data-id="${c.id}">${undoLbl(c)}</button>`:''}<button class="${h.cls==='ok'?'p':''}" data-a="histback" data-id="${c.id}">重新聯絡</button></div></article>`};
  return shell('hist',`<div class="hdr"><h1>歷史人選庫</h1><span class="sp"></span><span class="small mute">${A.length} 位</span></div>
  ${tellCard()}<div class="hct" role="group" aria-label="能不能再聯絡">${Object.entries(HC_L).map(([k,[l,,d]])=>`<button data-a="hctab" data-v="${k}" class="${tab===k?'on':''}" aria-pressed="${tab===k}"><span>${l}</span><b>${A.filter(c=>W.get(c.id).cls===k).length}</b><small>${d}</small></button>`).join('')}</div>
  <div class="fdf" style="margin:12px 0">${locFilter(T)}<select id="f-ftag" aria-label="經歷"><option value="">全部經歷</option>${FD_TAG.map(([l])=>`<option ${l===tag?'selected':''}>${l}</option>`).join('')}</select><input id="f-hq" type="search" placeholder="搜尋履歷、原因，按 Enter" aria-label="在歷史人選庫搜尋" value="${esc(view.hq||'')}">${view.lc||tag||view.hq?'<button class="s" data-a="histclr">清除</button>':''}</div>
  <div class="stack">${L.slice(0,mx).map(row).join('')||'<p class="mute">這個分類沒有符合的人。</p>'}</div>${L.length>mx?'<div class="acts"><button data-a="histmore">再看 40 位</button></div>':''}${failBox()}`)}
document.addEventListener('change',e=>{const t=e.target;if(t.id==='f-hq'){view.hq=t.value.trim();save();render();return}
  const id=t.dataset.hcls;if(!id)return;const c=byId(id);if(!c)return;
  if(t.value!=='wait'){c.hist={cls:t.value,by:me.name,at:Date.now()};log(c,'歷史人選分類：'+HC_L[t.value][0]);save();render();return}
  modal('暫不聯絡｜'+c.name,`<label>什麼時候可以再聯絡<input type="date" name="d" required value="${toLocalDate(Date.now()+HC_WAIT*D)}"></label>`,f=>{if(!f.d){toast('請選日期');return false}c.hist={cls:'wait',until:parseDate(f.d),by:me.name,at:Date.now()};log(c,'歷史人選分類：暫不聯絡，'+f.d+' 後可再聯絡')},'儲存');document.getElementById('dlg').addEventListener('close',()=>render(),{once:true})});
