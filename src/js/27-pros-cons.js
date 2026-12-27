/* ---------- 優點／缺點評估 ---------- */
/* 圖卡上改過（或 AI 整理過）的推薦點、疑慮點優先 */
function evalPC(c){const e=evalPC0(c),k=c.kc||{};return {pros:k.pros||e.pros,cons:k.cons||e.cons,ask:e.ask}}
const PC_N={exp:'銷售服務經驗',mode:'外勤或輪班經驗',heart:'服務熱忱',field:'外勤與體力',drive:'業績企圖心',car:'交通工具',shift:'輪班',diy:'DIY 經驗',talk:'溝通'};
function evalPC0(c){const s=c.summary||{};if((s.pros&&s.pros.length)||(s.cons&&s.cons.length))return {pros:(s.pros||[]).slice(0,4),cons:(s.cons||[]).slice(0,4),ask:(s.todo?[s.todo]:[]).slice(0,2)};
  /* 依圖卡九項判斷帶出：符合的當推薦點，不符、待確認、沒提到的當疑慮點 */
  const pros=[],no=[],may=[],ask=[],short=(t,n=30)=>t.length>n?t.slice(0,n)+'…':t;
  if(kcHas(c)){const k=c.kc||{},v={...kcVal(c),...k.v};
    KC_CRIT.forEach(([x])=>{const t=String(v[x]||'').trim(),m=kcBlank(t)?'none':k.m?.[x]&&k.m[x]!=='none'?k.m[x]:kcJudge(x,t),l=PC_N[x]+'：'+short(t);if(m==='yes')pros.push(l);else if(m==='no')no.push(l);else if(m==='ask')may.push(l+'（待確認）');else ask.push(PC_N[x]+'沒提到')});
    const it=c.call.answers.q17?.pick;if(it==='有')pros.push('應徵意願明確');else if(it==='考慮中')may.push('應徵意願仍在考慮');else if(it==='沒有')no.push('目前沒有意願');
    if(kcBlank(v.start))ask.push('最快到職日沒提到');else if(/[2-9]月|寒假|農曆|兩個月|三個月/.test(v.start))may.push('到職時間較晚：'+short(v.start,16));if(kcBlank(v.payWant))ask.push('期望薪資沒提到')}
  const cons=no.concat(may);
  if(s.comment&&!pros.length&&!cons.length)cons.push(s.comment);
  return {pros:pros.slice(0,5),cons:(cons.length?cons:ask).slice(0,5),ask:ask.slice(0,3)}}
const pcLists=(c,n=3)=>{const e=evalPC(c),li=(a,cl)=>a.length?`<ul class="${cl}">${a.slice(0,n).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<span class="mute small">—</span>';return `<div class="pcn"><div><h4>推薦點</h4>${li(e.pros,'pp')}</div><div><h4>疑慮點</h4>${li(e.cons,'pq')}</div>${e.ask.length?`<div class="pca"><h4>待確認</h4><span class="small">${esc(e.ask.join('、'))}</span></div>`:''}</div>`};

