/* 動作表（AI 輔助、電訪範圍切換）：由 29z-actions-dispatch.js 合併 */
ACT_PARTS.push(({b,c})=>({
   msheet(){openSheet()},
   shclose(){closeSheet()},
   cday(){view.cd=+b.dataset.v;render()},
   audplay(){audPlay(b.dataset.id)},
   auddel(){const k=byId(b.dataset.id),a=k?.call?.audio;if(!a)return;modal('刪除錄音｜'+k.name,`<p style="margin:0">刪除後無法復原，主管也不能再播放。</p>`,()=>{if(audNow===k.id)audStop();audRemove([a.path]).then(ok=>{const c2=byId(k.id);if(!c2?.call?.audio||c2.call.audio.path!==a.path)return;if(!ok)return toast('刪除失敗，請稍後再試');c2.call.audio.gone=1;log(c2,'刪除電訪錄音');save();laterRender();toast('錄音已刪除')})},'確定刪除')},
   callall(){callAll=b.dataset.v==='1';render()},
   aiscreen(){const id=b.dataset.id;if(c&&isHR())readAnswers(c);aiJob('scr'+id,async()=>{if(await screenOne(id))toast('履歷預審完成')})},
   aiiv(){const id=b.dataset.id,go=()=>aiJob('iv'+id,async()=>{await ivOne(id);toast('面試題已產生')});if(byId(id)?.ai?.iv?.ed)modal('重新產生面試題','<p>會蓋掉你們改過的題目。</p>',()=>{setTimeout(go,0)},'重新產生');else go()},
   ivdel(){const v=byId(b.dataset.id)?.ai?.iv;if(!v)return;v.qs.splice(+b.dataset.i,1);v.ed=Date.now();v.by=me.name;save();render()},
   ivadd(){const id=b.dataset.id,v=byId(id)?.ai?.iv;if(!v)return;v.qs.push({q:'',why:''});v.ed=Date.now();v.by=me.name;save();render();document.querySelector(`[data-iv=q][data-i="${v.qs.length-1}"]`)?.focus()},
   recai(){const id=b.dataset.id;if(c&&isHR())readAnswers(c);aiJob('kc'+id,async()=>{await recRun(id);await kcAI(id);toast('電訪紀錄與圖卡已整理')})},
   airej(){aiJob('rej',async()=>{await rejRun();toast('退件分析完成')})},
   wkr(){view.wkr=b.dataset.v;render()},
   aiweek(){aiJob('week',weekRun)},
   wkcopy(){navigator.clipboard.writeText(document.getElementById('wktext')?.textContent||'').then(()=>toast('已複製'),()=>toast('無法自動複製，請手動選取'))},
   rzsave(){const o=impRaw(),v=val('f-rzwho');if(!o||!v)return toast('請選擇這份履歷是誰的');let k=byId(v);
     if(v==='new'){const nm=val('f-rzname').trim();if(!nm)return toast('請輸入姓名');k=mk({id:uid('c'),name:nm,source:'104 主動邀約',owner:me.id});S.cands.unshift(k)}
     if(!k)return;k.resume=o.url||k.resume;k.resumeText=o.text||k.resumeText;k.resumePrint=o.pr?1:0;log(k,'104 書籤：存入履歷');try{sessionStorage.removeItem('tlw-imp')}catch(e){}save();resAuto(k.id);toast('已存入 '+k.name+' 的履歷');location.hash='cand-'+k.id},
}));
