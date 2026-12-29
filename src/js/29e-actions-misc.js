/* 動作表（misc）：由 29z-actions-dispatch.js 合併；b=被點的按鈕、a=動作名、c=目前候選人、e=事件 */
ACT_PARTS.push(({e,b,a,c})=>({
   laterback(){const p=c.prevStage&&c.prevStage!=='later'?c.prevStage:'invite';setStage(c,p);c.status='已聯絡，續追';log(c,'後續聯絡完成，回到「'+SL[p]+'」');save();render()},
   mglater(){const k=byId(b.dataset.id);if(!k||!k.later)return;k.later.mgr=b.dataset.v;log(k,'主管決定：'+(b.dataset.v==='keep'?'保留後續追蹤':'不再追蹤'));save();render()},
   mgtag(){const k=byId(b.dataset.id);if(!k||!k.later)return;modal('標籤｜'+k.name,`<label>標籤<input name="tag" value="${esc(k.later.tag||'')}" placeholder="例：2 月可上班"></label>`,f=>{k.later.tag=f.tag.trim();save();render()},'儲存')},
   impdays(){const add=document.getElementById('f-impjob').value.trim().replace(/^[（(]?特力屋[_＿]/,'').replace(/[)）].*$/,''),jobs=[...document.querySelectorAll('[name=impjob]:checked')].map(e=>e.value);if(add&&!jobs.includes(add))jobs.push(add);if(!jobs.length)return toast('至少選一個職缺');S.impcfg={at:Date.now(),days:+document.getElementById('f-impdays').value,all:[...new Set([...(S.impcfg?.all||[]),...(add?[add]:[])])],jobs};save();toast('已儲存');render()},
   invtplsave(){const v=document.getElementById('f-invtpl').value;try{localStorage.setItem('tlw-invtpl',v)}catch(e){}toast('已儲存，請重新拖一次書籤');render()},
   invtplreset(){try{localStorage.removeItem('tlw-invtpl')}catch(e){}render()},
   atab(){view.at=b.dataset.v;if(b.dataset.v==='logins')ssRows=null;if(b.dataset.v==='users')acctList=null;if(b.dataset.v==='ai')usageList=null;render()},
   dtab(){view.dt=b.dataset.v;render()},
   drange(){view.dr=+b.dataset.v;render()},
   cfgtab(){view.cfg=b.dataset.v;save();render()},
   logmore(){view.lmax=(view.lmax||100)+100;render()},
   goalsave(){if(!goalSave(val('f-goal').trim())){toast('內容沒有改變');return}save();render();toast('已儲存，下方可看到紀錄')},
   rmode(){view.rm=b.dataset.v;save();render()},
   rgsel(){rgGo(b.dataset.n)},
   sendmgr(){readAnswers(c);const A=c.call.answers;const answers=script(c).map(q=>({key:q.key,text:A[q.id]?.text||'',pick:A[q.id]?.pick||''})).filter(x=>x.text||x.pick);if(!answers.length)return toast('還沒有填任何題目');if(kcStop(c)||jgStop(c))return;
     modal('確認送出給主管',`<div class="fl">居住地區（主管會看到）${liveSel(locOf(c),{id:'f-sg',cname:'gk',name:'gs'})}</div>`+taField(c)+'<label>給主管的備註<textarea name="note" placeholder="選填"></textarea></label><p class="small mute">主管會看到履歷、圖卡和你的初判。</p>'+(n=>n.length?`<div class="banner" style="margin:0"><b>圖卡還有 ${n.length} 項待確認：</b>${n.map(x=>x[1]).join('、')}。可以先送，也可以取消回去補。</div>`:'')(KC_CRIT.filter(([x])=>kcOf(c).m[x]==='ask'))+(audLive(c.call.audio)?'<p class="small" style="margin:0">已附電訪錄音，主管可以播放。</p>':'<p class="banner" style="margin:0">還沒有上傳錄音檔，主管會聽不到這通電訪。可以先送出，之後再到這個人的電訪頁補上傳。</p>')+rejCheck(),f=>{if(!f.gk){toast('請先選居住縣市');return false}if(!taSave(c,f.ta))return false;setLoc(c,f.gk,f.gs);sendMgr(c,answers,f.note)},'確認送出')},
   offnew(){const k=byId(b.dataset.id),o=S.offers.find(x=>x.id===k.slotOffer);modal('提供面試時段｜'+k.name,offerFields(k,o),f=>{if(makeOffer(k,f)===false)return false;toast('已建立，請複製通知訊息或用 Email 寄出')},'建立')},
   offcopy(){const k=byId(b.dataset.id),o=S.offers.find(x=>x.id===k.slotOffer);if(!o)return;navigator.clipboard.writeText(offMsg(k,o)).then(()=>toast('已複製，可貼到 104 站內信、LINE 或 Email'),()=>toast('無法自動複製，請手動選取連結'))},
   mgsave(){const k=byId(b.dataset.id),g=id=>val('f-mg-'+id),mg=k.mg||(k.mg={});mg.nextAct=g('na');mg.result=g('rs');const stv=g('st'),iv=g('iv'),dc=g('dc'),sd=g('sd'),t=iv?+new Date(iv):0;
     if(t&&t!==k.interview?.at){if(sched(k,t,stv)===false)return}else{k.interview={at:k.interview?.at||0,store:stv}}
     if(dc){k.reject=k.reject||{reason:'',note:'',cat:'',hrCat:''};k.reject.hrCat=dc}else if(k.reject)k.reject.hrCat='';
     mg.start=sd?parseDate(sd):0;{const ad=g('ad');mg.actual=ad?parseDate(ad):0}k.stay90=g('s9');k.email=g('em').trim();log(k,'主管更新面談紀錄');save();render();toast('已儲存')},
   'm-pass'(){const k=byId(b.dataset.id),pl=phoneLoc(k);modal('通過 '+k.name,`<p class="small" style="margin:0">按「通過」會下載兩份 PDF：履歷、完整圖卡。瀏覽器若問能不能下載多個檔案，請選允許。</p>${resHas(k)||k.resumeText?'':'<div class="banner">這位還沒有履歷，只會下載圖卡。</div>'}<div class="fl">面談門市（先帶入電訪問到的，可以更換）${geoSel(pl.county,k.interview?.store||pl.store,{id:'f-mst',cname:'gk',name:'store'})}${pl.src?`<span class="small mute">電訪回答：${esc(pl.src.length>60?pl.src.slice(0,60)+'…':pl.src)}</span>`:pl.county?'':'<span class="small mute">電訪沒有問到可以去哪裡，請自己選或之後再選。</span>'}${locOf(k).sure?`<span class="small mute">居住地區：${esc(locTxt(locOf(k)))}</span>`:''}</div>`,f=>{const u=undoPt(k);
     if(f.store||f.gk)k.interview={at:0,store:f.store||'',county:f.gk||''};
     Object.assign(k.review,{state:'pass',decidedAt:Date.now(),snap:snapScore(k)});k.cfmAt=0;setStage(k,'interview');k.status='待排面試';log(k,'審核通過（凍結分數 '+k.review.snap.fit+'、'+k.review.snap.grade+' 級）');u(k.name+' 已通過，PDF 產生中');location.hash='card-'+k.id;setTimeout(()=>pdfDl(k.id,['res','card']),300)},'通過')},
   rcset(){const k=byId(b.dataset.id);modal('暫緩聯絡｜'+k.name,`<label>預計再聯絡日<input type="date" name="rc" required value="${k.recontact?toLocalDate(k.recontact):''}"></label><label>備註<input name="rn" value="${esc(k.recontactNote||'')}" placeholder="例：過年後再聯絡"></label>`,f=>{if(!f.rc){toast('請選日期');return false}k.recontact=parseDate(f.rc);k.recontactNote=f.rn||'';k.status='暫緩聯絡';log(k,'暫緩聯絡，預計 '+f.rc+' 再聯絡'+(f.rn?'：'+f.rn:''));toast('已設定')},'儲存')},
   rcdone(){const k=byId(b.dataset.id);k.recontact=0;k.recontactNote='';k.status='待聯繫';log(k,'已再次聯絡，取消暫緩');save();render()},
   savecfg(){const u=val('f-url').trim().replace(/\/+$/,''),k=val('f-key').trim();const er=document.getElementById('lerr');
     if(!/^https:\/\/[a-z0-9-]+\.supabase\.(co|in)$/i.test(u)){er.textContent='專案網址格式不對，應像 https://xxxx.supabase.co';return}
     if(k.split('.').length!==3&&!/^sb_publishable_/.test(k)){er.textContent='這不像 anon／publishable key';return}
     if(/service_role|sb_secret_/i.test(k)||(()=>{try{return JSON.parse(atob(k.split('.')[1])).role==='service_role'}catch(e){return false}})()){er.textContent='這是 service_role／secret 金鑰，不能用在網頁。請改用 anon（publishable）key';return}
     try{localStorage.setItem(CKEY,JSON.stringify({url:u,key:k}))}catch(e){}location.reload()},
   resetcfg(){try{localStorage.removeItem(CKEY)}catch(e){}location.reload()},
   bkdl(){downloadBackup()},
   bkfull(){if(!bkCan())return toast('你的角色沒有完整備份的權限，請洽管理員');downloadFull()},
   bkrole(){if(!isAdm())return toast('只有管理員能修改');const r=b.dataset.r,cur=new Set(S.bkcfg?.roles||[]);cur.has(r)?cur.delete(r):cur.add(r);S.bkcfg={at:Date.now(),by:me.name,roles:[...cur]};save();render()},
   newcand(){modal('新增候選人',`<label>姓名<input name="name" id="f-cn" required></label>
    <div class="grid2" style="gap:8px"><label>電話<input name="phone" inputmode="tel"></label><label>職缺類型<select name="jt"><option>全職</option><option>兼職</option></select></label>
    <label>來源<select name="src"><option>104 主動邀約</option><option>104 應徵</option><option>手動建檔</option></select></label>
    <label>TA 族群<select name="ta">${opts(TAS,'','（未分類）')}</select></label><label>104 人選識別碼（選填）<input name="id104"></label></div><div class="fl">居住地區（知道再填）${liveSel({},{id:'f-ng',cname:'gk',name:'gs'})}</div>
    <label>背景細項<input name="bg" placeholder="例：專櫃、房仲、系統櫃銷售"></label><label>聯繫日期<input type="date" name="cd" value="${toLocalDate(Date.now())}"></label>
    <label>登記為<select name="kind" id="f-kind"><option value="invite">邀約中（已傳訊息，等對方回覆）</option><option value="decl">訊息婉拒（首次回覆即婉拒）</option><option value="later">暫緩聯絡（對方之後才能聯絡，例如過年後）</option></select></label>
    <div id="laterw" style="display:none;gap:8px"><label>預計再聯絡日<input type="date" name="rc"></label><label>備註<input name="rn" placeholder="例：過年後再聯絡"></label></div>
    <div id="declw" style="display:none;gap:8px"><label>首次回覆日<input type="date" name="fr" value="${toLocalDate(Date.now())}"></label><label>婉拒原因分類<select name="cat">${opts(DECL_CAT,'','（請選擇）')}</select></label><label>婉拒原因說明<textarea name="dn"></textarea></label></div>`,f=>{
     if(!f.name.trim()){toast('請填姓名');return false}
     /* 可能重複先提醒一次，內容沒改再按一次就照樣新增 */
     {const L=dupOf(f),key=[f.name,f.phone,f.id104].join('|');if(L.length&&view.dupk!==key){view.dupk=key;toast(`系統已有${L.slice(0,3).map(x=>`「${x.c.name}」（${x.why}）`).join('、')}。確定不是同一個人，再按一次「新增」`);return false}view.dupk=''}
     const k=mk({id:uid('c'),name:f.name.trim(),phone:f.phone.trim(),jobType:f.jt,source:f.src,via:f.via,ta:f.ta,bg:f.bg.trim(),id104:f.id104.trim(),contactAt:f.cd?parseDate(f.cd):Date.now(),owner:me.id,county:f.gk||'',dist:f.gs||''});
     if(f.kind==='decl'){k.firstReply=f.fr?parseDate(f.fr):Date.now();k.prevStage='invite';k.stage='reject';k.status='已結案';k.reject={reason:'訊息婉拒',note:f.dn||'',cat:f.cat||'',hrCat:''};k.timeline.unshift({t:Date.now(),by:me.name,text:'建檔：首次回覆即婉拒'+(f.cat?'（'+f.cat+'）':'')})}
     else if(f.kind==='later'){if(!f.rc){toast('請選預計再聯絡日');return false}k.recontact=parseDate(f.rc);k.recontactNote=f.rn||'';k.status='暫緩聯絡';k.timeline.unshift({t:Date.now(),by:me.name,text:'建檔：暫緩聯絡，預計 '+f.rc+' 再聯絡'+(f.rn?'：'+f.rn:'')})}
     else k.timeline.unshift({t:Date.now(),by:me.name,text:'建檔（'+f.src+'）'});
     S.cands.unshift(k);toast('已新增 '+k.name)},'新增')},
   locclr(){view.lc='';view.ls='';save();render()},
   poolview(){view.scope='pool';save()},
   mode(){view.mode=b.dataset.v;save();render()},
   claim(){c.owner=me.id;log(c,'自待認領認領');save();render();toast('已認領')},
   ack(){c.handoff.ack=true;log(c,'確認接手交接');save();render()},
   liveuse(){const k=byId(b.dataset.id),g=k&&liveAuto(k);if(!g)return;setLoc(k,g.county,g.dist);save();render();toast('已帶入 '+locTxt(g))},
   handoff(){modal('交班給其他 實習生',`<label>接手 實習生<select name="to" id="f-to">${USERS.filter(u=>u.role==='hr'&&u.id!==c.owner).map(u=>`<option value="${u.id}">${u.name}（${u.base==='phone'?'電話班':'訊息班'}）</option>`).join('')}</select></label><label>交班備註<textarea name="note" id="f-hn" required placeholder="目前進度、注意事項"></textarea></label>`,f=>{const a=c.callAppt,x=a&&!a.done&&clashOf(f.to,a.at,c.id);if(x){toast(clashTxt(f.to,x));return false}c.handoff={from:c.owner,to:f.to,note:f.note,t:Date.now(),ack:false};c.owner=f.to;if(c.callAppt&&!c.callAppt.done){c.callAppt.hr=f.to;c.callAppt.auto=false}log(c,`交班給 ${UN(f.to)}：${f.note}`);toast('已交班')},'交班')},
   reject(){const early=['invite','phone'].includes(c.stage);modal('移到歷史人選庫｜'+c.name,reasonBody(REJ_R,early?`<label>婉拒原因分類（候選人婉拒時選）<select name="cat">${opts(DECL_CAT,'','（不適用）')}</select></label>`:`<label>婉拒原因（面試後、錄取後選）<select name="hrCat">${opts(HR_DECL,'','（不適用）')}</select></label>`),f=>{const u=undoPt(c);c.prevStage=c.stage;c.reject={reason:f.reason,note:f.note,cat:f.cat||'',hrCat:f.hrCat||''};c.rejAt=Date.now();c.hist=null;setStage(c,'reject');c.status='已結案';c.callback=null;log(c,`移到歷史人選庫（${SL[c.prevStage]}）：${f.reason}${f.note?'｜'+f.note:''}`);u(c.name+' 已移到歷史人選庫')},'確認移入')},
   newbook(){const t=Math.max(at(0,new Date().getHours()+1),at(0,9));openBook(t)},
   rebook(){const a=c.callAppt;const hr=val('f-rehr');if(hr&&hr!==a.hr){const x=clashOf(hr,a.at,c.id);if(x)return toast(clashTxt(hr,x));a.hr=hr;a.auto=false;c.owner=hr;c.handoff={from:me.id,to:hr,note:'電訪改派',t:Date.now(),ack:hr===me.id};log(c,'電訪改派給 '+UN(hr));save();render();return toast('已改派給 '+UN(hr))}
     c.callAppt=null;setStage(c,'invite');c.stage='invite';c.status='待聯繫';log(c,'取消原電訪預約，待重新約時間');save();render()},
   noans(){c.callAppt=null;c.stage='invite';c.status='未接待回撥';log(c,'電訪未接，退回邀約重新約時間');save();render();toast('已退回邀約，請重新登記電訪預約')},
   'to-phone'(){setStage(c,'phone');c.status='已約時間';log(c,'進入電訪');save();render()},
   clrcb(){c.callback=null;log(c,'清除回撥提醒');save();render()},
   gensum(){readAnswers(c);genSummary(c);save();render();toast('已整理，請確認初判與匹配度後送主管')},
   mtab(){view.mt=b.dataset.v;save();render()},
   savesum(){readSummary(c);log(c,'更新摘要（匹配度 '+fitOf(c)+'）');save();render();toast('已儲存')},
   kcgo(){kcGo(b.dataset.k)},
   toMgr(){readSummary(c);const fu=rvSt(c.review)==='followup';if(fu&&!c.review.reply)return toast('請先填寫補問回覆');if(kcStop(c))return;
     modal(fu?'回覆補問並重新送審':'交接給主管審核',`<div class="fl">居住地區（主管會看到）${liveSel(locOf(c),{id:'f-sg',cname:'gk',name:'gs'})}</div>${taField(c)}<label>給主管的備註<textarea name="note" id="f-mn" placeholder="選填">${esc(c.review?.note||'')}</textarea></label>${c.call?.audio?'':'<p class="small" style="margin:0;color:var(--ald)"><b>還沒放電訪錄音。</b>主管審核時要聽，請先取消並上傳，或送出後盡快補上。</p>'}${rejCheck()}`,f=>{if(!f.gk){toast('請先選居住縣市');return false}if(!taSave(c,f.ta))return false;setLoc(c,f.gk,f.gs);if(fu)mlogReply(c,c.review.reply);c.review=Object.assign(c.review||{},{state:'pending',sentAt:Date.now(),note:f.note});c.status='待主管審核';log(c,(fu?'回覆補問「'+c.review.reply+'」並重新送審':'交接給主管審核')+(f.note?'：'+f.note:''));toast('已送主管審核')},'送出')},
   offer(){modal('錄取 '+c.name,reasonBody(OFFER_R,`<label>預計到職日<input type="date" name="start" id="f-os" required value="${toLocalDate(Date.now()+7*D)}"></label>`),f=>{c.offer={reason:f.reason,note:f.note,start:parseDate(f.start)};setStage(c,'offer');c.status='待報到';log(c,`錄取：${f.reason}${f.note?'｜'+f.note:''}，預計到職 ${fmtD(c.offer.start)}`)},'確認錄取')},
   'to-onboard'(){c.onboard={start:c.offer.start,docs:{}};setStage(c,'onboard');log(c,'進入報到追蹤');save();render()},
   done(){c.onboard.done=true;c.status='已到職';log(c,'完成報到，文件齊全');save();render();toast('恭喜！已完成報到')},
   'm-fail'(){const k=byId(b.dataset.id);modal('不通過 '+k.name,`<label>原因說明<textarea name="note" id="f-fn" placeholder="選填"></textarea></label>`,f=>{const u=undoPt(k);mlogAdd(k,'fail',f.note);Object.assign(k.review,{state:'fail',decidedAt:Date.now(),snap:snapScore(k)});k.prevStage=k.stage;k.rejAt=Date.now();k.hist=null;k.reject={reason:'主管未通過',note:f.note};rejTell(k);setStage(k,'reject');k.status='已結案';log(k,'審核不通過（凍結分數 '+k.review.snap.fit+'、'+k.review.snap.grade+' 級）'+(f.note?'：'+f.note:''));u(k.name+' 已標記不通過，移到歷史人選庫')},'不通過')},
   'm-ask'(){const k=byId(b.dataset.id);modal('退回 實習生 補問',`<label>想補問的內容<textarea name="ask" id="f-ask" required placeholder="例如：能否接受週末全天班？"></textarea></label>`,f=>{const u=undoPt(k);mlogAdd(k,'ask',f.ask);Object.assign(k.review,{state:'followup',ask:f.ask,reply:'',decidedAt:Date.now()});k.status='主管補問';log(k,'補問：'+f.ask);u('已退回補問：'+k.name)},'退回補問')},
   mv(){const t=b.dataset.t,arr=S.scripts[t],i=arr.indexOf(b.dataset.q),j=i+ +b.dataset.v;if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]];save();render()},
   addq(){const k=val('f-qk').trim(),q=val('f-qq').trim();if(!k||!q)return toast('請填短標籤與題目');S.bank.push({id:uid('q'),key:k,q});save();render();toast('已加入題庫，可勾選到腳本')},
   delq(){const id=b.dataset.q;S.bank=S.bank.filter(x=>x.id!==id);for(const t in S.scripts)S.scripts[t]=S.scripts[t].filter(x=>x!==id);save();render()},
   addst(){const v=val('f-st').trim();if(!v||S.statuses.includes(v))return;S.statuses.push(v);save();render()},
   delst(){S.statuses.splice(+b.dataset.i,1);save();render()},
   copyweek(){const mon=weekMon();let n=0;for(let i=0;i<7;i++){const t=mon+i*D;if(t<dayStart(Date.now()))continue;const k=dkey(t+12*H),k0=dkey(t-7*D+12*H);for(let q=0;q<26;q++)if(S.duty.some(x=>x.u===me.id&&x.d===k0&&x.s===q&&!x.g===!isMsg())&&!S.duty.some(x=>x.u===me.id&&x.d===k&&x.s===q&&!x.g===!isMsg())){S.duty.push(Object.assign({u:me.id,d:k,s:q},(isMsg()?{g:'m'}:{})));n++}}save();render();toast(n?`已複製上週 ${n/2} 小時`:'沒有可複製的班（上週沒登記，或今天以後都已登記）')},
   clearweek(){const mon=weekMon();let n=0,skip=0;for(let i=0;i<7;i++){const t=mon+i*D;if(t<dayStart(Date.now()))continue;const k=dkey(t+12*H);for(let q=0;q<26;q++){const j=S.duty.findIndex(x=>x.u===me.id&&x.d===k&&x.s===q&&!x.g===!isMsg());if(j<0)continue;if(!isMsg()&&dutyBusy(me.id,k,q).length){skip++;continue}S.duty.splice(j,1);n++}}save();render();toast(`已清除 ${n/2} 小時${skip?`，${skip} 個半小時已有電訪預約，保留`:''}`)},
   goroster(){location.hash='roster'},
   addsent(){const d=val('f-sd'),n=Math.floor(+val('f-sn'));if(!d||d>toLocalDate(Date.now()))return toast('日期不可空白或晚於今天');if(!(n>=1&&n<=500))return toast('人數請填 1–500');S.outreach.push({id:uid('o'),d,u:me.id,n,note:val('f-snote').trim()});save();render();toast(`已登記 ${n} 人`)},
   delsent(){S.outreach=S.outreach.filter(x=>!(x.id===b.dataset.id&&x.u===me.id));save();render()},
}));
