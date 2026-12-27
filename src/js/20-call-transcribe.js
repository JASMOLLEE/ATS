/* ===== 通話錄音 → 逐字稿（後端 /api/ai/transcribe）→ AI 填答 ===== */
async function aiRaw(path,bytes){const {data}=await sb.auth.getSession();const tok=data.session?.access_token;if(!tok)throw new Error('登入已過期，請重新登入');
  const r=await fetch(AI_URL+path,{method:'POST',headers:{'content-type':'application/octet-stream',authorization:'Bearer '+tok},body:bytes});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||('後端回 '+r.status));return j}
function wavOf(seg,sr){const n=seg.length,v=new DataView(new ArrayBuffer(44+n*2)),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++){const x=Math.max(-1,Math.min(1,seg[i]));v.setInt16(44+i*2,x<0?x*0x8000:x*0x7fff,true)}return new Uint8Array(v.buffer)}
async function wavChunks(file,sec){const AC=window.AudioContext||window.webkitAudioContext,ctx=new AC(),buf=await ctx.decodeAudioData(await file.arrayBuffer());ctx.close();
  const sr=16000,oc=new OfflineAudioContext(1,Math.max(1,Math.ceil(buf.duration*sr)),sr),src=oc.createBufferSource();src.buffer=buf;src.connect(oc.destination);src.start();
  const d=(await oc.startRendering()).getChannelData(0),per=sr*sec,out=[];for(let o=0;o<d.length;o+=per)out.push(wavOf(d.subarray(o,Math.min(d.length,o+per)),sr));return out}
async function sttRun(cid,file){const k=byId(cid);if(!k)return;
  try{toast('解碼錄音中…');const parts=await wavChunks(file,75);let text='';
    for(let i=0;i<parts.length;i++){toast(`轉逐字稿 ${i+1}／${parts.length}…`);const r=await aiRaw('/api/ai/transcribe',parts[i]);text+=(text?'\n':'')+(r.text||'')}
    if(!text.trim())return toast('沒有辨識到內容，請確認錄音');
    const ta=document.getElementById('f-tr');if(ta){ta.value=text;toast('逐字稿完成，AI 填答中…');const bt=document.querySelector('[data-a=aifill]');if(bt)bt.click()}else toast('逐字稿完成，但 AI 填答區未開啟')}
  catch(e){toast('錄音轉文字失敗：'+e.message)}}

async function sendMgr(c,answers,note){genSummary(c);
  const j={...(c.call.judge||{})};j.comment=(j.comment||'').trim();if(j.rec){c.summary.rec=j.rec;c.summary.fit={'推薦':80,'待確認':65,'不推薦':40}[j.rec]}if(j.comment)c.summary.comment=j.comment;/* 電話班選的初判優先於 AI */
  if(c.callAppt&&!c.callAppt.done){c.callAppt.done=true;c.callAppt.doneAt=Date.now()}
  c.review={state:'pending',sentAt:Date.now(),note:note||''};c.status='待主管審核';log(c,'確認送出給主管'+(note?'：'+note:''));save();render();toast('已送出，圖卡已產生');
  if(aiInfo.ok&&aiInfo.configured){let er='';try{const r=await aiCall('/api/ai/summary',{answers});const k=byId(c.id);k.summary=Object.assign({},k.summary,{points:r.points,pros:r.pros||[],cons:r.cons||[],fit:r.fit,fitAI:r.fit,rec:j.rec||r.rec,comment:j.comment||(j.rec&&j.rec!==r.rec?'':r.comment||''),todo:r.todo,recHR:j.rec||'',recAI:r.rec||'',cmtAI:r.comment||'',at:Date.now()});log(k,`AI 整理摘要（${j.rec?`AI 建議${r.rec}，初判依電話班選的「${j.rec}」`:r.rec}）`,'AI');save();render()}catch(e){er=e.message}
    /* 摘要、電訪紀錄、圖卡各做各的，一個失敗不影響其他 */
    try{if(byId(c.id)?.call.tr&&!recOf(byId(c.id)))await recRun(c.id)}catch(e){er=e.message}
    try{if(byId(c.id)&&!byId(c.id).kc?.pros)await kcAI(c.id)}catch(e){er=e.message}
    render();toast(er?'AI 有一部分沒整理成功：'+er:'AI 已整理好給主管')}}

