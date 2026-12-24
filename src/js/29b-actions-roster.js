/* 動作表（roster）：由 29z-actions-dispatch.js 合併；b=被點的按鈕、a=動作名、c=目前候選人、e=事件 */
ACT_PARTS.push(({e,b,a,c})=>({
   wk(){weekOff=b.dataset.v==='0'?0:weekOff+ +b.dataset.v;view.cd=b.dataset.v==='0'?-1:0;render()},
   duty(){const d=b.dataset.d,sh=+b.dataset.s;if(+new Date(d+'T00:00:00')<dayStart(Date.now()))return toast('已過去的日期不能修改');const i=S.duty.findIndex(x=>x.u===me.id&&x.d===d&&x.s===sh&&!x.g===!isMsg());
     if(i>=0){const busy=isMsg()?[]:dutyBusy(me.id,d,sh);if(busy.length)return toast(`這個班已有電訪預約（${busy.map(k=>k.name).join('、')}），請先改派再取消`);S.duty.splice(i,1)}else S.duty.push(Object.assign({u:me.id,d,s:sh},(isMsg()?{g:'m'}:{})));save();render()},
   dutyblk(){const d=b.dataset.d,bi=+b.dataset.b;if(+new Date(d+'T00:00:00')<dayStart(Date.now()))return;const ss=[...Array((SHIFTS[bi][2]-SHIFTS[bi][1])*2)].map((_,q)=>(SHIFTS[bi][1]-9)*2+q),has=q=>S.duty.findIndex(x=>x.u===me.id&&x.d===d&&x.s===q&&!x.g===!isMsg());
     if(ss.every(q=>has(q)>=0)){let sk=0;ss.forEach(q=>{if(!isMsg()&&dutyBusy(me.id,d,q).length){sk++;return}S.duty.splice(has(q),1)});toast(sk?`有 ${sk} 個半小時已有電訪預約，保留`:'已取消'+SHIFTS[bi][0])}else{ss.forEach(q=>{if(has(q)<0)S.duty.push(Object.assign({u:me.id,d,s:q},(isMsg()?{g:'m'}:{})))});toast('已登記'+SHIFTS[bi][0])}save();render()},
}));
