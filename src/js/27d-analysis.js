/* ---------- 錄取分析：統整查看每個人從「主管決定」到「錄取、淘汰、90 天在職」的結果 ----------
   上半是統計（沒有個資，所有角色都看得到），下半是每個人的明細（可搜尋、可篩選、可連回人選）。
   分數用「凍結分數」（主管按通過／不通過當下存的 review.snap），不是現在重算的，
   所以評分標準之後調整，這裡的歷史數字也不會被改寫。凍結分數只記錄上線之後的決定，之前的人顯示「未凍結」。 */
const AN_MIN=5; /* 分母少於 5 人時不顯示百分比，避免用 2、3 個人的比例下結論 */
const anRk=c=>{const R=['invite','phone','interview','offer','onboard'],s=['reject','later'].includes(c.stage)?(c.prevStage||'invite'):c.stage,i=R.indexOf(s);return i<0?0:i};
/* 這個人走到哪一步、結果是什麼。面談結果沿用「面談結果」頁的判斷（resOf） */
function anOf(c){const r=resOf(c),st=c.review?.state,pass=anRk(c)>=2||st==='pass',fail=st==='fail'&&!pass,s9=c.stay90,sn=c.review?.snap||null;
  return {c,pass,fail,decided:pass||fail,offer:r==='錄取'||r==='錄取後婉拒',no:r==='不錄取',res:r,
    on:!!(c.mg?.actual||c.onboard?.doneAt||c.stage==='onboard'),kept:s9==='是',s9a:s9==='是'||s9==='否',
    sn,grade:sn?.grade||'none',ta:c.ta||'未填',score:sn?+sn.fit:null,end:anEnd(c)}}
/* 結束的原因分在哪個階段 */
function anEnd(c){if(c.stage!=='reject')return '';const p=c.prevStage,r=c.reject?.reason;
  if(r==='訊息婉拒')return '訊息婉拒';
  if(p==='offer'||p==='onboard')return '錄取後婉拒';
  if(p==='interview')return ivHeld(c)?'面談後不錄取':'面談前婉拒';
  if(p==='phone')return c.review?.state==='fail'?'主管未通過':'電訪後結束';
  return '邀約階段結束'}
const anWhy=c=>c.reject?.hrCat||c.reject?.cat||c.reject?.reason||'';
const anGL=g=>g==='none'?'未凍結':g+' 級';
/* 一格：比率（分子／分母）。分母不足就只放人數，不放百分比 */
const anPct=(a,b)=>!b?'<span class="mute">—</span>':b<AN_MIN?`<span class="mute">樣本太少</span><small>${a}／${b}</small>`:`<b>${Math.round(a/b*100)}%</b><small>${a}／${b}</small>`;
const anAvg=L=>L.length<AN_MIN?`<span class="mute">樣本太少</span><small>${L.length} 人</small>`:`<b>${Math.round(L.reduce((a,x)=>a+x,0)/L.length)} 分</b><small>${L.length} 人</small>`;
function anGroupTable(title,key,order,drill){const P=S.cands.map(anOf).filter(x=>x.decided),M={};P.forEach(x=>(M[key(x)]=M[key(x)]||[]).push(x));
  const ks=[...new Set((order||[]).concat(Object.keys(M).sort()))].filter(k=>M[k]); /* 不在清單上的組也要列，免得人數對不起來 */
  const rows=ks.map(k=>{const L=M[k],pass=L.filter(x=>x.pass).length,iv=L.filter(x=>x.offer||x.no),offer=iv.filter(x=>x.offer).length,a9=L.filter(x=>x.s9a);
    return [`<button class="lk" data-a="andrill" data-k="${drill}" data-v="${esc(k)}" title="看這一組的明細">${esc(k.length===1&&/[ABC]/.test(k)?k+' 級':k==='none'?'未凍結':k)}</button>`,L.length,anPct(pass,L.length),anPct(offer,iv.length),anPct(a9.filter(x=>x.kept).length,a9.length)]});
  return `<div class="dcard"><h3>${title}</h3>${dtbl(['組別（點一下看明細）','已決定人數','通過率','錄取率','90 天在職率'],rows,'還沒有主管決定的人選')}</div>`}
function anScoreTable(){const P=S.cands.map(anOf),F=P.filter(x=>x.score!=null),grp=[['主管通過',x=>x.pass],['主管不通過',x=>x.fail],['錄取',x=>x.offer],['面談後不錄取',x=>x.no],['90 天仍在職',x=>x.kept],['90 天內離職',x=>x.s9a&&!x.kept]];
  return `<div class="dcard"><h3>凍結分數：各種結果的平均</h3>${dtbl(['結果','平均分數'],grp.map(([l,f])=>[l,anAvg(F.filter(f).map(x=>x.score))]),'')}<p class="small mute" style="margin:8px 0 0">看「錄取」和「不錄取」的平均差多少：差很多代表分數有參考價值，差不多代表評分標準還沒抓到重點。</p></div>`}
function anEndTable(){const P=S.cands.map(anOf).filter(x=>x.c.stage==='reject'),ends=['訊息婉拒','邀約階段結束','電訪後結束','主管未通過','面談前婉拒','面談後不錄取','錄取後婉拒'],M={};
  P.forEach(x=>{const w=anWhy(x.c)||'沒有填原因',k=w;(M[k]=M[k]||{})[x.end]=((M[k]||{})[x.end]||0)+1});
  const ws=Object.keys(M).sort((a,b)=>Object.values(M[b]).reduce((s,n)=>s+n,0)-Object.values(M[a]).reduce((s,n)=>s+n,0)),use=ends.filter(e=>P.some(x=>x.end===e));
  return `<div class="dcard"><h3>結束原因 × 結束在哪一步</h3>${dtbl(['原因'].concat(use,['合計']),ws.map(w=>[esc(w)].concat(use.map(e=>M[w][e]||'—'),[Object.values(M[w]).reduce((s,n)=>s+n,0)])),'還沒有結束的人選')}</div>`}
function anStats(){const P=S.cands.map(anOf),dec=P.filter(x=>x.decided),fz=dec.filter(x=>x.sn).length;
  return dk([['建檔人數',S.cands.length,'含已結束'],['主管已決定',dec.length,`通過 ${dec.filter(x=>x.pass).length}／不通過 ${dec.filter(x=>x.fail).length}`],['面談有結果',P.filter(x=>x.offer||x.no).length,`錄取 ${P.filter(x=>x.offer).length}／不錄取 ${P.filter(x=>x.no).length}`],['已到職',P.filter(x=>x.on).length,`90 天在職 ${P.filter(x=>x.kept).length}`]],1)
   +`<p class="small mute" style="margin:0 0 10px">凍結分數從功能上線後才開始記錄：目前 ${dec.length} 位已決定的人裡有 <b>${fz}</b> 位有凍結分數，其餘顯示「未凍結」。百分比的分母少於 ${AN_MIN} 人時不顯示，避免用很少的人下結論。</p>`
   +anGroupTable('依分數等級（決定當下）',x=>x.grade,['A','B','C','none'],'agr')+anGroupTable('依 TA 族群',x=>x.ta,[...new Set(TAS.concat(['其他','未填']))],'ata')+anSource()+anSpeed()+anScoreTable()+anEndTable()}
/* ---------- 明細 ---------- */
const AN_RS=[['','全部結果'],['pass','主管通過'],['fail','主管不通過'],['offer','錄取'],['no','面談後不錄取'],['end','已結束（婉拒或淘汰）'],['on','已到職'],['kept','90 天仍在職']];
const AN_F={pass:x=>x.pass,fail:x=>x.fail,offer:x=>x.offer,no:x=>x.no,end:x=>x.c.stage==='reject',on:x=>x.on,kept:x=>x.kept};
const anTime=c=>c.review?.decidedAt||c.rejAt||c.contactAt||c.createdAt||0;
function anRows(){const q=tw2(view.aq||'').trim().toLowerCase(),g=view.agr||'',r=view.ars||'',ta=view.ata||'';
  return S.cands.map(anOf).filter(x=>(!g||x.grade===g)&&(!ta||x.ta===ta)&&(!r||AN_F[r](x))&&(!q||tw2([x.c.name,x.ta,x.c.bg,x.c.interview?.store,anWhy(x.c),x.c.reject?.note,x.c.status,x.res,x.end,SL[x.c.stage]].join(' ')).toLowerCase().includes(q))).sort((a,b)=>anTime(b.c)-anTime(a.c))}
function anList(){const L=anRows(),mx=view.amax||50;
  const row=x=>{const c=x.c,u=fdLink(c),dec=x.pass?'通過':x.fail?'不通過':'—',now=c.summary?fitOf(c):null,
    sc=x.sn?`<b>${x.sn.fit}</b>（${x.sn.grade}）${now!=null&&now!==+x.sn.fit?`<small class="mute">現在重算 ${now}</small>`:''}`:`<span class="mute">未凍結</span>${now!=null?`<small class="mute">現在 ${now}</small>`:''}`,
    out=[x.res,x.end].filter(Boolean).join('｜')||SL[c.stage],why=[anWhy(c),c.reject?.note].filter(Boolean).join('：'),
    tail=x.on?(x.s9a?`已到職｜90 天${x.kept?'在職':'內離職'}`:'已到職'):'';
    return [u?`<a href="${u}"><b>${esc(c.name)}</b></a>`:`<b>${esc(c.name)}</b>`,esc(x.ta),sc,`${dec}${(x.pass||x.fail)&&c.review?.decidedAt?`<small>${fmtD(c.review.decidedAt)}</small>`:''}`,esc(out)+(tail?`<small>${tail}</small>`:''),esc(why.length>40?why.slice(0,40)+'…':why)||'—']};
  return `<p class="small mute" role="status" style="margin:0 0 10px">共 <b>${L.length}</b> 位${L.length!==S.cands.length?`（全部 ${S.cands.length} 位）`:''}。點姓名可以回到人選資料。</p>
   ${dtbl(['姓名','TA 族群','凍結分數（等級）','主管決定','目前狀態','原因'],L.slice(0,mx).map(row),'沒有符合的人選',false)}${L.length>mx?`<div class="acts"><button data-a="anmore">再看 50 位</button></div>`:''}`}
function analysisPage(){const v=(k,L)=>L.map(([a,l])=>`<option value="${esc(a)}" ${(view[k]||'')===a?'selected':''}>${esc(l)}</option>`).join(''),tab=view.ant==='dt'?'dt':'ov',n=anRows().length;
  const tas=[...new Set(S.cands.map(c=>c.ta||'未填'))].sort(),flt=view.aq||view.agr||view.ars||view.ata;
  const pane=tab==='ov'?anStats():`<section class="card"><input id="f-aq" type="search" enterkeyhint="search" aria-label="搜尋明細" placeholder="搜尋姓名、TA 族群、原因、門市、結果" value="${esc(view.aq||'')}" autocomplete="off">
   <div class="fdf"><select id="f-agr" aria-label="分數等級">${v('agr',[['','全部等級'],['A','A 級'],['B','B 級'],['C','C 級'],['none','未凍結']])}</select><select id="f-ata" aria-label="TA 族群">${v('ata',[['','全部 TA 族群']].concat(tas.map(t=>[t,t])))}</select><select id="f-ars" aria-label="結果">${v('ars',AN_RS)}</select>${flt?'<button class="s" data-a="anclr">清除</button>':''}</div></section>
   <div id="ares" style="margin-top:14px">${anList()}</div>`;
  return shell('analysis',`<div class="an"><div class="hdr"><h1>錄取分析</h1></div>
   <div class="dtabs">${[['ov','總覽'],['dt','明細'+(flt?`（${n}）`:'')]].map(([k,l])=>`<button data-a="antab" data-v="${k}" class="${tab===k?'on':''}">${l}</button>`).join('')}</div>
   <p class="small mute" style="margin:0 0 12px">${tab==='ov'?'從主管決定到錄取、淘汰與 90 天在職的整體結果。點分組表的組別，會跳到那一組的明細。':'每個人的明細，可以搜尋與篩選；點姓名回到人選資料。'}</p>${pane}</div>`)}
/* 只更新明細區，輸入法選字時不會被打斷 */
document.addEventListener('input',e=>{if(e.target.id!=='f-aq')return;view.aq=e.target.value;view.amax=50;if(e.isComposing)return;const r=document.getElementById('ares');if(r)r.innerHTML=anList()});
document.addEventListener('compositionend',e=>{if(e.target.id==='f-aq'){view.aq=e.target.value;const r=document.getElementById('ares');if(r)r.innerHTML=anList()}});
document.addEventListener('change',e=>{const k={'f-agr':'agr','f-ars':'ars','f-ata':'ata'}[e.target.id];if(k){view[k]=e.target.value;view.amax=50;save();render()}});
