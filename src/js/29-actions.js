/* ---------- actions ---------- */
const dutyBusy=(u,d,q)=>S.cands.filter(k=>k.callAppt&&!k.callAppt.done&&k.callAppt.hr===u&&k.stage!=='reject'&&dkey(k.callAppt.at)===d&&slotIdx(k.callAppt.at)===q);
let phoneSel=null;const cur=()=>{const h=location.hash.slice(1);return h.startsWith('cand-')?byId(h.slice(5)):h.startsWith('phone-')?byId(h.slice(6)):h==='phone'?byId(phoneSel):null};
const val=id=>document.getElementById(id)?.value??'';
function genSummary(c){const qs=script(c),A=c.call.answers;const pts=qs.map(q=>{const a=A[q.id];const v=a&&[a.pick,a.text].filter(Boolean).join('｜');return v?`${q.key}：${v.replace(/\n+/g,' ')}`:''}).filter(Boolean);
  const keep=c.summary;const rec=keep?.rec||'待確認';const fit=keep?.fit??({'推薦':80,'待確認':65,'不推薦':40}[rec]);
  c.summary={points:pts,fit,rec,comment:keep?.comment||'',todo:keep?.todo||'',at:Date.now()};if(c.callAppt&&!c.callAppt.done){c.callAppt.done=true;c.callAppt.doneAt=Date.now()}c.status='電訪完成';log(c,`整理通話記錄成重點摘要（${pts.length} 題）`)}
function readAnswers(c){document.querySelectorAll('[data-ans]').forEach(t=>{const q=t.dataset.ans;const a=c.call.answers[q]||(c.call.answers[q]={text:'',pick:''});a.text=t.value});document.querySelectorAll('[data-pick]').forEach(t=>{const q=t.dataset.pick;const a=c.call.answers[q]||(c.call.answers[q]={text:'',pick:''});a.pick=t.value})}
function csv(){const L=filtered();const cols=['姓名','階段','狀態','職缺類型','TA 族群','來源','電話','負責人','班別','匹配度','初判','面談門市','面試時間','聯繫日期'];
  const q=v=>`"${String(v??'').replace(/"/g,'""')}"`;
  return '\ufeff'+[cols,...L.map(c=>[c.name,SL[c.stage],c.status,c.jobType,c.ta,c.source,c.phone,UN(c.owner),chName(c),c.summary?.fit??'',c.summary?.rec??'',c.interview?.store||'',c.interview?.at?fmt(c.interview.at):'',fmtD(c.contactAt)])].map(r=>r.map(q).join(',')).join('\r\n')}
async function exportCsv(){return saveText(`特力屋ATS_候選人_${toLocalDate(Date.now())}.csv`,csv())}
async function saveText(name,data){
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();a.remove();toast('已匯出 '+name)}catch(e){toast('匯出失敗')}}
function bulkVoice(files){const L=S.cands.filter(c=>c.stage==='phone'&&!(c.review&&c.review.state!=='followup'));let ok=0;const miss=[];
  [...files].forEach(f=>{const c=L.find(x=>f.name.includes(x.name));if(!c){miss.push(f.name);return}c.call.rec=f.name;log(c,'對應錄音檔 '+f.name);ok++});
  save();render();toast(`已對應 ${ok} 個錄音檔${miss.length?`；${miss.length} 個找不到對象：${miss.join('、')}`:''}`)}
function readSummary(c){const s=c.summary;s.points=val('f-pts').split('\n').map(x=>x.trim()).filter(Boolean);s.fit=+val('f-fit');s.rec=val('f-rec');s.comment=val('f-cmt');s.todo=val('f-todo');if(c.review?.state==='followup')c.review.reply=val('f-reply')}
function sched(c,t,store){if(!t)return toast('請選擇面試時間');const clash=S.cands.find(o=>o!==c&&o.interview?.at&&o.stage!=='reject'&&Math.abs(o.interview.at-t)<H);
  if(clash){toast(`時段衝突：${clash.name} 已排 ${fmt(clash.interview.at)}`);return false}
  const old=c.interview?.at;c.interview={at:t,store:store||c.interview?.store||''};c.status='已排面試';log(c,(old?'面試改期 ':'排定面試 ')+fmt(t)+(c.interview.store?'｜'+c.interview.store:''));return true}
document.addEventListener('click',e=>{
  const go=e.target.closest('[data-go]');if(go){location.hash='cand-'+go.dataset.go;return}
  const off=e.target.closest('[data-off]');if(off){toast('這個時段沒有電話班上班，請先看「排班」');return}
  const sl=e.target.closest('[data-slot]');if(sl&&!e.target.closest('a')){openBook(+sl.dataset.slot);return}
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;const c=cur();
  const A={
   declrep(){const k=byId(b.dataset.id);if(k&&k.reject){k.reject.replied=!k.reject.replied;log(k,k.reject.replied?'已禮貌回覆婉拒':'取消已回覆標記');save();render()}},
   declundo(){const k=byId(b.dataset.id);if(!k)return;modal('移回待聯繫',`<p>把 ${esc(k.name)} 移回「待聯繫」？</p>`,()=>{k.stage='invite';k.status='待聯繫';k.intent=null;k.reject=null;log(k,'從不能電訪名單移回待聯繫')},'移回')},
   dirwrite(){modal('寫給主管',`<label>內容<textarea name="text" rows="5" required></textarea></label>`,f=>{if(!f.text.trim()){toast('請輸入內容');return false}S.msgs.unshift({id:uid('m'),at:Date.now(),from:me.name,role:ROLE_N[me.role],text:f.text.trim(),read:false});toast('已送給主管')},'送出')},
   setlater(){const l=c.later||{};modal('後續聯絡｜'+c.name,`<label>預計可再聯絡／可上班日<input type="date" name="d" value="${l.date?toLocalDate(l.date):''}" required></label><label>標籤（例：過年後可上班）<input name="tag" value="${esc(l.tag||'')}" placeholder="例：過年後可上班"></label><label>備註<textarea name="note" rows="3" placeholder="對方說明、何時再聯絡">${esc(l.note||'')}</textarea></label>`,f=>{if(!f.d){toast('請選日期');return false}const was=c.stage;if(was!=='later')c.prevStage=was;c.later=Object.assign({},c.later,{date:parseDate(f.d),tag:f.tag.trim(),note:f.note.trim(),by:me.name,mgr:c.later?.mgr||''});setStage(c,'later');c.status='後續聯絡';log(c,`設為後續聯絡：${fmtD(c.later.date)}${c.later.tag?'｜'+c.later.tag:''}`);save();render();toast('已設為後續聯絡')},'儲存')},
   laterback(){const p=c.prevStage&&c.prevStage!=='later'?c.prevStage:'invite';setStage(c,p);c.status='已聯絡，續追';log(c,'後續聯絡完成，回到「'+SL[p]+'」');save();render()},
   mglater(){const k=byId(b.dataset.id);if(!k||!k.later)return;k.later.mgr=b.dataset.v;log(k,'主管決定：'+(b.dataset.v==='keep'?'保留後續追蹤':'不再追蹤'));save();render()},
   mgtag(){const k=byId(b.dataset.id);if(!k||!k.later)return;modal('標籤｜'+k.name,`<label>標籤<input name="tag" value="${esc(k.later.tag||'')}" placeholder="例：2 月可上班"></label>`,f=>{k.later.tag=f.tag.trim();save();render()},'儲存')},
   invtplsave(){const v=document.getElementById('f-invtpl').value;try{localStorage.setItem('tlw-invtpl',v)}catch(e){}toast('已儲存，請重新拖一次書籤');render()},
   invtplreset(){try{localStorage.removeItem('tlw-invtpl')}catch(e){}render()},
   atab(){view.at=b.dataset.v;if(b.dataset.v==='users')acctList=null;if(b.dataset.v==='ai')usageList=null;render()},
   dtab(){view.dt=b.dataset.v;render()},
   drange(){view.dr=+b.dataset.v;render()},
   cfgtab(){view.cfg=b.dataset.v;view.setOpen=true;save();render()},
   logmore(){view.lmax=(view.lmax||100)+100;render()},
   snaprefresh(){snapList=null;render()},
   snapnew(){modal('建立還原點','<label>名稱<input name="label" placeholder="例：週五下班前" value="手動還原點"></label>',f=>{snapSave(f.label||'手動還原點').then(()=>{toast('已建立還原點');snapList=null;render()}).catch(e=>toast('建立失敗：'+(e.message||e)))},'建立')},
   snaprestore(){const id=b.dataset.id;modal('還原到此版本','<p>候選人、排班、發送登記與設定都會回到那個時間的狀態，之後的修改會消失。<br>還原前會先自動存一份目前資料，可再還原回來。</p>',()=>{snapRestore(id)},'確定還原')},
   goalsave(){S.goal={text:val('f-goal').trim(),by:me.name,at:Date.now()};save();render();toast('已更新招募目標方向')},
   ambook(){openBook(+b.dataset.t,b.dataset.id,'104 訊息約定')},
   rmode(){view.rm=b.dataset.v;save();render()},
   rgsel(){view.rgSel=b.dataset.n;render()},
   amback(){const k=byId(b.dataset.id);if(k){k.replyTime=false;k.sentSlotsAt=0;k.offeredSlots=[];k.lastReply=null;log(k,'改傳可約時段訊息');save();render()}},
   amskip(){const k=byId(b.dataset.id);if(!k)return;modal('不處理',`<p>「${esc(k.name)}」先不處理？會從這份名單移除（對方再有新回覆時會重新出現）。</p>`,()=>{k.amSkip=Date.now();log(k,'104：標記不處理');toast('已略過')},'確認不處理')},
   amcopy(){const e=document.getElementById('f-am-'+b.dataset.id);if(!e)return;navigator.clipboard.writeText(e.value).then(()=>toast('已複製，貼到 104 傳送即可'),()=>toast('無法自動複製，請手動選取'))},
   amsent(){const k=byId(b.dataset.id);if(!k)return;modal('確認已傳送',`<p>確定已在 104 傳給「${esc(k.name)}」了嗎？按確認後會從名單移到下一步。</p>`,()=>{if(k.callAppt){k.sentConfirmAt=Date.now();k.status=k.callAppt.confirmed===false?'電訪暫定':'已約電訪';log(k,'104：已傳送電訪時間確認訊息')}else{k.lastReply=null;k.replyTime=false;k.sentSlotsAt=Date.now();k.offeredSlots=(hlp.amS&&hlp.amS[k.id])||[];k.status='已傳可約時段，待對方回覆';log(k,'104：已傳送可約時段訊息')}if(hlp.am)delete hlp.am[k.id];toast('已記錄')},'確認已傳送')},   mcard(){if(byId(b.dataset.id))location.hash='#card-'+b.dataset.id},
   sendmgr(){readAnswers(c);const A=c.call.answers;const answers=script(c).map(q=>({key:q.key,text:A[q.id]?.text||'',pick:A[q.id]?.pick||''})).filter(x=>x.text||x.pick);if(!answers.length)return toast('還沒有填任何題目');
     modal('確認送出給主管','<label>給主管的備註<textarea name="note" placeholder="選填"></textarea></label><p class="small mute">送出後會自動做出摘要圖卡，主管可在「待審核」「已完成電訪」打開查看。</p>',f=>{sendMgr(c,answers,f.note)},'確認送出')},
   dirread(){const m=S.msgs.find(x=>x.id===b.dataset.id);if(m){m.read=true;save();render()}},
   offnew(){const k=byId(b.dataset.id),o=S.offers.find(x=>x.id===k.slotOffer);modal('提供面試時段｜'+k.name,offerFields(k,o),f=>{if(makeOffer(k,f)===false)return false;toast('已建立，請複製通知訊息或用 Email 寄出')},'建立')},
   offcopy(){const k=byId(b.dataset.id),o=S.offers.find(x=>x.id===k.slotOffer);if(!o)return;navigator.clipboard.writeText(offMsg(k,o)).then(()=>toast('已複製，可貼到 104 站內信、LINE 或 Email'),()=>toast('無法自動複製，請手動選取連結'))},
   mgsave(){const k=byId(b.dataset.id),g=id=>val('f-mg-'+id),mg=k.mg||(k.mg={});mg.nextAct=g('na');mg.result=g('rs');const stv=g('st'),iv=g('iv'),dc=g('dc'),sd=g('sd'),t=iv?+new Date(iv):0;
     if(t&&t!==k.interview?.at){if(sched(k,t,stv)===false)return}else k.interview={at:k.interview?.at||0,store:stv};
     if(dc){k.reject=k.reject||{reason:'',note:'',cat:'',hrCat:''};k.reject.hrCat=dc}else if(k.reject)k.reject.hrCat='';
     mg.start=sd?parseDate(sd):0;{const ad=g('ad');mg.actual=ad?parseDate(ad):0}k.stay90=g('s9');k.email=g('em').trim();log(k,'主管更新面談紀錄');save();render();toast('已儲存')},
   'm-pass'(){const k=byId(b.dataset.id);modal('通過 '+k.name,`<h3 style="margin:0">面談安排</h3>`+offerFields(k),f=>{
     const any=[1,2,3,4,5].some(i=>f['s'+i]);if(any){if(makeOffer(k,f)===false)return false}else if(f.store)k.interview={at:0,store:f.store};
     Object.assign(k.review,{state:'pass',decidedAt:Date.now(),note:f.note||k.review.note});setStage(k,'interview');k.status=k.slotOffer&&any?'待應徵者選時間':'待排面試';log(k,'審核通過'+(f.note?'：'+f.note:''));toast(any?'已通過，請複製通知訊息給應徵者':'已通過，可在候選人頁提供面試時段');location.hash='cand-'+k.id},'通過')},
   async hlpgo(){const msg=val('f-hm').trim();hlp.name=val('f-hn').trim();hlp.msg=msg;if(!msg)return toast('請先貼上對方的訊息');
     if(!aiInfo.ok){await aiCheck();if(!aiInfo.ok){hlp.err='AI 還沒連線，請管理者設定 AI 後端';return render()}}
     hlp.busy=true;hlp.err='';hlp.res=null;render();const sl=freeSlots();
     try{hlp.res=await aiCall('/api/ai/reply',{message:msg,name:hlp.name,slots:sl.map(s=>({label:s.label}))});hlp.slots=sl}catch(e){hlp.err='AI 失敗：'+e.message}
     hlp.busy=false;render()},
   hlpbook(){const nm=hlp.name||val('f-hn').trim(),k=nm&&S.cands.find(x=>x.name===nm&&x.stage==='invite'&&!x.callAppt);openBook(+b.dataset.t,k?k.id:'', '104 訊息約定')},
   editappt(){const k=byId(b.dataset.id);if(!k?.callAppt)return;if(k.callAppt.done)return toast('這通電訪已完成，不能修改');const ap=k.callAppt;openBook(ap.at,k.id,ap.note||'');setTimeout(()=>{const h2=dlgf.querySelector('h2');if(h2)h2.textContent='修改電訪：'+k.name;const rw=[...dlgf.querySelectorAll('.row')].pop();if(rw&&!dlgf.querySelector('[data-a=apcancel]'))rw.insertAdjacentHTML('beforebegin',`<button type="button" class="s" data-a="apcancel" data-id="${k.id}" style="align-self:flex-start;color:var(--ald)">取消這個電訪</button>`);const c=document.getElementById('f-btc');if(c)c.checked=ap.confirmed!==false;const h=document.getElementById('f-bthr');if(h&&[...h.options].some(o=>o.value===ap.hr))h.value=ap.hr},0)},
   hlpcopy(){navigator.clipboard.writeText(val('f-hr')).then(()=>toast('已複製，貼到 104 回覆即可'),()=>toast('無法自動複製，請手動選取'))},
   hlplater(){const name=hlp.name||val('f-hn').trim();if(!name)return toast('請先填應徵者姓名');const d=hlp.res.recontactDate,note=hlp.msg.slice(0,80);let k=S.cands.find(x=>x.name===name&&x.stage!=='reject');
     if(k){k.recontact=parseDate(d);k.recontactNote=note;k.status='暫緩聯絡';log(k,'暫緩聯絡，預計 '+d+' 再聯絡')}
     else{k=mk({id:uid('c'),name,source:'104 主動邀約',via:'104 訊息邀約',owner:me.id});k.recontact=parseDate(d);k.recontactNote=note;k.status='暫緩聯絡';k.timeline.unshift({t:Date.now(),by:me.name,text:'建檔：暫緩聯絡，預計 '+d+' 再聯絡'});S.cands.unshift(k)}
     save();toast('已設定，到期會出現在首頁待辦');hlp={msg:'',name:'',res:null,err:'',busy:false,slots:[]};render()},
   rcset(){const k=byId(b.dataset.id);modal('暫緩聯絡｜'+k.name,`<label>預計再聯絡日<input type="date" name="rc" required value="${k.recontact?toLocalDate(k.recontact):''}"></label><label>備註<input name="rn" value="${esc(k.recontactNote||'')}" placeholder="例：過年後再聯絡"></label>`,f=>{if(!f.rc){toast('請選日期');return false}k.recontact=parseDate(f.rc);k.recontactNote=f.rn||'';k.status='暫緩聯絡';log(k,'暫緩聯絡，預計 '+f.rc+' 再聯絡'+(f.rn?'：'+f.rn:''));toast('已設定')},'儲存')},
   rcdone(){const k=byId(b.dataset.id);k.recontact=0;k.recontactNote='';k.status='待聯繫';log(k,'已再次聯絡，取消暫緩');save();render()},
   impclear(){try{sessionStorage.removeItem('tlw-imp')}catch(e){}render()},
   impgo(){const d=impData();if(!d)return;const ix=[...document.querySelectorAll('[data-imp]:checked')].map(e=>+e.dataset.imp);if(!ix.length)return toast('請先勾選要帶入的人');let n=0,u=0;ix.forEach(i=>{const x=d.list[i],ex=impFind(x),ct=d.m==='resp'?impK[i]:0;if(ct===1||ct===5)return;const cl=impCls.res?.[i];if(ct===3){impMake(x,d,true);return}const e2=impMake(x,d,false);if(e2&&ct===2&&cl?.prefer)e2.prefer=cl.prefer;ex?u++:n++});
     try{sessionStorage.removeItem('tlw-imp')}catch(e){}save();toast(`已建立 ${n} 位${u?`，${u} 位已在系統（已補履歷連結）`:''}`);location.hash='list'},
   impfull(){window.__amMode=!!b.dataset.am;let d,ix,x;if(b.dataset.am){const k=byId(b.dataset.am);if(!k)return;x={name:k.name,progress:'有意願',snippet:k.lastReply?.text||'',full:'',url:k.chatUrl||''};window.__amx=x;d={list:[x]};ix=0;window.__amcl={cat:impDecl(chatLastTheirs(impText(x,k))||x.snippet)?3:2}}else{d=impData();if(!d)return;ix=+b.dataset.i;x=d.list[ix]}
     const e=impFind(x),cl=window.__amMode?window.__amcl:(impCls.res?.[ix]||{}),txt=impText(x,e);
     const lines=txt.split('\n').filter(l=>l.trim()&&l!=='---'),hasSide=lines.some(l=>/^(我方|對方)：/.test(l));
     const bub=hasSide?lines.map(l=>{const me=/^我方：/.test(l);return `<div class="bub${me?' ours':''}"><small>${me?'我方':'對方'}</small>${esc(l.replace(/^(我方|對方)：/,''))}</div>`}).join(''):`<div class="bub"><small>104 列表抓到的內容</small>${esc(txt||'（沒有內容）')}</div>`;
     const T=(S.templates||[]).filter(t=>t&&t.text),nm=x.name,fill=s=>String(s||'').replace(/\[(求職者名字|求職者姓名|候選人姓名|姓名)\]/g,nm);
     const L=t=>fmtD(t).slice(5)+'（週'+WK[wdOf(t)]+'）'+fmt(t).slice(6);
     const mk=ts=>ts.length===1?`${nm} 您好，感謝您的回覆！想請問 ${L(ts[0])} 方便進行約 15 分鐘的電話訪談嗎？若不方便，也請告訴我們您方便的時間，期待您的回覆，謝謝！`:`${nm} 您好，感謝您的回覆！想與您進行約 15 分鐘的電話訪談，預計安排在以下時段：\n${ts.map((t,i)=>`${i+1}. ${L(t)}`).join('\n')||'（請先選時段）'}\n請問以上時段有哪個不方便嗎？若都方便，我們會先安排第 1 個時段；若有不方便或想調整，也請告訴我們您方便的時間，謝謝！`;
     const c0=e||{id:'imp'+ix,name:nm,prefer:cl.prefer,lastReply:{text:x.snippet}};if(!e)c0.prefer=cl.prefer;
     const cat=cl.cat===3||cl.cat===4?cl.cat:2,taken=takenSet(c0.id),pool=allFree().filter(t=>t<Date.now()+7*864e5);
     window.__impIx=ix;window.__impMk=mk;window.__impSel=cat===2&&!cl.human?assignSlots(c0,1).slice():[];window.__impAuto=cat===2&&!cl.human;window.__impSlotChip=window.__impAuto;hlp.amS=hlp.amS||{};if(cat===2)hlp.amS['imp'+ix]=window.__impSel.slice();
     window.__impSug=[];const add=(l,tx,hi)=>{window.__impSug.push(tx);return `<option value="${window.__impSug.length-1}">${hi?'★ ':''}${esc(l)}</option>`};
     let chips='',first='';
     if(cat===3){first=cl.reply||fill((T.find(t=>/^6/.test(t.name))||{}).text)||'';chips+=add('AI 禮貌回覆',first,1);const t5=T.find(t=>/^5/.test(t.name));if(t5)chips+=add('詢問婉拒原因',fill(t5.text));const t6=T.find(t=>/^6/.test(t.name));if(t6)chips+=add('婉拒後回覆',fill(t6.text))}
     else if(cat===4){const t2=T.find(t=>/^2/.test(t.name));first=t2?fill(t2.text).replace('[日期]',cl.agreed||'').replace('（[星期]）','').replace('[時間]',''):'';chips+=add('確認電訪時間',first,1)}
     else if(!cl.human){first=mk(window.__impSel);chips+=add('給可約時段（用下方選的時段）',first,1)}
     T.forEach(t=>{if(cat===3&&/^[56]/.test(t.name))return;if(/^[1-7]/.test(t.name)||/^其他/.test(t.name))chips+=add(t.name.replace(/^\d\s*/,''),fill(t.text))});
     const days=[...new Set(pool.map(dayStart))].slice(0,6),sb=cat===2?`<div><b class="small">可約時段（來自排班，標示當時上班的電話班；灰色＝已給別人）</b><div class="slotbox">${days.map(dy=>`<div class="dy">${fmtD(dy).slice(5)}（週${WK[wdOf(dy)]}）</div>${pool.filter(t=>dayStart(t)===dy).map(t=>`<button type="button" class="sl ${window.__impSel.includes(t)?'on':''}" data-a="impslot" data-t="${t}" ${taken.has(t)?'disabled':''} title="上班：${esc(dutyList(t).map(UN).join('、'))}">${fmt(t).slice(6)}｜${esc(dutyList(t).map(UN).join('、'))}</button>`).join('')}`).join('')||'<span class="small mute">近 7 天排班沒有空檔，請先到「排班」登記上班時段</span>'}</div></div>`:'';
     const hum=cl.human?`<div class="banner"><b>這則需要你自己回覆</b>${cl.humanNote?'：'+esc(cl.humanNote):''}</div>`:'';
     modal('完整訊息：'+nm,`<div class="imp2"><div class="impL">${hum}<div><b class="small">${cat===3?'不能電訪':cat===4?'已約好時間':'待給時段'}｜可傳的訊息</b></div>${sb}<label class="small" style="display:block">選擇要傳的訊息<select id="f-sug" data-a-ch="impsug" style="width:100%;margin-top:4px">${chips}</select></label><textarea id="f-chat" placeholder="${cl.human?'需要人自己輸入的回覆':'選上面的罐頭，或自己輸入'}">${esc(cl.human?'':first)}</textarea><div class="acts"><button type="button" class="p" data-a="impfill" data-i="${ix}">開啟這個人的 104 對話（並複製訊息）</button><button type="button" data-a="chatcopy">複製</button></div><div class="acts"><button type="button" data-a="impsent" data-i="${ix}">我已在 104 送出，記錄到系統</button></div><p class="small mute" style="margin:0">會在新分頁開啟這個人的 104 對話頁，訊息已複製，貼上後請確認內容並自己按「傳送訊息」。</p></div><div class="cv" id="cv">${bub}</div></div>`,()=>{},'關閉');
     dlg.classList.add('big');setTimeout(()=>{const c=document.getElementById('cv');if(c)c.scrollTop=c.scrollHeight},50)},
   impslot(){const t=+b.dataset.t,sel=window.__impSel||[],k=sel.indexOf(t);if(k>=0)sel.splice(k,1);else{if(sel.length>=4)return toast('最多給 4 個時段');sel.push(t)}sel.sort((a,b)=>a-b);b.classList.toggle('on',k<0);hlp.amS['imp'+window.__impIx]=sel.slice();if(window.__impAuto){const ta=document.getElementById('f-chat');if(ta)ta.value=window.__impMk(sel)}},
   impchip(){window.__impAuto=!!window.__impSlotChip&&+b.dataset.k===0;const t=window.__impSug?.[+b.dataset.k];const ta=document.getElementById('f-chat');if(ta&&t!=null){ta.value=t;ta.focus()}},
   impfill(){const t=val('f-chat');if(!t.trim())return toast('沒有內容');const x=window.__amMode?window.__amx:impData()?.list?.[+b.dataset.i];
     const cp=()=>navigator.clipboard.writeText(t).then(()=>true,()=>false);
     if(x&&x.url){cp().then(ok=>{toast(ok?'訊息已複製，在 104 輸入框貼上後確認並自己按傳送':'請自行複製上方訊息');});if(!window.open(x.url+'#atsfill='+encodeURIComponent(t),'_blank'))toast('瀏覽器擋住了新分頁，請允許彈出視窗')}
     else if(window.opener&&!window.opener.closed){window.opener.postMessage({ats:'fill',name:x?.name||'',text:t},'*');toast('已填入 104 輸入框，請確認後自己按傳送')}
     else cp().then(()=>toast('已複製，請到 104 貼上'),()=>toast('請手動複製'))},
   chatfill(){const t=val('f-chat');if(!t.trim())return toast('沒有內容');if(window.opener&&!window.opener.closed){window.opener.postMessage({ats:'fill',text:t},'*');toast('已填入 104 輸入框，請確認後自己按傳送')}else navigator.clipboard.writeText(t).then(()=>toast('找不到 104 視窗，已複製，請貼到 104'),()=>toast('找不到 104 視窗，請手動複製'))},
   chatcopy(){navigator.clipboard.writeText(val('f-chat')).then(()=>toast('已複製'),()=>toast('無法自動複製，請手動選取'))},
   chatrec(){const d=impData();if(!d||d.m!=='chat')return;const cat=+b.dataset.cat,x={name:d.name,progress:'有意願',job:d.job,snippet:chatLastTheirs(d.thread).slice(0,200),full:d.thread};
     modal('確認已送出',`<p>你已經在 104 按下「傳送訊息」，把這則訊息送給「${esc(x.name)}」了嗎？</p><p class="small mute">確認後系統會記錄為「${cat===3?'訊息婉拒':'已傳時段，待對方回覆'}」。還沒按傳送請先取消。</p>`,()=>{recSent(x,cat,['chat-'+x.name]);try{sessionStorage.removeItem('tlw-imp')}catch(er){}location.hash='home'},'確認已送出')},
   impsent(){const d=window.__amMode?{list:[window.__amx]}:impData();if(!d)return;const ix=+b.dataset.i,x=d.list[ix],cat=(window.__amMode?window.__amcl:(impCls.res?.[ix]||{})).cat===3?3:2;
     modal('確認已送出',`<p>你已經在 104 按下「傳送訊息」，把這則訊息送給「${esc(x.name)}」了嗎？</p><p class="small mute">確認後系統會記錄為「${cat===3?'訊息婉拒':'已傳時段，待對方回覆'}」，並從這份清單移除。還沒按傳送請先取消。</p>`,()=>{recSent(x,cat,['imp'+ix]);impCls={sig:'',busy:false,res:{},err:''}},'確認已送出')},
   impcopy(){const t=document.querySelector('[data-impr="'+b.dataset.i+'"]');if(t)navigator.clipboard.writeText(t.value).then(()=>toast('已複製，貼到 104 回覆即可'),()=>toast('無法自動複製，請手動選取'))},
   impreclass(){const d=impData();if(d){impCls={sig:'',busy:false,res:{},err:''};render()}},
   impdecl(){const d=impData();if(!d)return;const ix=[...document.querySelectorAll('[data-imp]:checked')].map(e=>+e.dataset.imp);if(!ix.length)return toast('請先勾選');ix.forEach(i=>impMake(d.list[i],d,true));
     try{sessionStorage.removeItem('tlw-imp')}catch(e){}save();toast(`已登記 ${ix.length} 位訊息婉拒`);location.hash='list'},
   async aicheck(){await aiCheck();render();toast(aiInfo.ok?'已連到 AI 後端':'還是連不到，請確認後端已啟動')},
   async aifill(){const tr=val('f-tr').trim();if(!tr)return toast('請先貼上或選擇逐字稿');const qs=script(c);b.disabled=true;toast('AI 處理中…');
     try{const r=await aiCall('/api/ai/fill',{transcript:tr,questions:qs.map(q=>({id:q.id,q:q.key+'：'+q.q.split('\n')[0],opts:q.id==='q17'?q.opts:undefined}))});readAnswers(c);let n=0;
       for(const id in r.answers){const x=r.answers[id],a=c.call.answers[id]||(c.call.answers[id]={text:'',pick:''});if(x.text){a.text=x.text}if(x.pick)a.pick=x.pick;a.conf=x.conf;a.ok=false;n++}
       log(c,`AI 依逐字稿填入 ${n} 題（${aiInfo.provider||''}）`,'AI');save();render();toast(`AI 已填入 ${n} 題，標黃的請核對`)}
     catch(e){b.disabled=false;toast('AI 失敗：'+e.message)}},
   async aisum(){readAnswers(c);const A=c.call.answers;const answers=script(c).map(q=>({key:q.key,text:A[q.id]?.text||'',pick:A[q.id]?.pick||''})).filter(a=>a.text||a.pick);if(!answers.length)return toast('還沒有填任何題目');b.disabled=true;toast('AI 處理中…');
     try{const r=await aiCall('/api/ai/summary',{answers});const keep=c.summary;c.summary={points:r.points,fit:r.fit,rec:r.rec,comment:r.comment,todo:r.todo,at:Date.now()};
       if(c.callAppt&&!c.callAppt.done){c.callAppt.done=true;c.callAppt.doneAt=Date.now()}c.status='電訪完成';log(c,`AI 整理重點摘要（匹配度 ${r.fit}，${r.rec}）`,'AI');save();render();toast('已整理，請確認初判與匹配度後送主管')}
     catch(e){b.disabled=false;toast('AI 失敗：'+e.message)}},
   async dologin(){const who=document.getElementById('f-who'),email=(who&&who.value)||val('f-acct').trim(),pw=val('f-pw'),er=document.getElementById('lerr');if(!sb){er.textContent='連線元件沒有載入，請重新整理';return}if(!email||!pw){er.textContent=who?'請輸入通關碼':'請輸入 Email 與密碼';return}
     b.disabled=true;er.textContent='';const {data,error}=await sb.auth.signInWithPassword({email,password:pw});b.disabled=false;
     if(error){er.textContent=/invalid/i.test(error.message)?(who&&who.value?'通關碼錯誤':'Email 或密碼錯誤'):'登入失敗：'+error.message;return}try{localStorage.setItem('ats_last',email)}catch(e){}await enter(data.user)},
   savecfg(){const u=val('f-url').trim().replace(/\/+$/,''),k=val('f-key').trim();const er=document.getElementById('lerr');
     if(!/^https:\/\/[a-z0-9-]+\.supabase\.(co|in)$/i.test(u)){er.textContent='專案網址格式不對，應像 https://xxxx.supabase.co';return}
     if(k.split('.').length!==3&&!/^sb_publishable_/.test(k)){er.textContent='這不像 anon／publishable key';return}
     if(/service_role|sb_secret_/i.test(k)||(()=>{try{return JSON.parse(atob(k.split('.')[1])).role==='service_role'}catch(e){return false}})()){er.textContent='這是 service_role／secret 金鑰，不能用在網頁。請改用 anon（publishable）key';return}
     try{localStorage.setItem(CKEY,JSON.stringify({url:u,key:k}))}catch(e){}location.reload()},
   resetcfg(){try{localStorage.removeItem(CKEY)}catch(e){}location.reload()},
   async logout(){try{rtCh?.unsubscribe?.()}catch(e){}if(loaded&&dirty())await doPush();try{await sb.auth.signOut()}catch(e){}me=null;loaded=false;USERS=[];S=emptyState();for(const t in synced)synced[t].clear();history.replaceState(null,'',location.pathname);render()},
   backup(){openRestore()},
   bkdl(){downloadBackup()},
   newcand(){modal('新增候選人',`<label>姓名<input name="name" id="f-cn" required></label>
    <div class="grid2" style="gap:8px"><label>電話<input name="phone" inputmode="tel"></label><label>職缺類型<select name="jt"><option>全職</option><option>兼職</option></select></label>
    <label>來源<select name="src"><option>104 主動邀約</option><option>104 應徵</option><option>手動建檔</option></select></label>
    <label>TA 族群<select name="ta">${opts(TAS,'','（未分類）')}</select></label><label>104 人選識別碼（選填）<input name="id104"></label></div>
    <label>背景細項<input name="bg" placeholder="例：專櫃、房仲、系統櫃銷售"></label><label>聯繫日期<input type="date" name="cd" value="${toLocalDate(Date.now())}"></label>
    <label>登記為<select name="kind" id="f-kind"><option value="invite">邀約中（已傳訊息，等對方回覆）</option><option value="decl">訊息婉拒（首次回覆即婉拒）</option><option value="later">暫緩聯絡（對方之後才能聯絡，例如過年後）</option></select></label>
    <div id="laterw" style="display:none;gap:8px"><label>預計再聯絡日<input type="date" name="rc"></label><label>備註<input name="rn" placeholder="例：過年後再聯絡"></label></div>
    <div id="declw" style="display:none;gap:8px"><label>首次回覆日<input type="date" name="fr" value="${toLocalDate(Date.now())}"></label><label>婉拒原因分類<select name="cat">${opts(DECL_CAT,'','（請選擇）')}</select></label><label>婉拒原因說明<textarea name="dn"></textarea></label></div>`,f=>{
     if(!f.name.trim()){toast('請填姓名');return false}
     const k=mk({id:uid('c'),name:f.name.trim(),phone:f.phone.trim(),jobType:f.jt,source:f.src,via:f.via,ta:f.ta,bg:f.bg.trim(),id104:f.id104.trim(),contactAt:f.cd?parseDate(f.cd):Date.now(),owner:me.id});
     if(f.kind==='decl'){k.firstReply=f.fr?parseDate(f.fr):Date.now();k.prevStage='invite';k.stage='reject';k.status='已結案';k.reject={reason:'訊息婉拒',note:f.dn||'',cat:f.cat||'',hrCat:''};k.timeline.unshift({t:Date.now(),by:me.name,text:'建檔：首次回覆即婉拒'+(f.cat?'（'+f.cat+'）':'')})}
     else if(f.kind==='later'){if(!f.rc){toast('請選預計再聯絡日');return false}k.recontact=parseDate(f.rc);k.recontactNote=f.rn||'';k.status='暫緩聯絡';k.timeline.unshift({t:Date.now(),by:me.name,text:'建檔：暫緩聯絡，預計 '+f.rc+' 再聯絡'+(f.rn?'：'+f.rn:'')})}
     else k.timeline.unshift({t:Date.now(),by:me.name,text:'建檔（'+f.src+'）'});
     S.cands.unshift(k);toast('已新增 '+k.name)},'新增')},
   poolview(){view.scope='pool';save()},
   mode(){view.mode=b.dataset.v;save();render()},
   export(){exportCsv()},
   wk(){weekOff=b.dataset.v==='0'?0:weekOff+ +b.dataset.v;render()},
   claim(){c.owner=me.id;log(c,'自待認領認領');save();render();toast('已認領')},
   ack(){c.handoff.ack=true;log(c,'確認接手交接');save();render()},
   handoff(){modal('交班給其他 實習生',`<label>接手 實習生<select name="to" id="f-to">${USERS.filter(u=>u.role==='hr'&&u.id!==c.owner).map(u=>`<option value="${u.id}">${u.name}（${u.base==='phone'?'電話班':'訊息班'}）</option>`).join('')}</select></label><label>交班備註<textarea name="note" id="f-hn" required placeholder="目前進度、注意事項"></textarea></label>`,f=>{c.handoff={from:c.owner,to:f.to,note:f.note,t:Date.now(),ack:false};c.owner=f.to;log(c,`交班給 ${UN(f.to)}：${f.note}`);toast('已交班')},'交班')},
   reject(){const early=['invite','phone'].includes(c.stage);modal('淘汰 '+c.name,reasonBody(REJ_R,early?`<label>婉拒原因分類（候選人婉拒時選）<select name="cat">${opts(DECL_CAT,'','（不適用）')}</select></label>`:`<label>婉拒原因（面試後、錄取後選）<select name="hrCat">${opts(HR_DECL,'','（不適用）')}</select></label>`),f=>{c.prevStage=c.stage;c.reject={reason:f.reason,note:f.note,cat:f.cat||'',hrCat:f.hrCat||''};setStage(c,'reject');c.status='已結案';c.callback=null;log(c,`淘汰（${SL[c.prevStage]}）：${f.reason}${f.note?'｜'+f.note:''}`)},'確認淘汰')},
   revive(){const p=c.prevStage||'invite';setStage(c,p);c.reject=null;c.status='待聯繫';log(c,'重新啟用，回到 '+SL[p]);save();render()},
   book(){const v=val('f-bk');if(!v)return toast('請選擇電訪時間');const r=doBook(c,+new Date(v),val('f-bkhr'),val('f-bkn').trim(),document.getElementById('f-bkc')?.checked,readInfo());if(r)return toast(r);save();render()},
   newbook(){const t=Math.max(at(0,new Date().getHours()+1),at(0,9));openBook(t)},
   rebook(){const a=c.callAppt;const hr=val('f-rehr');if(hr&&hr!==a.hr){a.hr=hr;a.auto=false;c.owner=hr;c.handoff={from:me.id,to:hr,note:'電訪改派',t:Date.now(),ack:hr===me.id};log(c,'電訪改派給 '+UN(hr));save();render();return toast('已改派給 '+UN(hr))}
     c.callAppt=null;setStage(c,'invite');c.stage='invite';c.status='待聯繫';log(c,'取消原電訪預約，待重新約時間');save();render()},
   noans(){c.callAppt=null;c.stage='invite';c.status='未接待回撥';log(c,'電訪未接，退回邀約重新約時間');save();render();toast('已退回邀約，請重新登記電訪預約')},
   called(){c.callAppt.done=true;c.callAppt.doneAt=Date.now();c.status='電訪完成';log(c,'已撥打電訪');save();render()},
   cmine(){callMine=b.dataset.v==='1';render()},
   'to-phone'(){setStage(c,'phone');c.status='已約時間';log(c,'進入電訪');save();render()},
   callres(){const v=b.dataset.v;log(c,'撥打電話：'+v);if(v==='未接'){c.status='未接待回撥';c.callback=Date.now()+2*H;log(c,'自動設定回撥 '+fmt(c.callback),'系統')}else c.status='已約時間';save();render();toast(v==='未接'?'已記錄未接，2 小時後提醒回撥':'已記錄接通')},
   setcb(){const v=val('f-cb');if(!v)return toast('請選擇時間');c.callback=+new Date(v);log(c,'設定回撥 '+fmt(c.callback));save();render()},
   clrcb(){c.callback=null;log(c,'清除回撥提醒');save();render()},
   gensum(){readAnswers(c);genSummary(c);save();render();toast('已整理，請確認初判與匹配度後送主管')},
   mtab(){view.mt=b.dataset.v;save();render()},
   savesum(){readSummary(c);log(c,'更新摘要（匹配度 '+c.summary.fit+'）');save();render();toast('已儲存')},
   toMgr(){readSummary(c);const fu=c.review?.state==='followup';if(fu&&!c.review.reply)return toast('請先填寫補問回覆');
     modal(fu?'回覆補問並重新送審':'交接給主管審核',`<label>給主管的備註<textarea name="note" id="f-mn" placeholder="選填">${esc(c.review?.note||'')}</textarea></label>`,f=>{c.review=Object.assign(c.review||{},{state:'pending',sentAt:Date.now(),note:f.note});c.status='待主管審核';log(c,(fu?'回覆補問「'+c.review.reply+'」並重新送審':'交接給主管審核')+(f.note?'：'+f.note:''));toast('已送主管審核')},'送出')},
   offer(){modal('錄取 '+c.name,reasonBody(OFFER_R,`<label>預計到職日<input type="date" name="start" id="f-os" required value="${toLocalDate(Date.now()+7*D)}"></label>`),f=>{c.offer={reason:f.reason,note:f.note,start:parseDate(f.start)};setStage(c,'offer');c.status='待報到';log(c,`錄取：${f.reason}${f.note?'｜'+f.note:''}，預計到職 ${fmtD(c.offer.start)}`)},'確認錄取')},
   'to-onboard'(){c.onboard={start:c.offer.start,docs:{}};setStage(c,'onboard');log(c,'進入報到追蹤');save();render()},
   setstart(){const v=val('f-start');if(!v)return;c.onboard.start=parseDate(v);log(c,'到職日改為 '+fmtD(c.onboard.start));save();render()},
   done(){c.onboard.done=true;c.status='已到職';log(c,'完成報到，文件齊全');save();render();toast('恭喜！已完成報到')},
   msched(){const k=byId(b.dataset.id),v=val('f-iv-'+k.id);if(sched(k,v?+new Date(v):0,val('f-ivs-'+k.id))){save();render();toast('已排定面試')}},
   'm-fail'(){const k=byId(b.dataset.id);modal('不通過 '+k.name,`<label>原因說明<textarea name="note" id="f-fn" placeholder="選填"></textarea></label>`,f=>{Object.assign(k.review,{state:'fail',decidedAt:Date.now()});k.prevStage=k.stage;k.reject={reason:'主管未通過',note:f.note};setStage(k,'reject');k.status='已結案';log(k,'審核不通過'+(f.note?'：'+f.note:''));toast('已標記不通過')},'不通過')},
   'm-ask'(){const k=byId(b.dataset.id);modal('退回 實習生 補問',`<label>想補問的內容<textarea name="ask" id="f-ask" required placeholder="例如：能否接受週末全天班？"></textarea></label>`,f=>{Object.assign(k.review,{state:'followup',ask:f.ask,reply:'',decidedAt:Date.now()});k.status='主管補問';log(k,'補問：'+f.ask);toast('已退回 實習生 補問')},'退回補問')},
   mv(){const t=b.dataset.t,arr=S.scripts[t],i=arr.indexOf(b.dataset.q),j=i+ +b.dataset.v;if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]];save();render()},
   addq(){const k=val('f-qk').trim(),q=val('f-qq').trim();if(!k||!q)return toast('請填短標籤與題目');S.bank.push({id:uid('q'),key:k,q});save();render();toast('已加入題庫，可勾選到腳本')},
   delq(){const id=b.dataset.q;S.bank=S.bank.filter(x=>x.id!==id);for(const t in S.scripts)S.scripts[t]=S.scripts[t].filter(x=>x!==id);save();render()},
   addst(){const v=val('f-st').trim();if(!v||S.statuses.includes(v))return;S.statuses.push(v);save();render()},
   delst(){S.statuses.splice(+b.dataset.i,1);save();render()},
   duty(){const d=b.dataset.d,sh=+b.dataset.s;if(+new Date(d+'T00:00:00')<dayStart(Date.now()))return toast('已過去的日期不能修改');const i=S.duty.findIndex(x=>x.u===me.id&&x.d===d&&x.s===sh&&!x.g===!isMsg());
     if(i>=0){const busy=isMsg()?[]:dutyBusy(me.id,d,sh);if(busy.length)return toast(`這個班已有電訪預約（${busy.map(k=>k.name).join('、')}），請先改派再取消`);S.duty.splice(i,1)}else S.duty.push(Object.assign({u:me.id,d,s:sh},(isMsg()?{g:'m'}:{})));save();render()},
   copyweek(){const mon=weekMon();let n=0;for(let i=0;i<7;i++){const t=mon+i*D;if(t<dayStart(Date.now()))continue;const k=dkey(t+12*H),k0=dkey(t-7*D+12*H);for(let q=0;q<26;q++)if(S.duty.some(x=>x.u===me.id&&x.d===k0&&x.s===q&&!x.g===!isMsg())&&!S.duty.some(x=>x.u===me.id&&x.d===k&&x.s===q&&!x.g===!isMsg())){S.duty.push(Object.assign({u:me.id,d:k,s:q},(isMsg()?{g:'m'}:{})));n++}}save();render();toast(n?`已複製上週 ${n/2} 小時`:'沒有可複製的班（上週沒登記，或今天以後都已登記）')},
   clearweek(){const mon=weekMon();let n=0,skip=0;for(let i=0;i<7;i++){const t=mon+i*D;if(t<dayStart(Date.now()))continue;const k=dkey(t+12*H);for(let q=0;q<26;q++){const j=S.duty.findIndex(x=>x.u===me.id&&x.d===k&&x.s===q&&!x.g===!isMsg());if(j<0)continue;if(!isMsg()&&dutyBusy(me.id,k,q).length){skip++;continue}S.duty.splice(j,1);n++}}save();render();toast(`已清除 ${n/2} 小時${skip?`，${skip} 個半小時已有電訪預約，保留`:''}`)},
   dutyblk(){const d=b.dataset.d,bi=+b.dataset.b;if(+new Date(d+'T00:00:00')<dayStart(Date.now()))return;const ss=[...Array((SHIFTS[bi][2]-SHIFTS[bi][1])*2)].map((_,q)=>(SHIFTS[bi][1]-9)*2+q),has=q=>S.duty.findIndex(x=>x.u===me.id&&x.d===d&&x.s===q&&!x.g===!isMsg());
     if(ss.every(q=>has(q)>=0)){let sk=0;ss.forEach(q=>{if(!isMsg()&&dutyBusy(me.id,d,q).length){sk++;return}S.duty.splice(has(q),1)});toast(sk?`有 ${sk} 個半小時已有電訪預約，保留`:'已取消'+SHIFTS[bi][0])}else{ss.forEach(q=>{if(has(q)<0)S.duty.push(Object.assign({u:me.id,d,s:q},(isMsg()?{g:'m'}:{})))});toast('已登記'+SHIFTS[bi][0])}save();render()},
   setshift(){me.shift=b.dataset.v;try{localStorage.setItem(SKEY,me.shift)}catch(e){}view.ch=defCh();save();render()},
   goroster(){location.hash='roster'},
   addsent(){const d=val('f-sd'),n=Math.floor(+val('f-sn'));if(!d||d>toLocalDate(Date.now()))return toast('日期不可空白或晚於今天');if(!(n>=1&&n<=500))return toast('人數請填 1–500');S.outreach.push({id:uid('o'),d,u:me.id,n,kind:val('f-sk'),note:val('f-snote').trim()});save();render();toast(`已登記 ${n} 人`)},
   delsent(){S.outreach=S.outreach.filter(x=>!(x.id===b.dataset.id&&x.u===me.id));save();render()},
   apconfirm(){const k=byId(b.dataset.id);if(!k?.callAppt)return;k.callAppt.confirmed=true;if(k.status==='電訪暫定')k.status='已約電訪';log(k,'對方已在 104 確認電訪時間 '+fmt(k.callAppt.at));save();render();toast('已確認，電話班會依時間撥打')},
   apcancel(){const k=byId(b.dataset.id);if(!k?.callAppt)return;modal('取消電訪預約',`<p>取消 ${esc(k.name)} 的電訪預約（${fmt(k.callAppt.at)}）？</p>`,()=>{log(k,'取消電訪預約 '+fmt(k.callAppt.at));k.callAppt=null;if(!k.summary&&k.stage==='phone'){setStage(k,'invite');k.status='待聯繫'}toast('已取消')},'取消預約')},

     };
  if(A[a]){e.preventDefault&&a!=='poolview'&&e.preventDefault();A[a]()}
});
document.addEventListener('toggle',e=>{if(e.target.id==='setdet')view.setOpen=e.target.open},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='f-pw')document.querySelector('[data-a=dologin]')?.click()});
document.addEventListener('change',e=>{const t=e.target;const c=cur();
  if(t.dataset.declcat){const k=byId(t.dataset.declcat);if(k){k.reject=k.reject||{reason:'訊息婉拒',note:'',cat:'',hrCat:''};k.reject.cat=t.value;save();render()}return}
  if(t.id==='f-sug'){const v=window.__impSug&&window.__impSug[+t.value],ta=document.getElementById('f-chat');if(ta&&v!=null){ta.value=v;window.__impAuto=!!window.__impSlotChip&&+t.value===0}return}
  if(t.id==='f-who'){document.getElementById('f-acctw').style.display=t.value?'none':'';return}
  if(t.id==='f-lwho'){view.lw=t.value;view.lmax=100;render();return}
  if(t.id==='f-trf'){const f=t.files[0];if(f)f.text().then(x=>{document.getElementById('f-tr').value=x.replace(/^\d+\s*$/gm,'').replace(/^[\d:.,]+\s*-->.*$/gm,'').replace(/^WEBVTT.*$/gm,'').replace(/\n{2,}/g,'\n').trim();toast('已讀入逐字稿，請按「AI 填入各題」')});return}
  if(t.id==='f-rs'){restoreFile(t.files[0]);return}
  if(t.id==='f-kind'){document.getElementById('declw').style.display=t.value==='decl'?'grid':'none';document.getElementById('laterw').style.display=t.value==='later'?'grid':'none';return}
  if(t.dataset.f&&c){c[t.dataset.f]=t.value;save();if(t.dataset.f==='jobType')render();return}
  if(t.dataset.fd&&c){c[t.dataset.fd]=t.value?parseDate(t.value):null;save();return}
  if(t.dataset.pick&&c){const a=c.call.answers[t.dataset.pick]||(c.call.answers[t.dataset.pick]={text:'',pick:''});a.pick=t.value;save();return}
  if(t.id==='f-scope'||t.id==='f-ch'||t.id==='f-type'||t.id==='f-src'){view[t.id.slice(2)]=t.value;save();render();return}
  if(t.id==='f-status'&&c){log(c,`狀態：${c.status} → ${t.value}`);c.status=t.value;save();render();return}
  if(t.id==='f-recf'&&c&&t.files){const f=t.files[0];if(f){c.call.rec=f.name;log(c,'記下錄音檔 '+f.name);save();render();if(aiInfo.ok&&aiInfo.stt)sttRun(c.id,f)}return}
  if(t.dataset.doc!==undefined&&c){const d=DOCS[+t.dataset.doc];c.onboard.docs[d]=t.checked;log(c,(t.checked?'勾選文件：':'取消文件：')+d);save();render();return}
  if(t.id==='f-cid'){document.getElementById('newc').style.display=t.value==='new'?'grid':'none';return}
  if(t.id==='f-phsel'){if(t.value)location.hash='#phone-'+t.value;return}
  if(t.dataset.rg){const n=t.dataset.n,es=S.regions||(S.regions={}),g=es[n]||(es[n]={need:0,focus:false,note:''});if(t.dataset.rg==='need')g.need=Math.max(0,+t.value||0);else if(t.dataset.rg==='focus')g.focus=t.checked;else g.note=t.value.trim();save();render();return}
  if(t.id==='f-bd'){const bt=document.getElementById('f-bt');if(bt){bt.innerHTML=timeOpts(t.value,openSlots(),0);bt.dispatchEvent(new Event('change',{bubbles:true}))}return}
  if(t.id==='f-bt'){const el=document.getElementById('bkduty2'),sh=document.getElementById('f-bthr');if(el&&t.value){const ts=+new Date(t.value);el.innerHTML=dutyTxt(ts);if(sh)sh.innerHTML=dutyOpts(ts,sh.value)}return}
  if(t.id==='f-bk'){const el=document.getElementById('bkduty'),sh=document.getElementById('f-bkhr');if(el&&t.value){const ts=+new Date(t.value);el.innerHTML=dutyTxt(ts);if(sh)sh.innerHTML=dutyOpts(ts,sh.value)}return}
  if(t.dataset.scr){const arr=S.scripts[t.dataset.scr];if(t.checked)arr.push(t.dataset.q);else S.scripts[t.dataset.scr]=arr.filter(x=>x!==t.dataset.q);save();render()}
});
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.am){hlp.am=hlp.am||{};hlp.am[t.dataset.am]=t.value;return}
  if(t.id==='f-lq'){view.lq=t.value;view.lmax=100;const pos=t.selectionStart;render();const n=document.getElementById('f-lq');n.focus();n.setSelectionRange(pos,pos);return}
  if(t.id==='f-q'){view.q=t.value;save();const pos=t.selectionStart;render();const n=document.getElementById('f-q');n.focus();n.setSelectionRange(pos,pos)}
  if(t.id==='f-fit'){document.getElementById('fitv').textContent=t.value}
  if(t.dataset.ans){const c=cur();if(c){const a=c.call.answers[t.dataset.ans]||(c.call.answers[t.dataset.ans]={text:'',pick:''});a.text=t.value;save()}}});
addEventListener('claude:export',e=>e.detail.setRows('#app',filtered().map(c=>({姓名:c.name,階段:SL[c.stage],狀態:c.status,類型:c.jobType,TA:c.ta,負責:UN(c.owner),班別:chName(c)}))));
const fatal=m=>{const a=document.getElementById('app');if(a&&/^\s*載入中/.test(a.textContent)){const d=document.createElement('p');d.style.cssText='padding:24px';d.textContent='頁面載入失敗：'+m+'（'+navigator.userAgent.slice(0,90)+'）。請把這行文字截圖給管理者。';a.innerHTML='';a.appendChild(d)}};window.addEventListener('error',e=>fatal(e.message||'未知錯誤'));window.addEventListener('unhandledrejection',e=>fatal(String(e.reason&&e.reason.message||e.reason)));setTimeout(()=>fatal('逾時，程式沒有啟動'),12000);
boot().catch(e=>fatal(String(e&&e.message||e)));
