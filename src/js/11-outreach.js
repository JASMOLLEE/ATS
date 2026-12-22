/* ---------- outreach (message shift) ---------- */
function outStats(){const o=S.outreach||[],t0=dayStart(Date.now()),days=[...Array(7)].map((_,i)=>dkey(t0-(6-i)*D+12*H));const sum=a=>a.reduce((n,x)=>n+x.n,0);
  const in7=o.filter(x=>days.includes(x.d)),w7=sum(in7),appts=S.cands.filter(c=>c.callAppt&&(c.callAppt.t||c.callAppt.at)>=t0-6*D).length;
  return {days,per:days.map(k=>sum(o.filter(x=>x.d===k))),today:sum(o.filter(x=>x.d===dkey(t0+12*H))),w7,inv:sum(in7.filter(x=>x.kind==='invite')),rep:sum(in7.filter(x=>x.kind==='reply')),appts,rate:w7?Math.round(appts/w7*100):0}}
function outBars(st){const max=Math.max(1,...st.per);return `<div class="fun flat">${st.days.map((k,i)=>`<div class="fr"><b>${k.slice(5).replace('-','/')}</b><div class="bar"><i style="width:${st.per[i]/max*100}%"></i></div><span>${st.per[i]} 人</span></div>`).join('')}</div>`}
const KIND={invite:'主動邀約',reply:'回覆應徵'};
function sent(){const st=outStats();const mineL=(S.outreach||[]).slice().sort((a,b)=>b.d.localeCompare(a.d)||(b.id>a.id?1:-1)).slice(0,14);
  return shell('sent',`<div class="hdr"><h1>發送登記</h1><span class="small mute">只記人數，不用貼 104 訊息內容</span></div>
  <div class="kpi"><div><span class="mute small">今日發送</span><b>${st.today}</b></div><div><span class="mute small">近 7 天</span><b>${st.w7}</b></div><div><span class="mute small">約到電訪</span><b>${st.appts}</b></div><div><span class="mute small">約成率</span><b>${st.rate}%</b></div></div>
  <div class="grid2"><section class="card"><h2>登記今天傳了幾個人</h2>
   <div class="grid2" style="gap:10px;margin-top:8px"><label class="small mute">日期<input type="date" id="f-sd" value="${toLocalDate(Date.now())}" max="${toLocalDate(Date.now())}"></label><label class="small mute">人數<input type="number" id="f-sn" min="1" max="500" inputmode="numeric" placeholder="例：20"></label>
   <label class="small mute">類型<select id="f-sk"><option value="invite">主動邀約（我們先傳）</option><option value="reply">回覆應徵（對方先投履歷）</option></select></label><label class="small mute">備註（選填）<input id="f-snote" placeholder="例：下午場"></label></div>
   <div class="row" style="margin-top:10px"><span class="sp"></span><button class="p" data-a="addsent">登記人數</button></div>
   <h3 style="margin-top:14px">近期登記</h3><ul class="todo">${mineL.map(x=>`<li><b>${x.d.slice(5).replace('-','/')}</b><span>${x.n} 人</span><span class="pill">${KIND[x.kind]}</span><span class="mute small">${esc(UN(x.u))}${x.note?'｜'+esc(x.note):''}</span>${x.u===me.id?`<button class="s g" data-a="delsent" data-id="${x.id}">刪除</button>`:''}</li>`).join('')||'<li class="mute">還沒有登記</li>'}</ul></section>
  <div style="display:flex;flex-direction:column;gap:16px"><section class="card"><h2>近 7 天發送</h2><p class="small mute" style="margin:4px 0 10px">主管在「已完成電訪」頁看得到這份統計。主動邀約 ${st.inv} 人｜回覆應徵 ${st.rep} 人。</p>${outBars(st)}</section>
  </div></div>`)}

