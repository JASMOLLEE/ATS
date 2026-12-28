/* ---------- call booking ---------- */
const callers=()=>USERS.filter(u=>u.role==='hr').map(u=>u.id);
/* 撥打人：有人排班只列當時上班的人，先選那時段有空、當天通數最少的；15 分鐘內已有別通電訪的人會標出來、不能選 */
const clashOf=(u,t,ex)=>S.cands.find(o=>o.id!==ex&&o.callAppt&&!o.callAppt.done&&o.stage!=='reject'&&o.callAppt.hr===u&&Math.abs(o.callAppt.at-t)<15*60e3);
const callBusy=(u,t,ex)=>!!clashOf(u,t,ex);
const clashTxt=(u,o)=>`${UN(u)} 在 ${fmt(o.callAppt.at)} 已有電訪（${o.name}），請錯開 15 分鐘`;
/* 當時上班、而且那時段沒有別通電訪的人 */
const freeHr=(t,ex)=>dutyList(t).filter(u=>!callBusy(u,t,ex));
const pickFree=(t,ex)=>{const p=pickDuty(t),F=freeHr(t,ex);return F.includes(p)?p:F[0]||p};
function dutyOpts(t,sel,ex){const L=dutyList(t),o=(u,on)=>{const x=callBusy(u,t,ex);return `<option value="${u}" ${x?'disabled':on?'selected':''}>${esc(UN(u))}${x?'（這時段已有電訪）':''}</option>`};if(!L.length)return `<option value="">請選撥打人</option>${callers().map(u=>o(u,u===sel)).join('')}`;
  const F=freeHr(t,ex),cur=F.includes(sel)?sel:pickFree(t,ex);return (F.length?'':'<option value="" selected>都已有電訪，請換時間</option>')+L.map(u=>o(u,u===cur)).join('')}
/* 有人排班時撥打人欄位已看得到是誰，只有沒人排班才要提醒 */
const dutyTip=t=>dutyList(t).length?'':dutyTxt(t);
const dutyTxt=t=>{if(!t||isNaN(t))return '';const si=slotIdx(t);if(si<0)return '<span class="pill r">電訪時段為 9:00–22:00</span>';const L=dutyList(t);return L.length?`${slotTxt(si)} 上班：<b>${L.map(u=>esc(UN(u))).join('、')}</b>`:`<span class="pill a">${slotTxt(si)} 還沒有人排班</span> 請選由誰撥打`};
const upBlock=()=>'';
const readInfo=()=>null;
function bookPanel(c){const t0=at(1,11);
  return `<section class="card"><h2>登記電訪預約</h2><p class="small mute" style="margin:4px 0 10px">有電話班排班的時段會自動指派，也可手動指定；沒有人排班時請選撥打人。</p>
  <div class="grid2" style="gap:10px"><label class="small mute">電訪時間<input type="datetime-local" id="f-bk" step="900" value="${toLocalInput(t0)}"></label>
  <label class="small mute">撥打人<select id="f-bkhr">${dutyOpts(t0)}</select></label></div>
  <p class="small" id="bkduty" style="margin:8px 0">${dutyTxt(t0)}</p>
  <input type="checkbox" id="f-bkc" checked hidden>${upBlock()}
  <label class="small mute" style="display:block;margin-top:8px">給電話班的備註<textarea id="f-bkn" placeholder="例如：候選人下班後才方便接、想先了解排班"></textarea></label>
  <div class="row" style="margin-top:10px"><span class="sp"></span><button class="p" data-a="book">登記並交給電話班</button></div></section>`}
/* 電話班的人選還在電訪階段，連結直接進電訪頁 */
const cHref=c=>(isHR()&&!isMsg()&&c.stage==='phone'?'#phone-':'#cand-')+c.id;
function apptCard(c){const a=c.callAppt;if(!a)return '';const tent=a.confirmed===false,due=!a.done&&!tent&&a.at<=Date.now();
  return `<section class="card"><div class="row"><h2>電訪預約</h2><span class="sp"></span><span class="pill ${a.done?'gr':tent?'':due?'r':'a'}">${a.done?'已撥打':tent?'暫定':due?'時間已到':'待撥打'}</span></div>
  <p style="margin:8px 0"><b style="font-size:20px">${fmt(a.at)}</b>　撥打人 <b>${esc(UN(a.hr))}</b> <span class="small mute">（${a.auto?'依排班自動指派':'手動指派'}｜登記：${esc(UN(a.by))}）</span></p>
  ${tent&&!a.done?`<div class="banner" style="margin:0 0 8px">暫定：對方還沒在 104 確認這個時間，確認前先不要撥打。<button class="s" data-a="apconfirm" data-id="${c.id}">對方已確認</button></div>`:''}
  ${a.note?`<p class="small" style="margin:0 0 8px"><span class="mute">備註：</span>${esc(a.note)}</p>`:''}
  ${a.info?`<div id="apinfo" style="background:var(--redbg);border-radius:8px;padding:8px 12px;margin:0 0 8px"><b>候選人資料摘要（AI）</b>${a.info.file?`<span class="small mute">｜${esc(a.info.file)}</span>`:''}<div style="white-space:pre-wrap;margin-top:4px">${esc(a.info.summary)}</div></div>`:''}
  ${a.done?'':isMsg()?`<div class="row"><label class="small mute" style="flex:1 1 160px">改派<select id="f-rehr">${[...new Set([a.hr,...(dutyList(a.at).length?dutyList(a.at):callers())])].map(u=>{const x=u!==a.hr&&callBusy(u,a.at,c.id);return `<option value="${u}" ${u===a.hr?'selected':''} ${x?'disabled':''}>${esc(UN(u))}${x?'（這時段已有電訪）':''}</option>`}).join('')}</select></label><button data-a="rebook" style="align-self:end">改派／重新登記</button></div>`:`<div class="row"><button data-a="editappt" data-id="${c.id}">修改／取消電訪</button><span class="sp"></span><button data-a="noans">未接，改約</button><button class="p" data-a="called" ${tent?'disabled':''}>已撥打</button></div>`}</section>`}
/* 手機一次只看一天：上方選日期，下面只留那一天的欄位 */
const calDay=mon=>{const t=Math.round((dayStart(Date.now())-mon)/D);return view.cd>=0&&view.cd<7?view.cd:t>=0&&t<7?t:0};
const dayChips=(mon,cnt)=>`<div class="cdays" role="group" aria-label="選日期">${[...Array(7)].map((_,i)=>{const d=mon+i*D,n=cnt?cnt(d):0;return `<button type="button" data-a="cday" data-v="${i}" class="${i===calDay(mon)?'on':''} ${d===dayStart(Date.now())?'td':''}"><small>週${WK[i]}</small><b>${new Date(d).getDate()}</b>${n?`<i>${n}</i>`:''}</button>`}).join('')}</div>`;
function weekGrid(mon,hours,cell,today,slot,cnt){return `${dayChips(mon,cnt)}<div class="calw"><div class="cal wd${calDay(mon)}"><div class="h"></div>${[...Array(7)].map((_,i)=>{const d=mon+i*D;return `<div class="h ${d===today?'t':''}">週${WK[i]} ${new Date(d).getMonth()+1}/${new Date(d).getDate()}</div>`}).join('')}
  ${hours.map(h=>`<div class="tm">${Math.floor(h)}:${h%1?'30':'00'}</div>${[...Array(7)].map((_,i)=>`<div${slot?slot(mon+i*D+h*H):''}>${cell(mon+i*D,h,i)}</div>`).join('')}`).join('')}</div></div>`}
/* 電訪預設只看自己的；每次重新登入都回到「只看我的」。主管不受影響 */
let callAll=false;
const callIsMine=c=>{const a=c.callAppt;return !a?c.owner===me.id:isMsg()?(a.by===me.id||a.hr===me.id||c.owner===me.id):callHr(c)===me.id};
const callVis=c=>!isHR()||callAll||callIsMine(c);
const callSeg=()=>isHR()?`<span class="seg" role="group" aria-label="電訪範圍"><button data-a="callall" data-v="0" class="${callAll?'':'on'}">只看我的</button><button data-a="callall" data-v="1" class="${callAll?'on':''}">全部人</button></span>`:'';
function calls(){const today=dayStart(Date.now());const mon=weekMon();const msg=isMsg();
  const evAll=S.cands.filter(c=>c.callAppt&&c.stage!=='reject'),ev=evAll.filter(callVis);
  const up=ev.filter(c=>!c.callAppt.done).sort((a,b)=>(msg?0:(b.callAppt.hr===me.id)-(a.callAppt.hr===me.id))||a.callAppt.at-b.callAppt.at);
  const agenda=`<details class="card" style="margin-bottom:16px"><summary style="cursor:pointer"><b style="font-size:19px">接下來的電訪（${up.length}）</b></summary><ul class="todo" style="margin-top:10px">${up.map(c=>{const a=c.callAppt,tent=a.confirmed===false;return `<li><b>${fmt(a.at)}</b>${msg?`<span>${esc(c.name)}</span>`:`<span>${esc(c.name)}</span>`}<span class="pill ${tent?'':a.hr===me.id?'gr':''}">${tent?'暫定｜':''}→ ${esc(UN(a.hr))}</span>${a.note?`<span class="mute small">${esc(a.note)}</span>`:''}${msg&&tent?`<button class="s" data-a="apconfirm" data-id="${c.id}">對方已確認</button>`:''}${msg?`<button class="s g" data-a="apcancel" data-id="${c.id}">取消</button>`:''}<span class="sp"></span>${msg?`<a class="btn s" href="#cand-${c.id}">看資料</a>`:!isHR()?`<a class="btn s" href="#cand-${c.id}">看資料</a>`:`<a class="btn s ${ro(c)?'':'p'}" href="#phone-${c.id}">${ro(c)?'查看':'進入電訪'}</a>`}</li>`}).join('')||'<li class="mute">目前沒有待撥打的預約</li>'}</ul></details>`;
  const cell=(d,h)=>{const L1=dutyList(d+h*H),L2=L1,U=L1;
    const who=msg&&U.length?`<span class="who">${U.map(u=>{const full=L1.includes(u)&&L2.includes(u);return `<i class="ini ${u===me.id?'me':''} ${full?'':'part'}" title="${esc(UN(u))}${full?'':'（只有半小時）'}">${esc(UN(u))}</i>`}).join('')}</span>`:'';
    const oth=evAll.length-ev.length?evAll.filter(c=>!callVis(c)&&c.callAppt.at>=d+h*H&&c.callAppt.at<d+(h+.5)*H).length:0;
    return who+pendCell(d,h)+(oth?`<span class="small mute" title="切換到「全部人」可看明細">其他人 ${oth} 通</span>`:'')+ev.filter(c=>c.callAppt.at>=d+h*H&&c.callAppt.at<d+(h+.5)*H).map(c=>{const a=c.callAppt,inner=`${a.confirmed===false?'暫定 ':''}${fmt(a.at).slice(6)} ${esc(c.name)}<br><span class="small">→ ${esc(UN(a.hr))}</span>`,cl=`ev ${a.done?'x':''} ${a.confirmed===false&&!a.done?'tent':''} ${!msg&&a.hr===me.id&&a.confirmed!==false&&!a.done?'mine':''} ${!msg&&a.hr!==me.id&&!a.done&&a.confirmed!==false?'other':''}`,st='';return `<span class="${cl}" style="${st};cursor:pointer" ${isHR()&&!msg?`data-go="${c.id}" ${c.stage==='phone'?'data-ph title="進入電訪頁"':'title="開啟候選人頁面"'}`:`data-a="editappt" data-id="${c.id}" title="點擊修改"`}>${inner}</span>`}).join('')};
  /* 訊息班：未來的時段都能點來登記；有人排班就自動指派，沒有排班則登記時選撥打人 */
  const slot=ts=>{if(!msg)return ' class="slot ro"';if(ts<Date.now()-5*60e3)return ' class="slot off"';const L=dutyList(ts),bk=evAll.some(c=>!c.callAppt.done&&c.callAppt.at>=ts&&c.callAppt.at<ts+H/2);
    return ` class="slot on${L.includes(me.id)?' mine':''}${bk?' bk2':''}" data-slot="${ts}" title="${L.length?'上班：'+esc(L.map(UN).join('、')):'還沒有人排班，登記時選撥打人'}｜點擊登記電訪"`};
  return shell('calls',`<div class="hdr"><h1>電訪行事曆</h1><span class="sp"></span>${callSeg()}<span class="seg"><button data-a="wk" data-v="-1">← 上週</button><button data-a="wk" data-v="0">本週</button><button data-a="wk" data-v="1">下週 →</button></span></div>
  ${agenda}${weekGrid(mon,[...Array(26)].map((_,i)=>9+i/2),cell,today,slot,d=>ev.filter(c=>!c.callAppt.done&&dayStart(c.callAppt.at)===d).length)}`)}

function bookErr(c,t,sel){if(!t||isNaN(t))return '請選擇電訪時間';if(t<Date.now()-5*60e3)return '不能登記已過去的時間';const si=slotIdx(t);if(si<0)return '電訪時段為 9:00–22:00';const L=dutyList(t);
  if(!L.length&&!sel)return '這個時段還沒有人排班，請選撥打人';
  if(sel&&L.length&&!L.includes(sel))return `${UN(sel)} 在這個時段沒有登記上班`;const hr=sel||pickFree(t,c?.id),x=clashOf(hr,t,c?.id);return x?clashTxt(hr,x):''}
function doBook(c,t,sel,note,conf,info){const err=bookErr(c,t,sel);if(err)return err;const hr=sel||pickFree(t,c.id);
  c.callAppt={at:t,t:Date.now(),hr,by:me.id,auto:!sel||sel===pickDuty(t),done:false,note,confirmed:!!conf,info:info||null};if(info?.resume)c.resume=info.resume;if(info?.summary)c.pre=info.summary;
  if(c.owner!==hr){c.handoff={from:c.owner||me.id,to:hr,note:note||'已約好電訪時間 '+fmt(t),t:Date.now(),ack:false};c.owner=hr}
  setStage(c,'phone');c.status=conf?'已約電訪':'電訪暫定';c.callback=null;log(c,`登記電訪預約 ${fmt(t)}${conf?'（對方已在 104 確認）':'（暫定，待對方在 104 確認）'}，${sel?'手動指派':'依排班自動指派'} ${UN(hr)}${note?'：'+note:''}`);toast(conf?`已登記，交給 ${UN(hr)} 於 ${fmt(t)} 撥打`:`已登記為暫定，對方在 104 確認後請按「對方已確認」`);if(c.resumeText)setTimeout(()=>resAuto(c.id),0);else if(!c.resumeFile?.path)toast(`已登記 ${UN(hr)} 於 ${fmt(t)}。還沒有履歷，請在 104 打開他的履歷頁按書籤，會自動存檔`);return ''}
/* fix：從行事曆格子點進來，時間就是那一格，寫在標題、不再問。ed：修改既有電訪，人固定，按「改期」才出現時間選單 */
function openBook(t,cid,note,fix,ed){const cs=S.cands.filter(c=>c.stage==='invite'&&!c.callAppt).sort((a,b)=>(b.owner===me.id)-(a.owner===me.id));if(cid&&!cs.find(x=>x.id===cid)){const x=byId(cid);if(x)cs.unshift(x)}
  modal(ed?'修改電訪：'+byId(cid).name:fix?`登記電訪 ${fmtD(t).slice(5)}（週${WK[wdOf(t)]}）${fmt(t).slice(6)}`:'登記電訪',`${ed?`<input type="hidden" name="cid" id="f-cid" value="${cid}">`:`<label>候選人<select name="cid" id="f-cid">${cs.map(c=>`<option value="${c.id}" ${c.id===cid?'selected':''}>${esc(c.name)}</option>`).join('')}<option value="new">＋ 新增候選人（手動建檔）</option></select></label>
  <div id="newc" style="display:${cs.length?'none':'grid'};gap:8px;grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><label>姓名<input name="nn" id="f-nn" placeholder="例：王大明"></label><label>電話<input name="np" id="f-np" inputmode="tel" placeholder="0912-555-000"></label><label>職缺類型<select name="nt" id="f-nt"><option>全職</option><option>兼職</option></select></label><label>TA 族群<select name="nta" id="f-nta">${opts(TAS,'','（未分類）')}</select></label><div class="fl" style="grid-column:1/-1">居住地區（知道再填）${liveSel({},{id:'f-ng',cname:'gk',name:'gs'})}</div></div>`}
  ${ed?`<div class="row" id="edt"><b>${slotL(t)}</b><button type="button" class="s" data-a="edtime">改期</button><input type="hidden" name="t" id="f-bt" value="${toLocalInput(t)}"></div>`:fix?`<input type="hidden" name="t" id="f-bt" value="${toLocalInput(t)}">`:`<label>電訪時間${slotPicker(t)}</label>`}
  <label>撥打人<select name="hr" id="f-bthr">${dutyOpts(t,ed?.hr||'',cid)}</select></label>
  <p class="small" id="bkduty2" style="margin:0">${dutyTip(t)}</p>
  <input type="checkbox" name="conf" id="f-btc" checked hidden>
  <label>給電話班的備註<textarea name="note" id="f-btn" placeholder="例如：候選人下班後才方便接">${esc(note||'')}</textarea></label>${upBlock()}`,f=>{
   const t2=+new Date(f.t);let c;
   if(f.cid==='new'||!f.cid){if(!f.nn.trim()){toast('請填候選人姓名');return false}
     const err=bookErr(null,t2,f.hr);if(err){toast(err);return false}
     c=mk({id:uid('c'),name:f.nn.trim(),phone:f.np.trim(),jobType:f.nt,ta:f.nta,source:'手動建檔',via:'104 訊息邀約',owner:me.id,county:f.gk||'',dist:f.gs||''});
     c.timeline.unshift({t:Date.now(),by:me.name,text:'於電訪行事曆手動建檔'});S.cands.unshift(c)}
   else c=byId(f.cid);
   {const e0=bookErr(c,t2,f.hr);if(e0){toast(e0);return false}}
   if(!c.owner)c.owner=me.id;
   const r=doBook(c,t2,f.hr,(f.note||'').trim(),!!f.conf,readInfo());if(r){toast(r);return false}},ed?'儲存':'登記並交給電話班');setTimeout(()=>{const e=document.getElementById('f-bt');if(e)e.dispatchEvent(new Event('change',{bubbles:true}))},0)}

