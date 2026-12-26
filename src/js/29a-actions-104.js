/* 動作表（104）：由 29z-actions-dispatch.js 合併；b=被點的按鈕、a=動作名、c=目前候選人、e=事件 */
ACT_PARTS.push(({e,b,a,c})=>({
   declundo(){const k=byId(b.dataset.id);if(!k)return;modal('移回待確認',`<p>把 ${esc(k.name)} 移回「待確認」？</p>`,()=>{const t=k.lastReply?.text||k.reject?.note||'';k.stage='invite';k.status='有意願，待約電訪';k.intent='yes';k.reject=null;k.amSkip=0;k.notDecl=1;k.sentSlotsAt=0;k.offeredSlots=[];k.lastReply=t?{text:t,at:Date.now()}:null;log(k,'從不接受電訪移回待確認')},'移回')},
   amskip(){const k=byId(b.dataset.id);if(!k)return;modal('不處理',`<p>「${esc(k.name)}」先不處理？會從這份名單移除（對方再有新回覆時會重新出現）。</p>`,()=>{k.amSkip=Date.now();log(k,'104：標記不處理');toast('已略過')},'確認不處理')},
   mcard(){if(byId(b.dataset.id))location.hash='#card-'+b.dataset.id},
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
   impkeep(){impKeep.add(b.dataset.n);render()},
   impend(){const x=impData()?.list[+b.dataset.i],e=x&&impFind(x);if(!e)return;e.endSeen=impKey(x);impHist(e,x);log(e,'結束後又傳訊息，維持結束');save();render();toast('維持結束，沒有新訊息就不會再出現')},
   /* 看完訊息一鍵登記：時間用日曆上選的那一格（先帶入對方同意的） */
   impone(){const x=window.__amMode?window.__amx:impData()?.list?.[window.__impIx],t=(window.__impSel||[])[0],hr=val('f-ohr');if(!x)return;if(!t)return toast('請先在日曆選時段');const e0=impFind(x),er=bookErr(e0?.stage==='invite'?e0:null,t,hr);if(er)return toast(er);
     const e=window.__amMode?e0:impMake(x,{m:'resp'},false);if(!e)return;const r=doBook(e,t,hr,'104 訊息約定',true);if(r)return toast(r);if(hlp.amS)delete hlp.amS['imp'+window.__impIx];impCls={sig:'',busy:false,res:{},err:''};save();dlg.close();render()},
   impclear(){impKeep.clear();try{sessionStorage.removeItem('tlw-imp')}catch(e){}render()},
   impgo(){const d=impData();if(!d)return;const ix=[...document.querySelectorAll('[data-imp]:checked')].map(e=>+e.dataset.imp);if(!ix.length)return toast('請先勾選要帶入的人');let n=0,u=0;ix.forEach(i=>{const x=d.list[i],ex=impFind(x),ct=d.m==='resp'?impK[i]:0;if(ct===1)return;const cl=impCls.res?.[i];if(ct===3){impMake(x,d,true);return}const e2=impMake(x,d,false);if(e2&&ct===2&&cl?.prefer)e2.prefer=cl.prefer;ex?u++:n++});
     try{sessionStorage.removeItem('tlw-imp')}catch(e){}save();toast(`已建立 ${n} 位${u?`，${u} 位已在系統（已補履歷連結）`:''}`);location.hash='list'},
   impfull(){window.__amMode=!!b.dataset.am;let d,ix,x;if(b.dataset.am){const k=byId(b.dataset.am);if(!k)return;x={am:1,name:k.name,progress:'有意願',snippet:k.lastReply?.text||k.reject?.note||'',full:(k.msgHist||[]).slice(-1)[0]?.text||'',url:k.chatUrl||''};window.__amx=x;d={list:[x]};ix=0;window.__amcl={cat:k.stage==='reject'||amDecl(k)?3:amPick(k)?4:2}}else{d=impData();if(!d)return;ix=+b.dataset.i;x=d.list[ix]}
     const e=impFind(x),cl=window.__amMode?window.__amcl:(impCls.res?.[ix]||{}),txt=impText(x,e);
     const lines=txt.split('\n').filter(l=>l.trim()&&l!=='---'),hasSide=lines.some(l=>/^(我方|對方)：/.test(l));
     const bub=hasSide?lines.map(l=>{const me=/^我方：/.test(l);return `<div class="bub${me?' ours':''}"><small>${me?'我方':'對方'}</small>${esc(l.replace(/^(我方|對方)：/,''))}</div>`}).join(''):`<div class="bub"><small>104 列表抓到的內容</small>${esc(txt||'（沒有內容）')}</div>`;
     const nm=x.name;
     const mk=ts=>ts.length===1?`${nm} 您好，感謝您的回覆！想請問 ${slotL(ts[0])} 方便進行約 15 分鐘的電話訪談嗎？若不方便，也請告訴我們您方便的時間，期待您的回覆，謝謝！`:`${nm} 您好，感謝您的回覆！想與您進行約 15 分鐘的電話訪談，預計安排在以下時段：\n${ts.map((t,i)=>`${i+1}. ${slotL(t)}`).join('\n')||NO_SLOT}\n請問以上時段有哪個不方便嗎？若都方便，我們會先安排第 1 個時段；若有不方便或想調整，也請告訴我們您方便的時間，謝謝！`;
     const c0=e||{id:'imp'+ix,name:nm,prefer:cl.prefer,lastReply:{text:x.snippet}};if(!e)c0.prefer=cl.prefer;
     const kc=window.__amMode?0:impK[ix],cat=kc===3||kc===4?kc:cl.cat===3||cl.cat===4?cl.cat:2,taken=takenSet(c0.id),pool=allFree().filter(t=>t<Date.now()+7*864e5);
     /* 已約好：先帶入對方同意的那一格；待給時段：先帶入系統挑的時段 */
     const ag=cat===4?(window.__amMode&&amPick(e))||agTime(e,x,cl):0;if(ag&&!pool.includes(ag))pool.push(ag);
     window.__impIx=ix;window.__impNm=nm;window.__impMk=mk;window.__impSel=ag?[ag]:cat===2&&!cl.human?assignSlots(c0,1).slice():[];window.__impMode=cat===4?'ok':cat===2&&!cl.human?'slots':'';hlp.amS=hlp.amS||{};if(cat===2)hlp.amS['imp'+ix]=window.__impSel.slice();else delete hlp.amS['imp'+ix];
     const md=window.__impMode,first=cat===3?cl.reply||tplFill(tplBy(6),nm):md==='ok'?tplOk(nm,ag):md?mk(window.__impSel):'';
     const dc=e?.reject?.cat||declGuess(chatLastTheirs(txt)||x.snippet);
     const sb=cat===3?`<label><b class="small">原因分類</b><select id="f-dcat"><option value="">請選擇</option>${declCats().map(k=>`<option ${k===dc?'selected':''}>${esc(k)}</option>`).join('')}</select></label>`:`<div><b class="small">可約時段</b> <span class="small mute">灰色＝已給別人</span>${slotCal(pool,taken,window.__impSel)}</div><div><b class="small" style="display:block">選擇要傳的訊息</b><div class="seg full" role="group" aria-label="選擇要傳的訊息" style="margin-top:4px">${[['slots','給可約時段'],['ok','確認電訪時間']].map(([v,l])=>`<button type="button" data-a="impmode" data-v="${v}" class="${md===v?'on':''}" aria-pressed="${md===v}">${l}</button>`).join('')}</div></div>`;
     const hum=cl.human?`<div class="banner"><b>這則需要你自己回覆</b>${cl.humanNote?'：'+esc(cl.humanNote):''}</div>`:'';
     /* 同意時間：先看時段、選撥打人、一鍵登記；要再回訊息的收在下面 */
     const one=cat===4?`<div><b class="small">對方同意的時間</b> <span class="small mute">不對就在日曆改</span>${slotCal(pool,taken,window.__impSel)}</div><label><b class="small">撥打人</b><select id="f-ohr">${dutyOpts(ag||Date.now(),'',e?.id)}</select></label><button type="button" class="p" id="onebtn" data-a="impone">${oneTxt()}</button><details><summary class="small">要先回覆對方</summary><div class="stack" style="gap:10px;margin-top:8px">`:'',onez=cat===4?'</div></details>':'';
     modal('完整訊息：'+nm,`<div class="imp2${cat===2?'':' dcv'}"><div class="impL">${hum}<div><b class="small">${cat===3?'不接受電訪':cat===4?'同意時間':'待確認｜'+amTag(false,impAsked(e?.stage==='invite'?e:null,x))}</b></div>${cat===4?one:sb}<div class="tplw"><textarea id="f-chat" aria-label="要傳的訊息" placeholder="自己打，會跳出範本。例：婉拒、交通">${esc(cl.human?'':first)}</textarea><div id="tplp" class="tplp" hidden></div></div><div class="acts"><button type="button" class="p" data-a="impfill" data-i="${ix}">開啟這個人的 104 對話（並複製訊息）</button><button type="button" data-a="chatcopy">複製</button></div><div class="acts"><button type="button" data-a="impsent" data-i="${ix}">我已在 104 送出，記錄到系統</button></div><p class="small mute" style="margin:0">會在新分頁開啟這個人的 104 對話頁，訊息已複製，貼上後請確認內容並自己按「傳送訊息」。</p>${onez}</div><div class="cv" id="cv">${bub}</div></div>`,()=>{},'關閉');
     dlg.classList.add('big');setTimeout(()=>{const c=document.getElementById('cv');if(c)c.scrollTop=c.scrollHeight;const o=document.querySelector('.scal .sl.on'),w=o?.closest('.scal');if(o)w.scrollTop=o.offsetTop-w.clientHeight/2},50)},
   impmode(){const v=b.dataset.v;impMode(v);if(v==='ok'&&window.__impSel.length>1)window.__impSel=window.__impSel.slice(0,1);impPaint();impWrite()},
   impslot(){const t=+b.dataset.t,sel=window.__impSel||[],k=sel.indexOf(t);if(window.__impMode==='ok')window.__impSel=[t];else{if(k>=0)sel.splice(k,1);else{if(sel.length>=4)return toast('最多給 4 個時段');sel.push(t)}sel.sort((a,b)=>a-b)}impPaint();hlp.amS['imp'+window.__impIx]=window.__impSel.slice();impWrite()},
   impfill(){const t=val('f-chat');if(!t.trim())return toast('沒有內容');if(t.includes(NO_SLOT))return toast('請先在日曆選時段');const x=window.__amMode?window.__amx:impData()?.list?.[+b.dataset.i];
     const cp=()=>navigator.clipboard.writeText(t).then(()=>true,()=>false);
     if(x&&x.url){cp().then(ok=>{toast(ok?'訊息已複製，在 104 輸入框貼上後確認並自己按傳送':'請自行複製上方訊息');});if(!window.open(x.url+'#atsfill='+encodeURIComponent(t),'_blank'))toast('瀏覽器擋住了新分頁，請允許彈出視窗')}
     else if(window.opener&&!window.opener.closed){['https://vip.104.com.tw','https://pda.104.com.tw','https://www.104.com.tw'].forEach(o=>window.opener.postMessage({ats:'fill',name:x?.name||'',text:t},o));toast('已填入 104 輸入框，請確認後自己按傳送')}
     else cp().then(()=>toast('已複製，請到 104 貼上'),()=>toast('請手動複製'))},
   chatcopy(){if(val('f-chat').includes(NO_SLOT))return toast('請先在日曆選時段');navigator.clipboard.writeText(val('f-chat')).then(()=>toast('已複製'),()=>toast('無法自動複製，請手動選取'))},
   impsent(){const d=window.__amMode?{list:[window.__amx]}:impData();if(!d)return;const ix=+b.dataset.i,x=d.list[ix],cat=(!window.__amMode&&impK[ix]===3)||(window.__amMode?window.__amcl:(impCls.res?.[ix]||{})).cat===3?3:2;
     const dcat=cat===3?val('f-dcat'):'';if(cat===3&&!dcat)return toast('請先看完訊息，選原因分類');
     const md=cat===3?'':window.__impMode||'tpl',t=(window.__impSel||[])[0],key='imp'+ix;if(md==='ok'&&!t)return toast('請先在日曆選時段');
     modal('確認已送出',`<p>你已經在 104 按下「傳送訊息」，把這則訊息送給「${esc(x.name)}」了嗎？</p><p class="small mute">${md==='ok'?`確認後會接著登記 ${slotL(t)} 的電訪。`:md==='tpl'?'確認後會排到「待確認」最下面，對方有新訊息才會往上移。':`確認後系統會記錄為「${cat===3?'訊息婉拒':'已傳時段'}」${cat===3?'，並從這份清單移除':'，並排到「待確認」最下面'}。`}還沒按傳送請先取消。</p>`,()=>{
       if(md==='ok'){const e=window.__amMode?impFind(x):impMake(x,{m:'resp'},false)||impFind(x);if(hlp.amS)delete hlp.amS[key];if(!e)return;log(e,'104 已傳訊息確認電訪時間 '+slotL(t));toast('已記錄');if(!e.callAppt)setTimeout(()=>openBook(t,e.id,'104 訊息約定'),60)}
       else recSent(x,cat,md==='tpl'?null:[key],dcat);if(hlp.amS)delete hlp.amS[key];impCls={sig:'',busy:false,res:{},err:''}},'確認已送出')},
   impcopy(){const t=document.querySelector('[data-impr="'+b.dataset.i+'"]');if(t)navigator.clipboard.writeText(t.value).then(()=>toast('已複製，貼到 104 回覆即可'),()=>toast('無法自動複製，請手動選取'))},
   impreclass(){const d=impData();if(d){impCC.clear();impCls={sig:'',busy:false,res:{},err:''};render()}},
   impdecl(){const d=impData();if(!d)return;const ix=[...document.querySelectorAll('[data-imp]:checked')].map(e=>+e.dataset.imp);if(!ix.length)return toast('請先勾選');ix.forEach(i=>impMake(d.list[i],d,true));
     try{sessionStorage.removeItem('tlw-imp')}catch(e){}save();toast(`已登記 ${ix.length} 位訊息婉拒`);location.hash='list'},
   async aicheck(){await aiCheck();render();toast(aiInfo.ok?'已連到 AI 後端':'還是連不到，請確認後端已啟動')},
   async aifill(){const tr=val('f-tr').trim();if(!tr)return toast('請先貼上或選擇逐字稿');readAnswers(c);const qs=script(c),un=t=>String(t||'').split(c.name).join('');b.disabled=true;toast('AI 處理中…');
     try{const r=await aiCall('/api/ai/fill',{transcript:tr,questions:qs.map(q=>({id:q.id,q:q.key+'：'+q.q.split('\n')[0],opts:q.id==='q17'?q.opts:undefined,has:un(pcAns(c,q.id)),ref:un(rcRef(c,q.id))}))});readAnswers(c);let n=0;
       for(const id in r.answers){const x=r.answers[id],a=c.call.answers[id]||(c.call.answers[id]={text:'',pick:''});if(x.text){if(a.text&&a.text!==x.text&&a.conf==null)a.was=a.text;/* 自己填的留一份，可以還原 */a.text=x.text}if(x.pick)a.pick=x.pick;a.conf=x.conf;a.ok=false;n++}
       log(c,`AI 依逐字稿填入 ${n} 題（${aiInfo.provider||''}）`,'AI');save();render();toast(`AI 已填入 ${n} 題，標黃的請核對；接著整理圖卡`);kcTr[c.id]=tr;c.call.tr=tr;save();delete c.call.rec;await aiJob('kc'+c.id,async()=>{let er='';try{await recRun(c.id)}catch(e){er=e.message}if(n||recOf(c))await kcAI(c.id);toast(er?'電訪紀錄沒有整理成功：'+er:'電訪紀錄與圖卡已整理在下方，請逐項確認後送主管')})}
     catch(e){b.disabled=false;toast('AI 失敗：'+e.message)}},
   async aisum(){readAnswers(c);const A=c.call.answers;const answers=script(c).map(q=>({key:q.key,text:A[q.id]?.text||'',pick:A[q.id]?.pick||''})).filter(a=>a.text||a.pick);if(!answers.length)return toast('還沒有填任何題目');b.disabled=true;toast('AI 處理中…');
     try{const r=await aiCall('/api/ai/summary',{answers});const keep=c.summary;c.summary={points:r.points,fit:r.fit,rec:r.rec,comment:r.comment,todo:r.todo,at:Date.now()};
       if(c.callAppt&&!c.callAppt.done){c.callAppt.done=true;c.callAppt.doneAt=Date.now()}autoReview(c);log(c,`AI 整理重點摘要（${r.rec}）`,'AI');save();render();toast('已整理，請確認初判與匹配度後送主管')}
     catch(e){b.disabled=false;toast('AI 失敗：'+e.message)}},
}));
