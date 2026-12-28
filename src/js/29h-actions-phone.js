/* 動作表（電訪頁流程）：由 29z-actions-dispatch.js 合併 */
ACT_PARTS.push(({b,c})=>({
   qnext(){if(c)kcGo(qNext(c))},
   qgeo(){document.querySelector('[data-ans="q11"]')?.closest('.qa').scrollIntoView({block:'center',behavior:'smooth'})},
   qsend(){document.getElementById('kcp')?.scrollIntoView({block:'start',behavior:'smooth'})},
   rcai(){const id=b.dataset.id;if(c)readAnswers(c);const p=rcRun(id);render();p.then(()=>toast('圖卡已依履歷整理')).catch(e=>toast('AI 失敗：'+e.message)).finally(render)},
   refok(){const q=b.dataset.q,t=document.querySelector(`[data-ans="${q}"]`);if(!c||!t)return;connMark(c);readAnswers(c);c.call.answers[q]={text:t.value,pick:c.call.answers[q]?.pick||''};kcDrop(c,q);save();render()},
   answas(){const a=c?.call.answers[b.dataset.q];if(!a||a.was==null)return;readAnswers(c);a.text=a.was;delete a.was;delete a.conf;kcDrop(c,b.dataset.q);save();render()},
}));
/* 一鍵複製訊息：感謝、未接通、婉拒 */
ACT_PARTS.push(({b})=>{const k=b.dataset.id?byId(b.dataset.id):null;return {
   misscopy(){const k=byId(b.dataset.id);if(k)chatOpen(k,val('f-miss'))},
   tplsend(){const m=TPL_K[b.dataset.t];if(!k||!m)return;chatOpen(k,tplFill(tplBy(m[0]),k.name));k.sentMsg=Object.assign({},k.sentMsg,{[b.dataset.t]:Date.now()});log(k,`已複製「${m[1]}」訊息`);save();render()},
   tellsend(){if(k)chatOpen(k,tellTxt(k))},
   askchat(){if(k?.review?.state==='followup')chatOpen(k,askTxt(k))},
   askreply(){if(k?.review?.state!=='followup')return toast('這則補問已經回覆了');const t=(document.querySelector(`[data-askr="${k.id}"]`)?.value||'').trim();if(!t)return toast('請先填對方的回覆');
     const u=undoPt(k);k.review.reply=t;mlogReply(k,t);Object.assign(k.review,{state:'pending',sentAt:Date.now()});k.status='待主管審核';delete askDraft[k.id];log(k,'回覆補問「'+t+'」並重新送審');save();render();u('已送主管審核：'+k.name)},
   told(){if(!k?.reject)return;const u=undoPt(k);k.reject.told={at:Date.now(),by:me.name};log(k,'已傳婉拒訊息');save();render();u('已記錄傳送：'+k.name)},
}});
