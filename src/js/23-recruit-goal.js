/* ---------- 招募目標方向、有意願待回覆 ---------- */
const goalBar=()=>S.goal?.text?`<div class="banner" style="margin-bottom:12px"><b>目前招募目標方向</b>（${esc(S.goal.by||'主管')}，${fmtD(S.goal.at)}）<br><span style="white-space:pre-line">${esc(S.goal.text)}</span></div>`:'';
const goalCard=()=>`<section class="card" style="margin-bottom:14px"><h2>目前招募目標方向</h2><p class="small mute" style="margin:4px 0 8px">會顯示給實習生（訊息班找人選、回訊息時參考）。</p><textarea id="f-goal" rows="3" placeholder="例：本月優先招土城、新莊門市，有零售或業務經驗者；北部優先">${esc(S.goal?.text||'')}</textarea><div class="acts"><button class="p" data-a="goalsave">儲存</button>${S.goal?.at?`<span class="small mute">上次更新：${esc(S.goal.by||'')} ${fmt(S.goal.at)}</span>`:''}</div></section>`;
function amMsg(c){const nm=c.name;if(c.callAppt)return `${nm} 您好，已為您預約 ${fmtD(c.callAppt.at).slice(5)}（週${WK[wdOf(c.callAppt.at)]}）${fmt(c.callAppt.at).slice(6)} 的電話訪談（約 15 分鐘），屆時特力屋招募團隊會來電。若時間不方便，請隨時告訴我們，謝謝！`;
  const sl=assignSlots(c,1).map(t=>({t,label:`${fmtD(t).slice(5)}（週${WK[wdOf(t)]}）${fmt(t).slice(6)}`}));
  return `${nm} 您好，感謝您的回覆！想與您進行約 15 分鐘的電話訪談，預計安排在以下時段：\n${sl.map((s,i)=>`${i+1}. ${s.label}`).join('\n')||'（請先到「排班」登記上班時段）'}\n請問以上時段有哪個不方便嗎？若都方便，我們會先安排第 1 個時段；若有不方便或想調整，也請告訴我們您方便的時間，謝謝！`}
const impDecl=s=>/暫不考慮|不考慮|祝您找人順利|謝謝您的邀約|婉拒|不用了|不需要|沒興趣|無意願|敬請見諒|已有工作|已找到|不接受|不太適合/.test(s||'')||(NEG.test(s||'')&&!TT(s));
const NEG=/不方便|沒辦法|無法|不行|不能|沒空|沒有空|不便|衝突/;
const TT=s=>/\d{1,2}\s*[:：]\s*\d{2}|\d{1,2}\s*點|\d{1,2}\/\d{1,2}|(週|星期|禮拜)[一二三四五六日天]|上午|下午|晚上|早上|中午|早班|午班|晚班|下班後|時段|時間/.test(s||'');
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
    const ys=yesP.join(' '),todL=/上午|早上|早班/.test(ys)?['上午',0,12]:/下午|午後/.test(ys)?['下午',12,17]:/晚上|晚班|下班後/.test(ys)?['晚上',17,24]:/中午/.test(ys)?['中午',11,14]:null;
    if(todL){const c4=cand.filter(x=>x.d.getHours()>=todL[1]&&x.d.getHours()<todL[2]);if(c4.length)cand=c4;else return {t:0,why:'目前排班沒有符合「'+todL[0]+'」的空檔，請手動安排'}}
    if((dated.length||tmP||todL)&&cand.length){pick=cand[0];why=todL?'對方表示偏好'+todL[0]+(dated.length?'與指定日期':'')+'，取最早可行的':'依對方提到的日期／時間'}}
  if(!pick){const ok=info.filter(x=>!bad.has(x.i));if(!ok.length)return {t:0,why:'對方表示提供的時段都不方便，需另約時間'};
    if(bad.size){pick=ok[0];why='排除對方說不方便的時段，取最早可行的'}
    else if(/都可以|都方便|皆可|皆方便|都OK|都ok|沒問題|沒有不方便|可以|好的|方便|OK|ok/.test(s)){pick=ok[0];why='對方表示沒有不方便，安排最早的時段'}}
  return pick?{t:pick.t,why}:null}
function allFree(){const out=[],now=Date.now(),t0=dayStart(now);for(let d=0;d<10;d++){const day=t0+d*D;for(let q=0;q<26;q++){const t=day+9*H+q*30*60e3;if(t<=now+H)continue;const L=dutyList(t);const booked=S.cands.filter(c=>c.callAppt&&!c.callAppt.done&&c.callAppt.at===t).length;if(L.length>booked)out.push(t)}}return out}
function amCard(c,wait){const body=wait?'':`<textarea data-am="${c.id}" id="f-am-${c.id}" rows="${c.callAppt?3:7}">${esc(hlp.am?.[c.id]??amMsg(c))}</textarea><div class="acts"><button data-a="amcopy" data-id="${c.id}">複製訊息</button><button class="p" data-a="amsent" data-id="${c.id}">已在 104 傳送</button></div>`;
  return `<div class="am"><div class="row" style="gap:8px"><b>${esc(c.name)}</b><span class="pill ${c.callAppt?'gr':'a'}">${c.callAppt?'已排 '+fmt(c.callAppt.at):wait?'已傳時段，待對方回覆':'待約時間'}</span><span class="small mute">${esc(c.job104||'')}</span></div>${body}</div>`}
function amWaitCard(c,free){const ts=free||c.offeredSlots||[],lr=c.lastReply,sg=lr?inferSlot(lr.text,ts):null,L=t=>fmtD(t).slice(5)+'（週'+WK[wdOf(t)]+'）'+fmt(t).slice(6),ok=sg&&sg.t;
  const dcl=!!(lr&&impDecl(lr.text)),acts=[];if(dcl)acts.push(`<button class="p" data-a="impfull" data-am="${c.id}">看完整訊息並回覆婉拒</button>`);else acts.push(`<button data-a="impfull" data-am="${c.id}">看完整訊息</button>`);if(dcl){}else if(ok)acts.push(`<button class="p" data-a="ambook" data-id="${c.id}" data-t="${sg.t}">登記電訪（暫定）</button>`);
  else acts.push(`<button class="p" data-a="amback" data-id="${c.id}">改傳可約時段訊息</button>`);
  acts.push(`<button data-a="amskip" data-id="${c.id}">不處理</button>`);
  return `<div class="am" style="padding:14px 0"><div class="row" style="gap:8px;flex-wrap:wrap;font-size:16px"><b>${esc(c.name)}</b>${free?'<span class="pill gr">對方已回覆時間</span>':'<span class="small mute">已傳 '+fmt(c.sentSlotsAt)+'</span>'}</div>
  ${free?'':`<div class="small mute" style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">傳給對方的時段：${ts.map(t=>`<span class="pill">${L(t)}</span>`).join('')||'—'}</div>`}
  ${lr?`<p style="margin:10px 0;padding:8px 12px;background:rgba(128,128,128,.12);border-radius:8px">對方回覆：${esc(lr.text)}</p>`:''}
  ${dcl?'<div class="banner" style="margin:6px 0"><b>對方看起來是婉拒</b>，請點「看完整訊息」確認，再傳禮貌回覆。</div>':ok?`<div class="banner" style="margin:6px 0"><b>安排在 ${L(sg.t)}</b>　<span class="small">${esc(sg.why)}</span></div>`:(lr?'<div class="banner" style="margin:6px 0">沒有合適的時段，請改傳可約時段或另約</div>':'')}
  <div class="acts" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">${acts.join('')}</div></div>`}
function amLists(hide){const act=S.cands.filter(c=>c.intent==='yes'&&c.stage==='invite'&&!c.amSkip),R=act.filter(c=>c.replyTime&&!c.callAppt&&!c.sentSlotsAt).sort((a,b)=>(a.lastReply?.at||0)-(b.lastReply?.at||0)),L=act.filter(c=>!(c.replyTime&&!c.callAppt&&!c.sentSlotsAt)).filter(c=>(!c.callAppt&&!c.sentSlotsAt)||(c.callAppt&&!c.sentConfirmAt)).sort((a,b)=>(a.firstReply||0)-(b.firstReply||0)),W=act.filter(c=>c.sentSlotsAt&&!c.callAppt).sort((a,b)=>a.sentSlotsAt-b.sentSlotsAt);
  const grp=k=>{const g=L.filter(c=>(c.respKind||'有意願')===k);return g.length?`<h3 style="margin:14px 0 0">${k}（${g.length}）</h3>${g.map(c=>amCard(c,false)).join('')}`:''};
  return `${hide||W.length||R.length?'':'<section class="card" style="margin-bottom:16px"><h2>104 一鍵帶入</h2><p class="small mute" style="margin:6px 0 0">到 104「聯絡」頁點書籤，系統會自動讀取符合職缺的對話，由 AI 分類，再回到這裡處理。</p></section>'}${R.length?`<section class="card" style="margin-bottom:16px"><h2>對方已回覆時間、待安排（${R.length}）</h2>${(()=>{const fr=allFree();return R.map(c=>amWaitCard(c,fr)).join('')})()}</section>`:''}
  ${W.length?`<section class="card" style="margin-bottom:16px"><h2>已傳時段、待對方回覆（${W.length}）</h2>${W.map(c=>amWaitCard(c)).join('')}</section>`:''}${declPanel()}`}

/* ---------- 實習生首頁（只留今日電訪與待辦） ---------- */

/* ---------- 排班：整段按鈕狀態 ---------- */
const mineBlk=(k,b)=>{const x=SHIFTS[b],a=(x[1]-9)*2,z=(x[2]-9)*2;for(let q=a;q<z;q++)if(!S.duty.some(o=>o.u===me.id&&o.d===k&&o.s===q&&!o.g===!isMsg()))return false;return true};
/* ---------- 不能電訪名單 ---------- */
function declPanel(){const L=S.cands.filter(c=>c.stage==='reject'&&c.reject&&c.reject.reason==='訊息婉拒').sort((a,b)=>(b.firstReply||0)-(a.firstReply||0));
  const cats=DECL_CAT.concat(['暫不考慮','已有工作／不轉職']);const tl={};L.forEach(c=>{const k=c.reject.cat||'未分類';tl[k]=(tl[k]||0)+1});
  const chips=Object.entries(tl).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<span class="pill">${esc(k)} ${n}</span>`).join(' ');
  if(!L.length)return '';
  return `<section class="card dcl" style="margin-bottom:16px"><div class="row"><h2>不能電訪名單（${L.length}）</h2><span class="small mute">傳邀約後對方婉拒的人，代表這類人不適合，可回頭調整找人條件</span></div>
  <div style="margin:8px 0;display:flex;gap:6px;flex-wrap:wrap">${chips}</div>
  <div style="overflow-x:auto"><table><thead><tr><th>姓名</th><th>對方怎麼說</th><th>原因分類</th><th>已禮貌回覆</th><th></th></tr></thead><tbody>${L.map(c=>`<tr><td><b>${esc(c.name)}</b></td><td class="small">${esc((c.reject.note||'').slice(0,60)||'—')}</td><td><select data-declcat="${c.id}"><option value="">（選擇）</option>${cats.map(k=>`<option ${c.reject.cat===k?'selected':''}>${esc(k)}</option>`).join('')}</select></td><td><button class="s" data-a="declrep" data-id="${c.id}">${c.reject.replied?'✓ 已回覆':'標記已回覆'}</button></td><td><button class="s" data-a="declundo" data-id="${c.id}">移回待聯繫</button></td></tr>`).join('')}</tbody></table></div></section>`}
