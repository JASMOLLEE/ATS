/* 動作表（電訪頁流程）：由 29z-actions-dispatch.js 合併 */
ACT_PARTS.push(({b,c})=>({
   qnext(){if(c)kcGo(qNext(c))},
   endearly(){const id=b.dataset.id,k=byId(id);if(!k||!endCan(k))return;readAnswers(k);
     modal('提早結束｜'+k.name,`<label>結果<select name="reason" id="f-endr">${END_R.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label><label id="endcat" style="display:none">對方婉拒的原因（選填）<select name="cat">${opts(DECL_CAT,'','（不確定）')}</select></label><label>一句話原因<textarea name="note" id="f-note" rows="2" placeholder="例如：不能接受外勤"></textarea></label><p class="small mute" style="margin:0"><span id="endtip">${END_TIP.no}</span></p>`,
       f=>{const x=byId(id);if(!x||!endCan(x)){toast('這個人的狀態已經變了，請重新整理');return false}const u=undoPt(x),e=endEarly(x,f);if(e){toast(e);return false}u(x.name+(f.reason==='no'?' 已送主管審核':' 已移到歷史人選庫'))},'結束電訪')},
   qgeo(){document.querySelector('[data-ans="q11"]')?.closest('.qa').scrollIntoView({block:'center',behavior:'smooth'})},
   qsend(){document.getElementById('kcp')?.scrollIntoView({block:'start',behavior:'smooth'})},
   refok(){const q=b.dataset.q,t=document.querySelector(`[data-ans="${q}"]`);if(!c||!t)return;connMark(c);readAnswers(c);c.call.answers[q]={text:t.value,pick:c.call.answers[q]?.pick||''};kcDrop(c,q);save();render()},
   answas(){const a=c?.call.answers[b.dataset.q];if(!a||a.was==null)return;readAnswers(c);a.text=a.was;delete a.was;delete a.conf;kcDrop(c,b.dataset.q);save();render()},
}));
/* 一鍵複製訊息：感謝、未接通、婉拒 */
ACT_PARTS.push(({b})=>{const k=b.dataset.id?byId(b.dataset.id):null;return {
   misscopy(){const k=byId(b.dataset.id);if(k)chatOpen(k,val('f-miss'))},
   tellsend(){if(k)chatOpen(k,tellTxt(k))},
   askchat(){if(rvSt(k?.review)==='followup')chatOpen(k,askTxt(k))},
   askreply(){if(rvSt(k?.review)!=='followup')return toast('這則補問已經回覆了');const t=(document.querySelector(`[data-askr="${k.id}"]`)?.value||'').trim();if(!t)return toast('請先填對方的回覆');
     const u=undoPt(k);k.review.reply=t;mlogReply(k,t);Object.assign(k.review,{state:'pending',sentAt:Date.now()});k.status='待主管審核';delete askDraft[k.id];log(k,'回覆補問「'+t+'」並重新送審');save();render();u('已送主管審核：'+k.name)},
   told(){if(!k?.reject)return;const u=undoPt(k);k.reject.told={at:Date.now(),by:me.name};log(k,'已傳婉拒訊息');save();render();u('已記錄傳送：'+k.name)},
}});
const END_TIP={no:'初判會標「不推薦」，由主管決定。已經填的回答會一起給主管看。',decl:'會移到歷史人選庫，不送主管審核。已經填的回答會留著。'};
document.addEventListener('change',e=>{if(e.target.id!=='f-endr')return;const x=document.getElementById('endcat'),t=document.getElementById('endtip');if(x)x.style.display=e.target.value==='decl'?'':'none';if(t)t.textContent=END_TIP[e.target.value]||''});
