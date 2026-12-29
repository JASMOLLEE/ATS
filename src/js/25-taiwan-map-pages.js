/* ---------- 台灣地圖：缺額／已招募／重點地區 ---------- */
const TWM=[['桃園市',1,0,'桃園'],['新北市',2,0,'新北'],['基隆市',3,0,'基隆'],['新竹市',0,1,'新竹市'],['新竹縣',1,1,'新竹縣'],['臺北市',2,1,'台北'],['宜蘭縣',3,1,'宜蘭'],['苗栗縣',1,2,'苗栗'],['臺中市',2,2,'台中'],['彰化縣',1,3,'彰化'],['南投縣',2,3,'南投'],['花蓮縣',3,3,'花蓮'],['雲林縣',1,4,'雲林'],['嘉義縣',2,4,'嘉義縣'],['嘉義市',0,5,'嘉義市'],['臺南市',1,5,'台南'],['高雄市',2,5,'高雄'],['臺東縣',3,5,'台東'],['屏東縣',2,6,'屏東']];
const twCounty=r=>{const s=String(r||'').replace(/台/g,'臺');for(const [n] of TWM)if(s.startsWith(n))return n;const k=TWM.find(([n])=>s.startsWith(n.slice(0,2)));return k?k[0]:''};
function twStats(){const o={};TWM.forEach(([n])=>{const g=(S.regions||{})[n]||{},hn=hcNeed();o[n]={need:(g.manual||+g.need>0)?(+g.need||0):(hn[n]||0),focus:!!g.focus,note:g.note||'',hired:0,offer:0}});
  S.cands.forEach(c=>{if(c.stage!=='onboard'&&c.stage!=='offer')return;const k=workOf(c).county;if(o[k])o[k].hired++});return o}

/* ---------- 總監頁（決策中心）---------- */
const NG_R=['經驗不符','溝通表達不佳','無法配合排班','無法配合外勤','薪資期待落差','面試未通過（其他）'];
const LOGO_SVG='<svg viewBox="0 0 26 30" width="22" height="26" aria-hidden="true"><path d="M1 4 L11 0 V26 L1 30Z" fill="#E4701E"/><path d="M15 0 L25 4 V30 L15 26Z" fill="#F08A3A"/></svg>';
const logoHtml=(sub='招募團隊')=>`<span class="lg">${LOGO_SVG}<b>特力屋</b><i></i><b>${sub}</b></span>`;
function dirShell(body){return `<div class="dirapp"><header class="dbar">${logoHtml()}<span class="sp"></span><span class="small mute">${esc(me.name)}｜${ROLE_N[me.role]}</span>${/^#(find|analysis)/.test(location.hash)?`<a class="btn" href="#${land()}">回主頁</a>`:'<a class="btn" href="#analysis">錄取分析</a><a class="btn" href="#find">找人</a>'}<button data-a="backup">備份</button><button class="g" data-a="logout">登出</button></header><main class="dmain">${body}</main></div>`}
const DT=[['ov','決策總覽'],['act','主動招募'],['vac','各地招募'],['cum','累積報表'],['trend','門市招募趨勢'],['iv','面談與到職'],['week','每週週報']];
const dtbl=(heads,rows,empty='目前沒有資料',ra=true)=>`<div class="dtw"><table><thead><tr>${heads.map((h,i)=>`<th ${i&&ra?'class="r"':''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((x,i)=>`<td ${i&&ra?'class="r"':''}>${x}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${heads.length}" class="mute">${empty}</td></tr>`}</tbody></table></div>`;
const dk=(rows,hi=0)=>`<div class="dkr">${rows.map(([l,v,s],i)=>`<div class="dk ${i===hi?'hi':''}"><span>${l}</span><b>${v}</b><small>${s||''}</small></div>`).join('')}</div>`;
const dsec=(t,right,inner)=>`<div class="dsec"><h2>${t}</h2><span class="sp"></span><span class="small mute">${right||''}</span></div>${inner}`;
function dash(){const A=S.cands,now=Date.now(),R=view.dr||30,t0=dayStart(now),since=t0-(R-1)*D,tab=view.dt||'ov',cnt=fn=>A.filter(fn).length,inR=(t,a,b)=>t>=a&&t<b;
  const made=c=>c.contactAt||c.timeline?.[c.timeline.length-1]?.t||0,wk0=t0-((new Date(now).getDay()+6)%7)*D;
  const startOf=c=>c.mg?.start||c.onboard?.start||c.offer?.start||0,actualOf=c=>c.mg?.actual||c.onboard?.doneAt||0;
  const hired=c=>c.stage==='onboard'||c.onboard?.done||actualOf(c),ofrd=c=>['offer','onboard'].includes(c.stage)||c.onboard?.done;
  const tel=cnt(c=>c.summary),rev=cnt(c=>c.review&&rvSt(c.review)!=='pending'&&rvSt(c.review)!=='followup'),pass=cnt(c=>rvSt(c.review)==='pass'||['interview','offer','onboard'].includes(c.stage)),ivN=cnt(c=>c.interview?.at||['interview','offer','onboard'].includes(c.stage));
  let pane='';
  if(tab==='ov'){const days=[...Array(R)].map((_,i)=>since+i*D),s1=days.map(d=>cnt(c=>dayStart(made(c))===d)),s2=days.map(d=>cnt(c=>c.callAppt&&dayStart(c.callAppt.t||c.callAppt.at)===d)),lab=days.map(d=>`${new Date(d).getMonth()+1}/${new Date(d).getDate()}`);
    const nNew=cnt(c=>inR(made(c),since,t0+D)),nApp=cnt(c=>c.callAppt&&inR(c.callAppt.t||c.callAppt.at,since,t0+D)),nIv=cnt(c=>c.interview?.at&&inR(c.interview.at,since,t0+8*D));
    pane=dsec('招募成效',`${fmtD(since)} 至 ${fmtD(t0)}`,`<div class="seg" style="margin:0 0 12px">${[[7,'近 7 天'],[30,'近 30 天'],[90,'近 90 天']].map(([v,l])=>`<button data-a="drange" data-v="${v}" class="${R===v?'on':''}">${l}</button>`).join('')}</div>`+dk([['新增邀約',nNew,'人（區間內）'],['約到電訪',nApp,'人'],['面談安排',nIv,'人（含未來一週）'],['累計報到',cnt(hired),'人']]))
     +`<div class="dcard"><h3>招募趨勢</h3><p class="small mute" style="margin:4px 0 0"><span style="color:#EC6C00">●</span> 新增邀約　<span style="color:#F5B642">●</span> 約到電訪</p>${lineSvg(s1,s2,lab)}</div>`}
  else if(tab==='act'){const st=tally(A.map(c=>c.status)).slice(0,8),rj=tally(A.filter(c=>c.stage==='reject').map(c=>c.reject?.hrCat||c.reject?.cat||c.reject?.reason||'未填')).slice(0,8);
    pane=dsec('主動招募進度','累計',dk([['累計建檔',A.length,'筆來源紀錄'],['完成電訪',tel,'筆完成紀錄'],['電訪後推薦',`${pass} / ${tel}`,tel?Math.round(pass/tel*100)+'%':''],['已預約電訪',cnt(c=>c.callAppt),'人']]))
     +dsec('交接與到職','快照當下',dk([['待主管審核',cnt(c=>rvSt(c.review)==='pending'),'人'],['已約門市面談',ivN,'人'],['錄取',cnt(ofrd),'人'],['到職',cnt(hired),'人']]))
     +`<div class="d2"><div class="dcard"><h3>處理狀態</h3>${dtbl(['狀態','人數'],st.map(([l,n])=>[esc(l),n]))}</div><div class="dcard"><h3>未錄用／婉拒原因</h3>${dtbl(['原因','人數'],rj.map(([l,n])=>[esc(l),n]))}</div></div>`}
  else if(tab==='week')pane=weekPane();
  else if(tab==='vac'){
    pane=regionView()}
  else if(tab==='cum'){const W=[...Array(8)].map((_,i)=>wk0-(7-i)*D*7),wr=w=>[w,w+7*D];
    const rows=W.map(w=>{const [a,b]=wr(w);return [`${fmtD(w)} 至 ${fmtD(w+6*D)}`,cnt(c=>inR(made(c),a,b)),cnt(c=>c.callAppt&&inR(c.callAppt.t||c.callAppt.at,a,b)),cnt(c=>c.interview?.at&&inR(c.interview.at,a,b)),cnt(c=>startOf(c)&&inR(startOf(c),a,b)),cnt(c=>actualOf(c)&&inR(actualOf(c),a,b))]}).reverse();
    pane=dsec('歷週累積','截至目前',dk([['累計候選人',A.length,'人'],['累計完成電訪',tel,'人'],['累計面談',ivN,'人'],['累計錄取',cnt(ofrd),'人']]))
     +dsec('每週對照','週一至週日',dtbl(['資料週','新增邀約','預約電訪','面談','預計報到','實際到職'],rows))}
  else if(tab==='trend'){const stOfC=c=>c.interview?.store||c.store||'',stores=[...new Set(A.map(stOfC).filter(Boolean))];
    const rows=stores.map(s=>{const L=A.filter(c=>stOfC(c)===s),h=L.filter(hired),y=h.filter(c=>c.stay90==='是').length,n=h.filter(c=>c.stay90==='否').length;return [`<b>${esc(s)}</b>`,L.filter(c=>c.interview?.at).length,L.filter(ofrd).length,h.length,h.length?`${y} 是／${n} 否`:'—']}).sort((a,b)=>b[1]-a[1]);
    const weeks=[...Array(8)].map((_,i)=>{const w=wk0-(7-i)*D*7;return [`${new Date(w).getMonth()+1}/${new Date(w).getDate()} 週`,cnt(c=>c.interview?.at&&inR(c.interview.at,w,w+7*D))]});
    pane=dsec('門市招募趨勢','依面談門市',dtbl(['面談門市','面談人數','錄取','已到職','90 天在職'],rows,'還沒有排定面談門市的人'))+`<div class="dcard"><h3>每週面談人數（近 8 週）</h3>${barsH(weeks)}</div>`}
  else{const L=A.filter(c=>c.interview?.store||c.interview?.at||c.mg?.result||ivEnded(c)||ofrd(c)).sort((a,b)=>(b.interview?.at||0)-(a.interview?.at||0));
    const rows=L.map(c=>{const res=c.mg?.result||ivResult(c),why=c.reject?.hrCat||(c.reject&&['interview','offer','onboard'].includes(c.prevStage)?c.reject.reason:'')||'',s=startOf(c),a=actualOf(c),emp=v=>v||'<span class="mute">—</span>';
      return [`<b>${esc(c.name)}</b>`,emp(esc(c.interview?.store||'')),c.interview?.at?fmtIv(c.interview.at):emp(''),emp(esc(res)),emp(esc(why)),s?fmtD(s):emp(''),a?fmtD(a):emp(''),emp(esc(c.stay90||''))]});
    pane=dsec('面談與到職追蹤','由主管在候選人頁填寫',dtbl(['候選人','面談門市','面談日期','面試結果','不錄取／婉拒原因','預計報到日','實際到職日','90 天是否在職'],rows,'還沒有面談紀錄',false))}
  return shell('dash',`<h1 class="dh1">管家招募決策中心</h1><p class="dsub">${fmtD(now)} 快照<span>／</span>資料來自本系統候選人紀錄</p><div class="dtabs">${DT.map(([k,l])=>`<button data-a="dtab" data-v="${k}" class="${tab===k?'on':''}">${l}</button>`).join('')}</div>${pane}`)}

/* ---------- 各地招募概況（地圖＋北中南清單）---------- */
const RG_GROUPS=[['北部',['基隆市','臺北市','新北市','桃園市','新竹市','新竹縣','宜蘭縣']],['中部',['苗栗縣','臺中市','彰化縣','南投縣','雲林縣']],['南部',['嘉義市','嘉義縣','臺南市','高雄市','屏東縣']],['東部',['花蓮縣','臺東縣']]];
const RG_LBL={'臺北市':[52,10,1],'新北市':[50,30,1],'基隆市':[44,-18,1],'新竹市':[-40,-2,-1],'嘉義市':[-44,2,-1],'桃園市':[-30,-30,-1],'x':[0,0,0]};
function rgFields(n,g,ed){const id=n.replace(/[^\u4e00-\u9fa5]/g,'');return ed?`<span class="rgf"><label>缺額<input type="number" min="0" data-rg="need" data-n="${n}" value="${g.need}" style="width:70px"></label><label class="ck"><input type="checkbox" data-rg="focus" data-n="${n}" ${g.focus?'checked':''}> 重點</label><input data-rg="note" data-n="${n}" value="${esc(g.note)}" placeholder="這個地區的狀況、需求…" style="flex:1 1 200px"></span>`:`<span class="small">${g.note?esc(g.note):'<span class="mute">—</span>'}</span>`}
/* 門市的缺額：編制目標－現職 */
const stGap=n=>{const h=hcRows().find(x=>x.name===n);return h?Math.max(0,h.target-h.cur):0};
/* sel：有選縣市就放大到那個縣市，並標出店名 */
function rgMap(st,sel){let [x0,y0,w,h]=TW_VB,sh='',tx='',dt='';const bx=sel&&cntyBox(sel),zoom=!!bx;
  if(bx){const pad=Math.max(bx[2],bx[3])*.14+3,W=Math.max(bx[2]+pad*2,42),H=Math.max(bx[3]+pad*2,44);x0=bx[0]+bx[2]/2-W/2;y0=bx[1]+bx[3]/2-H/2;w=W;h=H}
  const k=Math.max(w/354,h/370);
  for(const [n] of TWM){const p=TW_P[tw2(n)];if(!p)continue;const g=st[n],fill=g.focus?'#EC6C00':g.need>0?'#F6B779':'#EDE7DC';
    sh+=`<path d="${p[0]}" fill="${fill}" ${zoom&&sel!==n?'fill-opacity=".35"':''} stroke="${sel===n?'#2B2622':'#fff'}" stroke-width="${(sel===n?2:.9)*k}" stroke-linejoin="round" data-a="rgsel" data-n="${n}" style="cursor:pointer"><title>${n}｜缺 ${g.need}｜已錄取 ${g.hired}${g.note?'｜'+esc(g.note):''}</title></path>`;
    if(zoom)continue;
    const o=RG_LBL[n],cx=p[1]+(o?o[0]:0),cy=p[2]+(o?o[1]:0),dark=g.focus,anchor=o&&o[2]===1?'start':o&&o[2]===-1?'end':'middle';
    if(o&&(o[0]||o[1]))sh+=`<line x1="${p[1]}" y1="${p[2]}" x2="${cx}" y2="${cy}" stroke="#9a8f82" stroke-width=".6" pointer-events="none"/>`;
    tx+=`<text x="${cx}" y="${cy}" text-anchor="${anchor}" font-size="9" font-weight="700" fill="${dark&&!o?'#fff':'#2B2622'}" stroke="${dark&&!o?'#EC6C00':'#fff'}" stroke-width="1.6" stroke-opacity=".75" paint-order="stroke" pointer-events="none">${/^(新竹|嘉義)/.test(tw2(n))?tw2(n):tw2(n).slice(0,2)}${g.need?`<tspan x="${cx}" dy="10" font-size="8.5" font-weight="500">缺${g.need}</tspan>`:''}${g.hired?`<tspan x="${cx}" dy="${g.need?9:10}" font-size="8" fill="${dark&&!o?'#fff':'#2E7D32'}">招${g.hired}</tspan>`:''}</text>`}
  const R=zoom?6*k:2.3,used=[],pts=ST_ALL.filter(s=>ST_XY[s.name]&&true).sort((a,b)=>zoom?(b.county===sel)-(a.county===sel):0).map(s=>({s,p:ST_XY[s.name],g:stGap(s.name)})),hit=b=>used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]);
  if(zoom){pts.forEach(o=>o.p=[...o.p]);for(let t=0;t<40;t++)for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){const a=pts[i].p,b=pts[j].p,dx=b[0]-a[0]||.01,dy=b[1]-a[1]||.01,d=Math.hypot(dx,dy),m=R*2.15-d;if(m>0){const ux=dx/d*m/2,uy=dy/d*m/2;a[0]-=ux;a[1]-=uy;b[0]+=ux;b[1]+=uy}}}   // 同一區的門市推開，不要疊在一起
  pts.forEach(({p:[x,y]})=>used.push([x-R,y-R,x+R,y+R]));
  const no=[];
  for(const {s,p:[x,y],g} of pts){dt+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R.toFixed(2)}" fill="${g?'#C4000F':'#1F5D50'}" stroke="#fff" stroke-width="${(zoom?1.4*k:.7).toFixed(2)}" ${zoom&&s.county===sel?'':`data-a="rgsel" data-n="${s.county}" style="cursor:pointer"`} ${zoom&&s.county!==sel?'opacity=".6"':''}><title>${s.name}（${s.dist||'行政區未列'}）｜${g?'缺 '+g+' 人':'沒有缺額'}</title></circle>`;
    if(!zoom)continue;const f=11.5*k,t=s.name+(g?' 缺'+g:''),tw=[...t].reduce((a,c)=>a+(/[ -~]/.test(c)?.55:1),0)*f,gp=R+2*k,C=[[x+gp,y+f*.36,'start'],[x-gp,y+f*.36,'end'],[x,y-gp-1*k,'middle'],[x,y+gp+f*.8,'middle'],[x+gp,y-f*.7,'start'],[x+gp,y+f*1.4,'start'],[x-gp,y-f*.7,'end'],[x-gp,y+f*1.4,'end']];
    const at=C.find(([a,b,an])=>{const l=an==='start'?a:an==='end'?a-tw:a-tw/2,B=[l,b-f*.85,l+tw,b+f*.2];if(s.county===sel&&(B[0]<x0+k||B[2]>x0+w-k||B[1]<y0||B[3]>y0+h)||hit(B))return false;used.push(B);return true});
    if(at)tx+=`<text x="${at[0].toFixed(2)}" y="${at[1].toFixed(2)}" text-anchor="${at[2]}" font-size="${f.toFixed(2)}" font-weight="700" fill="${g?'#A3000C':'#2B2622'}" ${s.county!==sel?'opacity=".65"':''} stroke="#fff" stroke-width="${(3*k).toFixed(2)}" paint-order="stroke" pointer-events="none">${t}</text>`;else if(s.county===sel){no.push(t);tx+=`<text x="${x.toFixed(2)}" y="${(y+R*.42).toFixed(2)}" text-anchor="middle" font-size="${(R*1.2).toFixed(2)}" font-weight="700" fill="#fff" pointer-events="none">${no.length}</text>`}}
  return `<svg class="twsvg" data-vb="${[x0,y0,w,h].map(v=>+v.toFixed(2)).join(' ')}" viewBox="${(rgVB?.sel===(sel||'')?rgVB.v:[x0,y0,w,h]).map(v=>+v.toFixed(2)).join(' ')}" role="img" aria-label="${zoom?sel+'門市位置':'台灣各縣市招募概況與門市位置'}">${sh}${dt}${tx}</svg>${no.length?`<p class="small rgno">${no.map((t,i)=>`<span><b>${i+1}</b> ${t}</span>`).join('')}</p>`:''}`}
/* 縣市底下的門市清單：目標、現職、缺額，以及目前標在這間門市的候選人數 */
function rgStores(n,ed){const hc=hcRows(),L=ST_ALL.filter(s=>s.county===n);if(!L.length)return '<p class="small mute" style="margin:0">這個縣市目前沒有門市</p>';const act=S.cands.filter(c=>!['reject','later','onboard'].includes(c.stage));
  const R=L.map(s=>{const h=hc.find(x=>x.name===s.name),k=act.filter(c=>workOf(c).store===s.name).length,g=h?Math.max(0,h.target-h.cur):0;return {s,h,k,g}}).sort((a,b)=>ed?0:b.g-a.g),f=(h,k,l)=>`<label>${l}<input type="number" min="0" inputmode="numeric" data-hc="${k}" data-c="${h.code}" value="${h[k]}" aria-label="${esc(h.name)}${l}人數"></label>`;
  return `<div class="rgst"><div class="rgh"><b>門市 ${L.length} 間</b><span class="small mute">${R.some(x=>x.g)?R.filter(x=>x.g).length+' 間有缺':'都滿編'}</span></div><ul>${R.map(({s,h,k,g})=>`<li><span><b>${s.name}</b>${g?` <span class="pill r">缺 ${g}</span>`:''}${k?` <span class="pill o">候選 ${k}</span>`:''}<br><span class="small mute">${s.dist}｜${s.type}</span></span>${h?ed?`<span class="rghc">${f(h,'cur','現職')}${f(h,'target','目標')}</span>`:`<span class="small">${h.cur}／${h.target} 人</span>`:'<span class="small mute">未列編制</span>'}${h?hcNote(h,ed):''}</li>`).join('')}</ul></div>`}
/* 目前放大的縣市。不存檔：每次進頁面都先看全台小地圖 */
let rgSel='',rgVB=null;
/* 地圖拖曳平移、縮放：只改 viewBox。rgVB 記住目前看的範圍，重畫後不會跳回去 */
const rgSvg=t=>t.closest?.('.rgright .twsvg'),rgBox=s=>s.getAttribute('viewBox').split(' ').map(Number),rgPx=s=>{const r=s.getBoundingClientRect(),b=rgBox(s);return Math.max(b[2]/r.width,b[3]/r.height)};
function rgSet(s,[x,y,w,h]){const [X,Y,W,Hh]=TW_VB,o=rgBox(s),q=w/h;w=Math.min(Math.max(w,24),Math.max(W,Hh*q));h=w/q;x=Math.min(Math.max(x,X-w/2),X+W-w/2);y=Math.min(Math.max(y,Y-h/2),Y+Hh-h/2);const v=[x,y,w,h];if(!v.some((n,i)=>Math.abs(n-o[i])>.01))return false;rgVB={sel:rgSel,v};s.setAttribute('viewBox',v.map(n=>+n.toFixed(2)).join(' '));return true}
function rgZoom(s,f,cx,cy){const [x,y,w,h]=rgBox(s),W=TW_VB[2],w2=Math.min(Math.max(w*f,24),Math.max(W,TW_VB[3]*w/h)),g=w2/w;let px=.5,py=.5;if(cx!==undefined){const r=s.getBoundingClientRect(),u=rgPx(s);px=.5+(cx-r.left-r.width/2)*u/w;py=.5+(cy-r.top-r.height/2)*u/h}return rgSet(s,[x+w*px*(1-g),y+h*py*(1-g),w*g,h*g])}
{const P=new Map();let mv=false,d0=0;
document.addEventListener('pointerdown',e=>{const s=rgSvg(e.target);if(!s||e.button)return;if(!P.size)mv=false;P.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY});d0=0});
document.addEventListener('pointermove',e=>{const p=P.get(e.pointerId),s=p&&document.querySelector('.rgright .twsvg');if(!s)return;
  if(!mv){if(P.size<2&&Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<5)return;mv=true;s.classList.add('drag');try{s.setPointerCapture(e.pointerId)}catch(x){}}
  const u=rgPx(s),b=rgBox(s),n=P.size;rgSet(s,[b[0]-(e.clientX-p.x)*u/n,b[1]-(e.clientY-p.y)*u/n,b[2],b[3]]);p.x=e.clientX;p.y=e.clientY;
  if(n===2){const [a,c]=[...P.values()],d=Math.hypot(a.x-c.x,a.y-c.y);if(d0&&d)rgZoom(s,d0/d,(a.x+c.x)/2,(a.y+c.y)/2);d0=d}});
const end=e=>{if(!P.delete(e.pointerId))return;d0=0;if(!P.size)document.querySelector('.twsvg.drag')?.classList.remove('drag')};
document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
/* 拖完放開不算點選縣市 */
document.addEventListener('click',e=>{if(mv&&rgSvg(e.target)){e.stopPropagation();e.preventDefault()}mv=false},true);
/* 觸控板兩指滑動＝平移、捏合＝縮放；到底了就讓頁面照常捲動 */
document.addEventListener('wheel',e=>{const s=rgSvg(e.target);if(!s||!(rgSel||rgVB||e.ctrlKey))return;const u=rgPx(s),b=rgBox(s),m=e.deltaMode?16:1,ok=e.ctrlKey?rgZoom(s,Math.exp(Math.max(-30,Math.min(30,e.deltaY))*.012),e.clientX,e.clientY):rgSet(s,[b[0]+e.deltaX*m*u,b[1]+e.deltaY*m*u,b[2],b[3]]);if(ok||e.ctrlKey)e.preventDefault()},{passive:false})}
/* 改完一格按 Tab 會重畫，重畫後把游標放回正要編輯的那一格 */
const rgRe=()=>setTimeout(()=>{const a=document.activeElement?.dataset||{},q=a.hc?`[data-hc="${a.hc}"][data-c="${a.c}"]`:a.rg?`[data-rg="${a.rg}"][data-n="${a.n}"]`:'',w=document.activeElement?.closest?.('.rgpan')?'.rgpan ':'';render();if(q)document.querySelector(w+q)?.focus({preventScroll:true})},0);
/* 切換縣市：地圖卡片從原本位置長大，視野同時移到選的縣市（或退回全台） */
function rgGo(n){const o=document.querySelector('.twsvg'),card=o?.closest('.dcard')||o,r0=card?.getBoundingClientRect(),v0=o?.getAttribute('viewBox').split(' ').map(Number),home=!!o?.closest('.rgmini');rgSel=n;rgVB=null;
  const play=()=>{const s=document.querySelector('.rgright .twsvg');if(!s)return;const c=s.closest('.dcard');if(isM()&&n&&c.getBoundingClientRect().top<0)c.scrollIntoView({block:'start'});
    if(!v0||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const r=c.getBoundingClientRect(),T=520,ez='cubic-bezier(.22,.8,.3,1)';
    if(r0.width&&r0.bottom>0)c.animate([{transformOrigin:'0 0',transform:`translate(${r0.left-r.left}px,${r0.top-r.top}px) scale(${r0.width/r.width})`},{transformOrigin:'0 0',transform:'none'}],{duration:T,easing:ez});
    s.querySelectorAll('text,line').forEach(x=>x.animate([{opacity:0},{opacity:0,offset:.6},{opacity:1}],{duration:T+160}));
    const v1=s.getAttribute('viewBox').split(' ').map(Number),t0=performance.now(),step=t=>{const p=Math.min(1,Math.max(0,(t-t0)/T)),e=1-Math.pow(1-p,3);s.setAttribute('viewBox',v1.map((x,i)=>(v0[i]+(x-v0[i])*e).toFixed(2)).join(' '));if(p<1&&s.isConnected)requestAnimationFrame(step)};step(t0)};
  if(home){addEventListener('hashchange',()=>requestAnimationFrame(play),{once:true});rgKeep=true;location.hash='region'}else{render();play()}}
let rgKeep=false;
addEventListener('hashchange',()=>{if(!rgKeep)rgVB=null;if(!rgKeep&&rgSel){rgSel='';if(/^#(region|dash)/.test(location.hash))render()}rgKeep=false});
/* 門市帳號（profiles.store＝店號）只能改自己這間。寫入走 set_store_hc，資料庫只改那一間，也擋掉別間（store-accounts.sql） */
const myStore=()=>isHR()&&me.store?hcRows().find(x=>x.code===me.store):null;
const hcCan=code=>isMgr()||!!me?.store&&isHR()&&me.store===code;
const hcNote=(h,ed)=>ed?`<label class="hcn">招募狀況<textarea rows="2" maxlength="300" data-hc="note" data-c="${h.code}" placeholder="例：缺晚班、下月有人離職">${esc(h.note||'')}</textarea></label>`:h.note?`<p class="small hcn" style="white-space:pre-line">${esc(h.note)}</p>`:'';
function rgMine(){const h=myStore();if(!h)return '';const g=Math.max(0,h.target-h.cur),f=(k,l)=>`<label>${l}<input type="number" min="0" max="999" inputmode="numeric" data-hc="${k}" data-c="${h.code}" value="${h[k]}"></label>`;
  return `<section class="card hcm" aria-label="我的門市"><div class="row"><h2>${esc(h.name)}</h2>${g?`<span class="pill r">缺 ${g}</span>`:'<span class="pill gr">滿編</span>'}<span class="sp"></span><span class="small mute">只能改自己的門市</span></div><div class="hcf">${f('cur','現職')}${f('target','目標')}${hcNote(h,true)}</div></section>`}
async function hcSet(code,k,v){if(!hcCan(code)){toast('只能改自己的門市');return render()}
  const val=k==='note'?String(v).trim().slice(0,300):Math.min(999,Math.max(0,Math.round(+v)||0));
  if(isMgr()){const H0=S.storeHC&&S.storeHC.rows?S.storeHC:(S.storeHC=JSON.parse(JSON.stringify(DEF_STOREHC)));H0.rows=hcRows().map(x=>({...x}));const r=H0.rows.find(x=>x.code===code);if(r){r[k]=val;save();rgRe()}return}
  setSync('saving');const {data,error}=await sb.rpc('set_store_hc',{k,v:String(val)});
  if(error||!data){setSync('err',error?.message);toast('沒有存到：'+(error?.message||'請重新整理再試'));return render()}
  S.storeHC=data;synced.app_kv.set('storeHC',JSON.stringify(data));setSync('ok');toast('已更新');rgRe()}
function regionView(){const st=twStats(),ed=isMgr(),all=Object.values(st),need=all.reduce((a,x)=>a+x.need,0),hired=all.reduce((a,x)=>a+x.hired,0),sel=rgSel,focusN=all.filter(x=>x.focus).length;
  const o=n=>`<option value="${n}" ${sel===n?'selected':''}>${tw2(n)}${st[n].need?`（缺 ${st[n].need}）`:''}</option>`,pick=`<select id="f-rgsel" aria-label="選縣市"><option value="">${sel?'看全台':'選縣市'}</option>${RG_GROUPS.map(([t,L])=>`<optgroup label="${t}">${L.map(o).join('')}</optgroup>`).join('')}</select>`;
  const chip=L=>`<div class="rgch">${L.map(n=>`<button class="s" data-a="rgsel" data-n="${n}">${tw2(n)}${st[n].need?` <b>缺 ${st[n].need}</b>`:''}</button>`).join('')}</div>`,N=RG_GROUPS.flatMap(x=>x[1]),foc=N.filter(n=>st[n].focus),top=N.filter(n=>st[n].need>0).sort((a,b)=>st[b].need-st[a].need).slice(0,6);
  const g=sel&&st[sel],pan=g?`<div class="rgh"><h2>${tw2(sel)}</h2>${pick}</div><p class="small mute" style="margin:0 0 10px">缺 <b>${g.need}</b>｜已錄取 <b>${g.hired}</b>${g.focus?' <span class="pill o">重點地區</span>':''}</p>${ed?rgFields(sel,g,true):`<p style="margin:0;white-space:pre-line">${g.note?esc(g.note):'<span class="mute">主管還沒寫這個地區的狀況</span>'}</p>`}${rgStores(sel,ed)}`
    :`<h2>${ed?'點地圖上的縣市來編輯':'點地圖上的縣市看細節'}</h2><p class="small mute" style="margin:4px 0 12px">${ed?'點進去可改缺額、重點、狀況，以及每間門市的現職與目標。':'點進去可看缺額、主管寫的狀況，以及每間門市的人數。'}</p>${pick}${foc.length?`<h3>重點地區</h3>${chip(foc)}`:''}${top.length?`<h3>缺最多</h3>${chip(top)}`:''}<h3>各區</h3><ul class="rgsum">${RG_GROUPS.map(([t,L])=>`<li><b>${t}</b><span class="small">缺 ${L.reduce((a,n)=>a+st[n].need,0)}｜已錄取 ${L.reduce((a,n)=>a+st[n].hired,0)}</span></li>`).join('')}</ul>`;
  return `<div class="hdr"><h1>各地招募概況</h1><span class="sp"></span><span class="small mute">全台缺額 <b>${need}</b>｜已錄取 <b>${hired}</b>｜重點地區 <b>${focusN}</b></span></div>${rgMine()}
  <div class="rgwrap ${sel?'big':''}"><div class="rgright"><div class="dcard" style="margin:0"><div class="row rgtop"><b>${g?tw2(sel)+'門市':'全台門市'}</b><span class="sp"></span>${sel?'':'<span class="small mute">點縣市放大看店名</span>'}<button class="s" data-a="rgz" data-v=".7" aria-label="放大地圖" title="放大">＋</button><button class="s" data-a="rgz" data-v="1.43" aria-label="縮小地圖" title="縮小">－</button><button class="s" data-a="rgz" data-v="0">置中</button>${sel?'<button class="s" data-a="rgall">看全台</button>':''}</div>${rgMap(st,sel)}<div class="rglg"><span><i style="background:#EC6C00"></i>重點著重</span><span><i style="background:#F6B779"></i>有缺額</span><span><i style="background:#EDE7DC"></i>無缺額</span><span><i class="dot" style="background:#C4000F"></i>門市有缺</span><span><i class="dot" style="background:#1F5D50"></i>門市滿編</span></div></div></div><section class="card rgpan" aria-label="${g?sel+'招募內容':'縣市總覽'}">${pan}</section></div>${hcView(ed)}`}
document.addEventListener('change',e=>{if(e.target.id==='f-rgsel')rgGo(e.target.value)});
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
  const mm=mgrMsgList().filter(m=>m.text).slice(0,2),g=S.goal?.text;
  return `<section class="card" style="margin-bottom:14px"><div class="row"><h2>哪裡有缺、優先找誰</h2><span class="sp"></span><span class="small mute">全台缺額 <b>${need}</b></span><a class="btn" href="#region">看完整頁</a></div>
  <div class="rgmini"><div>${rgMap(st,'')}${top?`<p class="small mute" style="margin:6px 0 0">缺最多：${top}</p>`:''}</div><div>
  <div class="banner" style="margin-bottom:10px"><b>主管訊息</b>${g?`（${esc(S.goal.by||'主管')}，${fmtD(S.goal.at)}）<br><span style="white-space:pre-line">${esc(g)}</span>`:'<br><span class="mute">主管目前沒有特別交代。</span>'}${mm.map(m=>`<br><span class="small">${esc(m.c.name)}｜${m.kind}：${esc(m.text.slice(0,50))}</span>`).join('')}</div>
  <b>優先找什麼類型</b><ul class="todo" style="margin-top:6px">${PRIO_TA.map(([t,p,d])=>`<li><b>${t}</b> <span class="pill ${p==='主力'?'o':p==='優先'?'a':''}">${p}</span><span class="small mute">${d}</span></li>`).join('')}</ul></div></div></section>`}
