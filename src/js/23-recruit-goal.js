/* ---------- 招募目標方向、有意願待回覆 ---------- */
const goalBar=()=>S.goal?.text?`<div class="banner" style="margin-bottom:12px"><b>目前招募目標方向</b>（${esc(S.goal.by||'主管')}，${fmtD(S.goal.at)}）<br><span style="white-space:pre-line">${esc(S.goal.text)}</span></div>`:'';
const goalCard=()=>`<section class="card" style="margin-bottom:14px"><h2>目前招募目標方向</h2><p class="small mute" style="margin:4px 0 8px">會顯示給實習生（訊息班找人選、回訊息時參考）。</p><textarea id="f-goal" rows="3" placeholder="例：本月優先招土城、新莊門市，有零售或業務經驗者；北部優先">${esc(S.goal?.text||'')}</textarea><div class="acts"><button class="p" data-a="goalsave">儲存</button>${S.goal?.at?`<span class="small mute">上次更新：${esc(S.goal.by||'')} ${fmt(S.goal.at)}</span>`:''}</div></section>`;
const impDecl=s=>/暫不考慮|不考慮|祝您找人順利|謝謝您的邀約|婉拒|不用了|不需要|沒興趣|無意願|敬請見諒|已有工作|已找到|不接受|不太適合/.test(s||'')||(NEG.test(s||'')&&!TT(s));
const NEG=/不方便|沒辦法|無法|不行|不能|沒空|沒有空|不便|衝突/;
const TT=s=>/\d{1,2}\s*[:：]\s*\d{2}|\d{1,2}\s*點|\d{1,2}\/\d{1,2}|(週|星期|禮拜)[一二三四五六日天]|上午|下午|晚上|早上|中午|早班|午班|晚班|下班後|時段|時間/.test(s||'');
/* 從對方的話讀時間偏好：平日／週末／週幾、今天明天後天、上午下午晚上、「六點後」「三點前」。沒提到的不限制；說不方便的那句不算 */
const ZN={一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,十一:11,十二:12};
function prefOf(text){const s=String(text||'').split(/[。！!？?\n;；，,]+/).filter(p=>!NEG.test(p)).join(' ').replace(/(十[一二]?|[一二兩三四五六七八九])\s*點/g,(m,a)=>ZN[a]+'點'),F=[];
  const wd=new Set();if(/平日/.test(s))[0,1,2,3,4].forEach(x=>wd.add(x));if(/週末|周末|假日|六日/.test(s))[5,6].forEach(x=>wd.add(x));for(const m of s.matchAll(/(?:週|周|星期|禮拜)([一二三四五六日天])/g))wd.add('一二三四五六日天'.indexOf(m[1])%7===0&&m[1]==='天'?6:'一二三四五六日'.indexOf(m[1]));
  const t0=dayStart(Date.now()),rel=[[/今天|今日|今晚/,0],[/明天|明日|明早|明晚/,1],[/後天/,2]].filter(([r])=>r.test(s)).map(([,n])=>t0+n*D);
  if(rel.length||wd.size)F.push(t=>rel.includes(dayStart(t))||wd.has(wdOf(t)));
  const tod=/上午|早上|早班|明早/.test(s)?[0,12]:/下午|午後/.test(s)?[12,17]:/晚上|晚班|下班後|今晚|明晚/.test(s)?[17,24]:/中午/.test(s)?[11,14]:null,hr=t=>{const d=new Date(t);return d.getHours()+d.getMinutes()/60};
  if(tod)F.push(t=>hr(t)>=tod[0]&&hr(t)<tod[1]);
  const m=s.match(/(\d{1,2})(?:[:：](\d{2})|\s*點(半)?)\s*(?:以後|之後|過後|後|(以前|之前|前))/);if(m){let h=+m[1]+(m[2]?+m[2]/60:m[3]?.5:0);if(h<12&&(tod?tod[0]>=12:h<9))h+=12;F.push(m[4]?t=>hr(t)<h:t=>hr(t)>=h)}
  return F}
/* 逐項篩，某一項篩到沒有時段就略過那一項 */
const prefPool=(text,pool)=>prefOf(text).reduce((p,f)=>{const q=p.filter(f);return q.length?q:p},pool);
function inferSlot(text,ts){const s=String(text||'');if(!ts?.length)return null;
  const info=ts.map((t,i)=>({t,i,d:new Date(t)}));const bad=new Set();let pick=null,why='';
  const tok=x=>{const dt=new Date(x.t),M=dt.getMonth()+1,Dd=dt.getDate(),hh=dt.getHours(),mm=dt.getMinutes(),hs=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
    return {md:[M+'/'+Dd,M+'月'+Dd+'日',M+'月'+Dd+'號'],tm:[hs,hh+':'+String(mm).padStart(2,'0'),hh+'點'+(mm?mm+'分':''),hh+'點'+(mm===30?'半':'')],wd:'週'+WK[wdOf(x.t)]}};
  const dw=(seg,x)=>{const k=tok(x);return k.md.some(v=>seg.includes(v))||seg.includes(k.wd)||seg.includes('星期'+WK[wdOf(x.t)])},tmh=(seg,x)=>tok(x).tm.some(v=>v&&seg.includes(v));
  const hit=(seg,x)=>info.some(y=>dw(seg,y))?dw(seg,x):tmh(seg,x);
  const parts=s.split(/[。！!？?\n;；，,]+/).map(x=>x.trim()).filter(Boolean);
  parts.forEach(p=>{if(NEG.test(p))info.forEach(x=>{if(hit(p,x))bad.add(x.i)})});
  const num=s.match(/(?:第\s*|選\s*|選擇\s*)([1-4])(?:\s*個|\s*號)?|^\s*([1-4])\s*[號个個]?\s*$/);
  if(num&&ts.length<=4){const k=+(num[1]||num[2])-1;if(info[k]&&!bad.has(k)){pick=info[k];why='對方選第 '+(k+1)+' 個時段'}}
  if(!pick&&/(都|全部|全都|通通|皆)[^，。,]{0,3}(不方便|沒辦法|無法|不行|不能|沒空|沒有空|不便)/.test(s))return {t:0,why:'對方表示提供的時段都不方便，需另約時間'};
  if(!pick){const yesP=parts.filter(p=>!NEG.test(p));let cand=info.filter(x=>!bad.has(x.i));
    const dated=yesP.filter(p=>info.some(y=>dw(p,y)));if(dated.length){const c2=cand.filter(x=>dated.some(p=>dw(p,x)));if(c2.length)cand=c2}
    const tmP=yesP.some(p=>info.some(y=>tmh(p,y)));if(tmP){const c3=cand.filter(x=>yesP.some(p=>tmh(p,x)));if(c3.length)cand=c3}
    const F=prefOf(s),c5=cand.filter(x=>F.every(f=>f(x.t)));if(F.length&&!dated.length&&!tmP){if(!c5.length)return {t:0,why:'目前沒有符合對方說的時間，請手動安排'};cand=c5}
    const ys=yesP.join(' '),todL=/上午|早上|早班/.test(ys)?['上午',0,12]:/下午|午後/.test(ys)?['下午',12,17]:/晚上|晚班|下班後/.test(ys)?['晚上',17,24]:/中午/.test(ys)?['中午',11,14]:null;
    if(todL){const c4=cand.filter(x=>x.d.getHours()>=todL[1]&&x.d.getHours()<todL[2]);if(c4.length)cand=c4;else return {t:0,why:'目前排班沒有符合「'+todL[0]+'」的空檔，請手動安排'}}
    if((dated.length||tmP||todL||F.length)&&cand.length){pick=cand[0];why=todL?'對方表示偏好'+todL[0]+(dated.length?'與指定日期':'')+'，取最早可行的':'依對方提到的日期／時間'}}
  /* 沒指名哪個時段，只說要改時間：不能因為句子裡有「可以」就當成同意 */
  if(!pick&&/改|換|別的|其他時|另外約|另約/.test(s))return {t:0,why:'對方想改時間'};
  if(!pick){const ok=info.filter(x=>!bad.has(x.i));if(!ok.length)return {t:0,why:'對方表示提供的時段都不方便，需另約時間'};
    if(bad.size){pick=ok[0];why='排除對方說不方便的時段，取最早可行的'}
    else if(/都可以|都方便|皆可|皆方便|都OK|都ok|沒問題|沒有不方便|可以|好的|方便|OK|ok/.test(s)){pick=ok[0];why='對方表示沒有不方便，安排最早的時段'}}
  return pick?{t:pick.t,why}:null}
function allFree(){const out=[],now=Date.now(),t0=dayStart(now);for(let d=0;d<10;d++){const day=t0+d*D;for(let q=0;q<26;q++){const t=day+9*H+q*30*60e3;if(t<=now+H)continue;const L=dutyList(t);const booked=S.cands.filter(c=>c.callAppt&&!c.callAppt.done&&c.callAppt.at===t).length;if(L.length>booked)out.push(t)}}return out}
/* 對方最新的話像婉拒：歸在「不接受電訪」。人看過後移回待確認的不算 */
const amDecl=c=>!c.notDecl&&!!c.lastReply&&impDecl(c.lastReply.text);
const amPick=c=>c.sentSlotsAt&&c.offeredSlots?.length&&c.lastReply?inferSlot(c.lastReply.text,c.offeredSlots)?.t||0:0;
const amRow=(name,say,tags,k,at,more='')=>`<tr><td><b>${esc(name)}</b></td><td>${esc(String(say||'—').slice(0,120))}${tags.length?`<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${tags.join('')}</div>`:''}</td><td><div class="row" style="gap:6px;flex-wrap:wrap"><button type="button" class="s ${k?'p':''}" data-a="impfull" ${at}>${k===4?'看訊息並登記':k?'看訊息並回覆':'看訊息'}</button>${more}</div></td></tr>`;
/* 三類放同一份清單：同意時間在最前面、待確認、不接受電訪。G＝這次書籤抓到的列；我們回過而對方還沒回的，也在待確認，排在最下面 */
function amLists(G,skip,top=''){const act=S.cands.filter(c=>c.intent==='yes'&&c.stage==='invite'&&!c.callAppt&&!c.amSkip&&!skip?.has(c.id)).sort((a,b)=>(a.lastReply?.at||0)-(b.lastReply?.at||0)),W=act.filter(c=>c.sentSlotsAt&&!c.lastReply),dl=S.cands.filter(c=>c.stage==='reject'&&c.reject?.reason==='訊息婉拒').sort((a,b)=>(b.firstReply||0)-(a.firstReply||0));
  const R={4:[...(G?.[4]||[])],2:[...(G?.[2]||[])],3:[...(G?.[3]||[])]},at=c=>`data-am="${c.id}"`,skipB=c=>`<button class="s" data-a="amskip" data-id="${c.id}">不處理</button>`,backB=c=>`<button class="s" data-a="declundo" data-id="${c.id}">移回待確認</button>`,say=c=>c.reject?.note||c.lastReply?.text;
  act.forEach(c=>{if(c.sentSlotsAt&&!c.lastReply)return;if(amDecl(c))return R[3].push(amRow(c.name,say(c),[],3,at(c),backB(c)));const t=amPick(c);R[t?4:2].push(amRow(c.name,say(c),[t?agPill(t):`<span class="pill a">${amTag(false,!!(c.sentSlotsAt&&c.offeredSlots?.length))}</span>`],t?4:2,at(c),skipB(c)))});
  W.sort((a,b)=>a.sentSlotsAt-b.sentSlotsAt).forEach(c=>R[2].push(amRow(c.name,chatLastTheirs((c.msgHist||[]).slice(-1)[0]?.text),[`<span class="pill">${c.offeredSlots?.length?'已傳時段 '+c.offeredSlots.map(slotL).join('、'):'已回覆 '+fmt(c.sentSlotsAt)}</span>`],0,at(c),skipB(c))));
  dl.forEach(c=>{if(!c.reject.replied&&!c.endSeen&&!skip?.has(c.id))R[3].push(amRow(c.name,say(c),[],3,at(c),backB(c)))});
  const KT={4:'同意時間',2:'待確認',3:'不接受電訪'},body=[4,2,3].filter(k=>R[k].length).map(k=>`<tr class="grp"><td colspan="3"><b>${KT[k]}（${R[k].length}）</b></td></tr>${R[k].join('')}`).join('');
  return `<section class="card" style="margin-bottom:16px">${top}${body?`<div class="tw"><table class="stack imt"><thead><tr><th>姓名</th><th>對方說</th><th></th></tr></thead><tbody>${body}</tbody></table></div>`:'<p class="small mute" style="margin:0">沒有要回的人。到 104「聯絡」頁點書籤，會自動讀取對話並由 AI 分類。</p>'}</section>`}

/* ---------- 實習生首頁（只留今日電訪與待辦） ---------- */

/* ---------- 排班：整段按鈕狀態 ---------- */
const mineBlk=(k,b)=>{const x=SHIFTS[b],a=(x[1]-9)*2,z=(x[2]-9)*2;for(let q=a;q<z;q++)if(!S.duty.some(o=>o.u===me.id&&o.d===k&&o.s===q&&!o.g===!isMsg()))return false;return true};
/* ---------- 不接受電訪：先看完整訊息，在視窗裡選原因並回覆；回覆過的不列 ---------- */
const declCats=()=>DECL_CAT.concat(['暫不考慮','已有工作／不轉職']);
