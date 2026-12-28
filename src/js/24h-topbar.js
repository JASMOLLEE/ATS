/* ---------- 搜尋直接跳到人選、鈴鐺列出待辦與時間：桌機搜尋在左側欄上方、鈴鐺在左下角，手機都在頁首 ---------- */
const tbIco=d=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const TB_Q='M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l5 5',TB_B='M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4';
/* 左側欄收合：只記在這台電腦（view.sc） */
const sideBtn=()=>`<button type="button" class="bell sdb" data-tb="side" aria-expanded="${!view.sc}" aria-label="${view.sc?'展開選單':'收起選單'}" title="${view.sc?'展開選單':'收起選單'}">${tbIco('M4 5h16v14H4zM9 5v14')}</button>`;
const tbHost=()=>document.querySelector(isM()?'.app .top':'.app .side');
/* 不存檔：關掉頁面就清空 */
let tbQ='',tbOpen='',tbI=-1;
const tbLi=(href,l,at,sub)=>`<a href="${href}"><b>${l}</b><time>${at?fmt(at):''}</time>${sub?`<small>${sub}</small>`:''}</a>`;
/* 鈴鐺內容：todo 計入數字；today 是今天的行程，只列出不計數 */
function bellItems(){const now=Date.now(),td=dayStart(now),row=([,,l,c,d,hr,at])=>({href:hr||cHref(c),l:esc(c.name)+'｜'+l,at,sub:d&&d!==fmt(at)?esc(d):''});
  if(isHR()){const {T,trk}=hrTodo();return {todo:T.concat(trk).map(row),today:isMsg()?[]:S.cands.filter(c=>c.callAppt&&!c.callAppt.done&&c.callAppt.hr===me.id&&c.stage!=='reject'&&c.callAppt.at>now&&dayStart(c.callAppt.at)===td).sort((a,b)=>a.callAppt.at-b.callAppt.at).map(c=>({href:'#phone-'+c.id,l:esc(c.name)+'｜電訪',at:c.callAppt.at,sub:''}))}}
  const L=[];
  S.cands.filter(c=>c.review?.state==='pending').sort((a,b)=>a.review.sentAt-b.review.sentAt).forEach(c=>L.push({href:fdLink(c),l:esc(c.name)+(askDone(c)?'｜補問完，待審核':'｜待審核'),at:c.review.sentAt,sub:esc(UN(c.owner))+' 送審'}));
  bellList().forEach(c=>L.push({href:'#confirm',l:esc(c.name)+'｜通過滿 2 天，確認面談日期',at:passAt(c),sub:esc(locTxt(locOf(c)))}));
  resTodo().forEach(c=>L.push({href:'#result-todo',l:esc(c.name)+'｜面談完了，請填結果',at:resT(c),sub:esc(c.interview?.store||'')}));
  return {todo:L,today:S.cands.filter(c=>c.stage==='interview'&&c.interview?.at&&!resDue(c)&&dayStart(c.interview.at)===td).sort((a,b)=>a.interview.at-b.interview.at).map(c=>({href:'#result-soon',l:esc(c.name)+'｜面談',at:c.interview.at,sub:esc(c.interview.store||'')}))}}
const findBtn=()=>isMgr()||isHR()?`<button type="button" class="bell tfo" data-tb="find" aria-label="搜尋人選" title="搜尋人選">${tbIco(TB_Q)}</button>`:'';
function bellBtn(){if(!isMgr()&&!isHR())return '';const {todo,today}=bellItems(),n=todo.length,on=tbOpen==='bell',t=n?`待辦 ${n} 件`:'沒有待辦';
  return `<div class="tbw"><button type="button" class="bell ${n?'on':''}" data-tb="bell" aria-expanded="${on}" aria-label="${t}" title="${t}">${tbIco(TB_B)}${n?`<b>${n>99?'99+':n}</b>`:''}</button>${on?`<div class="tpop" id="tbbell"><h3>待辦事項 ${n}</h3>${todo.map(x=>tbLi(x.href,x.l,x.at,x.sub)).join('')||'<p class="mute">目前沒有待辦</p>'}${today.length?`<h3>${isHR()?'今天稍後的電訪':'今天稍後的面談'}</h3>${today.map(x=>tbLi(x.href,x.l,x.at,x.sub)).join('')}`:''}</div>`:''}</div>`}
function tbRes(){const q=tbQ.trim();if(!q)return '';const P=fdParse(q),R=S.cands.map(c=>[c,fdMatch(c,P)]).filter(x=>x[1]).sort((a,b)=>b[1].sc-a[1].sc||(b[0].contactAt||0)-(a[0].contactAt||0));
  return `<div class="tpop" id="tbres">${R.slice(0,7).map(([c,m])=>{const h=m.hit.find(x=>x[1]!=='基本資料');return `<a href="${fdLink(c)}"><b>${fdMark(c.name,m.hit.map(x=>x[0]))}</b><time>${SL[c.stage]}</time>${h?`<small>${esc(h[1])}：${esc(h[2].slice(Math.max(0,h[3]-10),h[3]+30).replace(/\s+/g,' '))}</small>`:''}</a>`}).join('')||'<p class="mute">找不到符合的人</p>'}${R.length?`<a href="#find" data-tb="all"><b>看全部 ${R.length} 位</b><time></time></a>`:''}</div>`}
const topFind=()=>`<div class="tfd" role="search">${tbIco(TB_Q).replace('width="22" height="22"','width="18" height="18"')}<input id="tbq" type="search" enterkeyhint="search" autocomplete="off" aria-label="搜尋人選" placeholder="${isM()?'搜尋姓名、地區、經歷':'搜尋人選'}" value="${esc(tbQ)}"><button type="button" class="tfx" data-tb="close" aria-label="關閉搜尋">×</button><div id="tbrw">${tbOpen==='find'?tbRes():''}</div></div>`;
const tbDraw=()=>{const w=document.getElementById('tbrw');tbI=-1;if(w)w.innerHTML=tbOpen==='find'?tbRes():''};
function tbBell(){const w=document.querySelector('.tbw');if(!w)return;const t=document.createElement('div');t.innerHTML=bellBtn();w.replaceWith(t.querySelector('.tbw'))}
function tbClose(clear){const was=tbOpen;tbOpen='';if(clear){tbQ='';const i=document.getElementById('tbq');if(i)i.value=''}tbHost()?.classList.remove('fdon');tbDraw();if(was==='bell')tbBell()}
function tbAll(){view.fq=tbQ.trim();view.fmax=30;view.lc=view.fst=view.ftag=view.fany='';document.activeElement?.blur();tbClose(true);save();if(location.hash==='#find')render();else location.hash='find'}
document.addEventListener('input',e=>{if(e.target.id!=='tbq')return;tbQ=e.target.value;tbOpen='find';if(!e.isComposing)tbDraw()});
document.addEventListener('compositionend',e=>{if(e.target.id==='tbq'){tbQ=e.target.value;tbDraw()}});
document.addEventListener('focusin',e=>{if(e.target.id==='tbq'){if(tbOpen==='bell')tbClose();tbOpen='find';tbDraw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tbOpen){const b=tbOpen==='bell';tbClose(true);if(b)document.querySelector('.tbw .bell')?.focus();return}
  if(e.target.id!=='tbq'||e.isComposing||e.keyCode===229)return;const L=[...document.querySelectorAll('#tbres a')];
  if(/^Arrow(Up|Down)$/.test(e.key)&&L.length){e.preventDefault();tbI=(tbI+(e.key==='ArrowDown'?1:-1)+L.length)%L.length;L.forEach((a,i)=>a.classList.toggle('on',i===tbI));L[tbI].scrollIntoView({block:'nearest'})}
  else if(e.key==='Enter'){e.preventDefault();if(L[tbI])L[tbI].click();else if(tbQ.trim())tbAll()}});
document.addEventListener('click',e=>{const t=e.target.closest('[data-tb]'),k=t?.dataset.tb;
  if(k==='bell'){const o=tbOpen==='bell';tbClose();if(!o){tbOpen='bell';tbBell()}return}
  if(k==='side'){tbClose();view.sc=!view.sc;try{localStorage.setItem(VKEY,JSON.stringify(view))}catch(x){}document.querySelector('.app .side').classList.toggle('sc',view.sc);const l=view.sc?'展開選單':'收起選單';t.setAttribute('aria-expanded',!view.sc);t.setAttribute('aria-label',l);t.title=l;return}
  if(k==='find'){tbClose();tbHost().classList.add('fdon');document.getElementById('tbq').focus();return}
  if(k==='close')return tbClose(true);
  if(k==='all'){e.preventDefault();return tbAll()}
  if(e.target.closest('.tpop a')){document.activeElement?.blur();return tbClose(true)}
  if(tbOpen&&!e.target.closest('.tpop,.tfd'))tbClose()});
