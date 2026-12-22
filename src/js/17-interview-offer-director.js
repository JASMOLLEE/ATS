/* ===== 面談邀約、主管欄位、總監 ===== */
const offLink=o=>location.origin+location.pathname+'#offer='+o.id;
const offMsg=(c,o)=>`${c.name} 您好，我是特力屋管家招募窗口。感謝您完成電話訪談，我們想邀請您到「${o.store}」面談。\n請點下方連結，選擇方便的面試時間：\n${offLink(o)}\n如果以上時間都不方便，可以在頁面留言，或直接回覆這封信告訴我們您方便的日期與時段，我們會再為您調整。`;
const offFull=t=>`${fmtD(t)}（週${WK[wdOf(t)]}）${fmt(t).slice(6)}`;
function offerFields(k,o){return `<label>面談門市<select name="store" id="f-mst">${opts(STORES,o?.store||k.interview?.store||k.appStore||'','（請選擇門市）')}</select></label>
 <p class="small mute" style="margin:6px 0 2px">可以面試的時間（最多 5 個，應徵者從中選一個）</p>
 <div class="fgrid">${[1,2,3,4,5].map(i=>`<label>時段 ${i}<input type="datetime-local" name="s${i}" step="1800"></label>`).join('')}</div>
 <label>應徵者 Email（選填，用來寄通知信）<input type="email" name="email" value="${esc(k.email&&k.email!=='未填'?k.email:'')}"></label>`}
function makeOffer(k,f){const slots=[...new Set([1,2,3,4,5].map(i=>f['s'+i]).filter(Boolean).map(v=>+new Date(v)))].filter(t=>t>Date.now()).sort((a,b)=>a-b);
  if(!f.store){toast('請選擇面談門市');return false}if(!slots.length){toast('請至少選一個之後的時段');return false}
  if(k.slotOffer)S.offers=S.offers.filter(o=>o.id!==k.slotOffer);
  const tok=crypto.randomUUID?crypto.randomUUID().replace(/-/g,''):uid('')+uid('');
  S.offers.push({id:tok,cid:k.id,name:k.name,store:f.store,slots,chosen:0,reply:'',createdAt:Date.now(),by:me.name});
  k.slotOffer=tok;k.interview={at:0,store:f.store};if(f.email!==undefined)k.email=f.email.trim();k.status='待應徵者選時間';
  log(k,`提供 ${slots.length} 個面試時段｜${f.store}`);return true}
function applyOffers(){if(!isMgr())return false;let ch=false;
  for(const o of S.offers){if(!o.answeredAt||o.applied===o.answeredAt)continue;o.applied=o.answeredAt;ch=true;const c=byId(o.cid);if(!c)continue;
    if(o.chosen){c.interview={at:o.chosen,store:o.store};c.status='已排面試';log(c,'應徵者選定面試時間 '+fmt(o.chosen)+'｜'+o.store,'應徵者')}
    else log(c,'應徵者回覆需調整時間','應徵者');
    if(o.reply)log(c,'應徵者留言：'+o.reply,'應徵者')}
  return ch}
function laterCard(c){const l=c.later;if(c.stage!=='later'||!l)return '';return `<section class="card"><div class="row"><h2>後續聯絡</h2><span class="sp"></span><span class="pill ${l.mgr==='keep'?'gr':l.mgr==='drop'?'r':'a'}">${l.mgr==='keep'?'保留追蹤':l.mgr==='drop'?'不再追蹤':'待決定'}</span></div><p class="small" style="margin:6px 0">預計 <b>${l.date?fmtD(l.date):'未定'}</b> 可再聯絡／上班${l.tag?` <span class="pill">${esc(l.tag)}</span>`:''}<br>${esc(l.note||'')}</p><div class="acts"><button class="p" data-a="mglater" data-id="${c.id}" data-v="keep">保留後續追蹤</button><button data-a="mglater" data-id="${c.id}" data-v="drop">不再追蹤</button><button data-a="mgtag" data-id="${c.id}">改標籤</button></div></section>`}
function mgCards(c){if(!isMgr())return '';if(c.stage==='later')return laterCard(c);const o=S.offers.find(x=>x.id===c.slotOffer),mg=c.mg||{},g=(id,l,inner)=>`<label>${l}${inner}</label>`;
  const passed=c.review?.state==='pass'||['interview','offer','onboard'].includes(c.stage);
  let oc;
  if(o){const mail=c.email?`mailto:${c.email}?subject=${encodeURIComponent('特力屋面試時間邀請')}&body=${encodeURIComponent(offMsg(c,o))}`:'';
    oc=`<p class="small" style="margin:4px 0">門市：<b>${esc(o.store)}</b></p><ul style="margin:0;padding-left:20px">${o.slots.map(t=>`<li>${offFull(t)}${o.chosen===t?' <span class="pill gr">應徵者已選</span>':''}</li>`).join('')}</ul>
    <p class="small" style="margin:6px 0">${o.chosen?'已排入面試行事曆。':o.answeredAt?'應徵者表示這些時間不方便，請重新提供時段或聯絡對方。':'等待應徵者選擇。'}${o.reply?`<br>應徵者留言：${esc(o.reply)}`:''}</p>
    <div class="acts"><button data-a="offcopy" data-id="${c.id}">複製通知訊息</button>${mail?`<a class="btn" href="${esc(mail)}">用 Email 寄出</a>`:'<span class="small mute">填 Email 後可直接寄信</span>'}<button data-a="offnew" data-id="${c.id}">重新提供時段</button></div>
    <p class="small mute" style="margin:6px 0 0">連結：${esc(offLink(o))}</p>`}
  else oc=passed?`<p class="small mute" style="margin:4px 0 8px">選擇門市與可面試時段，系統產生通知訊息與選時間連結。</p><div class="acts"><button class="p" data-a="offnew" data-id="${c.id}">選門市並提供面試時段</button></div>`:'<p class="small mute" style="margin:4px 0">通過後可在這裡選門市與面試時段。</p>';
  const row=`<article class="card"><h2>面試時間邀請</h2>${oc}</article>`;
  const f=`<article class="card"><h2>主管填寫欄位</h2><div class="fgrid" style="margin-top:8px">
  ${g('na','下一步行動',`<input id="f-mg-na" list="dl-na" value="${esc(mg.nextAct??nextAct(c))}"><datalist id="dl-na">${['推薦安排門市面談','請特力屋評估是否邀約面談','結案','婉拒'].map(x=>`<option value="${x}">`).join('')}</datalist>`)}
  ${g('st','面談門市',`<select id="f-mg-st">${opts(STORES,c.interview?.store||c.appStore||'','（未選）')}</select>`)}
  ${g('iv','面談日期',`<input type="datetime-local" step="1800" id="f-mg-iv" value="${c.interview?.at?toLocalInput(c.interview.at):''}">`)}
  ${g('rs','面試結果',`<select id="f-mg-rs">${opts(['錄取','不錄取','錄取後婉拒','其他'],mg.result||ivResult(c),'（未填）')}</select>`)}
  ${g('dc','不錄取／婉拒原因',`<select id="f-mg-dc">${opts(HR_DECL.concat(NG_R),c.reject?.hrCat||'','（無）')}</select>`)}
  ${g('sd','預計報到日',`<input type="date" id="f-mg-sd" value="${(mg.start||c.onboard?.start||c.offer?.start)?toLocalDate(mg.start||c.onboard?.start||c.offer?.start):''}">`)}
  ${g('ad','實際到職日',`<input type=\"date\" id=\"f-mg-ad\" value=\"${(mg.actual||c.onboard?.doneAt)?toLocalDate(mg.actual||c.onboard?.doneAt):''}\">`)}\n  ${g('s9','90 天是否在職',`<select id="f-mg-s9">${opts(['是','否'],c.stay90||'','（未滿 90 天／未填）')}</select>`)}
  ${g('em','應徵者 Email',`<input type="email" id="f-mg-em" value="${esc(c.email||'')}">`)}</div>
  <div class="acts" style="margin-top:10px"><button class="p" data-a="mgsave" data-id="${c.id}">儲存</button></div><p class="small mute" style="margin:6px 0 0">這些欄位會帶進備份 Excel；只做記錄，不會自動改變流程階段。</p></article>`;
  return row+f}
const barsH=(rows)=>{const mx=Math.max(1,...rows.map(r=>r[1]));return rows.map(([l,n])=>`<div class="row" style="flex-wrap:nowrap;gap:8px;margin:4px 0"><span class="small" style="width:7.5em;flex:none">${esc(l)}</span><div class="fit" style="flex:1"><i style="width:${n/mx*100}%"></i></div><b style="width:2.5em;text-align:right">${n}</b></div>`).join('')||'<p class="mute small">尚無資料</p>'};
const tally=(arr)=>{const m={};arr.filter(Boolean).forEach(x=>m[x]=(m[x]||0)+1);return Object.entries(m).sort((a,b)=>b[1]-a[1])};
const smoothPath=(pts,hi)=>{if(pts.length<2)return '';const cy=y=>hi==null?y:Math.min(y,hi);let d=`M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;d+=`C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)},${cy(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)},${cy(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`}return d};
const dlt=(n,p)=>{if(!p)return n?`<span class="dl up">＋${n}</span>`:'';const v=Math.round((n-p)/p*100);return `<span class="dl ${v>=0?'up':'dn'}">${v>=0?'↗':'↘'} ${Math.abs(v)}%</span>`};
function lineSvg(s1,s2,labels){const W=640,Hh=190,P=24,mx=Math.max(1,...s1,...s2),n=s1.length,X=i=>P+i*(W-2*P)/Math.max(1,n-1),Y=v=>Hh-24-v*(Hh-48)/mx;
  const p1=s1.map((v,i)=>[X(i),Y(v)]),p2=s2.map((v,i)=>[X(i),Y(v)]),d1=smoothPath(p1,Hh-24),d2=smoothPath(p2,Hh-24);
  const grid=[0,1,2,3].map(k=>`<line x1="${P}" x2="${W-P}" y1="${Y(mx*k/3)}" y2="${Y(mx*k/3)}" stroke="currentColor" stroke-opacity=".1"/><text x="2" y="${Y(mx*k/3)+4}" font-size="11" fill="currentColor" opacity=".5">${Math.round(mx*k/3)}</text>`).join('');
  const lb=labels.map((l,i)=>i%Math.ceil(n/6)===0?`<text x="${X(i)}" y="${Hh-4}" font-size="11" text-anchor="middle" fill="currentColor" opacity=".55">${l}</text>`:'').join('');
  return `<svg viewBox="0 0 ${W} ${Hh}" class="lsvg" role="img" aria-label="趨勢圖"><defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EC6C00" stop-opacity=".35"/><stop offset="1" stop-color="#EC6C00" stop-opacity="0"/></linearGradient></defs>${grid}${lb}<path d="${d1} L${X(n-1)},${Hh-24} L${X(0)},${Hh-24}Z" fill="url(#gA)"/><path d="${d1}" fill="none" stroke="#EC6C00" stroke-width="2.5"/><path d="${d2}" fill="none" stroke="#F5B642" stroke-width="2.5"/></svg>`}
function mgRow(c,acts){const r=c.review,s=c.summary,g=grade(c);const stt={pending:['待審核','a'],pass:['已通過','gr'],fail:['不通過','r'],followup:['補問中','o']}[r.state];
  return `<article class="mrow"><span class="gb g${g}" title="評級 ${g}">${g}</span><div><b>${esc(c.name)}</b> <span class="small mute">${c.jobType}｜${esc(c.region||'')}｜負責 ${esc(UN(c.owner))}</span><div class="row" style="gap:6px;margin-top:4px"><span class="pill ${stt[1]}">${stt[0]}</span><span class="pill ${s.rec==='建議面試'?'gr':s.rec==='不建議'?'r':'a'}">HR：${esc(s.rec)}</span>${r.state==='pending'?`${light(c)}<span class="small mute">${waitTxt(c)}</span>`:''}</div>${pcLists(c)}</div><div class="fz"><b>${s.fit}</b> <span class="small mute">匹配度</span><div class="fit"><i style="width:${s.fit}%"></i></div></div><div class="acts"><button data-a="mcard" data-id="${c.id}">看圖卡</button>${acts&&r.state==='pending'?`<button data-a="m-fail" data-id="${c.id}">不通過</button><button data-a="m-ask" data-id="${c.id}">補問</button><button class="p" data-a="m-pass" data-id="${c.id}">通過</button>`:''}</div></article>`}
function mrView(L){const all=S.cands.filter(c=>c.summary&&c.review),cn=k=>all.filter(c=>c.review.state===k).length,gr=g=>all.filter(c=>grade(c)===g).length,avg=all.length?Math.round(all.reduce((a,c)=>a+(c.summary.fit||0),0)/all.length):0;
  const kp=dk([['待審核',cn('pending'),'人'],['已通過',cn('pass'),'人'],['不通過',cn('fail'),'人'],['平均匹配度',avg,'分']]);
  const act=c=>{const r=c.review;return `<button class="s" data-a="mcard" data-id="${c.id}">看圖卡</button>${r.state==='pending'?` <button class="s" data-a="m-fail" data-id="${c.id}">不通過</button> <button class="s" data-a="m-ask" data-id="${c.id}">補問</button> <button class="s p" data-a="m-pass" data-id="${c.id}">通過</button>`:''}`};
  const stt={pending:'待審核',pass:'已通過',fail:'不通過',followup:'補問中'};
  const rows=L.map(c=>{const s=c.summary,r=c.review;return [`<b>${esc(c.name)}</b><div class="small mute">${c.jobType}｜${esc(c.region||'')}</div>`,`<span class="gb g${grade(c)}" style="width:28px;height:28px;font-size:14px">${grade(c)}</span>`,s.fit,esc(s.rec||'待確認'),pcLists(c,2),stt[r.state]||'',r.state==='pending'?`${light(c)} ${waitTxt(c)}`:'—',esc(UN(c.owner)),act(c)]});
  return `<div class="dcard" style="margin-top:14px"><h3>評級分布　<span class="small mute">A ${gr('A')}｜B ${gr('B')}｜C ${gr('C')}</span></h3>`+dtbl(['候選人','評級','匹配度','HR 初判','優點／缺點','狀態','等待','負責 HR','操作'],rows,'這個分類目前沒有人。',false).replace(/<td class="r"/g,'<td')+`</div>`}
function pendingPage(){const L=S.cands.filter(c=>c.summary&&c.review?.state==='pending').sort((a,b)=>a.review.sentAt-b.review.sentAt);
  return shell('pending',`${goalCard()}<div class="hdr"><h1>待審核</h1><span class="sp"></span><span class="small mute">等最久的排最前面</span></div>${L.length?`<div class="mq">${L.map(c=>mgRow(c,true)).join('')}</div>`:'<p class="mute">目前沒有待審核的人選。</p>'}`)}
const TW_OUT=[[121.53,25.30],[121.74,25.15],[121.92,25.13],[122.0,25.0],[121.92,24.85],[121.87,24.58],[121.80,24.40],[121.62,24.0],[121.52,23.6],[121.38,23.1],[121.15,22.75],[120.9,22.35],[120.85,21.9],[120.72,22.0],[120.70,22.3],[120.6,22.45],[120.27,22.6],[120.10,23.0],[120.15,23.45],[120.15,23.75],[120.30,24.0],[120.5,24.25],[120.7,24.6],[120.9,24.85],[121.05,25.05],[121.35,25.1],[121.42,25.18]];
const TW_CITY=[['基隆',121.74,25.13],['台北',121.54,25.06],['新北',121.40,24.93],['桃園',121.20,24.95],['新竹',120.97,24.80],['苗栗',120.82,24.56],['台中',120.75,24.20],['彰化',120.52,24.05],['南投',120.98,23.85],['雲林',120.40,23.72],['嘉義',120.50,23.46],['台南',120.25,23.0],['高雄',120.38,22.78],['屏東',120.58,22.48],['宜蘭',121.72,24.68],['花蓮',121.55,23.85],['台東',121.10,22.85]];
const twNorm=s=>String(s||'').replace(/臺/g,'台');
const twCity=s=>{s=twNorm(s);const m=TW_CITY.find(c=>s.includes(c[0]));return m?m[0]:''};
function twMap(A){const cnt={};let other=0;A.forEach(c=>{const k=twCity(c.region);if(k)cnt[k]=(cnt[k]||0)+1;else other++});
  const X=lo=>(lo-119.9)*92,Y=la=>(25.4-la)*100,mx=Math.max(1,...Object.values(cnt)),pts=TW_OUT.map(p=>`${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ');
  const dots=TW_CITY.map(([k,lo,la])=>{const n=cnt[k]||0;if(!n)return `<circle cx="${X(lo)}" cy="${Y(la)}" r="3" fill="currentColor" opacity=".25"><title>${k}：0 人</title></circle>`;const r=9+15*Math.sqrt(n/mx);return `<g><circle cx="${X(lo)}" cy="${Y(la)}" r="${r.toFixed(1)}" fill="#EC6C00" fill-opacity=".85"><title>${k}：${n} 人</title></circle><text x="${X(lo)}" y="${Y(la)+4}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${n}</text></g>`}).join('');
  const names=TW_CITY.filter(c=>cnt[c[0]]).map(c=>`<text x="${X(c[1])+ (c[1]>121?22:-22)}" y="${Y(c[2])+4}" text-anchor="${c[1]>121?'start':'end'}" font-size="11" fill="currentColor" opacity=".7">${c[0]}</text>`).join('');
  const rank=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<li><span>${k}</span><b>${n}</b></li>`).join('')||'<li class="mute">還沒有居住地資料</li>';
  return `<div class="twm"><svg viewBox="-40 -30 340 470" role="img" aria-label="台灣各縣市人數"><polygon points="${pts}" fill="currentColor" fill-opacity=".08" stroke="currentColor" stroke-opacity=".3" stroke-width="1.5" stroke-linejoin="round"/>${names}${dots}</svg><ul class="pr">${rank}${other?`<li class="mute"><span>其他／未填</span><b>${other}</b></li>`:''}</ul></div>`}
function dash(){const A=S.cands,now=Date.now(),cnt=fn=>A.filter(fn).length,R=view.dr||30,t0=dayStart(now),since=t0-(R-1)*D,prevS=since-R*D;
  const made=c=>c.contactAt||c.timeline?.[c.timeline.length-1]?.t||0,inR=(t,a,b)=>t>=a&&t<b;
  const nNew=cnt(c=>inR(made(c),since,t0+D)),pNew=cnt(c=>inR(made(c),prevS,since));
  const nApp=cnt(c=>c.callAppt&&inR(c.callAppt.t||c.callAppt.at,since,t0+D)),pApp=cnt(c=>c.callAppt&&inR(c.callAppt.t||c.callAppt.at,prevS,since));
  const days=[...Array(R)].map((_,i)=>since+i*D),s1=days.map(d=>cnt(c=>dayStart(made(c))===d)),s2=days.map(d=>cnt(c=>c.callAppt&&dayStart(c.callAppt.t||c.callAppt.at)===d)),lab=days.map(d=>`${new Date(d).getMonth()+1}/${new Date(d).getDate()}`);
  const pend=cnt(c=>c.review?.state==='pending'),late=cnt(c=>c.review?.state==='pending'&&c.review.sentAt<now-48*H),hired=cnt(c=>c.onboard?.done),active=cnt(c=>c.stage!=='reject');
  const tel=cnt(c=>c.summary),pass=cnt(c=>c.review?.state==='pass'),offer=cnt(c=>['offer','onboard'].includes(c.stage)||c.onboard?.done);
  // calendar
  const dn=new Date(now),y=dn.getFullYear(),m=dn.getMonth(),first=new Date(y,m,1),len=new Date(y,m+1,0).getDate(),lead=(first.getDay()+6)%7,ivs=new Set(A.filter(c=>c.interview?.at&&c.stage!=='reject').map(c=>c.interview.at).filter(t=>{const d=new Date(t);return d.getFullYear()===y&&d.getMonth()===m}).map(t=>new Date(t).getDate()));
  const cal=[...WK].map(w=>`<i class="h">${w}</i>`).join('')+[...Array(lead)].map(()=>'<i></i>').join('')+[...Array(len)].map((_,i)=>`<i class="${ivs.has(i+1)?'on':''} ${i+1===dn.getDate()?'td':''}">${i+1}</i>`).join('');
  // weekday bars
  const wk=[...Array(7)].map(()=>[0,0]);A.filter(c=>c.callAppt&&inR(c.callAppt.at,since,t0+8*D)).forEach(c=>{wk[wdOf(c.callAppt.at)][c.callAppt.confirmed===false?1:0]++});const wmx=Math.max(1,...wk.map(x=>x[0]+x[1])),peak=wk.reduce((b,x,i)=>x[0]+x[1]>wk[b][0]+wk[b][1]?i:b,0);
  const bars=wk.map((x,i)=>`<div class="wb"><div class="col"><div class="stk" style="height:${(x[0]+x[1])/wmx*100}%">${i===peak&&x[0]+x[1]?`<em>${x[0]+x[1]}</em>`:''}<b class="t" style="flex:${x[1]}"></b><b class="c ${i===peak?'pk':''}" style="flex:${x[0]}"></b></div></div><span>週${WK[i]}</span></div>`).join('');
  // bubbles
  const src=tally(A.map(c=>c.source)).slice(0,3),tot=Math.max(1,src.reduce((s,x)=>s+x[1],0)),bub=src.map(([l,n],i)=>{const pc=Math.round(n/tot*100),sz=Math.round(70+pc*1.3);return `<div class="bb b${i}" style="width:${sz}px;height:${sz}px"><b>${pc}%</b><small>${esc(l)}</small></div>`}).join('');
  const stg=STAGES.map(([k,l])=>[l,cnt(c=>c.stage===k)]),rej=tally(A.filter(c=>c.stage==='reject').map(c=>c.reject?.hrCat||c.reject?.cat||c.reject?.reason||'未填')).slice(0,5),sto=tally(A.map(c=>c.interview?.store)).slice(0,5),ivN=cnt(c=>c.interview?.at);
  const rk=(L,empty)=>L.length?L.map(([l,n])=>`<li><span>${esc(l)}</span><b>${n}</b></li>`).join(''):`<li class="mute">${empty}</li>`;
  const appS=tally(A.map(c=>c.appStore||c.appHint)).slice(0,8),appN=cnt(c=>c.appStore||c.appHint);
  const rg=[[7,'近 7 天'],[30,'近 30 天'],[90,'近 90 天']];
  return shell('dash',`<div class="hdr"><h1>整體招募概況</h1><span class="sp"></span><div class="seg">${rg.map(([v,l])=>`<button data-a="drange" data-v="${v}" class="${R===v?'on':''}">${l}</button>`).join('')}</div></div>
  <div class="dx"><section class="dc w8 hero"><div class="dtop"><h2>招募趨勢</h2><span class="lg2"><i style="background:#EC6C00"></i>新增邀約　<i style="background:#F5B642"></i>約到電訪</span></div>
   <div class="big2"><div><b>${nNew}</b>${dlt(nNew,pNew)}<small>新增邀約（${R} 天）</small></div><div><b>${nApp}</b>${dlt(nApp,pApp)}<small>約到電訪</small></div><div class="chips"><span>進行中 <b>${active}</b></span><span>等主管審核 <b>${pend}</b></span><span class="${late?'hot':''}">逾 48 小時未審 <b>${late}</b></span><span>已到職 <b>${hired}</b></span></div></div>${lineSvg(s1,s2,lab)}</section>
   <section class="dc w4"><div class="dtop"><h2>${m+1} 月面試</h2></div><div class="dcal">${cal}</div><div class="bigline"><b>${ivs.size}</b><small>個面試日｜今天 ${dn.getMonth()+1}/${dn.getDate()}</small></div></section>
   <section class="dc w7"><div class="dtop"><h2>各縣市人選分布</h2><span class="lg2">依居住地</span></div>${twMap(A)}</section>
   <section class="dc w5"><div class="dtop"><h2>應徵門市（104 職務）</h2></div><div class="bigline"><b>${appN}</b><small>已對應門市的人選</small></div><ul class="pr">${rk(appS,'尚無 104 職務資料')}</ul></section>
   <section class="dc w6"><div class="dtop"><h2>婉拒／淘汰原因</h2></div><ul class="pr">${rk(rej,'目前沒有')}</ul></section>
   <section class="dc w6"><div class="dtop"><h2>面談門市</h2></div><div class="bigline"><b>${ivN}</b><small>面談人次</small></div><ul class="pr">${rk(sto,'尚未安排')}</ul></section></div>`)}
function msgsPage(){const L=S.msgs.slice().sort((a,b)=>b.at-a.at),un=L.filter(m=>!m.read).length;
  return shell('msgs',`<div class="hdr"><h1>訊息</h1><span class="sp"></span><span class="pill ${un?'a':''}">未讀 ${un}</span></div>${L.map(m=>`<article class="card" style="margin-bottom:10px"><div class="row"><b>${esc(m.from)}</b><span class="small mute">${esc(m.role)}｜${fmt(m.at)}</span><span class="sp"></span>${m.read?'<span class="small mute">已讀</span>':`<button class="s" data-a="dirread" data-id="${m.id}">標示已讀</button>`}</div><p style="margin:6px 0 0;white-space:pre-wrap">${esc(m.text)}</p></article>`).join('')||'<p class="mute">目前沒有訊息。</p>'}`)}
async function offerPage(){const app=document.getElementById('app'),tok=decodeURIComponent(location.hash.slice(7));
  const W=b=>{app.innerHTML=`<div style="max-width:520px;margin:0 auto;padding:24px 16px;color:#333;background:#fff;min-height:100vh"><div style="color:#EC6C00;font-weight:800;font-size:22px;margin-bottom:14px">特力屋ATS</div>${b}</div>`};
  const key=cfg.key,url=cfg.url;if(!key||!url||!window.supabase){W('<h2>此連結目前無法使用</h2><p>請聯絡特力屋招募窗口。</p>');return}
  const cl=window.supabase.createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const draw=async(done)=>{const {data,error}=await cl.rpc('get_offer',{tok});
    if(error||!data){W('<h2>找不到這個邀請</h2><p>連結可能已失效，請聯絡特力屋招募窗口。</p>');return}
    const sl=(data.slots||[]).filter(t=>t>Date.now()||t===data.chosen);
    W(`<h2 style="margin:0 0 6px">${esc(data.name)} 您好</h2><p>特力屋邀請您到 <b>${esc(data.store)}</b> 面談，請選擇方便的時間：</p>
    ${done?`<p style="background:#FFF3E6;padding:10px;border-radius:8px">${data.chosen?'已記錄您選的時間：<b>'+offFull(data.chosen)+'</b>。如需更改可重新選擇。':'已收到您的留言，我們會再與您聯絡。'}</p>`:''}
    <form id="of">${sl.map(t=>`<label style="display:flex;gap:8px;align-items:center;padding:10px;border:1px solid #E5E5E5;border-radius:8px;margin:6px 0"><input type="radio" name="t" value="${t}" ${data.chosen===t?'checked':''}>${offFull(t)}</label>`).join('')||'<p>目前沒有可選時段，請留言告訴我們您方便的時間。</p>'}
    <label style="display:block;margin-top:10px">留言（選填；如果以上時間都不方便，請寫下您方便的日期與時段）<textarea name="r" rows="3" style="width:100%;box-sizing:border-box;margin-top:4px">${esc(data.reply||'')}</textarea></label>
    <p id="oe" style="color:#E60012;font-weight:700"></p>
    <button type="submit" style="background:#EC6C00;color:#fff;border:0;border-radius:8px;padding:12px 20px;font-size:16px;width:100%">送出</button></form>`);
    document.getElementById('of').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target),t=+(f.get('t')||0),r=String(f.get('r')||'').trim();
      if(!t&&!r){document.getElementById('oe').textContent='請選一個時間，或留言告訴我們方便的時間';return}
      const {error}=await cl.rpc('answer_offer',{tok,pick:t||0,note:r});if(error){document.getElementById('oe').textContent='送出失敗，請稍後再試';return}draw(true)})};
  draw(false)}

