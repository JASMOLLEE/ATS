/* ---------- calendar ---------- */
function calendar(){const today=dayStart(Date.now());const wd=(new Date(today).getDay()+6)%7;const mon=today-wd*D+weekOff*7*D;const days=[...Array(7)].map((_,i)=>mon+i*D);const hours=[...Array(10)].map((_,i)=>10+i);
  const ev=S.cands.filter(c=>c.interview?.at&&c.stage!=='reject');const wk='一二三四五六日';
  const cell=(d,h)=>ev.filter(c=>{const t=c.interview.at;return t>=d+h*H&&t<d+(h+1)*H}).map(c=>`<a class="ev ${c.stage==='interview'?'':'x'}" href="#cand-${c.id}">${fmt(c.interview.at).slice(6)} ${esc(c.name)}${c.interview.store?'｜'+esc(c.interview.store):''}</a>`).join('');
  const out=ev.filter(c=>{const t=c.interview.at;const hh=new Date(t).getHours();return t>=mon&&t<mon+7*D&&(hh<10||hh>=20)});
  const wait=S.cands.filter(c=>c.stage==='interview'&&!c.interview?.at);
  return shell('calendar',`<div class="hdr"><h1>面試行事曆｜${STORE}</h1><span class="sp"></span><span class="seg"><button data-a="wk" data-v="-1">← 上週</button><button data-a="wk" data-v="0">本週</button><button data-a="wk" data-v="1">下週 →</button></span></div>
  <p class="small mute">${fmtD(mon)} – ${fmtD(mon+6*D)}</p>
  ${wait.length?`<section class="card" style="margin-bottom:16px"><h2>待安排面試時間</h2><p class="small mute" style="margin:4px 0 0">你已通過這些人，選時間後排入行事曆。</p>${wait.map(c=>`<div class="row ivw" style="margin-top:8px"><a href="#cand-${c.id}"><b>${esc(c.name)}</b></a><span class="small mute">${c.summary?'匹配度 '+fitOf(c):''}</span>${locTag(c)}<span class="sp"></span>${geoSel(c.county||locOf(c).county,c.interview?.store||c.store||'',{id:'f-ivs-'+c.id})}<input type="datetime-local" id="f-iv-${c.id}" step="1800" value="${toLocalInput(at(1,10))}" style="width:auto"><button class="p" data-a="msched" data-id="${c.id}">排定</button></div>`).join('')}</section>`:''}
  ${weekGrid(mon,hours,cell,today,null,d=>ev.filter(c=>dayStart(c.interview.at)===d).length)}
  ${out.length?`<p class="small">營業時段外：${out.map(c=>`<a href="#cand-${c.id}">${esc(c.name)} ${fmt(c.interview.at)}</a>`).join('、')}</p>`:''}`)}

