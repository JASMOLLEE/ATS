/* 動作表（錄取分析）：由 29z-actions-dispatch.js 合併 */
ACT_PARTS.push(({e,b,a,c})=>({
   anmore(){view.amax=(view.amax||50)+50;const r=document.getElementById('ares');if(r)r.innerHTML=anList()},
   anclr(){view.aq=view.agr=view.ars='';view.amax=50;save();render()}
}));
