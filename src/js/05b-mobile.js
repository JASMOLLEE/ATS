/* ---------- 手機版：底部選單、更多選單、頁籤改下拉、表格改卡片 ---------- */
const mqM=matchMedia('(max-width:900px)'),isM=()=>mqM.matches;
mqM.addEventListener('change',()=>{closeSheet();if(me&&!document.getElementById('dlg')?.open)render()});
const IC={roster:'M4 5h16v15H4zM4 10h16M10 10v10M15 10v10',home:'M3 11 12 4l9 7v9h-6v-6H9v6H3z',phone:'M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z',calls:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',list:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-7 7-7s7 3 7 7M16 4a4 4 0 0 1 0 7M18 14c3 1 4 4 4 7',import:'M12 3v12M7 10l5 5 5-5M4 20h16',pending:'M5 4h14v17H5zM9 3h6v4H9zM9 14l2 2 4-5',review:'M5 4h14v17H5zM9 9h6M9 13h6M9 17h4',find:'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 21 21',confirm:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',result:'M5 4h14v17H5zM8 13l3 3 5-7',more:'M4 7h16M4 12h16M4 17h16'};
const icon=k=>`<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[k]||IC.more}"/></svg>`;
const TABS=()=>LITE?(isMsg()?['home','calls','roster','list']:isHR()?['home','phone','calls','list']:['pending','confirm','result','list']):isMsg()?['home','calls','import','find']:isHR()?['home','phone','calls','find']:['pending','confirm','result','find'];
const TAB_L={roster:'排班',list:'候選人',import:'104 帶入',calls:'電訪',phone:'電訪頁',review:'已完成',confirm:'待確認',result:'面談結果',find:'找人'};
function mobNav(items,active){const T=TABS(),m=Object.fromEntries(items.map(x=>[x[0],x])),rest=items.filter(x=>!T.includes(x[0])),n=rest.reduce((a,x)=>a+(+x[2]||0),0);
  return `<nav class="mtab" aria-label="主選單">${T.filter(k=>m[k]).map(k=>`<a href="#${k}" class="${active===k?'on':''}" ${active===k?'aria-current="page"':''}>${icon(k)}<span>${TAB_L[k]||m[k][1]}</span>${m[k][2]?`<b>${m[k][2]}</b>`:''}</a>`).join('')}<button type="button" data-a="msheet" class="${T.includes(active)?'':'on'}" aria-haspopup="dialog">${icon('more')}<span>更多</span>${n?`<b>${n}</b>`:''}</button></nav>`}
let navItems=[],navActive='',navG=[];
const closeSheet=()=>{const s=document.getElementById('msheet');if(s?.open)s.close()};
function openSheet(){let s=document.getElementById('msheet');if(!s){s=document.createElement('dialog');s.id='msheet';s.setAttribute('aria-label','更多功能');document.body.appendChild(s);s.addEventListener('click',e=>{if(e.target===s||e.target.closest('a,[data-a]:not([data-a=setshift])'))setTimeout(()=>s.close(),0)})}
  const rest=navItems.filter(x=>!TABS().includes(x[0]));
  s.innerHTML=`<div class="shb"><div class="row"><b>${esc(me.name)}｜${ROLE_N[me.role]}</b><span class="sp"></span><button type="button" class="s" data-a="shclose">關閉</button></div>
  ${isHR()?shiftSeg():''}
  ${navG.map(([t,L])=>[t,L.filter(x=>rest.includes(x))]).filter(x=>x[1].length).map(([t,L])=>`${t?`<h3 class="shh">${t}</h3>`:''}<div class="shg">${L.map(([h,l,n])=>`<a href="#${h}" class="${navActive===h?'on':''}">${l}${n?`<b>${n}</b>`:''}</a>`).join('')}</div>`).join('')}
  <div class="shf"><button data-a="backup">備份</button><button data-a="logout">登出</button></div></div>`;
  if(!s.open)s.showModal()}
/* 每次畫面更新後：頁籤多的在手機改成下拉；表格補上欄名，手機以卡片顯示 */
function enhance(){const app=document.getElementById('app');
  app.querySelectorAll('.dtabs,.seg').forEach(g=>{const B=[...g.children].filter(x=>x.tagName==='BUTTON');if(B.length<4||g.previousElementSibling?.classList.contains('msel'))return;const s=document.createElement('select');s.className='msel';s.setAttribute('aria-label','切換頁籤');
    s.innerHTML=B.map((b,i)=>`<option value="${i}" ${b.classList.contains('on')?'selected':''}>${esc(b.textContent.trim())}</option>`).join('');s.addEventListener('change',()=>{B[+s.value].click()});g.before(s);g.classList.add('hasm')});
  app.querySelectorAll('main table').forEach(t=>{if(t.closest('.pc')||t.classList.contains('keep'))return;const H=[...t.querySelectorAll('thead th')].map(x=>x.textContent.trim());if(!H.length)return;const few=H.length<=3;t.classList.add(few?'keep':'rt');if(few)return;
    t.querySelectorAll('tbody tr').forEach(r=>[...r.children].forEach((d,i)=>{if(d.colSpan>1){d.classList.add('full');return}d.dataset.l=H[i]||'';const x=d.textContent.trim();if((!x||x==='—')&&!d.querySelector('input,select,button'))d.classList.add('nil')}))})}
