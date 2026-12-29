/* 重畫時，同一頁使用者展開或收起的區塊維持原樣 */
let detHash='';
const detMap=()=>{const n={};return [...document.querySelectorAll('main details:not([id])')].map(d=>{const t=(d.querySelector('summary')?.textContent||'').replace(/[\d（(].*$/s,'').trim();n[t]=(n[t]||0)+1;return [t+'#'+n[t],d]})};
function render(){if(/^#offer=/.test(location.hash))return;const app=document.getElementById('app');
  if(!me){app.innerHTML=login();return}
  if(CHK){app.innerHTML=chkPage();return}
  let h=location.hash.slice(1)||'home';{const m=/^(?:result-(todo|soon|done)|calendar)$/.exec(h);if(m){if(m[1])view.rst=m[1];h='result';history.replaceState(null,'','#result')}}/* 舊的面試行事曆網址也導到面談結果 */if(h==='mlog'){h='hist';history.replaceState(null,'','#hist')}/* 「不通過」已併入歷史人選庫 */const route=h.split('-')[0];
  const allow=isAdm()?['admin']:isDir()?['dash']:isMgr()?['pending','confirm','result','review','calls','list','cand','card','msgs','roster','log','logins',...(isAdm()?['admin']:[])]:isMsg()?['home','helper','calls','sent','roster','list','cand']:isMgr()?['review','list','cand']:['home','list','calls','roster','phone','cand'];
  if(isMsg()&&ASK_ON)allow.push('ask');allow.push('region','find','analysis');if(isHR()||isMgr())allow.push('hist','trash','confirm','rubric');if(isHR())allow.push('perf');if(isHR())allow.push('import','tools','script');
  if(!allow.includes(route)){h=land();history.replaceState(null,'','#'+h)}
  let html;
  if(h.startsWith('cand-'))html=detail(h.slice(5));
  else if(h==='list')html=list();
  else if(h==='sent'&&isMsg())html=sent();
  else if(h==='roster'&&(isHR()||isMgr()))html=roster();
  else if(h==='calls'&&(isHR()||isMgr()))html=calls();
  else if(h.startsWith('phone')&&isHR()&&!isMsg())html=phonePage(h.slice(6));
  else if((h==='perf'||h.startsWith('perf-'))&&isHR())html=perfPage(h);
  else if(h==='ask')html=askPage();
  else if(h==='find')html=findPage();
  else if(h==='analysis')html=analysisPage();
  else if(h==='hist')html=histPage();
  else if(h==='trash')html=trashPage();
  else if(h==='confirm')html=confirmPage();
  else if(h==='result'&&isMgr())html=resultPage();
  else if(h==='review')html=review();
  else if(h==='import'&&isHR())html=importPage();
  else if(route==='card'&&isMgr())html=cardPage();
  else if(route==='region')html=regionPage();
  else if(h==='script'&&isHR())html=scriptPage();
  else if(h==='tools'&&isHR())html=importPage(true);
  else if(h==='helper'&&isMsg())html=helperPage();
  else if(h==='dash'&&isDir())html=dash();
  else if(h==='pending'&&isMgr())html=pendingPage();
  else if(h==='log'&&isMgr())html=logPage();
  else if(h==='logins'&&isMgr())html=shell('logins',`<div class="hdr"><h1>登入紀錄</h1></div><section class="card">${loginPane()}</section>`);
  else if(h==='admin'&&isAdm())html=adminPage();
  else if(h==='msgs'&&isMgr())html=msgsPage();
  else if(h==='rubric'&&(isMgr()||isHR()))html=rubricPage();
  else html=isHR()?homeX():home();
  const det=detHash===location.hash?new Map(detMap().map(([k,d])=>[k,d.open])):null;detHash=location.hash;
  const nt=document.querySelector('.side nav')?.scrollTop||0;app.innerHTML=html;{/* 選單比畫面高時，重畫後留在原位，並確保目前頁面看得到 */const n=document.querySelector('.side nav');if(n&&!isM()){n.scrollTop=nt;const o=n.querySelector('a.on');if(o){const r=o.getBoundingClientRect(),q=n.getBoundingClientRect();if(r.bottom>q.bottom)n.scrollTop+=r.bottom-q.bottom+8;else if(r.top<q.top)n.scrollTop-=q.top-r.top+8}}}if(det)detMap().forEach(([k,d])=>{if(det.has(k))d.open=det.get(k)});enhance();roApply();
  const set=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v};
  set('f-scope',view.scope);set('f-ch',view.ch);set('f-type',view.type);set('f-src',view.src||'');cbInit();}
addEventListener('hashchange',()=>{closeSheet();render();scrollTo(0,0)});

