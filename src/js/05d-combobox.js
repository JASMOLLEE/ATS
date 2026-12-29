/* ---------- 可打字的下拉：select 畫好後換成輸入框＋清單，選了再回寫 select 並觸發 change ---------- */
/* 選項 5 個以上（含彈出視窗裡的）自動套用；CBX 是一定要套用的。不套用：手機頁籤、看板「移到」，或加 data-nocb。option 加 data-zero＝平常不列、打字才找得到 */
const CBX=['f-lc','f-ls','f-scope','f-ch','f-type','f-src','f-fst','f-ftag','f-fany','f-lwho','f-rgsel'],CB_NO='.msel,.kmv,.cbs,[data-nocb],[multiple]',CB_MIN=5;
const cbTxt=o=>o.textContent.replace(/（[^）]*）$/,'').trim();
let cbN=0,cbMute=false;
/* 第一個選項是「全部…」「請選…」時當成提示字，其他情況顯示選到的文字 */
const cbHint=s=>s.options[0]&&(CBX.includes(s.id)||s.options[0].value===''),cbCur=s=>{const i=s.selectedIndex;return i<0||i===0&&cbHint(s)?'':CBX.includes(s.id)?cbTxt(s.options[i]):s.options[i].textContent.trim()};
const cbWant=s=>CBX.includes(s.id)||s.id==='f-who'||s.dataset.gst!==undefined||s.options.length>=CB_MIN;
function cbInit(){document.querySelectorAll('#app select,#dlg select').forEach(s=>{if(s.matches(CB_NO)||s.style.display==='none'||!cbWant(s))return;
  if(!s.id)s.id='cb'+(++cbN);const own=CBX.includes(s.id),O=[...s.options],lab=s.getAttribute('aria-label')||s.closest('label')?.firstChild?.textContent.trim()||(O[0]?cbTxt(O[0]):'選單'),w=document.createElement('span');w.className='cbx';
  if(own){const len=Math.max(...O.filter(o=>!('zero' in o.dataset)).map(o=>[...cbTxt(o)].reduce((a,c)=>a+(c<'\u2000'?.6:1),0)));w.style.width=Math.min(230,Math.max(120,len*16+50))+'px'}
  else{const r=s.offsetWidth,p=s.parentElement.clientWidth,st=getComputedStyle(s);if(st.flexGrow>0)w.style.flex=st.flex;else w.style.width=!r||r>p*.85||s.closest('.geo')?'100%':Math.max(120,r+14)+'px'}
  w.innerHTML=`<input id="${s.id}q" type="text" role="combobox" aria-expanded="false" aria-controls="${s.id}l" aria-autocomplete="list" aria-label="${esc(lab)}，可輸入" autocomplete="off" enterkeyhint="done" data-cb="${s.id}"><ul id="${s.id}l" role="listbox" aria-label="${esc(lab)}" hidden></ul>`;
  if(s.classList.contains('lpk'))w.classList.add('lpb');s.classList.add('cbs');s.tabIndex=-1;s.setAttribute('aria-hidden','true');s.after(w)});cbSync()}
/* select 的選項或值被程式改掉時，輸入框跟著更新 */
function cbSync(){document.querySelectorAll('[data-cb]').forEach(i=>{const s=cbSel(i);if(!s)return;const v=cbCur(s),h=cbHint(s)?cbTxt(s.options[0]):'請選擇';if(i.placeholder!==h)i.placeholder=h;if(i.disabled!==s.disabled)i.disabled=s.disabled;if(i.dataset.cur!==v){i.dataset.cur=v;if(document.activeElement!==i)i.value=v}else if(document.activeElement!==i&&i.value!==v)i.value=v})}
const cbOf=e=>e.target.dataset?.cb?e.target:null,cbUl=i=>i.nextElementSibling,cbSel=i=>{const s=i.closest('.cbx')?.previousElementSibling;return s?.tagName==='SELECT'?s:null};
function cbList(i){const s=cbSel(i),u=cbUl(i),k=s.selectedIndex;u.innerHTML=[...s.options].map((o,n)=>o.disabled?`<li role="option" aria-disabled="true" class="off">${esc(o.textContent.trim())}</li>`:`<li role="option" id="${i.dataset.cb}o${n}" data-i="${n}" aria-selected="${n===k}" ${'zero' in o.dataset?'data-zero':''}>${esc(o.textContent.trim())}</li>`).join('')+'<li class="mute" data-none hidden>沒有符合的選項</li>'}
/* 清單用固定定位，才不會被彈出視窗或表格切掉；下方放不下就往上開 */
function cbPos(i){const u=cbUl(i),r=i.getBoundingClientRect(),dn=innerHeight-r.bottom-14,up=r.top-14,top=dn<220&&up>dn;u.style.maxHeight=Math.min(320,Math.max(120,top?up:dn))+'px';u.style.minWidth=r.width+'px';u.style.left=Math.max(8,Math.min(r.left,innerWidth-u.offsetWidth-8))+'px';u.style.top=top?'auto':r.bottom+6+'px';u.style.bottom=top?innerHeight-r.top+6+'px':'auto'}
function cbShow(i,q){const u=cbUl(i),n=x=>tw2(x).toLowerCase(),k=n(q).trim();let m=0;if(i.disabled)return;if(u.hidden||!u.children.length)cbList(i);
  u.querySelectorAll('[data-i]').forEach(o=>{o.hidden=k?!n(o.textContent).includes(k):'zero' in o.dataset;o.classList.remove('on');if(!o.hidden)m++});
  u.querySelectorAll('.off').forEach(o=>o.hidden=!!k&&!n(o.textContent).includes(k));
  u.querySelector('[data-none]').hidden=m>0;u.hidden=false;cbPos(i);i.setAttribute('aria-expanded','true');i.removeAttribute('aria-activedescendant');if(k&&m)cbOn(i,u.querySelector('[data-i]:not([hidden])'))}
function cbOn(i,o){o.parentNode.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));o.classList.add('on');o.scrollIntoView({block:'nearest'});i.setAttribute('aria-activedescendant',o.id)}
function cbHide(i){const u=cbUl(i);if(!u)return;u.hidden=true;i.setAttribute('aria-expanded','false');i.removeAttribute('aria-activedescendant');i.value=i.dataset.cur}
function cbSet(i,k){const s=cbSel(i),same=s.selectedIndex===k;if(!same)s.selectedIndex=k;i.dataset.cur=cbCur(s);i.blur();cbHide(i);if(!same)s.dispatchEvent(new Event('change',{bubbles:true}))}
document.addEventListener('focusin',e=>{if(e.target.matches?.('select.cbs')){e.target.nextElementSibling?.querySelector('input')?.focus();return}const i=cbOf(e);if(i){cbSync();i.select();if(!cbMute)cbShow(i,'')}});
document.addEventListener('focusout',e=>{const i=cbOf(e);if(i)cbHide(i)});
document.addEventListener('input',e=>{const i=cbOf(e);if(i&&!e.isComposing)cbShow(i,i.value)});
document.addEventListener('compositionend',e=>{const i=cbOf(e);if(i)cbShow(i,i.value)});
document.addEventListener('change',()=>setTimeout(cbSync,0));
document.addEventListener('scroll',e=>{const i=document.activeElement;if(i?.dataset?.cb&&!cbUl(i).hidden&&e.target!==cbUl(i))cbPos(i)},true);
/* 按住選項時不讓輸入框失焦，否則清單會先關掉 */
document.addEventListener('mousedown',e=>{if(e.target.closest?.('.cbx ul'))e.preventDefault()});
document.addEventListener('click',e=>{const o=e.target.closest?.('.cbx [data-i]'),i=cbOf(e);if(o){e.preventDefault();cbSet(o.closest('.cbx').querySelector('input'),+o.dataset.i)}else if(i&&cbUl(i).hidden)cbShow(i,'')});
document.addEventListener('keydown',e=>{const i=cbOf(e);if(!i||e.isComposing||e.keyCode===229)return;const u=cbUl(i),L=[...u.querySelectorAll('[data-i]:not([hidden])')],k=L.findIndex(x=>x.classList.contains('on'));
  if(/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();if(u.hidden)return cbShow(i,'');if(L.length)cbOn(i,L[e.key==='ArrowDown'?(k+1)%L.length:(k<1?L.length:k)-1])}
  else if(e.key==='Enter'){e.preventDefault();if(!u.hidden&&L[k])cbSet(i,+L[k].dataset.i);else if(!i.value.trim()&&cbHint(cbSel(i)))cbSet(i,0)}
  /* 登入頁打完店名直接按 Tab 去輸入通關碼 */
  else if(e.key==='Tab'&&i.dataset.cb==='f-who'&&!u.hidden&&i.value.trim()&&L[k])cbSet(i,+L[k].dataset.i);
  else if(e.key==='Escape'&&!u.hidden){e.preventDefault();e.stopPropagation();cbHide(i);i.select()}});
/* 只重畫一部分、或開彈出視窗時也會自動套用 */
{let q=0;new MutationObserver(()=>{if(q)return;q=1;queueMicrotask(()=>{q=0;cbInit()})}).observe(document.body,{childList:true,subtree:true})}
