/* ---------- 歷史人選庫：以「能不能再聯絡」為主分類，系統先分好，實習生與主管可改（存在 c.hist） ---------- */
const HC_L={ok:['可再聯絡','gr','有意願，只是時間還沒到，例如年後才能上班'],never:['不再聯絡','r','對方已拒絕，或評估後不適合']};
/* 對方說「某個時間之後才可以」的說法 */
const HC_TIME=/年後|過年|農曆|春節|明年|下半年|下個?月|[\d一二兩三四五六七八九十]+\s*個月後|[\d一二三四五六七八九十]+\s*月(初|中|底|後|才|再|可|以後|之後)|(畢業|退伍|考試|開刀|生產|搬家|合約到期)(完|以|之)?後|(晚點|過一?陣子|過一?段時間)再|(之後|以後)才/;
const endAt=c=>c.rejAt||c.timeline.find(x=>/淘汰|歷史人選庫|不通過|婉拒/.test(x.text))?.t||c.review?.decidedAt||c.firstReply||c.contactAt||c.createdAt||0;
/* 兩類：時間還沒到的可再聯絡；拒絕或不適合的不再聯絡。拿不準的由人改 */
function histAuto(c){const now=Date.now();
  if(c.stage==='later'){const l=c.later||{};return l.mgr==='drop'?{cls:'never',why:'主管決定不再追蹤'}:{cls:'ok',until:l.date>now?l.date:0,why:l.date>now?'約好之後再聯絡':'約定的日期到了'}}
  const r=c.reject||{},t=[r.reason,r.cat,r.hrCat,r.note].filter(Boolean).join(' ');
  if(/(勿|不要|不用|別)再?(聯絡|聯繫|打|來電|傳)|請勿|拒絕聯絡/.test(t))return {cls:'never',why:'對方要求不要再聯絡'};
  if(/電訪後不推薦|主管未通過|店長未通過|面試未通過|面試未錄取/.test(r.reason||''))return {cls:'never',why:r.reason};
  if(HC_TIME.test(r.note||''))return {cls:'ok',why:'對方說之後才可以'};
  if(/無法聯繫/.test(t))return {cls:'ok',why:'聯絡不上，還沒拒絕'};
  return {cls:'never',why:r.cat||r.hrCat||r.reason||'沒有填原因'}}
function histCls(c){const h=c.hist;if(!h)return {...histAuto(c),auto:true};const w=h.until>Date.now();/* 舊資料的「暫不聯絡」併入可再聯絡 */
  return {cls:h.cls==='never'?'never':'ok',until:w?h.until:0,why:h.until&&!w?'約定的日期到了':h.by+' 改的',by:h.by}}
const histAll=()=>S.cands.filter(c=>c.stage==='reject'||c.stage==='later');
/* 重新聯絡：這一輪的紀錄收進 c.past，再從邀約開始 */
function histBack(c){(c.past=c.past||[]).push({at:Date.now(),by:me.name,stage:c.prevStage||'',end:endAt(c),reject:c.reject,later:c.later||null,review:c.review,summary:c.summary,kc:c.kc||null,answers:c.call?.answers||{},callAppt:c.callAppt,interview:c.interview,offer:c.offer,onboard:c.onboard,mg:c.mg||null});
  c.call=Object.assign({},c.call,{answers:{}});c.review=c.summary=c.callAppt=c.interview=c.offer=c.onboard=c.reject=c.later=c.kc=c.mg=c.hist=null;c.slotOffer='';c.endSeen='';c.intent='';c.sentSlotsAt=0;c.noReply=null;c.cfmAt=0;c.recontact=0;c.rejAt=0;c.reached=['invite'];c.stage='invite';c.prevStage=null;c.status='待聯繫';if(isHR())c.owner=me.id;log(c,'從歷史人選庫重新聯絡')}
const pastBox=c=>(c.past||[]).length?`<details class="zd"><summary><b>前次紀錄</b>（${c.past.length} 次）</summary>${c.past.slice().reverse().map(p=>`<div class="small" style="margin-top:8px"><b>${fmtD(p.end||p.at)} ${esc([p.reject?.reason,p.reject?.cat||p.reject?.hrCat,p.reject?.note].filter(Boolean).join('｜')||'後續聯絡')}</b>${p.summary?`<ul style="margin:4px 0 0;padding-left:18px">${(p.summary.points||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>`).join('')}</details>`:'';
/* 走到哪一步結束 */
const histStep=c=>({invite:'邀約時',phone:'電訪後',interview:'面談後',offer:'錄取後',onboard:'報到後'}[c.prevStage]||'');
function histPage(){const A=histAll(),W=new Map(A.map(c=>[c.id,histCls(c)])),tab=HC_L[view.hc]?view.hc:'ok',tag=view.ftag||'',P=fdParse(view.hq||'');
  const T=A.filter(c=>W.get(c.id).cls===tab),L=T.filter(c=>locHit(c)&&(!tag||expTags(c).includes(tag))&&(!(view.hq||'').trim()||fdMatch(c,P,false))).sort((a,b)=>(W.get(a.id).until||0)-(W.get(b.id).until||0)||endAt(b)-endAt(a)),mx=view.hmax||40;
  const row=c=>{const h=W.get(c.id),tg=expTags(c),r=c.reject||{};return `<article class="card fdc"><div class="row"><a href="#cand-${c.id}"><b class="nm">${esc(c.name)}</b></a>${locPick(c)}${tg.map(x=>`<span class="pill o">${x}</span>`).join('')}<span class="sp"></span><span class="small mute">${fmtD(endAt(c))} ${histStep(c)}結束</span></div>
   <p class="small" style="margin:8px 0 0">${c.stage==='later'?'後續聯絡'+(c.later?.tag?'｜'+esc(c.later.tag):'')+(c.later?.note?'｜'+esc(c.later.note):''):esc([r.reason,r.cat||r.hrCat,r.note].filter(Boolean).join('｜')||'沒有填原因')}</p>
   <div class="hcr"><label><span class="small mute">能不能再聯絡</span><select data-hcls="${c.id}">${Object.entries(HC_L).map(([k,[l]])=>`<option value="${k}" ${k===h.cls?'selected':''}>${l}</option>`).join('')}</select></label><span class="small mute">${h.auto?'系統判斷：':''}${esc(h.why)}${h.until?`，${fmtD(h.until)} 後聯絡`:''}</span><span class="sp"></span>${resumeUrl(c)?resumeLink(c):''}${undoOk(c)?`<button data-a="undoend" data-id="${c.id}">${undoLbl(c)}</button>`:''}<button class="${h.cls==='ok'&&!h.until?'p':''}" data-a="histback" data-id="${c.id}">重新聯絡</button></div></article>`};
  return shell('hist',`<div class="hdr"><h1>歷史人選庫</h1><span class="sp"></span><span class="small mute">${A.length} 位</span></div>
  ${tellCard()}<div class="hct" role="group" aria-label="能不能再聯絡">${Object.entries(HC_L).map(([k,[l,,d]])=>`<button data-a="hctab" data-v="${k}" class="${tab===k?'on':''}" aria-pressed="${tab===k}"><span>${l}</span><b>${A.filter(c=>W.get(c.id).cls===k).length}</b><small>${d}</small></button>`).join('')}</div>
  <div class="fdf" style="margin:12px 0">${locFilter(T)}<select id="f-ftag" aria-label="經歷"><option value="">全部經歷</option>${FD_TAG.map(([l])=>`<option ${l===tag?'selected':''}>${l}</option>`).join('')}</select><input id="f-hq" type="search" placeholder="搜尋履歷、原因，按 Enter" aria-label="在歷史人選庫搜尋" value="${esc(view.hq||'')}">${view.lc||tag||view.hq?'<button class="s" data-a="histclr">清除</button>':''}</div>
  <div class="stack">${L.slice(0,mx).map(row).join('')||'<p class="mute">這個分類沒有符合的人。</p>'}</div>${L.length>mx?'<div class="acts"><button data-a="histmore">再看 40 位</button></div>':''}${failBox()}`)}
document.addEventListener('change',e=>{const t=e.target;if(t.id==='f-hq'){view.hq=t.value.trim();save();render();return}
  const id=t.dataset.hcls;if(!id)return;const c=byId(id);if(!c)return;
  if(t.value==='never'){c.hist={cls:'never',by:me.name,at:Date.now()};log(c,'歷史人選分類：不再聯絡');save();render();return}
  modal('可再聯絡｜'+c.name,'<label>什麼時候可以聯絡（選填）<input type="date" name="d"></label>',f=>{c.hist={cls:'ok',until:f.d?parseDate(f.d):0,by:me.name,at:Date.now()};log(c,'歷史人選分類：可再聯絡'+(f.d?'，'+f.d+' 後':''))},'儲存');document.getElementById('dlg').addEventListener('close',()=>render(),{once:true})});
