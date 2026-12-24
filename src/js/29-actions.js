/* ---------- actions ---------- */
const dutyBusy=(u,d,q)=>S.cands.filter(k=>k.callAppt&&!k.callAppt.done&&k.callAppt.hr===u&&k.stage!=='reject'&&dkey(k.callAppt.at)===d&&slotIdx(k.callAppt.at)===q);
let phoneSel=null;const cur=()=>{const h=location.hash.slice(1);return h.startsWith('cand-')?byId(h.slice(5)):h.startsWith('phone-')?byId(h.slice(6)):h==='phone'?byId(phoneSel):null};
const autoReview=c=>{if(!c.review){c.review={state:'pending',sentAt:Date.now(),note:''};c.status='待主管審核';log(c,'電訪完成，自動送主管審核')}};
const resumeUrl=c=>c.resume||c.callAppt?.info?.file||c.chatUrl||'';
const resumeLink=c=>{const u=resumeUrl(c);return u&&/^https?:\/\//i.test(u)?`<a class="pill a" href="${esc(u)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${c.resume||c.callAppt?.info?.file?'看履歷':'看 104 對話'}</a>`:`<span class="small mute">未附履歷連結</span> <button class="s" data-a="resumeadd" data-id="${c.id}">補上</button>`};
const chatBox=c=>{const h=(c.msgHist||[]).slice(-1)[0];if(!h&&!c.chatUrl&&!c.resumeText)return '';return `<details style="margin-top:8px"><summary class="small"><b>104 對話</b>${h?'（'+fmt(h.at)+' 帶入）':''}</summary>${h?`<div style="white-space:pre-wrap;max-height:260px;overflow:auto;background:#faf7f2;border-radius:8px;padding:8px 12px;margin-top:6px" class="small">${esc(h.text)}</div>`:'<p class="small mute">尚未帶入對話內容，請用 104 一鍵帶入。</p>'}</details>${c.resumeText?`<details style="margin-top:6px"><summary class="small"><b>履歷內容</b>（帶入時留存）</summary><div style="white-space:pre-wrap;max-height:260px;overflow:auto;background:#faf7f2;border-radius:8px;padding:8px 12px;margin-top:6px" class="small">${esc(c.resumeText)}</div></details>`:''}`};
const val=id=>document.getElementById(id)?.value??'';
function genSummary(c){const qs=script(c),A=c.call.answers;const pts=qs.map(q=>{const a=A[q.id];const v=a&&[a.pick,a.text].filter(Boolean).join('｜');return v?`${q.key}：${v.replace(/\n+/g,' ')}`:''}).filter(Boolean);
  const keep=c.summary;const rec=keep?.rec||'待確認';const fit=keep?.fit??({'推薦':80,'待確認':65,'不推薦':40}[rec]);
  c.summary={points:pts,fit,rec,comment:keep?.comment||'',todo:keep?.todo||'',at:Date.now()};if(c.callAppt&&!c.callAppt.done){c.callAppt.done=true;c.callAppt.doneAt=Date.now()}autoReview(c);log(c,`整理通話記錄成重點摘要（${pts.length} 題）`)}
function readAnswers(c){document.querySelectorAll('[data-ans]').forEach(t=>{const q=t.dataset.ans;const a=c.call.answers[q]||(c.call.answers[q]={text:'',pick:''});a.text=t.value});document.querySelectorAll('[data-pick]').forEach(t=>{const q=t.dataset.pick;const a=c.call.answers[q]||(c.call.answers[q]={text:'',pick:''});a.pick=t.value})}
function csv(){const L=filtered();const cols=['姓名','階段','狀態','職缺類型','TA 族群','來源','電話','負責人','班別','匹配度','初判','面談門市','面試時間','聯繫日期'];
  const q=v=>`"${String(v??'').replace(/"/g,'""')}"`;
  return '\ufeff'+[cols,...L.map(c=>[c.name,SL[c.stage],c.status,c.jobType,c.ta,c.source,c.phone,UN(c.owner),chName(c),c.summary?fitOf(c):'',c.summary?.rec??'',c.interview?.store||'',c.interview?.at?fmt(c.interview.at):'',fmtD(c.contactAt)])].map(r=>r.map(q).join(',')).join('\r\n')}
async function exportCsv(){return saveText(`特力屋ATS_候選人_${toLocalDate(Date.now())}.csv`,csv())}
async function saveText(name,data){
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();a.remove();toast('已匯出 '+name)}catch(e){toast('匯出失敗')}}
function bulkVoice(files){const L=S.cands.filter(c=>c.stage==='phone'&&!(c.review&&c.review.state!=='followup'));let ok=0;const miss=[];
  [...files].forEach(f=>{const c=L.find(x=>f.name.includes(x.name));if(!c){miss.push(f.name);return}c.call.rec=f.name;log(c,'對應錄音檔 '+f.name);ok++});
  save();render();toast(`已對應 ${ok} 個錄音檔${miss.length?`；${miss.length} 個找不到對象：${miss.join('、')}`:''}`)}
function readSummary(c){const s=c.summary;s.points=val('f-pts').split('\n').map(x=>x.trim()).filter(Boolean);s.fit=+val('f-fit');s.rec=val('f-rec');s.comment=val('f-cmt');s.todo=val('f-todo');if(c.review?.state==='followup')c.review.reply=val('f-reply')}
function sched(c,t,store){if(!t)return toast('請選擇面試時間');const clash=S.cands.find(o=>o!==c&&o.interview?.at&&o.stage!=='reject'&&Math.abs(o.interview.at-t)<H);
  if(clash){toast(`時段衝突：${clash.name} 已排 ${fmt(clash.interview.at)}`);return false}
  const old=c.interview?.at;c.interview={at:t,store:store||c.interview?.store||''};c.status='已排面試';log(c,(old?'面試改期 ':'排定面試 ')+fmt(t)+(c.interview.store?'｜'+c.interview.store:''));return true}
const ACT_PARTS=[];
