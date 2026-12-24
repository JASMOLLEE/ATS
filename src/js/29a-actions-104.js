/* 動作表（104）：由 29z-actions-dispatch.js 合併；b=被點的按鈕、a=動作名、c=目前候選人、e=事件 */
ACT_PARTS.push(({e,b,a,c})=>({
   declrep(){const k=byId(b.dataset.id);if(k&&k.reject){k.reject.replied=!k.reject.replied;log(k,k.reject.replied?'已禮貌回覆婉拒':'取消已回覆標記');save();render()}},
   declundo(){const k=byId(b.dataset.id);if(!k)return;modal('移回待聯繫',`<p>把 ${esc(k.name)} 移回「待聯繫」？</p>`,()=>{k.stage='invite';k.status='待聯繫';k.intent=null;k.reject=null;log(k,'從不能電訪名單移回待聯繫')},'移回')},
   ambook(){openBook(+b.dataset.t,b.dataset.id,'104 訊息約定')},
   amback(){const k=byId(b.dataset.id);if(k){k.replyTime=false;k.sentSlotsAt=0;k.offeredSlots=[];k.lastReply=null;log(k,'改傳可約時段訊息');save();render()}},
   amskip(){const k=byId(b.dataset.id);if(!k)return;modal('不處理',`<p>「${esc(k.name)}」先不處理？會從這份名單移除（對方再有新回覆時會重新出現）。</p>`,()=>{k.amSkip=Date.now();log(k,'104：標記不處理');toast('已略過')},'確認不處理')},
   amcopy(){const e=document.getElementById('f-am-'+b.dataset.id);if(!e)return;navigator.clipboard.writeText(e.value).then(()=>toast('已複製，貼到 104 傳送即可'),()=>toast('無法自動複製，請手動選取'))},
   amsent(){const k=byId(b.dataset.id);if(!k)return;modal('確認已傳送',`<p>確定已在 104 傳給「${esc(k.name)}」了嗎？按確認後會從名單移到下一步。</p>`,()=>{if(k.callAppt){k.sentConfirmAt=Date.now();k.status=k.callAppt.confirmed===false?'電訪暫定':'已約電訪';log(k,'104：已傳送電訪時間確認訊息')}else{k.lastReply=null;k.replyTime=false;k.sentSlotsAt=Date.now();k.offeredSlots=(hlp.amS&&hlp.amS[k.id])||[];k.status='已傳可約時段，待對方回覆';log(k,'104：已傳送可約時段訊息')}if(hlp.am)delete hlp.am[k.id];toast('已記錄')},'確認已傳送')},   mcard(){if(byId(b.dataset.id))location.hash='#card-'+b.dataset.id},
   async hlpgo(){const msg=val('f-hm').trim();hlp.name=val('f-hn').trim();hlp.msg=msg;if(!msg)return toast('請先貼上對方的訊息');
     if(!aiInfo.ok){await aiCheck();if(!aiInfo.ok){hlp.err='AI 還沒連線，請管理者設定 AI 後端';return render()}}
     hlp.busy=true;hlp.err='';hlp.res=null;render();const sl=freeSlots();
     try{hlp.res=await aiCall('/api/ai/reply',{message:msg,name:hlp.name,slots:sl.map(s=>({label:s.label}))});hlp.slots=sl}catch(e){hlp.err='AI 失敗：'+e.message}
     hlp.busy=false;render()},
   hlpbook(){const nm=hlp.name||val('f-hn').trim(),k=nm&&S.cands.find(x=>x.name===nm&&x.stage==='invite'&&!x.callAppt);openBook(+b.dataset.t,k?k.id:'', '104 訊息約定')},
   hlpcopy(){navigator.clipboard.writeText(val('f-hr')).then(()=>toast('已複製，貼到 104 回覆即可'),()=>toast('無法自動複製，請手動選取'))},
   hlplater(){const name=hlp.name||val('f-hn').trim();if(!name)return toast('請先填應徵者姓名');const d=hlp.res.recontactDate,note=hlp.msg.slice(0,80);let k=S.cands.find(x=>x.name===name&&x.stage!=='reject');
     if(k){k.recontact=parseDate(d);k.recontactNote=note;k.status='暫緩聯絡';log(k,'暫緩聯絡，預計 '+d+' 再聯絡')}
     else{k=mk({id:uid('c'),name,source:'104 主動邀約',via:'104 訊息邀約',owner:me.id});k.recontact=parseDate(d);k.recontactNote=note;k.status='暫緩聯絡';k.timeline.unshift({t:Date.now(),by:me.name,text:'建檔：暫緩聯絡，預計 '+d+' 再聯絡'});S.cands.unshift(k)}
     save();toast('已設定，到期會出現在首頁待辦');hlp={msg:'',name:'',res:null,err:'',busy:false,slots:[]};render()},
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
     const kc=window.__amMode?0:impK[ix],cat=kc===3||kc===4?kc:cl.cat===3||cl.cat===4?cl.cat:2,taken=takenSet(c0.id),pool=allFree().filter(t=>t<Date.now()+7*864e5);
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
   impfill(){const t=val('f-chat');if(!t.trim())return toast('沒有內容');const x=window.__amMode?window.__amx:impData()?.list?.[+b.dataset.i];
     const cp=()=>navigator.clipboard.writeText(t).then(()=>true,()=>false);
     if(x&&x.url){cp().then(ok=>{toast(ok?'訊息已複製，在 104 輸入框貼上後確認並自己按傳送':'請自行複製上方訊息');});if(!window.open(x.url+'#atsfill='+encodeURIComponent(t),'_blank'))toast('瀏覽器擋住了新分頁，請允許彈出視窗')}
     else if(window.opener&&!window.opener.closed){window.opener.postMessage({ats:'fill',name:x?.name||'',text:t},'*');toast('已填入 104 輸入框，請確認後自己按傳送')}
     else cp().then(()=>toast('已複製，請到 104 貼上'),()=>toast('請手動複製'))},
   chatcopy(){navigator.clipboard.writeText(val('f-chat')).then(()=>toast('已複製'),()=>toast('無法自動複製，請手動選取'))},
   impsent(){const d=window.__amMode?{list:[window.__amx]}:impData();if(!d)return;const ix=+b.dataset.i,x=d.list[ix],cat=(!window.__amMode&&impK[ix]===3)||(window.__amMode?window.__amcl:(impCls.res?.[ix]||{})).cat===3?3:2;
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
       if(c.callAppt&&!c.callAppt.done){c.callAppt.done=true;c.callAppt.doneAt=Date.now()}autoReview(c);log(c,`AI 整理重點摘要（匹配度 ${r.fit}，${r.rec}）`,'AI');save();render();toast('已整理，請確認初判與匹配度後送主管')}
     catch(e){b.disabled=false;toast('AI 失敗：'+e.message)}},
}));
