/* ---------- dialog ---------- */
const dlg=document.getElementById('dlg'),dlgf=document.getElementById('dlgf');let dlgOk=null;
function modal(title,body,ok,okLabel='確定'){dlgf.innerHTML=`<h2>${esc(title)}</h2>${body}<p id="dlgerr" role="alert" style="color:var(--ald);margin:0;font-weight:700"></p><div class="row"><span class="sp"></span>${okLabel==='關閉'?'':'<button value="cancel" formnovalidate>取消</button>'}<button class="p" value="ok" id="dlgok">${esc(okLabel)}</button></div>`;dlgOk=ok;if(!dlg.open)dlg.showModal();setTimeout(()=>dlgf.querySelector('input,select,textarea')?.focus(),30)}
dlgf.addEventListener('submit',e=>{const sv=e.submitter?.value;if(sv==='ok'&&dlgOk){const fd=Object.fromEntries(new FormData(dlgf));const r=dlgOk(fd);if(r===false){e.preventDefault();return}save();render()}});
const reasonBody=(list,extra='')=>`<label>原因<select name="reason" id="f-reason">${list.map(r=>`<option>${esc(r)}</option>`).join('')}</select></label><label>備註<textarea name="note" id="f-note" placeholder="補充說明"></textarea></label>${extra}`;

function shell(active,body){
  if(isDir()||isAdm())return dirShell(body);
  if(isHR()&&active==='home')body=goalBar()+body;
  if(isMsg()&&active==='home')body=rgMini()+body;
  const pend=S.cands.filter(c=>c.review?.state==='pending').length;
  const unread=S.msgs.filter(m=>!m.read).length;
  const items=isDir()?[['dash','整體概況']]:isMsg()?[['home','首頁'],['import','104 一鍵帶入'],['calls','電訪行事曆'],['sent','發送登記'],['list','候選人'],['tools','功能設定']]:isHR()?[['home','首頁'],['calls','電訪行事曆'],['phone','電訪頁'],['list','候選人']]:[['pending','待審核',pend],['review','已完成電訪'],['calls','電訪行事曆'],['calendar','面試行事曆'],['msgs','訊息',unread],['roster','排班'],['list','候選人'],['log','操作紀錄'],...(isAdm()?[['admin','版本還原']]:[])];
  if(isHR()){const hi=items.findIndex(x=>x[0]==='home');if(hi>=0)items.splice(hi+1,0,['perf','我的招募成效'])}
  {const li=items.findIndex(x=>x[0]==='list');if(li>=0)items.splice(li,0,['region','各地招募'],['mlog','主管訊息紀錄'])}
  items.push(['chat','聊天室',active==='chat'?0:chatUnreadAll()]);
  return `<div class="app"><aside class="side"><div class="logo">${logoHtml()}</div>
  <nav>${items.map(([h,l,n])=>`<a href="#${h}" class="${active===h?'on':''}">${l}${n?`<b>${n}</b>`:''}</a>`).join('')}</nav></aside><div class="mainwrap"><header class="top"><div class="me"><span id="sync" class="sync ${syncState}" title="${esc(syncErr)}">${syncLabel()}</span><span>${esc(me.name)}｜${ROLE_N[me.role]}${isHR()&&!isMsg()&&dutyList(Date.now()).includes(me.id)?'｜<b>值班中</b>':''}</span>${isHR()?`<div class="seg" role="group" aria-label="班別"><button data-a="setshift" data-v="phone" class="${isMsg()?'':'on'}">電話班</button><button data-a="setshift" data-v="msg" class="${isMsg()?'on':''}">訊息班</button></div><button data-a="goroster" class="${active==='roster'?'p':''}">排班</button>`:''}${isDir()?'':(isHR()?'<button data-a="dirwrite">寫給主管</button>':'')+'<button data-a="backup">備份</button>'}<button data-a="logout">登出</button></div></header><main>${body}</main></div></div>`}

