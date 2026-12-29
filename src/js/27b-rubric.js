/* ---------- 評分標準：主管可改配分、判斷條件、比重與評級門檻；存在 app_kv 的 rubric ---------- */
/* [代號, 項目, 預設配分, 怎樣算符合] */
const RB_PH=[['exp','業務銷售／服務消費者經驗',20,'曾直接面對一般消費者，了解需求並建議商品或方案，打工、兼職也算'],
  ['drive','業績企圖心',15,'能接受業績目標與獎金制，或說得出過去的達成狀況'],
  ['field','可否外勤、體力負荷',15,'本人表示可以跑外勤、搬東西或長時間移動'],
  ['shift','可否配合輪班',15,'可以配合輪班與平假日上班'],
  ['mode','工作型態經驗',10,'做過外勤、到府服務、業績制或輪班的工作'],
  ['car','自備交通工具',10,'有機車或汽車可以用來跑外勤'],
  ['talk','溝通能力順暢',5,'表達清楚，回答有對到問題'],
  ['heart','服務熱忱',5,'說得出主動幫助客人或處理客訴的具體例子'],
  ['diy','DIY 經驗',5,'自己做過修繕、組裝家具或居家設計']];
const RB_RS=[['exp','面對客人、銷售或商品介紹經驗',40,'履歷寫到門市、專櫃、業務、客服等直接面對客人的工作'],
  ['mode','外勤到府、業績制或輪班經驗',25,'履歷寫到外勤、到府、業績目標或輪班'],
  ['diy','居家修繕、裝修、施工或相關商品背景',20,'履歷寫到修繕、裝潢、水電、五金、家具或居家商品'],
  ['care','處理客人問題或客訴的具體例子',15,'履歷寫到處理客訴或替客人解決問題的事例']];
const rbMap=(L,i)=>Object.fromEntries(L.map(x=>[x[0],x[i]]));
const RB_DEF={ph:rbMap(RB_PH,2),rs:rbMap(RB_RS,2),pt:rbMap(RB_PH,3),rt:rbMap(RB_RS,3),ask:50,rw:30,a:80,b:65};
const rbClone=x=>JSON.parse(JSON.stringify(x));
let rbC=[null,RB_DEF];
const rb=()=>{const r=S.rubric;if(!r?.at)return RB_DEF;if(rbC[0]!==r)rbC=[r,{...RB_DEF,...r,ph:{...RB_DEF.ph,...r.ph},rs:{...RB_DEF.rs,...r.rs},pt:{...RB_DEF.pt,...r.pt},rt:{...RB_DEF.rt,...r.rt}}];return rbC[1]};
const rbR=R=>R&&R.ph?R:rb();
const rbPt=(m,w,R)=>m==='yes'?w:m==='no'||m==='none'?0:w*R.ask/100;
const rbN=n=>+n.toFixed(1);
const rbScr=(L,R)=>L.every(x=>x.m==='ask')?null:Math.round(L.reduce((a,x)=>a+rbPt(x.m,R.rs[x.k]??x.w,R),0));
/* 正在改、還沒存的內容；別人存資料造成重畫時不會不見 */
let rbD=null;
const rbSum=o=>Object.values(o).reduce((a,n)=>a+n,0);
const rbErr=d=>{const n=[...Object.values(d.ph),...Object.values(d.rs),d.ask,d.rw,d.a,d.b];
  return n.some(x=>!Number.isInteger(x)||x<0||x>100)?'分數請填 0 到 100 的整數':rbSum(d.ph)!==100?`電訪配分合計要剛好 100，現在是 ${rbSum(d.ph)}`:rbSum(d.rs)!==100?`履歷配分合計要剛好 100，現在是 ${rbSum(d.rs)}`:d.a<=d.b?'A 級門檻要高於 B 級':[...Object.values(d.pt),...Object.values(d.rt)].some(x=>!x.trim())?'「怎樣算符合」不能留空':''};
const rbKeep=({ph,rs,pt,rt,ask,rw,a,b})=>({ph,rs,pt,rt,ask,rw,a,b});
const rbSame=(x,y)=>['ask','rw','a','b'].every(k=>x[k]===y[k])&&['ph','rs','pt','rt'].every(g=>Object.keys(RB_DEF[g]).every(k=>x[g][k]===y[g][k]));
function rbFoot(){const d=rbD,o=rb();if(!d||rbSame(d,o))return '<p class="small mute" style="margin:0">改了上面的內容，這裡會先列出哪些人的分數會變，再決定要不要儲存。</p>';
  const er=rbErr(d);if(er)return `<p role="alert" style="margin:0;color:var(--ald)"><b>${er}</b></p><div class="acts"><button data-a="rbundo">放棄修改</button></div>`;
  const L=S.cands.filter(c=>c.summary&&rvSt(c.review)==='pending').map(c=>({c,f0:fitOf(c),f1:fitOf(c,d),g0:grade(c),g1:grade(c,d)})),ch=L.filter(x=>x.f0!==x.f1||x.g0!==x.g1);
  const old=L.filter(x=>!phRub(x.c)).length,tx=['pt','rt'].some(g=>Object.keys(d[g]).some(k=>d[g][k]!==o[g][k]));
  return `<b>待審核 ${L.length} 人，${ch.length?ch.length+' 人的分數或評級會變':'分數都不變'}</b>${ch.length?`<ul class="todo">${ch.slice(0,12).map(x=>`<li><b>${esc(x.c.name)}</b><span>${x.f0} → <b>${x.f1}</b></span><span class="small mute">${x.g0===x.g1?'評級 '+x.g1+' 不變':`評級 ${x.g0} → ${x.g1}`}</span></li>`).join('')}</ul>${ch.length>12?`<p class="small mute">另外還有 ${ch.length-12} 人</p>`:''}`:''}${old?`<p class="small mute" style="margin:8px 0 0">其中 ${old} 人的電訪分數是舊資料，沒有逐項判斷，不受電訪配分影響。在他的頁面整理圖卡後就會改成逐項計分。</p>`:''}${tx?'<p class="small" style="margin:8px 0 0">改過的「怎樣算符合」只用在之後的 AI 判斷。已判斷過的人不會自動重判，要在他的頁面重新整理圖卡或重新預審。</p>':''}<div class="acts"><button class="p" data-a="rbsave">儲存</button><button data-a="rbundo">放棄修改</button></div>`}
function rubricPage(){const ed=isMgr(),d=ed&&rbD||rb(),r=S.rubric||{},tab=['rs','cal'].includes(view.rbt)?view.rbt:'ph';
  const num=(g,k,v,l)=>ed?`<input type="number" inputmode="numeric" min="0" max="100" step="1" data-rb="${g}" data-k="${k}" value="${Number.isFinite(v)?v:''}" aria-label="${l}">`:`<b>${v}</b>`;
  const sec=(t,sub,L,g,x)=>`<section class="card"><div class="row"><h2>${t}</h2><span class="sp"></span><span class="pill" data-rbs="${g}">合計 ${rbSum(d[g])}／100</span></div><p class="small mute" style="margin:4px 0 0">${sub}</p><ul class="rbl">${L.map(([k,n])=>`<li><b>${n}</b><span>${ed?`<textarea rows="2" maxlength="200" data-rb="${x}" data-k="${k}" aria-label="${n}：怎樣算符合">${esc(d[x][k])}</textarea>`:esc(d[x][k])}</span><span class="rbn">${num(g,k,d[g][k],n+'配分')} 分</span></li>`).join('')}</ul></section>`;
  const one=(k,l,s,u)=>`<li><b>${l}</b><span class="small mute">${s}</span><span class="rbn">${num('',k,d[k],l)} ${u}</span></li>`;
  return shell('rubric',`<div class="hdr"><h1>評分標準</h1><span class="sp"></span><span class="small mute">${r.at?`${esc(r.by||'')} 於 ${fmt(r.at)} 調整`:'目前是預設值'}</span></div>
  <p style="margin:0 0 14px">${ed?'改了會重算所有人的分數，審核決定不變。年齡、性別、婚育、健康不能當條件。':'配分由主管調整。'}</p>
  <div class="seg" role="group" aria-label="評分項目" style="margin-bottom:14px">${[['ph','電訪分數',100-d.rw],['rs','履歷分數',d.rw],['cal','計算方式']].map(([k,l,w])=>`<button data-a="rbtab" data-v="${k}" class="${tab===k?'on':''}" aria-pressed="${tab===k}">${l}${w!==undefined&&Number.isFinite(w)?`（占 ${w}%）`:''}</button>`).join('')}</div>
  <div class="stack">${tab!=='ph'?'':sec('電訪分數','依電訪紀錄與電訪回答判斷',RB_PH,'ph','pt')}${tab!=='rs'?'':sec('履歷分數','依履歷內容判斷，要找得到原句才算',RB_RS,'rs','rt')}
  ${tab!=='cal'?'':`<section class="card"><h2>計算方式</h2><ul class="rbl">${one('ask','待確認給分','符合拿滿分、不符 0 分；有提到但說不清楚的拿這個比例。電訪沒提到一律 0 分，而且不能送審','%')}${one('rw','履歷占匹配度',`其餘是電訪分數；沒有履歷分數的人只看電訪`,'%')}${one('a','A 級門檻','匹配度達到這個分數，且初判不是「不推薦」','分')}${one('b','B 級門檻','低於這個分數是 C','分')}</ul></section>`}
  ${ed?`<section class="card" id="rbfoot" aria-live="polite">${rbFoot()}</section>`:''}
  ${(r.log||[]).length?`<section class="card"><h2>調整紀錄</h2><ul class="todo">${r.log.map(x=>`<li><span class="small mute nw">${fmt(x.at)} ${esc(x.by)}</span><span>${esc(x.t)}</span></li>`).join('')}</ul></section>`:''}
  ${ed?'<p style="margin:0"><button data-a="rbdef">填回預設值</button></p>':''}</div>`)}
document.addEventListener('input',e=>{const t=e.target,g=t.dataset?.rb;if(g===undefined||!isMgr())return;const k=t.dataset.k;rbD=rbD||rbClone(rbKeep(rb()));
  if(g==='pt'||g==='rt')rbD[g][k]=t.value;else{const v=t.value.trim()===''?NaN:+t.value;if(g)rbD[g][k]=v;else rbD[k]=v}
  if(g==='ph'||g==='rs'){const p=document.querySelector(`[data-rbs="${g}"]`),n=rbSum(rbD[g]);if(p){p.textContent=`合計 ${Number.isFinite(n)?n:'—'}／100`;p.classList.toggle('r',n!==100)}}
  const f=document.getElementById('rbfoot');if(f)f.innerHTML=rbFoot()});
function rbSave(){if(!isMgr()||!rbD)return;const d=rbKeep(rbD),o=rb(),er=rbErr(d);if(er)return toast(er);const T=[];
  for(const [g,L,h] of [['ph',RB_PH,'電訪'],['rs',RB_RS,'履歷']])L.forEach(([k,n])=>{if(d[g][k]!==o[g][k])T.push(`${h}「${n}」${o[g][k]} → ${d[g][k]} 分`)});
  for(const [k,n] of [['ask','待確認給分'],['rw','履歷占比'],['a','A 級門檻'],['b','B 級門檻']])if(d[k]!==o[k])T.push(`${n} ${o[k]} → ${d[k]}`);
  for(const [g,L,h] of [['pt',RB_PH,'電訪'],['rt',RB_RS,'履歷']])L.forEach(([k,n])=>{d[g][k]=d[g][k].trim();if(d[g][k]!==o[g][k])T.push(`${h}「${n}」的符合條件`)});
  if(!T.length){rbD=null;return render()}
  const at=Date.now();S.rubric={...d,at,by:me.name,log:[{at,by:me.name,t:T.join('；')},...(S.rubric?.log||[])].slice(0,20)};rbD=null;save();render();toast('評分標準已儲存，分數已重算')}
