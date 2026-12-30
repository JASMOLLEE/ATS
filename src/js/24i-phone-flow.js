/* ---------- 電訪頁流程：聯絡資訊與備註 → 錄音與逐字稿 → 電訪題目（履歷有的先帶入當參考）→ 核對圖卡、送主管 ---------- */
/* 履歷有寫的，依 104 履歷固定的欄位名稱與字詞，在這台電腦上抓原句（不交給 AI）。只當參考：沒有在電話中確認，就不算提到、不計分 */
const RC_Q={q2:'work',q3:'exp',q22:'mode',q20:'heart',q8:'drive',q6:'field',q10:'diy',q7:'car',q11:'area',q12:'payNow',q13:'payWant',q14:'start'};
const RC_W={exp:/業務|銷售|門市|專櫃|櫃姐|導購|店員|客服|接待|服務人員|房仲/,mode:/外勤|到府|跑外|輪班|排班|早晚班|業績/,heart:/客訴|主動(協助|關心|幫)|滿意度|回頭客/,field:/外勤|到府|跑外|搬運|搬貨|體力/,drive:/業績|達標|達成率|獎金/,diy:/修繕|水電|裝潢|裝修|木工|油漆|五金|組裝|系統櫃|室內設計|施工|自己(動手|裝)/};
function rzCard(text){const R=rzRows(text),v={},cut=s=>s.length>80?s.slice(0,79)+'…':s,lab=(...K)=>{for(const k of K){const x=R.find(([h,l])=>h==='l'&&l.startsWith(k)&&/^[\s:：　]/.test(l.slice(k.length)));if(x){const t=x[1].slice(k.length).replace(/^[\s:：　]+/,'').trim();if(t)return cut(t)}}return ''};
  /* 希望條件、推薦人不是他做過的事，不拿來當經驗 */
  let h='';const own=[],job=[];for(const [k,l] of R){if(k==='h'){h=l;continue}if(/^(求職條件|推薦人|履歷使用規範|教育背景|語文能力|附件)$/.test(h)||/^(希望|工作性質|上班時段|可上班日|最高學歷|居住地|聯絡|E-mail)/.test(l))continue;(h==='工作經歷'?job:own).push(l)}
  const S1=job.concat(own).flatMap(l=>l.split(/(?<=[。；])/)).map(x=>x.replace(/^工作內容[\s　]*/,'').replace(/^\d+[.、]\s*/,'').trim()).filter(x=>x.length>=4);
  for(const k in RC_W){const x=S1.find(s=>RC_W[k].test(s));if(x)v[k]=cut(x)}
  const w=job.filter(l=>/\d\s*(年|個月)/.test(l)).slice(0,2).join('；')||lab('最近工作')||job[0];if(w)v.work=cut(w);
  const pay=job.find(l=>/(月薪|薪資|底薪|時薪)[^\n]*\d/.test(l));
  Object.entries({car:lab('自備車輛'),area:lab('希望地點'),payWant:lab('希望待遇'),start:lab('可上班日'),payNow:pay&&cut(pay)}).forEach(([k,t])=>{if(t)v[k]=t});return v}
const rcM=new WeakMap(),rcOf=c=>{const t=String(c.resumeText||''),m=rcM.get(c);if(m&&m.t===t)return m.v;const v=t.trim()?rzCard(t):{};rcM.set(c,{t,v});return v};
const rcV=(c,k)=>rcOf(c)[k]||'';
const rcRef=(c,q)=>rcV(c,RC_Q[q]);
const rcAi=()=>aiInfo.ok&&aiInfo.configured!==false;
/* 送 AI 的電訪回答：從履歷帶入再確認的不送原句，只說「和履歷一樣」 */
const RZ_SAME='和履歷寫的一樣，電話中已確認';
const rzOut=(c,t)=>{const s=rzNm(t);if(!s)return t||'';const hit=Object.values(rcOf(c)).concat(Object.values(c.ai?.rc?.v||{})).map(rzNm).filter(Boolean).some(r=>{if(r.length<=8)return r.length>3&&s.includes(r);for(let i=0;i+8<=r.length;i++)if(s.includes(r.slice(i,i+8)))return true;return false});return hit?RZ_SAME:t};
const aiAns=(c,a)=>a?.conf!=null?a.text||'':rzOut(c,a?.text);/* 有 conf 的是依逐字稿寫的，不是履歷 */
/* TA 族群：由人選；104 對話分類時 AI 可能先填（c.taAi=1），送主管的視窗裡由人確認，沒選不能送 */
const taField=c=>`<label>TA 族群（請確認）<select name="ta" id="f-sta">${opts(TAS,c.ta,'請選擇')}</select>${c.ta&&c.taAi?'<span class="small mute">系統先填的，不對請改。</span>':''}</label>`;
const taSave=(c,v)=>{if(!TAS.includes(v)){toast('請先選 TA 族群');return false}const was=c.ta;c.ta=v;delete c.taAi;if(was!==v)log(c,'TA 族群：'+(was||'未分類')+' → '+v);return true};
const resUrlBtn=c=>{const u=resumeUrl(c);return /^https?:\/\//i.test(u)?`<a class="btn s" href="${esc(u)}" target="_blank" rel="noopener noreferrer">開 104</a>`:''};
/* 沒有履歷就直接在這裡上傳 104 下載的 PDF */
const resBtn=c=>resCan()&&(resHas(c)||c.resumeText)?`<button class="s" data-a="pdfres" data-id="${c.id}">下載履歷</button>`:isHR()?`<button class="s p" data-a="resup" data-id="${c.id}">上傳履歷</button>`:'<span class="pill r">還沒有履歷</span>';
const resLine=c=>`<div class="row resl">${resBtn(c)}${resUrlBtn(c)}</div>`;
/* 最上面：打電話要用的都在這裡 */
/* 只放 104 履歷頁；沒有履歷連結就不放，不拿聊天頁頂替 */
/* 固定在畫面底部：還缺幾題必填、跳到下一題；接著提醒居住地區；都好了就去核對圖卡。捲到圖卡時自然停在題目下方 */
const qNext=c=>{const m=kcOf(c).m,q=script(c).find(q=>KC_NQ[q.id]&&m[KC_NQ[q.id]]==='none');return q?KC_NQ[q.id]:kcMiss(c)[0]?.[0]||''};
const qBar=c=>{if(!kcSend(c))return '';const n=kcMiss(c).length,g=!n&&!locOf(c).sure&&script(c).some(q=>q.id==='q11');return `<div class="qbar" data-kid="${c.id}"><span>${n?`還有 <b>${n}</b> 題必填，填完才能送主管`:g?'還沒選居住地區':'<b class="okt">必填題都完成了</b>'}</span><span class="sp"></span>${n?'<button type="button" data-a="qnext">跳到下一題</button>':g?'<button type="button" data-a="qgeo">去選地區</button>':'<button type="button" class="p" data-a="qsend">核對圖卡、送主管</button>'}</div>`};
document.addEventListener('change',e=>{const id=e.target.dataset?.mn;if(!id||!isMgr())return;const k=byId(id),x=e.target.value.trim();if(!k||x===(k.mgrNote?.text||''))return;k.mgrNote={text:x,by:me.name,at:Date.now()};log(k,x?'主管備註：'+x:'主管清除備註');save();toast(x?'備註已儲存，電話班看得到':'備註已清除')});
/* 履歷預審、逐字稿展開後，重畫也保持展開 */
document.addEventListener('toggle',e=>{const d=e.target.dataset||{};if(d.scr0)view.scrO=e.target.open?d.scr0:''},true);
/* 主管備註：主管在候選人頁寫，電話班在電訪頁最上面看到。存 c.mgrNote = {text,by,at} */
const mnShow=c=>c.mgrNote?.text?`<p class="cbn mnote"><b>主管備註</b>　<span class="small mute">${esc(c.mgrNote.by)}｜${fmt(c.mgrNote.at)}</span>\n${esc(c.mgrNote.text)}</p>`:'';
const mnForm=c=>(c.stage==='invite'||c.stage==='phone')&&!c.review?`<section class="card"><h2>給電話班的備註</h2><p class="small mute" style="margin:4px 0 8px">會顯示在電訪頁最上面，填完自動儲存。${c.mgrNote?.at?`${esc(c.mgrNote.by)}｜${fmt(c.mgrNote.at)} 更新`:''}</p><textarea data-mn="${c.id}" rows="3" aria-label="給電話班的備註" placeholder="例如：請多問外勤經驗">${esc(c.mgrNote?.text||'')}</textarea></section>`:'';
/* 提早結束：聊一下就知道不適合，或對方沒意願，不用填完必填題，寫一句原因就好；已經填的回答照樣留著。
   不適合 → 初判「不推薦」送主管審核，由主管決定（review.early）；對方沒意願 → 直接移到歷史人選庫 */
const END_R=[['no','我覺得不適合，送主管審核'],['decl','對方沒有意願']];
const endCan=c=>isHR()&&!isMsg()&&c.stage==='phone'&&!c.review&&!ro(c);
const earlyTag=c=>c.review?.early?'<span class="pill a" title="電話班提早結束電訪，題目沒有問完">提早結束</span>':'';
function endEarly(c,f){const note=(f.note||'').trim(),err=!END_R.some(x=>x[0]===f.reason)?'請選結果':!note?'請寫一句原因':'';if(err)return err;
  const a=c.callAppt;if(a){a.conn=a.conn||Date.now();if(!a.done){a.done=true;a.doneAt=Date.now()}}c.callback=null;
  if(f.reason==='no'){c.call.judge={...(c.call.judge||{}),rec:'不推薦',comment:note};genSummary(c);Object.assign(c.summary,{rec:'不推薦',recHR:'不推薦',fit:40,comment:note});c.review.early=1;log(c,'電訪提早結束，初判不推薦，送主管審核｜'+note);return ''}
  c.prevStage=c.stage;c.reject={reason:'候選人婉拒',note,cat:f.cat||'',hrCat:''};c.rejAt=Date.now();c.hist=null;setStage(c,'reject');c.status='已結案';log(c,`電訪提早結束：候選人婉拒${f.cat?'（'+f.cat+'）':''}｜${note}`);return ''}
function callBox(c){const a=c.callAppt,n=(c.phone||'').replace(/[^\d+]/g,'');
  const cbk=`<span class="cbrow"><label class="small mute" for="f-cb">回撥</label><input type="datetime-local" id="f-cb" value="${c.callback?toLocalInput(c.callback):''}"><button class="s" data-a="setcb">設定</button>${c.callback?'<button class="s" data-a="clrcb">清除</button>':''}</span>`;/* 有設回撥才放外面 */
  const askLive=script(c).some(q=>q.id==='q11')&&!rvLocked(c);/* 第 11 題旁就有居住地區，不重複放 */
  return `<section class="card cbx">${rvSt(c.review)==='followup'?`<div class="banner r" style="margin:0 0 12px"><b>主管補問：</b>${esc(c.review.ask)}</div>`:''}
  <div class="row"><h2><a href="#cand-${c.id}" title="開啟候選人頁面">${esc(c.name)}</a></h2><span class="sp"></span>${resBtn(c)}</div>
  <div class="row cbm">${n?`<a class="tel" href="tel:${n}">${esc(c.phone)}</a>`:'<input data-f="phone" inputmode="tel" aria-label="電話" placeholder="填電話">'}<button data-a="callres" data-v="未接">未接</button>${endCan(c)?`<button data-a="endearly" data-id="${c.id}">提早結束</button>`:''}${c.callback?cbk:''}</div>
  ${c.callback&&c.callback<=Date.now()?`<p class="small" style="margin:8px 0 0"><span class="pill r">回撥已到期</span> ${fmt(c.callback)}</p>`:''}
  ${mnShow(c)}${[['電訪前提醒',c.pre],['訊息班備註',a?.note]].filter(x=>x[1]).map(([l,t])=>`<p class="cbn"><b>${l}</b>\n${esc(t)}</p>`).join('')}
  ${askLive?'':`<div class="locrow"><b class="small">居住地區</b>${liveSel(locOf(c),{cid:c.id})}${liveNote(c,1)}</div>`}
  ${a?.info?`<div class="cbn">${esc(a.info.summary)}</div>`:''}
  ${resFull(c)}${chatOnly(c,1)}${pastBox(c)}</section>`}
/* 沒有「已接通」按鈕：開始填回答、上傳錄音或用逐字稿，就代表已接通。回撥提醒跟著清掉。只更新這幾處，不重畫整頁，避免打字中斷 */
function connMark(c){const a=c?.callAppt;if(!a||a.conn||a.done||c.stage!=='phone'||c.review)return;a.conn=Date.now();a.confirmed=true;c.status='已接通';c.callback=null;log(c,'撥打電話：接通');
  if(document.getElementById('recb')?.dataset.kid!==c.id)return;phOpt(c);
  document.querySelector('.cbx [data-a=clrcb]')?.remove();const cb=document.getElementById('f-cb');if(cb)cb.value=''}
/* 送出區：初判、缺項；備註在送出的視窗填。推薦點、疑慮點與 AI 初判只給主管看 */
function kcSend(c){if(!isHR()||rvLocked(c)||c.review)return '';
  return `<section class="card" id="kcs" data-kid="${c.id}"><h2>送主管</h2>${judgeBox(c)}<div style="margin-top:12px">${kcMissBox(c)}</div><div class="row" style="margin-top:12px"><span class="sp"></span><button class="p" data-a="sendmgr">確認送出給主管</button></div></section>`}
/* 使用者動過帶入的內容，就變成自己填的回答 */
document.addEventListener('input',e=>{const t=e.target;if(t.dataset?.ref){delete t.dataset.ref;t.classList.remove('ref');t.closest('.qa')?.querySelector('.refn')?.remove()}},true);
