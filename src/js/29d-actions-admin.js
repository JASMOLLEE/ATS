/* 動作表（admin）：由 29z-actions-dispatch.js 合併；b=被點的按鈕、a=動作名、c=目前候選人、e=事件 */
ACT_PARTS.push(({e,b,a,c})=>({
   delcand(){if(!c)return;modal('刪除候選人',`<p>要永久刪除 <b>${esc(c.name)}</b> 嗎？</p><p class="small mute">所有紀錄（電訪、審核、面試）都會一起刪掉，其他人的畫面也會同步移除。刪除無法在這裡復原；管理員只能靠「版本還原」回到較早的存檔（約每 30 分鐘一份）。</p>`,()=>{const id=c.id,nm=c.name;S.cands=S.cands.filter(k=>k.id!==id);save();location.hash='list';toast('已刪除 '+nm)},'確定刪除')},
   setlater(){const l=c.later||{};modal('後續聯絡｜'+c.name,`<label>預計可再聯絡／可上班日<input type="date" name="d" value="${l.date?toLocalDate(l.date):''}" required></label><label>標籤（例：過年後可上班）<input name="tag" value="${esc(l.tag||'')}" placeholder="例：過年後可上班"></label><label>備註<textarea name="note" rows="3" placeholder="對方說明、何時再聯絡">${esc(l.note||'')}</textarea></label>`,f=>{if(!f.d){toast('請選日期');return false}const was=c.stage;if(was!=='later')c.prevStage=was;c.later=Object.assign({},c.later,{date:parseDate(f.d),tag:f.tag.trim(),note:f.note.trim(),by:me.name,mgr:c.later?.mgr||''});setStage(c,'later');c.status='後續聯絡';log(c,`設為後續聯絡：${fmtD(c.later.date)}${c.later.tag?'｜'+c.later.tag:''}`);save();render();toast('已設為後續聯絡')},'儲存')},
   snaprefresh(){snapList=null;render()},
   snapnew(){modal('建立還原點','<label>名稱<input name="label" placeholder="例：週五下班前" value="手動還原點"></label>',f=>{snapSave(f.label||'手動還原點').then(()=>{toast('已建立還原點');snapList=null;render()}).catch(e=>toast('建立失敗：'+(e.message||e)))},'建立')},
   snaprestore(){const id=b.dataset.id;modal('還原到此版本','<p>候選人、排班、發送登記與設定都會回到那個時間的狀態，之後的修改會消失。<br>還原前會先自動存一份目前資料，可再還原回來。</p>',()=>{snapRestore(id)},'確定還原')},
   async dologin(){const who=document.getElementById('f-who'),email=(who&&who.value)||val('f-acct').trim(),pw=val('f-pw'),er=document.getElementById('lerr');if(!sb){er.textContent='連線元件沒有載入，請重新整理';return}if(!email||!pw){er.textContent=who?'請輸入通關碼':'請輸入 Email 與密碼';return}
     b.disabled=true;er.textContent='';const {data,error}=await sb.auth.signInWithPassword({email,password:pw});b.disabled=false;
     if(error){er.textContent=/invalid/i.test(error.message)?(who&&who.value?'通關碼錯誤':'Email 或密碼錯誤'):'登入失敗：'+error.message;return}try{localStorage.setItem('ats_last',email)}catch(e){}await enter(data.user)},
   async logout(){try{rtCh?.unsubscribe?.()}catch(e){}if(loaded&&dirty())await doPush();try{await sb.auth.signOut()}catch(e){}me=null;loaded=false;USERS=[];S=emptyState();for(const t in synced)synced[t].clear();history.replaceState(null,'',location.pathname);render()},
   backup(){openRestore()},
   export(){exportCsv()},
   setcb(){const v=val('f-cb');if(!v)return toast('請選擇時間');c.callback=+new Date(v);log(c,'設定回撥 '+fmt(c.callback));save();render()},
   setstart(){const v=val('f-start');if(!v)return;c.onboard.start=parseDate(v);log(c,'到職日改為 '+fmtD(c.onboard.start));save();render()},
   setshift(){me.shift=b.dataset.v;try{localStorage.setItem(SKEY,me.shift)}catch(e){}view.ch=defCh();save();render()},
}));
