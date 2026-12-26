/* ---------- 資料品質：久未處理、可能重複（只提醒，不會自動改資料） ---------- */
const IDLE_D=3,IDLE_R=7;
/* 幾天沒有人動過；正在等的事還沒到時間（已約電訪、面談、回撥、預計再聯絡、報到日）就不算，待主管審核另有等待時間 */
function idleDays(c){const now=Date.now(),a=c.callAppt,iv=c.interview?.at;
  if(waiting(c)||['reject','later','onboard'].includes(c.stage)||[a&&!a.done&&a.at,iv,c.callback,c.recontact,c.stage==='offer'&&(c.mg?.start||c.offer?.start)].some(t=>t>now))return 0;
  const last=Math.max(c.contactAt||0,c.createdAt||0,a?.at||0,iv||0,c.lastReply?.at||0,...(c.timeline||[]).filter(e=>e.by!=='AI').map(e=>e.t||0));
  return last?Math.max(0,Math.floor((now-last)/D)):0}
const idlePill=c=>{const n=idleDays(c);return n>=IDLE_D?`<span class="pill ${n>=IDLE_R?'r':'a'}" title="最後一次有人更新到現在">${n} 天沒動作</span>`:''};
/* 同一支電話或同一個 104 識別碼＝很可能是同一人；只有同名時另外標明，避免誤認 */
const dupTel=p=>{const d=String(p||'').replace(/\D/g,'').replace(/^886/,'');return d.length>=8?d.slice(-9):''};
function dupOf(x,id){const t=dupTel(x.phone),n=String(x.id104||'').trim(),nm=String(x.name||'').trim(),out=[];
  S.cands.forEach(c=>{if(c.id===id)return;const why=t&&dupTel(c.phone)===t?'電話相同':n&&String(c.id104||'').trim()===n?'104 識別碼相同':nm&&c.name===nm?'同名':'';if(why)out.push({c,why})});
  return out.sort((a,b)=>(a.why==='同名')-(b.why==='同名'))}
/* 列表一次算好，不用每張卡片都掃全部的人 */
let dupIds=new Set();
function dupScan(){const M={};S.cands.forEach(c=>[dupTel(c.phone)&&'t'+dupTel(c.phone),String(c.id104||'').trim()&&'n'+String(c.id104).trim()].filter(Boolean).forEach(k=>(M[k]=M[k]||[]).push(c.id)));dupIds=new Set(Object.values(M).filter(L=>L.length>1).flat())}
const dupPill=c=>dupIds.has(c.id)?'<span class="pill a" title="電話或 104 識別碼和別筆相同">可能重複</span>':'';
const dupLine=L=>L.slice(0,5).map(({c,why})=>`<a href="#cand-${c.id}">${esc(c.name)}</a>（${why}｜${esc(SL[c.stage]||'')}｜${esc(c.status||'')}）`).join('、');
const dupBar=c=>{const L=dupOf(c,c.id);return L.length?`<div class="banner" style="margin-bottom:12px"><b>可能重複：</b>${dupLine(L)}。請確認是不是同一個人。</div>`:''};
/* ---------- 錄取分析：各來源走到哪一步、每一步花幾天 ---------- */
function anSource(){const M={};S.cands.forEach(c=>(M[c.source||'未填']=M[c.source||'未填']||[]).push(anOf(c)));
  const n=(L,f)=>{const k=L.filter(f).length;return L.length<AN_MIN?k:`${k}<small>${Math.round(k/L.length*100)}%</small>`};
  return `<div class="dcard"><h3>依來源：走到哪一步</h3>${dtbl(['來源','建檔','約到電訪','送主管','主管通過','錄取'],Object.entries(M).sort((a,b)=>b[1].length-a[1].length).map(([k,L])=>[esc(k),L.length,n(L,x=>x.c.callAppt),n(L,x=>x.c.review?.sentAt),n(L,x=>x.pass),n(L,x=>x.offer)]),'還沒有人選')}<p class="small mute" style="margin:8px 0 0">百分比的分母是該來源的建檔人數，少於 ${AN_MIN} 人只列人數。</p></div>`}
const anMid=L=>{const a=L.slice().sort((x,y)=>x-y),m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
function anSpeed(){const rows=[['聯繫 → 登記電訪',c=>c.contactAt,c=>c.callAppt?.t],['登記電訪 → 完成電訪',c=>c.callAppt?.t,c=>c.callAppt?.doneAt],['送主管 → 主管決定',c=>c.review?.sentAt,c=>c.review?.decidedAt],['主管決定 → 面談',c=>c.review?.state==='pass'&&c.review.decidedAt,c=>c.interview?.at]];
  return `<div class="dcard"><h3>每一步花幾天</h3>${dtbl(['步驟','一半的人在幾天內','最久','人數'],rows.map(([l,f,g])=>{const v=S.cands.map(c=>[f(c),g(c)]).filter(([a,b])=>a&&b&&b>=a&&b<=Date.now()).map(([a,b])=>(b-a)/D),t=x=>x<1?'不到 1 天':(Math.round(x*10)/10)+' 天';return [l,v.length<AN_MIN?'<span class="mute">樣本太少</span>':t(anMid(v)),v.length<AN_MIN?'—':t(Math.max(...v)),v.length]}))}</div>`}
