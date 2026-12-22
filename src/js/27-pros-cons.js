/* ---------- 優點／缺點評估 ---------- */
function evalPC(c){const s=c.summary||{};if((s.pros&&s.pros.length)||(s.cons&&s.cons.length))return {pros:(s.pros||[]).slice(0,4),cons:(s.cons||[]).slice(0,4),ask:(s.todo?[s.todo]:[]).slice(0,2)};
  const A=c.call?.answers||{},tx=id=>((A[id]?.text||'')+' '+(A[id]?.pick||'')).trim(),has=id=>!!tx(id),short=(t,n=22)=>t.length>n?t.slice(0,n)+'…':t,neg=/無法|不可|不能|不行|不接受|沒辦法|不願/,posr=/可以|可|接受|願意|沒問題|都行|OK|ok/;
  const pros=[],cons=[],ask=[];
  const cond=(id,name)=>{if(!has(id)){ask.push(name+'未確認');return}const t=tx(id);if(neg.test(t))cons.push(`${name}有顧慮：${short(t)}`);else if(posr.test(t))pros.push(`可接受${name}`);else ask.push(name+'待確認')};
  if(has('q3')){const t=tx('q3');if(/^(沒有|無)/.test(t)||/沒有.*經驗/.test(t))cons.push('無直接銷售經驗');else pros.push('有銷售經驗：'+short(t))}else ask.push('銷售經驗未填');
  cond('q6','外勤到府');cond('q8','業績目標');cond('q9','平假日輪班');cond('q10','學習商品知識');
  if(has('q7')){const t=tx('q7');if(/大眾運輸|無車|沒有車|沒車/.test(t)&&!/汽車|機車|汽機車/.test(t))cons.push('無自備車，外勤靠大眾運輸');else if(/汽車|機車|汽機車/.test(t))pros.push('有自備交通工具')}
  if(has('q11')&&neg.test(tx('q11')))cons.push('部分區域無法配合：'+short(tx('q11')));
  if(has('q14')){const t=tx('q14');if(/[2-9]月|寒假|農曆|下個月|兩個月|三個月/.test(t))cons.push('到職時間較晚：'+short(t,16));else pros.push('可較快到職：'+short(t,16))}else ask.push('最快到職日未填');
  if(!has('q13'))ask.push('期望薪資未填');
  const it=A.q17?.pick;if(it==='有')pros.push('應徵意願明確');else if(it==='考慮中')cons.push('應徵意願仍在考慮');else if(it==='沒有')cons.push('目前沒有意願');
  if(has('q19')){const t=tx('q19');if(/良好|清楚|流暢|佳|穩/.test(t)&&!neg.test(t))pros.push('溝通表達佳');else if(/不清楚|困難|緊張|不佳/.test(t))cons.push('溝通表達待加強')}
  if(s.comment&&!pros.length&&!cons.length)cons.push(s.comment);
  return {pros:pros.slice(0,4),cons:cons.slice(0,4),ask:ask.slice(0,3)}}
const pcLists=(c,n=3)=>{const e=evalPC(c),li=(a,cl)=>a.length?`<ul class="${cl}">${a.slice(0,n).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<span class="mute small">—</span>';return `<div class="pcn"><div><h4>優點</h4>${li(e.pros,'pp')}</div><div><h4>缺點／顧慮</h4>${li(e.cons,'pq')}</div>${e.ask.length?`<div class="pca"><h4>待確認</h4><span class="small">${esc(e.ask.join('、'))}</span></div>`:''}</div>`};

