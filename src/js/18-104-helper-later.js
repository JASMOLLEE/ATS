/* ===== 104 訊息助手、暫緩聯絡 ===== */
let hlp={msg:'',name:'',res:null,busy:false,err:'',slots:[]};
const INTENT={agree:['願意電訪','gr'],pick:['已選時段','gr'],other_time:['想改時間','a'],later:['之後才能聯絡','a'],decline:['婉拒','r'],question:['有問題','a'],unclear:['無法判斷','a']};
function openSlots(sel){const now=Date.now(),t0=dayStart(now),out=[];
  for(let d=0;d<14;d++)for(let q=0;q<26;q++){const t=t0+d*D+9*H+q*H/2;if(t<now-5*60e3)continue;const L=dutyList(t);if(!L.length)continue;const bk=S.cands.filter(c=>c.callAppt&&!c.callAppt.done&&c.callAppt.at===t).length;if(bk>=L.length&&t!==sel)continue;out.push(t)}
  if(sel&&!out.includes(sel)&&!isNaN(sel)&&dutyList(sel).length){out.push(sel);out.sort((a,b)=>a-b)}
  return out}
function dayOpts(list,selDay){const days=[...new Set(list.map(dayStart))];return days.length?days.map(d=>`<option value="${d}" ${d===selDay?'selected':''}>${fmtD(d).slice(5)}（週${WK[wdOf(d)]}）</option>`).join(''):'<option value="">（近兩週沒有電話班登記上班）</option>'}
function timeOpts(day,list,sel){return list.filter(t=>dayStart(t)===+day).map(t=>`<option value="${toLocalInput(t)}" ${t===sel?'selected':''}>${fmt(t).slice(6)}｜${dutyList(t).map(UN).join('、')||'無人上班'}</option>`).join('')}
function slotPicker(sel){const list=openSlots(sel),d0=list.length?dayStart(sel&&list.includes(sel)?sel:list[0]):'';
  return `<span class="row" style="gap:8px"><select id="f-bd" style="flex:1">${dayOpts(list,d0)}</select><select name="t" id="f-bt" style="flex:1">${d0===''?'<option value="">—</option>':timeOpts(d0,list,sel)}</select></span>`}
function freeSlots(){const out=[],now=Date.now(),t0=dayStart(now);
  for(let d=0;d<8&&out.length<4;d++){const day=t0+d*D,cand=[];
    for(let q=0;q<26;q++){const t=day+9*H+q*30*60e3;if(t<=now+H)continue;const L=dutyList(t);const booked=S.cands.filter(c=>c.callAppt&&!c.callAppt.done&&c.callAppt.at===t).length;if(L.length>booked)cand.push(t)}
    if(!cand.length)continue;out.push(cand[0]);const late=cand.find(t=>t>=cand[0]+4*H);if(late&&out.length<4)out.push(late)}
  return out.slice(0,4).map(t=>({t,label:`${fmtD(t).slice(5)}（週${WK[wdOf(t)]}）${fmt(t).slice(6)}`}))}
function helperResult(r){const it=INTENT[r.intent]||INTENT.unclear;
  return `<div class="row"><span class="pill ${it[1]}">${it[0]}</span><span class="small mute">${esc(r.reason)}</span></div>
  ${r.needHuman?'<div class="banner" style="margin-top:10px"><b>這則 AI 沒有把握，請人工回覆。</b>可以直接在 104 回覆，或轉給負責的 實習生。</div>'
   :`<label style="margin-top:10px">罐頭回覆（可修改，再貼回 104）<textarea id="f-hr" rows="7">${esc(r.reply)}</textarea></label>
   <div class="acts"><button class="p" data-a="hlpcopy">複製回覆</button>${r.intent==='later'&&r.recontactDate?`<button data-a="hlplater">設為暫緩聯絡（${esc(r.recontactDate)}）</button>`:''}${r.intent==='pick'||r.intent==='agree'?'<a class="btn" href="#calls">到電訪行事曆登記預約</a>':''}</div>
   <div style="margin-top:12px"><b class="small">直接登記到電訪行事曆（暫定）</b><div class="acts" style="margin-top:6px">${freeSlots().map(s=>`<button class="s" data-a="hlpbook" data-t="${s.t}">${esc(s.label)}</button>`).join('')||'<span class="small mute">目前沒有可約時段</span>'}<a class="btn" href="#calls">其他時間…</a></div><p class="small mute" style="margin:6px 0 0">登記後狀態是「暫定」，需 實習生 追蹤對方在 104 是否同意，同意後再按「對方已確認」。</p></div>
   ${r.pickedSlot?`<p class="small mute" style="margin:6px 0 0">對方選的時段：${esc(r.pickedSlot)}。回覆後請到電訪行事曆登記。</p>`:''}`}`}
function helperPage(){return importPage()}
function recontactBar(c){if(c.stage==='reject')return '';
  if(c.recontact)return `<div class="banner" style="margin-top:10px"><b>暫緩聯絡：</b>預計 ${fmtD(c.recontact)} 再聯絡${c.recontactNote?'｜'+esc(c.recontactNote):''} <button class="s" data-a="rcset" data-id="${c.id}">改日期</button> <button class="s" data-a="rcdone" data-id="${c.id}">已聯絡，清除</button></div>`;
  return c.stage==='invite'?`<div class="row" style="margin-top:8px"><button class="s" data-a="rcset" data-id="${c.id}">設為暫緩聯絡（對方之後才能聯絡）</button></div>`:''}

