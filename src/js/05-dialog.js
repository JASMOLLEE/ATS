/* ---------- dialog ---------- */
const dlg=document.getElementById('dlg'),dlgf=document.getElementById('dlgf');let dlgOk=null;
function modal(title,body,ok,okLabel='確定'){dlgf.innerHTML=`<h2>${esc(title)}</h2>${body}<p id="dlgerr" role="alert" style="color:var(--ald);margin:0;font-weight:700"></p><div class="row"><span class="sp"></span>${okLabel==='關閉'?'':'<button value="cancel" formnovalidate>取消</button>'}<button class="p" value="ok" id="dlgok">${esc(okLabel)}</button></div>`;dlgOk=ok;cbInit();cbMute=true;if(!dlg.open)dlg.showModal();setTimeout(()=>{dlgf.querySelector('input,select,textarea')?.focus();cbSync();cbMute=false},30)}
dlgf.addEventListener('submit',e=>{const sv=e.submitter?.value;if(sv==='ok'&&dlgOk){const fd=Object.fromEntries(new FormData(dlgf));const r=dlgOk(fd);if(r===false){e.preventDefault();return}save();render()}});
const reasonBody=(list,extra='')=>`<label>原因<select name="reason" id="f-reason">${list.map(r=>`<option>${esc(r)}</option>`).join('')}</select></label><label>備註<textarea name="note" id="f-note" placeholder="補充說明"></textarea></label>${extra}`;

const shiftSeg=()=>`<div class="seg full" role="group" aria-label="班別"><button data-a="setshift" data-v="phone" class="${isMsg()?'':'on'}">電話班</button><button data-a="setshift" data-v="msg" class="${isMsg()?'on':''}">訊息班</button></div>`;
/* 左下角：帳號與設定。平常用不到的功能（navGroups 第三格為 1 的組）、備份、登出收在這裡 */
const setGrps=()=>isAdm()||!(isHR()||isMgr())?[]:navGroups(0).filter(g=>g[2]);
const sideMenu=active=>`<details class="sm"><summary class="${setGrps().some(g=>g[1].some(x=>x[0]===active))?'on':''}"><span class="sma" aria-hidden="true">${esc(me.name.slice(0,1))}</span><span class="smn"><b>${esc(me.name)}</b><small>${ROLE_N[me.role]}${isHR()&&!isMsg()&&dutyList(Date.now()).includes(me.id)?'｜值班中':''}</small>${isM()?'':`<span id="sync" class="sync ${syncState}" title="${esc(syncErr)}">${syncLabel()}</span>`}</span><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg></summary><div class="smp">${setGrps().map(([t,L])=>`<h3>${t}</h3>${L.map(([h,l,n])=>`<a href="#${h}" class="${active===h?'on':''}" ${active===h?'aria-current="page"':''}>${l}${n?`<b>${n}</b>`:''}</a>`).join('')}`).join('')}<hr><button type="button" data-a="backup">備份</button><button type="button" data-a="logout">登出</button></div></details>`;
document.addEventListener('click',e=>{const d=document.querySelector('.sm[open]');if(d&&(!d.contains(e.target)||e.target.closest('.smp')))d.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const d=document.querySelector('.sm[open]');if(d){d.open=false;d.querySelector('summary').focus()}}});
/* 選單依使用場景分組，組內照工作先後排；第三格為 1 的組平常用不到，桌機收進左下角設定選單。手機「更多」用同一份 */
/* 精簡選單：LITE 改成 false 就回到完整選單。只收入口，頁面、網址、資料都還在；LITE_HIDE 不列、LITE_SET 移到設定選單 */
const LITE=true;
const LITE_HIDE={hr:['import','sent','region','perf','analysis'],mgr:['calls','review','roster','region','msgs','analysis','log','logins']};
const LITE_SET=['find','hist'];
/* 門市帳號要在「各地招募」改自己門市的狀況，所以留著 */
const liteOff=h=>LITE&&(LITE_HIDE[isMgr()?'mgr':'hr'].includes(h))&&!(h==='region'&&me.store);
const liteNav=G=>{if(!LITE)return G;const mv=G.filter(g=>!g[2]).flatMap(g=>g[1]).filter(x=>LITE_SET.includes(x[0]));
  return G.map(([t,L,s])=>[t,L.filter(x=>!liteOff(x[0])&&(s||!LITE_SET.includes(x[0]))),s]).concat(mv.length?[['找人與歷史',mv,1]]:[]).filter(g=>g[1].length)};
const navGroups=pend=>liteNav(navAll(pend));
const navAll=pend=>{const P=['人選',[['find','找人'],['list','候選人'],['hist','歷史人選庫',tellWait().length]]],roster=['roster','排班'],calls=['calls','電訪行事曆'],RG=['',[['region','各地招募']]];/* 各地招募放左側最下面 */
  if(isMsg())return [['',[['home','首頁']]],['邀約與約時間',[calls,['import','104 一鍵帶入'],['sent','發送登記'],roster,...(ASK_ON?[['ask','補問',askWait().length]]:[])]],P,RG,['紀錄與成效',[['perf','我的招募成效'],['analysis','錄取分析'],['trash','刪除紀錄']],1],['設定',[['script','題庫與腳本'],['rubric','評分標準'],['tools','功能設定']],1]];
  if(isHR())return [['',[['home','首頁']]],['電訪',[['phone','電訪頁'],calls,roster]],P,RG,['紀錄與成效',[['perf','我的招募成效'],['analysis','錄取分析'],['trash','刪除紀錄']],1],['設定',[['script','題庫與腳本'],['rubric','評分標準'],['tools','功能設定']],1]];
  return [['審核與面談',[['pending','待審核',pend],['confirm','待確認',cfmList().length],['result','面談結果',resWait().length]]],['電訪',[['calls','電訪行事曆'],['review','已完成電訪'],roster]],P,RG,['招募方向',[['msgs','訊息']],1],['紀錄',[['analysis','錄取分析'],['log','操作紀錄'],['logins','登入紀錄'],['trash','刪除紀錄']],1],['設定',[['rubric','評分標準']],1]]};
/* 每組可收合，收合狀態記在這台電腦（view.ngc）；目前頁面所在的組一律展開 */
const navGrp=(t,L,active)=>{const A=L.map(([h,l,n])=>`<a href="#${h}" class="${active===h?'on':''}" ${active===h?'aria-current="page"':''}>${l}${n?`<b>${n}</b>`:''}</a>`).join('');if(!t)return `<div class="ng">${A}</div>`;
  const n=L.reduce((a,x)=>a+(+x[2]||0),0),op=!(view.ngc||[]).includes(t)||L.some(x=>x[0]===active);return `<details class="ng" data-ng="${t}" ${op?'open':''}><summary>${t}${n?`<b>${n}</b>`:''}</summary>${A}</details>`};
document.addEventListener('click',e=>{const d=e.target.closest('.ng>summary')?.parentElement;if(!d)return;const t=d.dataset.ng,L=(view.ngc||[]).filter(x=>x!==t);view.ngc=d.open?L.concat(t):L;try{localStorage.setItem(VKEY,JSON.stringify(view))}catch(x){}});
function shell(active,body){
  if(isDir()||isAdm())return dirShell(body);
  if(isHR()&&active==='home')body=goalBar()+body;
  if(isMsg()&&active==='home')body=body+'<div style="margin-top:16px">'+rgMini()+'</div>';
  const pend=S.cands.filter(c=>rvSt(c.review)==='pending').length;
  const G=navGroups(pend),items=G.flatMap(g=>g[1]);
  navItems=items;navActive=active;navG=G;
  return `<div class="app"><aside class="side ${view.sc?'sc':''}"><div class="sdh"><div class="logo">${logoHtml()}</div>${isM()?'':sideBtn()}</div>${isM()?'':`<div class="sdq">${topFind()}${findBtn()}</div>`}${isHR()?shiftSeg():''}
  <nav aria-label="功能選單">${G.filter(g=>!g[2]).map(([t,L])=>navGrp(t,L,active)).join('')}</nav>${isM()?sideMenu(active):`<div class="sdf">${sideMenu(active)}${bellBtn()}</div>`}</aside><div class="mainwrap">${isM()?`<header class="top"><a class="mlogo" href="#${land()}">${logoHtml()}</a>${topFind()}<div class="me"><span id="sync" class="sync ${syncState}" title="${esc(syncErr)}">${syncLabel()}</span><span class="who1">${esc(me.name)}｜${isHR()?`<i class="shn">${isMsg()?'訊息班':'電話班'}</i>`:''}<i class="rln">${ROLE_N[me.role]}</i>${isHR()&&!isMsg()&&dutyList(Date.now()).includes(me.id)?'｜<b>值班中</b>':''}</span>${findBtn()}${bellBtn()}</div></header>`:''}<main>${body}</main></div>${mobNav(items,active)}</div>`}

