/* ---------- 電訪頁流程：① 依履歷先做圖卡 → ② 電訪（履歷有的先帶入當參考）→ ③ 錄音與逐字稿 → ④ 送主管 ---------- */
/* 履歷圖卡存在 c.ai.rc = {at,n,v:{圖卡欄位:文字}}。只當參考：沒有在電話中確認，就不算提到、不計分 */
const RC_Q={q2:'work',q3:'exp',q22:'mode',q20:'heart',q8:'drive',q6:'field',q10:'diy',q7:'car',q11:'area',q12:'payNow',q13:'payWant',q14:'start'};
const rcV=(c,k)=>c.ai?.rc?.v?.[k]||'';
const rcRef=(c,q)=>rcV(c,RC_Q[q]);
const rcAi=()=>aiInfo.ok&&aiInfo.configured!==false;
const rcCan=c=>isHR()&&!ro(c)&&!rvLocked(c)&&rcAi()&&String(c.resumeText||'').trim().length>=30;
const rcBusy=new Set(),rcTried=new Set();
async function rcRun(id){const c=byId(id);if(!c||rcBusy.has(id))return;rcBusy.add(id);
  try{const t=c.resumeText,r=await aiCall('/api/ai/rcard',{resume:t.split(c.name).join('')}),k=byId(id);if(!k)return;
    k.ai=Object.assign({},k.ai,{rc:{at:Date.now(),n:t.length,v:r.v||{}}});if(TAS.includes(r.ta)&&(!k.ta||k.taAi)){k.ta=r.ta;k.taAi=1}log(k,'AI 依履歷整理圖卡','AI');save()}
  finally{rcBusy.delete(id)}}
/* 負責的人打開電訪頁就自動做一次；履歷更新過會重做。正在打字時先不重畫 */
function rcAuto(c){const rc=c.ai?.rc,key=c.id+(c.resumeText||'').length;if(callHr(c)!==me.id||!rcCan(c)||rc&&rc.n===c.resumeText.length||rcTried.has(key))return;
  rcTried.add(key);rcRun(c.id).catch(e=>console.warn('rcard',e.message)).finally(laterRender);}
/* TA 族群：AI 依履歷先填（c.taAi=1），送主管的視窗裡由人確認，沒選不能送 */
const taField=c=>`<label>TA 族群（請確認）<select name="ta" id="f-sta">${opts(TAS,c.ta,'請選擇')}</select>${c.ta&&c.taAi?'<span class="small mute">AI 依履歷先填的，不對請改。</span>':''}</label>`;
const taSave=(c,v)=>{if(!TAS.includes(v)){toast('請先選 TA 族群');return false}const was=c.ta;c.ta=v;delete c.taAi;if(was!==v)log(c,'TA 族群：'+(was||'未分類')+' → '+v);return true};
const resUrlBtn=c=>{const u=resumeUrl(c);return /^https?:\/\//i.test(u)?`<a class="btn s" href="${esc(u)}" target="_blank" rel="noopener noreferrer">開 104</a>`:''};
/* 履歷一律由 104 書籤抓；沒抓到只說明怎麼抓 */
const resBtn=c=>resCan()&&(resHas(c)||c.resumeText)?`<button class="s" data-a="pdfres" data-id="${c.id}">下載履歷</button>`:'<span class="pill r" title="在 104 打開他的履歷，按一次書籤就會抓進來">還沒抓到履歷</span>';
const resLine=c=>`<div class="row resl">${resBtn(c)}${resUrlBtn(c)}</div>`;
/* 最上面：打電話要用的都在這裡 */
const callLogs=c=>c.timeline.filter(e=>/^(撥打電話：|設定回撥|已撥打電訪|電訪未接)/.test(e.text)).slice(0,5);
function callBox(c){const a=c.callAppt,n=(c.phone||'').replace(/[^\d+]/g,''),tent=a&&a.confirmed===false&&!a.done,ok=a?.conn,L=callLogs(c);
  const st=!a?['未預約','']:a.done?['已撥打','gr']:ok?['已接通','gr']:tent?['暫定','']:a.at<=Date.now()?['時間已到','r']:['待撥打','a'];
  return `<section class="card cbx">${c.review?.state==='followup'?`<div class="banner r" style="margin:0 0 12px"><b>主管補問：</b>${esc(c.review.ask)}</div>`:''}
  <div class="row"><h2><a href="#cand-${c.id}" title="開啟候選人頁面">${esc(c.name)}</a></h2><span class="pill ${st[1]}">${st[0]}</span><span class="small mute">${esc(c.jobType)}${a?`｜${fmt(a.at)}｜${esc(UN(a.hr))}`:''}</span><span class="sp"></span>${resBtn(c)}${resUrlBtn(c)}</div>
  <div class="row cbm">${n?`<a class="tel" href="tel:${n}">${esc(c.phone)}</a>`:'<input data-f="phone" inputmode="tel" aria-label="電話" placeholder="填電話">'}<button class="p" data-a="callres" data-v="接通" ${tent?'disabled':''}>已接通</button><button data-a="callres" data-v="未接" ${tent?'disabled':''}>未接</button><span class="cbrow"><label class="small mute" for="f-cb">回撥</label><input type="datetime-local" id="f-cb" value="${c.callback?toLocalInput(c.callback):''}"><button class="s" data-a="setcb">設定</button>${c.callback?'<button class="s" data-a="clrcb">清除</button>':''}</span></div>
  ${tplCall(c)}
  ${tent?`<div class="banner" style="margin:10px 0 0">對方還沒確認這個時間，先不要撥打。<button class="s" data-a="apconfirm" data-id="${c.id}">對方已確認</button></div>`:''}
  ${c.callback&&c.callback<=Date.now()?`<p class="small" style="margin:8px 0 0"><span class="pill r">回撥已到期</span> ${fmt(c.callback)}</p>`:''}
  ${c.pre||a?.note?`<p class="cbn">${esc([c.pre,a?.note].filter(Boolean).join('\n'))}</p>`:''}
  <div class="locrow"><b class="small">居住地區</b>${liveSel(locOf(c),{cid:c.id})}${liveNote(c,1)}</div>
  <details class="zd"><summary>更多${L.length?`<span class="small mute">（撥打紀錄 ${L.length}）</span>`:''}</summary>${L.length?`<ul class="todo">${L.map(e=>`<li><span class="small mute nw">${fmt(e.t)}</span><span>${esc(e.text)}</span><span class="small mute">${esc(e.by)}</span></li>`).join('')}</ul>`:'<p class="small mute">還沒有撥打紀錄。</p>'}
   ${a&&!a.done?`<div class="row" style="margin-top:8px"><button class="s" data-a="editappt" data-id="${c.id}">修改／取消電訪</button><button class="s" data-a="noans">退回訊息班改約</button></div>`:''}
   ${a?.info?`<div class="cbn">${esc(a.info.summary)}</div>`:''}${chatBox(c)}${pastBox(c)}</details></section>`}
/* 送出區：初判、備註、缺項。推薦點、疑慮點與 AI 初判只給主管看 */
function kcSend(c){if(!isHR()||rvLocked(c)||c.review)return '';
  return `<section class="card" id="kcs" data-kid="${c.id}"><h2><i class="stp">4</i>送主管</h2>${judgeBox(c)}<label class="small mute" style="display:block;margin-top:12px">備註${kcTa(c,'memo',kcOf(c).memo,2,'選填')}</label><div style="margin-top:12px">${kcMissBox(c)}</div><div class="row" style="margin-top:12px"><span class="sp"></span><button class="p" data-a="sendmgr">確認送出給主管</button></div></section>`}
/* 使用者動過帶入的內容，就變成自己填的回答 */
document.addEventListener('input',e=>{const t=e.target;if(t.dataset?.ref){delete t.dataset.ref;t.classList.remove('ref');t.closest('.qa')?.querySelector('.refn')?.remove()}},true);
