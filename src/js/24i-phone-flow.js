/* ---------- 電訪頁流程：聯絡資訊與備註 → 錄音與逐字稿 → 電訪題目（履歷有的先帶入當參考）→ 核對圖卡、送主管 ---------- */
/* 履歷圖卡存在 c.ai.rc = {at,n,v:{圖卡欄位:文字}}。只當參考：沒有在電話中確認，就不算提到、不計分 */
const RC_Q={q2:'work',q3:'exp',q22:'mode',q20:'heart',q8:'drive',q6:'field',q10:'diy',q7:'car',q11:'area',q12:'payNow',q13:'payWant',q14:'start'};
const rcV=(c,k)=>c.ai?.rc?.v?.[k]||'';
const rcRef=(c,q)=>rcV(c,RC_Q[q]);
const rcAi=()=>aiInfo.ok&&aiInfo.configured!==false;
const rcCan=c=>isHR()&&!ro(c)&&!rvLocked(c)&&rcAi()&&String(c.resumeText||'').trim().length>=30;
const rcBusy=new Set(),rcTried=new Set();
async function rcRun(id){const c=byId(id);if(!c||rcBusy.has(id))return;rcBusy.add(id);
  try{const t=c.resumeText,r=await aiCall('/api/ai/rcard',{resume:t.split(c.name).join('')}),k=byId(id);if(!k)return;
    k.ai=Object.assign({},k.ai,{rc:{at:Date.now(),n:t.length,v:r.v||{},live:r.live||null}});if(TAS.includes(r.ta)&&(!k.ta||k.taAi)){k.ta=r.ta;k.taAi=1}log(k,'AI 依履歷整理圖卡','AI');save()}
  finally{rcBusy.delete(id)}}
/* 負責的人打開電訪頁就自動做一次；履歷更新過會重做。正在打字時先不重畫 */
function rcAuto(c){const rc=c.ai?.rc,key=c.id+(c.resumeText||'').length;if(callHr(c)!==me.id||!rcCan(c)||rc&&rc.n===c.resumeText.length||rcTried.has(key))return;
  rcTried.add(key);rcRun(c.id).catch(e=>console.warn('rcard',e.message)).finally(laterRender);}
/* 履歷一進系統就排隊讀，一次兩份。讀過同一份的不重讀；關掉網頁沒讀到的，負責的人打開電訪頁時會補讀 */
const rcQ=[];let rcN=0;
function rcIn(id){if(!rcQ.includes(id))rcQ.push(id);setTimeout(rcPump,300)}
function rcPump(){if(!rcAi())return;while(rcN<2&&rcQ.length){const c=byId(rcQ.shift()),key=c&&c.id+(c.resumeText||'').length;if(!c||!rcCan(c)||c.ai?.rc?.n===c.resumeText.length||rcTried.has(key))continue;
  rcTried.add(key);rcN++;rcRun(c.id).catch(e=>console.warn('rcard',e.message)).finally(()=>{rcN--;laterRender();rcPump()})}}
/* TA 族群：AI 依履歷先填（c.taAi=1），送主管的視窗裡由人確認，沒選不能送 */
const taField=c=>`<label>TA 族群（請確認）<select name="ta" id="f-sta">${opts(TAS,c.ta,'請選擇')}</select>${c.ta&&c.taAi?'<span class="small mute">AI 依履歷先填的，不對請改。</span>':''}</label>`;
const taSave=(c,v)=>{if(!TAS.includes(v)){toast('請先選 TA 族群');return false}const was=c.ta;c.ta=v;delete c.taAi;if(was!==v)log(c,'TA 族群：'+(was||'未分類')+' → '+v);return true};
const resUrlBtn=c=>{const u=resumeUrl(c);return /^https?:\/\//i.test(u)?`<a class="btn s" href="${esc(u)}" target="_blank" rel="noopener noreferrer">開 104</a>`:''};
/* 履歷一律由 104 書籤抓；沒抓到只說明怎麼抓 */
const resBtn=c=>resCan()&&(resHas(c)||c.resumeText)?`<button class="s" data-a="pdfres" data-id="${c.id}">下載履歷</button>`:'<span class="pill r" title="在 104 打開他的履歷，按一次書籤就會抓進來">還沒抓到履歷</span>';
const resLine=c=>`<div class="row resl">${resBtn(c)}${resUrlBtn(c)}</div>`;
/* 最上面：打電話要用的都在這裡 */
const callLogs=c=>c.timeline.filter(e=>/^(撥打電話：|設定回撥|已撥打電訪|電訪未接)/.test(e.text)).slice(0,5);
/* 固定在畫面底部：還缺幾題必填、跳到下一題；接著提醒居住地區；都好了就去核對圖卡。捲到圖卡時自然停在題目下方 */
const qNext=c=>{const m=kcOf(c).m,q=script(c).find(q=>KC_NQ[q.id]&&m[KC_NQ[q.id]]==='none');return q?KC_NQ[q.id]:kcMiss(c)[0]?.[0]||''};
const qBar=c=>{if(!kcSend(c))return '';const n=kcMiss(c).length,g=!n&&!locOf(c).sure&&script(c).some(q=>q.id==='q11');return `<div class="qbar" data-kid="${c.id}"><span>${n?`還有 <b>${n}</b> 題必填，填完才能送主管`:g?'還沒選居住地區':'<b class="okt">必填題都完成了</b>'}</span><span class="sp"></span>${n?'<button type="button" data-a="qnext">跳到下一題</button>':g?'<button type="button" data-a="qgeo">去選地區</button>':'<button type="button" class="p" data-a="qsend">核對圖卡、送主管</button>'}</div>`};
document.addEventListener('change',e=>{const id=e.target.dataset?.mn;if(!id||!isMgr())return;const k=byId(id),x=e.target.value.trim();if(!k||x===(k.mgrNote?.text||''))return;k.mgrNote={text:x,by:me.name,at:Date.now()};log(k,x?'主管備註：'+x:'主管清除備註');save();toast(x?'備註已儲存，電話班看得到':'備註已清除')});
/* 履歷預審、逐字稿展開後，重畫也保持展開 */
document.addEventListener('toggle',e=>{const d=e.target.dataset||{};if(d.scr0)view.scrO=e.target.open?d.scr0:'';if(d.tro)view.trO=e.target.open?d.tro:''},true);
/* 主管備註：主管在候選人頁寫，電話班在電訪頁最上面看到。存 c.mgrNote = {text,by,at} */
const mnShow=c=>c.mgrNote?.text?`<p class="cbn mnote"><b>主管備註</b>　<span class="small mute">${esc(c.mgrNote.by)}｜${fmt(c.mgrNote.at)}</span>\n${esc(c.mgrNote.text)}</p>`:'';
const mnForm=c=>(c.stage==='invite'||c.stage==='phone')&&!c.review?`<section class="card"><h2>給電話班的備註</h2><p class="small mute" style="margin:4px 0 8px">會顯示在電訪頁最上面，填完自動儲存。${c.mgrNote?.at?`${esc(c.mgrNote.by)}｜${fmt(c.mgrNote.at)} 更新`:''}</p><textarea data-mn="${c.id}" rows="3" aria-label="給電話班的備註" placeholder="例如：請多問外勤經驗">${esc(c.mgrNote?.text||'')}</textarea></section>`:'';
function callBox(c){const a=c.callAppt,n=(c.phone||'').replace(/[^\d+]/g,''),tent=a&&a.confirmed===false&&!a.done,ok=a?.conn,L=callLogs(c);
  const st=!a?['未預約','']:a.done?['已撥打','gr']:ok?['已接通','gr']:tent?['暫定','']:a.at<=Date.now()?['時間已到','r']:['待撥打','a'];
  const cbk=`<span class="cbrow"><label class="small mute" for="f-cb">回撥</label><input type="datetime-local" id="f-cb" value="${c.callback?toLocalInput(c.callback):''}"><button class="s" data-a="setcb">設定</button>${c.callback?'<button class="s" data-a="clrcb">清除</button>':''}</span>`;/* 有設回撥才放外面 */
  const askLive=script(c).some(q=>q.id==='q11')&&!rvLocked(c);/* 第 11 題旁就有居住地區，不重複放 */
  return `<section class="card cbx">${c.review?.state==='followup'?`<div class="banner r" style="margin:0 0 12px"><b>主管補問：</b>${esc(c.review.ask)}</div>`:''}
  <div class="row"><h2><a href="#cand-${c.id}" title="開啟候選人頁面">${esc(c.name)}</a></h2><span class="pill ${st[1]}" id="cst">${st[0]}</span><span class="small mute">${esc(c.jobType)}${a?`｜${fmt(a.at)}｜${esc(UN(a.hr))}`:''}</span><span class="sp"></span>${resBtn(c)}${resUrlBtn(c)}</div>
  <div class="row cbm">${n?`<a class="tel" href="tel:${n}">${esc(c.phone)}</a>`:'<input data-f="phone" inputmode="tel" aria-label="電話" placeholder="填電話">'}<button data-a="callres" data-v="未接" ${tent?'disabled':''}>未接</button>${c.callback?cbk:''}</div>
  <div id="tpm">${ok?'':tplCall(c)}</div>
  ${tent?`<div class="banner" style="margin:10px 0 0">對方還沒確認這個時間，先不要撥打。<button class="s" data-a="apconfirm" data-id="${c.id}">對方已確認</button></div>`:''}
  ${c.callback&&c.callback<=Date.now()?`<p class="small" style="margin:8px 0 0"><span class="pill r">回撥已到期</span> ${fmt(c.callback)}</p>`:''}
  ${mnShow(c)}${[['電訪前提醒',c.pre],['訊息班備註',a?.note]].filter(x=>x[1]).map(([l,t])=>`<p class="cbn"><b>${l}</b>\n${esc(t)}</p>`).join('')}
  ${askLive?'':`<div class="locrow"><b class="small">居住地區</b>${liveSel(locOf(c),{cid:c.id})}${liveNote(c,1)}</div>`}
  ${resFull(c)}${chatOnly(c,1)}${isHR()&&!rvLocked(c)?`<details class="zd" data-scr0="${c.id}" ${view.scrO===c.id?'open':''}><summary><b>AI 履歷預審</b>${scrOf(c)?`（${scrOf(c).score==null?'':scrOf(c).score+' 分，'}${scrLv(scrOf(c))[0]}）`:''}</summary>${screenCard(c)}</details>`:''}
  <details class="zd cbmore"><summary>更多：${c.callback?'':'回撥、'}改約${L.length?`、撥打紀錄（${L.length}）`:''}</summary>${c.callback?'':`<div class="row" style="margin:8px 0">${cbk}</div>`}
   ${a&&!a.done?`<div class="row" style="margin-top:8px"><button class="s" data-a="editappt" data-id="${c.id}">修改／取消電訪</button><button class="s" data-a="noans">退回訊息班改約</button></div>`:''}
   ${L.length?`<ul class="todo">${L.map(e=>`<li><span class="small mute nw">${fmt(e.t)}</span><span>${esc(e.text)}</span><span class="small mute">${esc(e.by)}</span></li>`).join('')}</ul>`:''}${a?.info?`<div class="cbn">${esc(a.info.summary)}</div>`:''}${pastBox(c)}</details></section>`}
/* 沒有「已接通」按鈕：開始填回答、上傳錄音或用逐字稿，就代表已接通。回撥提醒跟著清掉，感謝訊息出現。只更新這幾處，不重畫整頁，避免打字中斷 */
function connMark(c){const a=c?.callAppt;if(!a||a.conn||a.done||c.stage!=='phone'||c.review)return;a.conn=Date.now();a.confirmed=true;c.status='已接通';c.callback=null;log(c,'撥打電話：接通');
  const s=document.getElementById('cst'),m=document.getElementById('tpm'),t=document.getElementById('tpc');if(t?.dataset.kid!==c.id)return;t.innerHTML=tplCall(c);if(m)m.innerHTML='';if(s){s.textContent='已接通';s.className='pill gr'}
  document.querySelector('.cbx [data-a=clrcb]')?.remove();const cb=document.getElementById('f-cb');if(cb)cb.value=''}
/* 送出區：初判、缺項；備註在送出的視窗填。推薦點、疑慮點與 AI 初判只給主管看 */
function kcSend(c){if(!isHR()||rvLocked(c)||c.review)return '';
  return `<section class="card" id="kcs" data-kid="${c.id}"><h2>送主管</h2>${judgeBox(c)}<div style="margin-top:12px">${kcMissBox(c)}</div><div class="row" style="margin-top:12px"><span class="sp"></span><button class="p" data-a="sendmgr">確認送出給主管</button></div></section>`}
/* 使用者動過帶入的內容，就變成自己填的回答 */
document.addEventListener('input',e=>{const t=e.target;if(t.dataset?.ref){delete t.dataset.ref;t.classList.remove('ref');t.closest('.qa')?.querySelector('.refn')?.remove()}},true);
