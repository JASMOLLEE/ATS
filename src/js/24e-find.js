/* ---------- 找人：搜尋履歷、104 對話、電訪、背景（每個角色都能用） ---------- */
/* 相近詞：打其中一個，其他的也會找到，但排在後面 */
const FD_SYN=[['業務','銷售','直銷','推銷','房仲','保險','理專','電銷','sales'],['門市','店員','零售','賣場','專櫃','櫃檯','櫃台','收銀','店長'],['五金','工具','修繕','水電','建材','油漆','特力屋','工班'],['居家','裝潢','裝修','室內設計','系統櫃','系統家具','廚具','家具','木工','寢具'],['客服','服務業','餐飲','飯店','接待'],['外勤','到府','跑外','送貨','司機','外送'],['DIY','組裝','手作']];
const FD_TAG=[['業務銷售',FD_SYN[0]],['門市零售',FD_SYN[1]],['五金修繕',FD_SYN[2]],['居家裝潢',FD_SYN[3]],['服務餐飲',FD_SYN[4]],['外勤到府',FD_SYN[5]]];
const FD_STOP=/聯絡過的?|聯繫過的?|有聯絡的?|電訪過的?|曾經|曾做過|做過|待過|有過|相關|經驗|經歷|背景|人選|候選人|應徵者|想找|幫我找|找|的人|住在|在(?=.{2}[市縣])|[的有過]/g;
/* 只看候選人自己的內容，不把我方在 104 傳的制式訊息算進去 */
const fdTheirs=c=>(c.msgHist||[]).map(h=>String(h.text||'').split('\n').filter(l=>!/^我方：/.test(l)).join('\n')).join('\n');
const fdSrc=c=>[['履歷',c.resumeText],['背景',[c.ta&&c.ta.replace(/^\d /,''),c.bg,c.pre].filter(Boolean).join('｜')],['電訪',Object.values(c.call?.answers||{}).map(a=>a.text).concat(c.summary?.points||[],(c.call?.rec?.items||[]).map(x=>x.t)).filter(Boolean).join('｜')],['圖卡',c.kc?Object.values(c.kc.v||{}).concat(c.kc.pros||[],c.kc.cons||[],c.kc.memo||'').filter(Boolean).join('｜'):''],['104 對話',fdTheirs(c)],['前次紀錄',(c.past||[]).flatMap(p=>Object.values(p.answers||{}).map(a=>a.text).concat(p.summary?.points||[],p.reject?.note||'')).filter(Boolean).join('｜')],['備註',[c.note,c.status,c.reject&&[c.reject.reason,c.reject.cat,c.reject.hrCat,c.reject.note].filter(Boolean).join(' '),c.later?.note,c.later?.tag].filter(Boolean).join('｜')],['基本資料',[c.name,c.phone,c.id104,c.region,locTxt(locOf(c)),c.jobType].filter(Boolean).join('｜')]].filter(x=>x[1]).map(([l,t])=>[l,String(t)]);
/* 經歷標籤：避開「沒有○○經驗」 */
const expTags=c=>{const t=fdSrc(c).filter(x=>/履歷|背景|電訪/.test(x[0])).map(x=>x[1]).join('｜').replace(/(沒有|無|沒做過|未曾)[^，。；｜\n]{0,12}/g,'');return FD_TAG.filter(([,w])=>w.some(x=>t.toLowerCase().includes(x.toLowerCase()))).map(x=>x[0])};
function fdParse(q){let s=tw2(String(q||'')).trim();const cs=[];
  for(const n of COUNTIES){const a=tw2(n),b=a.slice(0,2),re=/^(新竹|嘉義)/.test(a)?null:b;if(s.includes(a)){cs.push(n);s=s.split(a).join(' ')}else if(re&&s.includes(re)&&!new RegExp(re+'店').test(s)){cs.push(n);s=s.split(re).join(' ')}}
  for(const p of ['新竹','嘉義'])if(s.includes(p)&&!s.includes(p+'店')){COUNTIES.filter(n=>n.startsWith(p)).forEach(n=>cs.push(n));s=s.split(p).join(' ')}
  s=s.replace(FD_STOP,' ');const W=[],KW=FD_SYN.flat().sort((a,b)=>b.length-a.length);
  for(let tk of s.split(/[\s,，、;；/／+＋]+/).filter(Boolean)){const lo=tk.toLowerCase(),hit=[];let rest=lo;for(const k of KW)if(rest.includes(k.toLowerCase())){hit.push(k);rest=rest.split(k.toLowerCase()).join(' ')}
    rest=rest.replace(/[和跟或與]/g,' ').trim();if(hit.length&&!rest)W.push(...hit);else W.push(tk)}
  return {cs:[...new Set(cs)],ws:[...new Set(W)].slice(0,8)}}
const fdSyn=w=>{const g=FD_SYN.filter(L=>L.some(x=>x.toLowerCase()===w.toLowerCase())).flat();return [...new Set(g)].filter(x=>x.toLowerCase()!==w.toLowerCase())};
const fdCnty=c=>[...new Set([locOf(c).county,twCounty(c.region),cntyOk(c.call?.answers?.q11?.text)].filter(Boolean))];
function fdMatch(c,P,any){if(P.cs.length&&!fdCnty(c).some(k=>P.cs.includes(k)))return null;if(!P.ws.length)return {sc:0,hit:[]};
  const src=fdSrc(c).map(([l,t])=>[l,t,t.toLowerCase()]),W={履歷:5,背景:4,電訪:4,圖卡:3,'104 對話':2,備註:2,前次紀錄:3,基本資料:4};let sc=0,n=0;const hit=[];
  const look=w=>{const x=tw2(w).toLowerCase();for(const [l,t,lo] of src){const i=tw2(lo).indexOf(x);if(i>=0)return [l,t,i,w.length]}return null};
  for(const w of P.ws){const e=look(w);if(e){sc+=W[e[0]]*3;n++;hit.push([w,...e]);continue}for(const s of fdSyn(w)){const k=look(s);if(k){sc+=W[k[0]];n++;hit.push([s,...k]);break}}}
  return n&&(any||n===P.ws.length)?{sc:sc+n*10,hit}:null}
const fdMark=(t,ws)=>{let h=esc(t);for(const w of [...new Set(ws)]){const x=esc(w);if(x)h=h.replace(new RegExp('('+x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![^<]*>)','gi'),'<mark>$1</mark>')}return h};
const fdSnip=([w,l,t,i,n],ws)=>{const a=Math.max(0,i-22),b=Math.min(t.length,i+n+38);return `<li><span class="small mute">${l}</span> ${a?'…':''}${fdMark(t.slice(a,b).replace(/\n+/g,' ／ '),ws)}${b<t.length?'…':''}</li>`};
const fdLink=c=>isDir()||isAdm()?'':`#${isMgr()&&c.review&&c.summary?'card':'cand'}-${c.id}`;
/* 快速篩選：點了開、再點關，可以同時開好幾個。條件都從已有的資料判斷 */
const FD_Q=[['re','可再聯絡',c=>(c.stage==='reject'||c.stage==='later')&&histCls(c).cls==='ok'],
  ['fit','匹配度 80 以上',c=>!!c.summary&&fitOf(c)>=80],
  ['field','可外勤',c=>kcHas(c)&&kcOf(c).m.field==='yes'],
  ['shift','可輪班',c=>kcHas(c)&&kcOf(c).m.shift==='yes'],
  ['car','有交通工具',c=>kcHas(c)&&kcOf(c).m.car==='yes'],
  ['soon','兩週內可到職',c=>{const t=pcAns(c,'q14');return /隨時|馬上|立即|立刻|待業|下週|下周|明天|[一1兩二2]\s*[週周]|[17]\s*天|14\s*天/.test(t)&&!/下個月|個月|不/.test(t)}],
  ['idle','3 天沒動作',c=>idleDays(c)>=IDLE_D]];
const fdQOn=()=>(view.fqk||'').split(',').filter(Boolean);
const fdQHit=c=>fdQOn().every(k=>FD_Q.find(x=>x[0]===k)?.[2](c)??true);
const fdEnd=c=>c.stage==='reject'||c.stage==='later';
const FD_ST=[['','全部狀態'],['act','進行中'],['ok','可再聯絡'],['no','不再聯絡']],fdSt=(c,st)=>!st||(st==='act'?!fdEnd(c):fdEnd(c)&&(st==='hist'||(histCls(c).cls==='ok')===(st==='ok')));
/* 打的就是姓名或電話時一定找得到，不管快速條件與篩選開了什麼 */
const fdWho=(c,q)=>{const s=q.replace(/\s/g,'').toLowerCase(),d=s.replace(/-/g,'');return s.length>1&&String(c.name||'').replace(/\s/g,'').toLowerCase().includes(s)||/^\d{4,}$/.test(d)&&String(c.phone||'').replace(/\D/g,'').includes(d)};
function findRes(){const q=view.fq||'',P=fdParse(q),any=!!view.fany,st=view.fst||'',tag=view.ftag||'';const who=S.cands.filter(c=>fdWho(c,q)),W=new Set(who),L=S.cands.filter(c=>!W.has(c)&&fdSt(c,st)&&(!tag||expTags(c).includes(tag))&&locHit(c)&&fdQHit(c));
  const R=who.map(c=>[c,{sc:1e6,hit:[[q.trim(),'基本資料',c.name,Math.max(0,c.name.indexOf(q.trim())),q.trim().length]]}]).concat(L.map(c=>[c,fdMatch(c,P,any)])).filter(x=>x[1]).sort((a,b)=>b[1].sc-a[1].sc||(b[0].contactAt||0)-(a[0].contactAt||0)),flt=!!(st||tag||view.lc||fdQOn().length),more=flt&&!R.length&&q.trim()?S.cands.filter(c=>fdMatch(c,P,any)).length:0,mx=view.fmax||30;
  const why=[P.cs.length?'地區 '+P.cs.map(tw2).join('、'):'',P.ws.length?'關鍵字 '+P.ws.join(any?' 或 ':' ＋ '):''].filter(Boolean).join('｜');
  const card=([c,m])=>{const u=fdLink(c),ws=m.hit.map(x=>x[0]),tg=expTags(c),h=c.stage==='reject'||c.stage==='later'?histCls(c):null,d=kcOf(c);
    return `<article class="card fdc"><div class="row">${u?`<a href="${u}"><b class="nm">${fdMark(c.name,ws)}</b></a>`:`<b class="nm">${fdMark(c.name,ws)}</b>`}${locTag(c,false)}<span class="pill">${SL[c.stage]}</span>${h?`<span class="pill ${HC_L[h.cls][1]}">${HC_L[h.cls][0]}</span>`:''}${tg.map(x=>`<span class="pill o">${x}</span>`).join('')}<span class="sp"></span><span class="small mute">${fmtD(c.contactAt)} 聯繫｜${esc(UN(c.owner))}</span></div>
    ${m.hit.length?`<ul class="fdh">${m.hit.filter((x,i,A)=>A.findIndex(y=>y[1]===x[1]&&Math.abs(y[3]-x[3])<30)===i).slice(0,3).map(x=>fdSnip(x,ws)).join('')}</ul>`:c.bg||c.resumeText?`<p class="small mute" style="margin:6px 0 0">${esc(String(c.bg||c.resumeText).slice(0,70))}</p>`:''}
    ${u?'':`<details class="zd"><summary>看內容</summary><p class="small" style="margin:6px 0">電話 ${esc(c.phone||'未填')}｜${esc(stTxt(c))}${c.summary?`｜匹配度 ${fitOf(c)}`:''}</p>${c.summary?`<ul class="small" style="margin:0;padding-left:18px">${d.pros.map(x=>`<li>推薦：${esc(x)}</li>`).join('')}${d.cons.map(x=>`<li>疑慮：${esc(x)}</li>`).join('')}</ul>`:''}${c.resumeText?`<div class="rst">${esc(c.resumeText)}</div>`:''}</details>`}</article>`};
  return `<p class="small mute" role="status" style="margin:0 0 10px">找到 <b>${R.length}</b> 位${why?`｜${esc(why)}`:''}${P.ws.length>1&&!any&&!R.length?'。沒有人全部符合，可改成「符合任一個」。':''}</p>${more?`<p style="margin:0 0 10px">不套用上面的條件有 ${more} 位。<button class="s" data-a="fdnof">清除條件，只用關鍵字找</button></p>`:''}<div class="stack">${R.slice(0,mx).map(card).join('')}</div>${R.length>mx?`<div class="acts"><button data-a="fdmore">再看 30 位</button></div>`:''}`}
function findPage(){const v=(k,L)=>L.map(([a,l])=>`<option value="${a}" ${(view[k]||'')===a?'selected':''}>${l}</option>`).join('');
  return shell('find',`<div class="hdr"><h1>找人</h1></div>
  <section class="card"><input id="f-fq" type="search" enterkeyhint="search" aria-label="搜尋人選" placeholder="姓名、電話、地區、經歷" value="${esc(view.fq||'')}" autocomplete="off">
  <div class="fdx">${FD_Q.map(([k,l,f])=>{const on=fdQOn().includes(k);return `<button class="s ${on?'p':''}" data-a="fdq" data-v="${k}" aria-pressed="${on}">${l} ${S.cands.filter(f).length}</button>`}).join('')}</div>
  <div class="fdf">${locFilter(S.cands)}<select id="f-fst" aria-label="狀態">${v('fst',FD_ST)}</select><select id="f-ftag" aria-label="經歷">${v('ftag',[['','全部經歷']].concat(FD_TAG.map(x=>[x[0],x[0]])))}</select><select id="f-fany" aria-label="多個關鍵字">${v('fany',[['','每個關鍵字都要符合'],['1','符合任一個']])}</select>${view.lc||view.fst||view.ftag||view.fany||view.fq||view.fqk?'<button class="s" data-a="fdclr">清除</button>':''}</div></section>
  <div id="fres" style="margin-top:14px">${findRes()}</div>`)}
/* 只更新結果區，輸入法選字時不會被打斷 */
document.addEventListener('input',e=>{if(e.target.id!=='f-fq')return;view.fq=e.target.value;view.fmax=30;if(e.isComposing)return;const r=document.getElementById('fres');if(r)r.innerHTML=findRes()});
document.addEventListener('compositionend',e=>{if(e.target.id==='f-fq'){view.fq=e.target.value;const r=document.getElementById('fres');if(r)r.innerHTML=findRes()}});
document.addEventListener('change',e=>{const k={'f-fst':'fst','f-ftag':'ftag','f-fany':'fany'}[e.target.id];if(k){view[k]=e.target.value;view.fmax=30;save();render()}});
