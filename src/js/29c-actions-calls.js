/* 動作表（calls）：由 29z-actions-dispatch.js 合併；b=被點的按鈕、a=動作名、c=目前候選人、e=事件 */
ACT_PARTS.push(({e,b,a,c})=>({
   editappt(){const k=byId(b.dataset.id);if(!k?.callAppt)return;if(k.callAppt.done)return toast('這通電訪已完成，不能修改');const ap=k.callAppt;openBook(ap.at,k.id,ap.note||'');setTimeout(()=>{const h2=dlgf.querySelector('h2');if(h2)h2.textContent='修改電訪：'+k.name;const rw=[...dlgf.querySelectorAll('.row')].pop();if(rw&&!dlgf.querySelector('[data-a=apcancel]'))rw.insertAdjacentHTML('beforebegin',`<button type="button" class="s" data-a="apcancel" data-id="${k.id}" style="align-self:flex-start;color:var(--ald)">取消這個電訪</button>`);const c=document.getElementById('f-btc');if(c)c.checked=ap.confirmed!==false;const h=document.getElementById('f-bthr');if(h&&[...h.options].some(o=>o.value===ap.hr))h.value=ap.hr},0)},
   book(){const v=val('f-bk');if(!v)return toast('請選擇電訪時間');const r=doBook(c,+new Date(v),val('f-bkhr'),val('f-bkn').trim(),document.getElementById('f-bkc')?.checked,readInfo());if(r)return toast(r);save();render()},
   takecall(){takeCall(b.dataset.id)},
   called(){c.callAppt.done=true;c.callAppt.doneAt=Date.now();c.status='電訪完成';log(c,'已撥打電訪');save();render()},
   callres(){const v=b.dataset.v;log(c,'撥打電話：'+v);if(v==='未接'){c.status='未接待回撥';c.callback=Date.now()+2*H;if(c.sentMsg)delete c.sentMsg.miss;log(c,'自動設定回撥 '+fmt(c.callback),'系統')}else{c.status='已接通';c.callback=null;if(c.callAppt)c.callAppt.conn=Date.now()}save();render();toast(v==='未接'?'已記錄未接，2 小時後提醒回撥':'已記錄接通')},
   apconfirm(){const k=byId(b.dataset.id);if(!k?.callAppt)return;k.callAppt.confirmed=true;if(k.status==='電訪暫定')k.status='已約電訪';log(k,'對方已在 104 確認電訪時間 '+fmt(k.callAppt.at));save();render();toast('已確認，電話班會依時間撥打')},
   apcancel(){const k=byId(b.dataset.id);if(!k?.callAppt)return;modal('取消電訪預約',`<p>取消 ${esc(k.name)} 的電訪預約（${fmt(k.callAppt.at)}）？</p>`,()=>{log(k,'取消電訪預約 '+fmt(k.callAppt.at));k.callAppt=null;if(!k.summary&&k.stage==='phone'){setStage(k,'invite');k.status='待聯繫'}toast('已取消')},'取消預約')},
}));
