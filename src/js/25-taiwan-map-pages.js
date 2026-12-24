/* ---------- 台灣地圖：缺額／已招募／重點地區 ---------- */
const TWM=[['桃園市',1,0,'桃園'],['新北市',2,0,'新北'],['基隆市',3,0,'基隆'],['新竹市',0,1,'新竹市'],['新竹縣',1,1,'新竹縣'],['臺北市',2,1,'台北'],['宜蘭縣',3,1,'宜蘭'],['苗栗縣',1,2,'苗栗'],['臺中市',2,2,'台中'],['彰化縣',1,3,'彰化'],['南投縣',2,3,'南投'],['花蓮縣',3,3,'花蓮'],['雲林縣',1,4,'雲林'],['嘉義縣',2,4,'嘉義縣'],['嘉義市',0,5,'嘉義市'],['臺南市',1,5,'台南'],['高雄市',2,5,'高雄'],['臺東縣',3,5,'台東'],['屏東縣',2,6,'屏東']];
const twCounty=r=>{const s=String(r||'').replace(/台/g,'臺');for(const [n] of TWM)if(s.startsWith(n))return n;const k=TWM.find(([n])=>s.startsWith(n.slice(0,2)));return k?k[0]:''};
function twStats(){const o={};TWM.forEach(([n])=>{const g=(S.regions||{})[n]||{},hn=hcNeed();o[n]={need:(g.manual||+g.need>0)?(+g.need||0):(hn[n]||0),focus:!!g.focus,note:g.note||'',hired:0,offer:0}});
  S.cands.forEach(c=>{if(c.stage!=='onboard'&&c.stage!=='offer')return;const k=locOf(c).county;if(o[k])o[k].hired++});return o}

/* ---------- 總監頁（決策中心）---------- */
const NG_R=['經驗不符','溝通表達不佳','無法配合排班','無法配合外勤','薪資期待落差','面試未通過（其他）'];
const LOGO_SVG='<svg viewBox="0 0 26 30" width="22" height="26" aria-hidden="true"><path d="M1 4 L11 0 V26 L1 30Z" fill="#E4701E"/><path d="M15 0 L25 4 V30 L15 26Z" fill="#F08A3A"/></svg>';
const logoHtml=(sub='招募團隊')=>`<span class="lg">${LOGO_SVG}<b>特力屋</b><i></i><b>${sub}</b></span>`;
function dirShell(body){return `<div class="dirapp"><header class="dbar">${logoHtml()}<span class="sp"></span><span class="small mute">${esc(me.name)}｜${ROLE_N[me.role]}</span>${/^#chat/.test(location.hash)?`<a href="#${land()}">回主頁</a>`:`<a href="#chat">聊天室${chatUnreadAll()?` <b class="chn">${chatUnreadAll()}</b>`:''}</a>`}<button class="g" data-a="logout">登出</button></header><main class="dmain">${body}</main></div>`}
const DT=[['ov','決策總覽'],['act','主動招募'],['vac','各地招募'],['cum','累積報表'],['trend','門市招募趨勢'],['iv','面談與到職'],['week','每週週報']];
const dtbl=(heads,rows,empty='目前沒有資料',ra=true)=>`<div class="dtw"><table><thead><tr>${heads.map((h,i)=>`<th ${i&&ra?'class="r"':''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((x,i)=>`<td ${i&&ra?'class="r"':''}>${x}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${heads.length}" class="mute">${empty}</td></tr>`}</tbody></table></div>`;
const dk=(rows,hi=0)=>`<div class="dkr">${rows.map(([l,v,s],i)=>`<div class="dk ${i===hi?'hi':''}"><span>${l}</span><b>${v}</b><small>${s||''}</small></div>`).join('')}</div>`;
const dsec=(t,right,inner)=>`<div class="dsec"><h2>${t}</h2><span class="sp"></span><span class="small mute">${right||''}</span></div>${inner}`;
function dash(){const A=S.cands,now=Date.now(),R=view.dr||30,t0=dayStart(now),since=t0-(R-1)*D,tab=view.dt||'ov',cnt=fn=>A.filter(fn).length,inR=(t,a,b)=>t>=a&&t<b;
  const made=c=>c.contactAt||c.timeline?.[c.timeline.length-1]?.t||0,wk0=t0-((new Date(now).getDay()+6)%7)*D;
  const startOf=c=>c.mg?.start||c.onboard?.start||c.offer?.start||0,actualOf=c=>c.mg?.actual||c.onboard?.doneAt||0;
  const hired=c=>c.stage==='onboard'||c.onboard?.done||actualOf(c),ofrd=c=>['offer','onboard'].includes(c.stage)||c.onboard?.done;
  const tel=cnt(c=>c.summary),rev=cnt(c=>c.review&&c.review.state!=='pending'&&c.review.state!=='followup'),pass=cnt(c=>c.review?.state==='pass'||['interview','offer','onboard'].includes(c.stage)),ivN=cnt(c=>c.interview?.at||['interview','offer','onboard'].includes(c.stage));
  let pane='';
  if(tab==='ov'){const days=[...Array(R)].map((_,i)=>since+i*D),s1=days.map(d=>cnt(c=>dayStart(made(c))===d)),s2=days.map(d=>cnt(c=>c.callAppt&&dayStart(c.callAppt.t||c.callAppt.at)===d)),lab=days.map(d=>`${new Date(d).getMonth()+1}/${new Date(d).getDate()}`);
    const nNew=cnt(c=>inR(made(c),since,t0+D)),nApp=cnt(c=>c.callAppt&&inR(c.callAppt.t||c.callAppt.at,since,t0+D)),nIv=cnt(c=>c.interview?.at&&inR(c.interview.at,since,t0+8*D));
    pane=dsec('招募成效',`${fmtD(since)} 至 ${fmtD(t0)}`,`<div class="seg" style="margin:0 0 12px">${[[7,'近 7 天'],[30,'近 30 天'],[90,'近 90 天']].map(([v,l])=>`<button data-a="drange" data-v="${v}" class="${R===v?'on':''}">${l}</button>`).join('')}</div>`+dk([['新增邀約',nNew,'人（區間內）'],['約到電訪',nApp,'人'],['面談安排',nIv,'人（含未來一週）'],['累計報到',cnt(hired),'人']]))
     +`<div class="dcard"><h3>招募趨勢</h3><p class="small mute" style="margin:4px 0 0"><span style="color:#EC6C00">●</span> 新增邀約　<span style="color:#F5B642">●</span> 約到電訪</p>${lineSvg(s1,s2,lab)}</div>`}
  else if(tab==='act'){const st=tally(A.map(c=>c.status)).slice(0,8),rj=tally(A.filter(c=>c.stage==='reject').map(c=>c.reject?.hrCat||c.reject?.cat||c.reject?.reason||'未填')).slice(0,8);
    pane=dsec('主動招募進度','累計',dk([['累計建檔',A.length,'筆來源紀錄'],['完成電訪',tel,'筆完成紀錄'],['電訪後推薦',`${pass} / ${tel}`,tel?Math.round(pass/tel*100)+'%':''],['已預約電訪',cnt(c=>c.callAppt),'人']]))
     +dsec('交接與到職','快照當下',dk([['待主管審核',cnt(c=>c.review?.state==='pending'),'人'],['已約門市面談',ivN,'人'],['錄取',cnt(ofrd),'人'],['到職',cnt(hired),'人']]))
     +`<div class="d2"><div class="dcard"><h3>處理狀態</h3>${dtbl(['狀態','人數'],st.map(([l,n])=>[esc(l),n]))}</div><div class="dcard"><h3>淘汰／婉拒原因</h3>${dtbl(['原因','人數'],rj.map(([l,n])=>[esc(l),n]))}</div></div>`}
  else if(tab==='week')pane=weekPane();
  else if(tab==='vac'){
    pane=regionView()}
  else if(tab==='cum'){const W=[...Array(8)].map((_,i)=>wk0-(7-i)*D*7),wr=w=>[w,w+7*D];
    const rows=W.map(w=>{const [a,b]=wr(w);return [`${fmtD(w)} 至 ${fmtD(w+6*D)}`,cnt(c=>inR(made(c),a,b)),cnt(c=>c.callAppt&&inR(c.callAppt.t||c.callAppt.at,a,b)),cnt(c=>c.interview?.at&&inR(c.interview.at,a,b)),cnt(c=>startOf(c)&&inR(startOf(c),a,b)),cnt(c=>actualOf(c)&&inR(actualOf(c),a,b))]}).reverse();
    pane=dsec('歷週累積','截至目前',dk([['累計候選人',A.length,'人'],['累計完成電訪',tel,'人'],['累計面談',ivN,'人'],['累計錄取',cnt(ofrd),'人']]))
     +dsec('每週對照','週一至週日',dtbl(['資料週','新增邀約','預約電訪','面談','預計報到','實際到職'],rows))}
  else if(tab==='trend'){const stOfC=c=>c.interview?.store||c.store||c.appStore||'',stores=[...new Set(A.map(stOfC).filter(Boolean))];
    const rows=stores.map(s=>{const L=A.filter(c=>stOfC(c)===s),h=L.filter(hired),y=h.filter(c=>c.stay90==='是').length,n=h.filter(c=>c.stay90==='否').length;return [`<b>${esc(s)}</b>`,L.filter(c=>c.interview?.at).length,L.filter(ofrd).length,h.length,h.length?`${y} 是／${n} 否`:'—']}).sort((a,b)=>b[1]-a[1]);
    const weeks=[...Array(8)].map((_,i)=>{const w=wk0-(7-i)*D*7;return [`${new Date(w).getMonth()+1}/${new Date(w).getDate()} 週`,cnt(c=>c.interview?.at&&inR(c.interview.at,w,w+7*D))]});
    pane=dsec('門市招募趨勢','依面談門市',dtbl(['面談門市','面談人數','錄取','已到職','90 天在職'],rows,'還沒有排定面談門市的人'))+`<div class="dcard"><h3>每週面談人數（近 8 週）</h3>${barsH(weeks)}</div>`}
  else{const L=A.filter(c=>c.interview?.store||c.interview?.at||c.mg?.result||c.stage==='reject'&&['interview','offer','onboard'].includes(c.prevStage)||ofrd(c)).sort((a,b)=>(b.interview?.at||0)-(a.interview?.at||0));
    const rows=L.map(c=>{const res=c.mg?.result||ivResult(c),why=c.reject?.hrCat||(c.reject&&['interview','offer','onboard'].includes(c.prevStage)?c.reject.reason:'')||'',s=startOf(c),a=actualOf(c),emp=v=>v||'<span class="mute">—</span>';
      return [`<a href="#cand-${c.id}"><b>${esc(c.name)}</b></a>`,emp(esc(c.interview?.store||'')),c.interview?.at?fmt(c.interview.at):emp(''),emp(esc(res)),emp(esc(why)),s?fmtD(s):emp(''),a?fmtD(a):emp(''),emp(esc(c.stay90||''))]});
    pane=dsec('面談與到職追蹤','由主管在候選人頁填寫',dtbl(['候選人','面談門市','面談日期','面試結果','不錄取／婉拒原因','預計報到日','實際到職日','90 天是否在職'],rows,'還沒有面談紀錄',false))}
  return shell('dash',`<h1 class="dh1">管家招募決策中心</h1><p class="dsub">${fmtD(now)} 快照<span>／</span>資料來自本系統候選人紀錄</p><div class="dtabs">${DT.map(([k,l])=>`<button data-a="dtab" data-v="${k}" class="${tab===k?'on':''}">${l}</button>`).join('')}</div>${pane}`)}

/* ---------- 各地招募概況（地圖＋北中南清單）---------- */
const RG_GROUPS=[['北部',['基隆市','臺北市','新北市','桃園市','新竹市','新竹縣','宜蘭縣']],['中部',['苗栗縣','臺中市','彰化縣','南投縣','雲林縣']],['南部',['嘉義市','嘉義縣','臺南市','高雄市','屏東縣']],['東部',['花蓮縣','臺東縣']]];
const RG_LBL={'臺北市':[52,10,1],'新北市':[50,30,1],'基隆市':[44,-18,1],'新竹市':[-40,-2,-1],'嘉義市':[-44,2,-1],'桃園市':[-30,-30,-1],'x':[0,0,0]};
function rgFields(n,g,ed){const id=n.replace(/[^\u4e00-\u9fa5]/g,'');return ed?`<span class="rgf"><label>缺額<input type="number" min="0" data-rg="need" data-n="${n}" value="${g.need}" style="width:70px"></label><label class="ck"><input type="checkbox" data-rg="focus" data-n="${n}" ${g.focus?'checked':''}> 重點</label><input data-rg="note" data-n="${n}" value="${esc(g.note)}" placeholder="這個地區的狀況、需求…" style="flex:1 1 200px"></span>`:`<span class="small">${g.note?esc(g.note):'<span class="mute">—</span>'}</span>`}
function rgMap(st,sel){const [x0,y0,w,h]=TW_VB;let sh='',tx='';
  for(const [n] of TWM){const p=TW_P[tw2(n)];if(!p)continue;const g=st[n],fill=g.focus?'#EC6C00':g.need>0?'#F6B779':'#EDE7DC';
    sh+=`<path d="${p[0]}" fill="${fill}" stroke="${sel===n?'#2B2622':'#fff'}" stroke-width="${sel===n?2:.9}" stroke-linejoin="round" data-a="rgsel" data-n="${n}" style="cursor:pointer"><title>${n}｜缺 ${g.need}｜已錄取 ${g.hired}${g.note?'｜'+esc(g.note):''}</title></path>`;
    const o=RG_LBL[n],cx=p[1]+(o?o[0]:0),cy=p[2]+(o?o[1]:0),dark=g.focus,anchor=o&&o[2]===1?'start':o&&o[2]===-1?'end':'middle';
    if(o&&(o[0]||o[1]))sh+=`<line x1="${p[1]}" y1="${p[2]}" x2="${cx}" y2="${cy}" stroke="#9a8f82" stroke-width=".6" pointer-events="none"/>`;
    tx+=`<text x="${cx}" y="${cy}" text-anchor="${anchor}" font-size="9" font-weight="700" fill="${dark&&!o?'#fff':'#2B2622'}" pointer-events="none">${/^(新竹|嘉義)/.test(tw2(n))?tw2(n):tw2(n).slice(0,2)}${g.need?`<tspan x="${cx}" dy="10" font-size="8.5" font-weight="500">缺${g.need}</tspan>`:''}${g.hired?`<tspan x="${cx}" dy="${g.need?9:10}" font-size="8" fill="${dark&&!o?'#fff':'#2E7D32'}">招${g.hired}</tspan>`:''}</text>`}
  return `<svg class="twsvg" viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="台灣各縣市招募概況">${sh}${tx}</svg>`}
/* 縣市底下的門市清單：目標、現職、缺額，以及目前標在這間門市的候選人數 */
function rgStores(n){const hc=hcRows(),L=ST_ALL.filter(s=>s.county===n);if(!L.length)return '<p class="small mute" style="margin:0">這個縣市目前沒有門市</p>';const act=S.cands.filter(c=>!['reject','later','onboard'].includes(c.stage));
  const R=L.map(s=>{const h=hc.find(x=>x.name===s.name),k=act.filter(c=>locOf(c).store===s.name).length,g=h?Math.max(0,h.target-h.cur):0;return {s,h,k,g}}).sort((a,b)=>b.g-a.g);
  return `<details class="rgst" data-rgst="${n}" ${view.rgOpen===n?'open':''}><summary>門市 ${L.length} 間${R.some(x=>x.g)?`，${R.filter(x=>x.g).length} 間有缺`:''}</summary><ul>${R.map(({s,h,k,g})=>`<li><span><b>${s.name}</b> <span class="small mute">${s.dist}｜${s.type}</span></span><span class="small">${h?`${h.cur}／${h.target} 人`:'未列編制'}${g?` <span class="pill r">缺 ${g}</span>`:''}${k?` <span class="pill o">候選 ${k}</span>`:''}</span></li>`).join('')}</ul></details>`}
function regionView(){const st=twStats(),ed=isMgr(),all=Object.values(st),need=all.reduce((a,x)=>a+x.need,0),hired=all.reduce((a,x)=>a+x.hired,0),sel=view.rgSel||'',focusN=all.filter(x=>x.focus).length;
  const left=RG_GROUPS.map(([t,L])=>{const sn=L.reduce((a,n)=>a+st[n].need,0),sh=L.reduce((a,n)=>a+st[n].hired,0);return `<div class="rgg"><div class="rgh"><b>${t}</b><span class="small mute">缺 ${sn}｜已錄取 ${sh}</span></div>${L.map(n=>{const g=st[n];return `<div class="rgr ${g.focus?'f':''} ${sel===n?'on':''}"><div class="rgn" data-a="rgsel" data-n="${n}"><b>${n}</b><span class="small mute">缺 ${g.need}｜錄取 ${g.hired}</span>${g.focus?'<span class="pill o">重點</span>':''}</div>${rgFields(n,g,ed)}${rgStores(n)}</div>`}).join('')}</div>`}).join('');
  const sg=sel&&st[sel]?`<div class="rgsel"><div class="rgh"><b>${sel}</b><span class="small mute">缺 ${st[sel].need}｜已錄取 ${st[sel].hired}</span></div>${ed?rgFields(sel,st[sel],true):`<p class="small">${st[sel].focus?'<b style="color:#EC6C00">主管重點著重地區</b><br>':''}${st[sel].note?esc(st[sel].note):'尚無備註'}</p>`}</div>`:`<p class="small mute" style="margin:10px 0 0">${ed?'點地圖上的縣市，可直接在這裡填缺額、勾重點、寫狀況。':'點地圖上的縣市查看狀況。'}</p>`;
  return `<div class="hdr"><h1>各地招募概況</h1><span class="sp"></span><span class="small mute">全台缺額 <b>${need}</b>｜已錄取 <b>${hired}</b>｜重點地區 <b>${focusN}</b></span></div>
  <div class="rgwrap"><div class="rgleft">${left}</div><div class="rgright"><div class="dcard" style="margin:0">${rgMap(st,sel)}<div class="rglg"><span><i style="background:#EC6C00"></i>重點著重</span><span><i style="background:#F6B779"></i>有缺額</span><span><i style="background:#EDE7DC"></i>無缺額</span></div>${sg}</div></div></div>${hcView(ed)}`}
function hcView(ed){const hc=S.storeHC&&S.storeHC.rows?S.storeHC:DEF_STOREHC,R=hcRows(),AR=['北區','中區','南區'],sum=L=>[L.reduce((a,x)=>a+x.target,0),L.reduce((a,x)=>a+x.cur,0)];
  const dcol=d=>d<0?'color:#E60012':d>0?'color:#2E7D32':'';const df=d=>`<b style="${dcol(d)}">${d>0?'+'+d:d}</b>`;
  const [T,C]=sum(R),pct=T?Math.round(C/T*100):0;
  const top=AR.concat(['合計']).map(a=>{const L=a==='合計'?R:R.filter(x=>x.area===a),[t,c]=sum(L);return `<tr${a==='合計'?' style="font-weight:700"':''}><td>${a}</td><td>${t}</td><td>${c}</td><td>${df(c-t)}</td><td>${t?Math.round(c/t*100):0}%</td></tr>`}).join('');
  const tbl=ty=>{const L=R.filter(x=>x.type===ty),[t,c]=sum(L);return `<details class="card" style="margin-top:12px" ${isM()?'':'open'}><summary><b>${ty}</b>　<span class="small mute">目標 ${t}｜現職 ${c}｜差額 ${c-t}</span></summary><div style="overflow:auto"><table class="tbl keep" style="width:100%;margin-top:8px"><thead><tr><th>店號</th><th>門市</th><th>區域</th><th>目標</th><th>現職</th><th>差額</th></tr></thead><tbody>${L.map(x=>`<tr><td>${esc(x.code)}</td><td>${esc(x.name)}</td><td>${x.area}</td><td>${ed?`<input type="number" min="0" style="width:64px" data-hc="target" data-c="${x.code}" value="${x.target}">`:x.target}</td><td>${ed?`<input type="number" min="0" style="width:64px" data-hc="cur" data-c="${x.code}" value="${x.cur}">`:x.cur}</td><td>${df(x.cur-x.target)}</td></tr>`).join('')}</tbody></table></div></details>`};
  return `<section class="card" style="margin-top:16px"><div class="row"><h2>門市編制與現職人數</h2><span class="sp"></span><span class="small mute">${esc(hc.asof||'')} 目標 ${T} 人｜現職 ${C}｜達成 ${pct}%</span></div><table class="tbl keep" style="margin-top:8px"><thead><tr><th>區域</th><th>目標</th><th>現職</th><th>差額</th><th>達成率</th></tr></thead><tbody>${top}</tbody></table>${ed?'<p class="small mute" style="margin:8px 0 0">主管可直接修改目標與現職人數，其他人唯讀。</p>':''}${tbl('母店')}${tbl('社區店')}</section>`}
function regionPage(){return shell('region',regionView())}

function logPage(){return shell('log',logBody())}
const PRIO_TA=[['1 門市服務','主力','零售門市、專櫃、餐飲、飯店、客服；居家商品的門市銷售'],['2 業務','優先','房仲、保險、汽車、家電業務；健身、課程、婚紗等顧問式銷售'],['3 居家產業','優先','施工、裝修、系統櫃／廚具安裝、水電、工班、工程估價'],['4 重返職場','次要','留停回來、二度就業、軍職退休、創業後回歸'],['5 修繕愛好者','次要','會自己動手修繕、上過修繕或居家整理課'],['6 應屆生','長期經營','畢業一年內，有服務業打工或實習經驗']];
function rgMini(){const st=twStats(),need=Object.values(st).reduce((a,x)=>a+x.need,0),top=TWM.filter(([n])=>st[n].need>0).sort((a,b)=>st[b[0]].need-st[a[0]].need).slice(0,4).map(([n])=>`${n.replace(/臺/g,'台')} ${st[n].need}`).join('、');
  const mm=mgrMsgList().slice(0,2),g=S.goal?.text;
  return `<section class="card" style="margin-bottom:14px"><div class="row"><h2>哪裡有缺、優先找誰</h2><span class="sp"></span><span class="small mute">全台缺額 <b>${need}</b></span><a class="btn" href="#region">看完整頁</a></div>
  <div class="rgmini"><div>${rgMap(st,'')}${top?`<p class="small mute" style="margin:6px 0 0">缺最多：${top}</p>`:''}</div><div>
  <div class="banner" style="margin-bottom:10px"><b>主管訊息</b>${g?`（${esc(S.goal.by||'主管')}，${fmtD(S.goal.at)}）<br><span style="white-space:pre-line">${esc(g)}</span>`:'<br><span class="mute">主管目前沒有特別交代。</span>'}${mm.map(m=>`<br><span class="small">${esc(m.c.name)}｜${m.kind}：${esc(m.text.slice(0,50))}</span>`).join('')}</div>
  <b>優先找什麼類型</b><ul class="todo" style="margin-top:6px">${PRIO_TA.map(([t,p,d])=>`<li><b>${t}</b> <span class="pill ${p==='主力'?'o':p==='優先'?'a':''}">${p}</span><span class="small mute">${d}</span></li>`).join('')}</ul></div></div></section>`}
