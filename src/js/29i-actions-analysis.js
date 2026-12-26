/* 動作表（錄取分析）：由 29z-actions-dispatch.js 合併 */
ACT_PARTS.push(({e,b,a,c})=>({
   antab(){view.ant=b.dataset.v;save();render();scrollTo(0,0)},
   /* 從總覽的分組表跳到明細，並套用那一組的篩選 */
   andrill(){view.aq=view.agr=view.ars=view.ata='';view[b.dataset.k]=b.dataset.v==='未凍結'?'none':b.dataset.v==='未填'?'未填':b.dataset.v;view.ant='dt';view.amax=50;save();render();scrollTo(0,0)},
   anmore(){view.amax=(view.amax||50)+50;const r=document.getElementById('ares');if(r)r.innerHTML=anList()},
   anclr(){view.aq=view.agr=view.ars=view.ata='';view.amax=50;save();render()}
}));
