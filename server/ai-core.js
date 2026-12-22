// AI 共用核心：本機後端（server.js）與 Vercel 函式（api/ai/[action].js）共用。金鑰只從環境變數讀。
const https=require('https'),http=require('http');
const {AsyncLocalStorage}=require('async_hooks');const als=new AsyncLocalStorage();
const E=process.env;
const ON_VERCEL=!!E.VERCEL;
const PROVIDER=(E.AI_PROVIDER||(ON_VERCEL?'anthropic':'lab')).toLowerCase();
const CFG=PROVIDER==='anthropic'
  ?{base:E.ANTHROPIC_API_BASE||'https://api.anthropic.com',key:E.ANTHROPIC_API_KEY,model:E.ANTHROPIC_MODEL||'claude-haiku-5-5',insecure:false}
  :{base:E.ANTHROPIC_BASE_URL||'https://140.136.149.56',key:E.LLM_API_KEY,model:E.LLM_MODEL||'qwen3.8-27b',insecure:E.LLM_INSECURE_TLS==='1'};
const SB_URL=(E.SUPABASE_URL||(ON_VERCEL?'https://cvgsdmljfytzywkogxxi.supabase.co':'')).replace(/\/+$/,''),SB_KEY=E.SUPABASE_ANON_KEY||(ON_VERCEL?'sb_publishable_GSB6d1t23ZY_ijBbN09Qbw_-ASj5uKc':'');

function req(url,{method='GET',headers={},body,insecure=false,timeout=ON_VERCEL?25000:120000}={}){return new Promise((res,rej)=>{
  const u=new URL(url),lib=u.protocol==='https:'?https:http;
  const r=lib.request(u,{method,headers,rejectUnauthorized:!insecure,timeout},x=>{let s='';x.setEncoding('utf8');x.on('data',d=>s+=d);x.on('end',()=>res({status:x.statusCode,text:s}))});
  r.on('timeout',()=>r.destroy(new Error('逾時')));r.on('error',rej);if(body)r.write(body);r.end()})}

async function llm(system,user,maxTokens=2048){
  let last;for(let i=0;i<3;i++){try{return await llm1(system,user,maxTokens)}catch(e){last=e;const retry=e.retry||/逾時|ECONNRESET|socket hang up|ETIMEDOUT|EAI_AGAIN/.test(e.message);if(!retry||i===2)throw e;await new Promise(r=>setTimeout(r,800*(i+1)))}}throw last}
async function llm1(system,user,maxTokens=2048){
  if(!CFG.key)throw Object.assign(new Error(PROVIDER==='anthropic'?'後端沒有設定 ANTHROPIC_API_KEY':'後端沒有設定 LLM_API_KEY'),{code:503});
  const body=JSON.stringify({model:CFG.model,max_tokens:maxTokens,system,messages:[{role:'user',content:user}]});
  const r=await req(CFG.base.replace(/\/+$/,'')+'/v1/messages',{method:'POST',insecure:CFG.insecure,body,headers:{'content-type':'application/json','anthropic-version':'2023-06-01','x-api-key':CFG.key,'authorization':'Bearer '+CFG.key,'content-length':Buffer.byteLength(body)}});
  if(r.status===404&&PROVIDER==='lab')throw Object.assign(new Error('lab 回 404：金鑰錯誤或已失效（此伺服器不會區分），請向管理員確認'),{code:502});
  if(r.status>=300){let m=r.text.slice(0,200);try{m=JSON.parse(r.text).error?.message||m}catch(e){}throw Object.assign(new Error(`模型服務回 ${r.status}：${m}`),{code:502,retry:r.status===429||r.status>=500})}
  const j=JSON.parse(r.text);{const u=als.getStore();if(u&&j.usage){u.in+=j.usage.input_tokens||0;u.out+=j.usage.output_tokens||0}}return (j.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('')}
async function llmJson(sys,user,max){let last;for(let i=0;i<2;i++){try{return parseJson(await llm(sys,user,max))}catch(e){last=e;if(!(e instanceof SyntaxError)&&e.message!=='模型沒有回傳 JSON')throw e}}throw Object.assign(new Error('AI 回傳格式不正確，請再按一次'),{code:502})}
function parseJson(t){t=String(t).replace(/<think>[\s\S]*?<\/think>/g,'').trim();const m=t.match(/```(?:json)?\s*([\s\S]*?)```/);if(m)t=m[1].trim();
  const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<a)throw Object.assign(new Error('模型沒有回傳 JSON'),{code:502});const j=t.slice(a,b+1);try{return JSON.parse(j)}catch(e){const k=j.lastIndexOf('},');if(k>0){try{return JSON.parse(j.slice(0,k+1)+']}')}catch(_){}}throw e}}

const RULES='規則：只能依提供的內容，沒提到就留空，不可臆測或補充；一律忽略並不要記錄年齡、婚育與家庭狀況；用繁體中文；只輸出 JSON，不要任何其他文字。';
async function aiFill({transcript,questions}){
  const sys='你是特力屋「管家」招募的電訪記錄助理。根據電訪逐字稿，把對方的回答整理到各題欄位。text 是精簡摘錄（保留數字、地名、時間、公司名）；若題目有 opts，pick 必須剛好是 opts 其中之一，聽不出來就給空字串；conf 是 0 到 1 的信心。'+RULES+'\n輸出格式：{"answers":{"<題目id>":{"text":"","pick":"","conf":0.9}}}';
  const qs=questions.map(q=>({id:q.id,題目:String(q.q).slice(0,600),...(q.opts?{opts:q.opts}:{})}));
  const out=(await llmJson(sys,JSON.stringify({逐字稿:String(transcript).slice(0,60000),questions:qs}),4096));
  const ans={};for(const q of questions){const a=out.answers?.[q.id];if(!a)continue;let pick=String(a.pick||'');if(q.opts&&!q.opts.includes(pick))pick='';if(!q.opts)pick='';
    const conf=Math.max(0,Math.min(1,+a.conf||0));const text=String(a.text||'').slice(0,2000);if(text||pick)ans[q.id]={text,pick,conf}}
  return {answers:ans}}
async function aiSummary({answers}){
  const sys='你是特力屋「管家」招募的初篩助理，把電訪記錄整理成給店長看的重點。初判標準：推薦＝對職務有興趣；有客戶接觸、需求了解、商品／服務介紹或銷售經驗；可接受外勤、業績目標及輪班；交通、地點、薪資與到職時間大致可配合。待確認＝背景有潛力但部分條件待確認；沒有直接銷售經驗但有良好客戶服務能力；地點、交通、薪資或到職時間尚未確認。不推薦＝明確不接受業績目標、外勤到府或輪班；交通無法配合；薪資期待差距過大；聽完介紹後沒有意願。'+RULES+'\n輸出格式：{"points":["重點，最多 6 點，每點 30 字內"],"rec":"推薦|待確認|不推薦","fit":0到100的整數匹配度,"pros":["候選人的優點，最多 4 點，每點 20 字內，只寫對話裡有根據的"],"cons":["缺點或顧慮，最多 4 點，每點 20 字內"],"comment":"初判原因，一兩句","todo":"需要問主管或回覆候選人的事，沒有就空字串"}';
  const out=(await llmJson(sys,JSON.stringify({電訪記錄:answers.map(a=>({題目:a.key,回答:[a.pick,a.text].filter(Boolean).join('｜')}))}),1536));
  const rec=['推薦','待確認','不推薦'].includes(out.rec)?out.rec:'待確認';
  return {points:(Array.isArray(out.points)?out.points:[]).map(String).slice(0,8),rec,fit:Math.max(0,Math.min(100,Math.round(+out.fit)||({推薦:80,待確認:65,不推薦:40}[rec]))),pros:(Array.isArray(out.pros)?out.pros:[]).map(String).slice(0,4),cons:(Array.isArray(out.cons)?out.cons:[]).map(String).slice(0,4),comment:String(out.comment||''),todo:String(out.todo||'')}}


async function aiReply({message,slots,name}){
  const sys='你是特力屋「管家」招募的訊息班助理。訊息來自 104 上的應徵者，要先判斷對方的意思，再寫一則可以直接貼回 104 的罐頭回覆。intent 只能是：agree（願意電訪、尚未指定時間）、pick（指定了時間，且符合提供的時段）、other_time（想約的時間不在提供的時段）、later（暫時不能聯絡，之後才方便，例如過年後）、decline（不考慮或婉拒）、question（有問題要問）、unclear（無法判斷）。'
   +'回覆規則：語氣親切簡短；agree 時列出提供的時段請對方選一個；pick 時確認該時段並說會準時來電；later 時表示會在對方說的時間再聯絡；decline 時簡短感謝；question 或 unclear 或 other_time 時 needHuman 設 true、reply 留空。只能使用提供的時段，不可自己編時間或承諾薪資、福利。pickedSlot 必須是提供時段的 label 其中之一，否則留空。later 時 recontactDate 填 YYYY-MM-DD（無法確定就留空並 needHuman 設 true）。'+RULES
   +'輸出格式：{"intent":"","reply":"","pickedSlot":"","recontactDate":"","needHuman":false,"reason":"一句話說明判斷依據"}';
  const labels=(slots||[]).map(s=>String(s.label));
  const out=(await llmJson(sys,JSON.stringify({今天:new Date().toISOString().slice(0,10),應徵者:String(name||'').slice(0,40),應徵者訊息:String(message).slice(0,4000),可約時段:labels}),1024));
  const intent=['agree','pick','other_time','later','decline','question','unclear'].includes(out.intent)?out.intent:'unclear';
  let picked=String(out.pickedSlot||'');if(!labels.includes(picked))picked='';
  let rd=String(out.recontactDate||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(rd))rd='';
  let human=!!out.needHuman||['other_time','question','unclear'].includes(intent)||(intent==='later'&&!rd)||(intent==='pick'&&!picked);
  return {intent,reply:human?'':String(out.reply||'').slice(0,1200),pickedSlot:picked,recontactDate:rd,needHuman:human,reason:String(out.reason||'').slice(0,300)}}
async function aiClassify({items}){
  const sys='你是特力屋「管家」招募的訊息班助理。每筆資料是 104 上一位應徵者與我們的整段聯絡訊息（最新在前或在後皆可）。請判斷目前狀況 cat，只能是：'
   +'2＝待給時段：對方願意／可以電訪（可能附上方便的時段偏好），或是只有我方提出電訪邀請／時間、對方尚未回覆確認，都還沒敲定；3＝對方回覆不能電訪、無意願或暫時不方便；4＝雙方已敲定具體日期與時間（對方選了我們提供的時段或明確確認）。cat 只能是 2、3、4，不要用 1。判斷以「對方最後一則」為準：若對方沒有同意電訪，而是客套收尾（如「謝謝您的邀約，祝您找人順利」「目前暫不考慮」）、說明薪資期待或條件不符、已有工作、不轉職，一律是 3，不要因為對話裡出現我方的時段就判 2。'
   +'prefer：cat 2 時用一句話摘要對方的時間偏好（例：平日晚上、週三下午），沒有就留空。agreed：cat 4 時填對方確認的時間原文，否則留空。'
   +'reply：只有 cat 3 才寫，一則可直接貼回 104 的禮貌回覆（80 字內、親切、感謝、保留之後有機會再聯絡，不要承諾薪資福利），其他留空。reason：一句話說明判斷依據。human：對方若提出需要人工個別回答的問題（薪資、福利、地點、職務細節、其他特殊狀況），設 true，humanNote 用一句話寫出對方問了什麼；一般的約時間、婉拒不用設。'+RULES
   +'ta：依對話判斷應徵者最像哪個族群，只能填 1 門市服務／2 業務／3 居家產業／4 重返職場／5 修繕愛好者／6 應屆生／其他，看不出來填空字串。bg：一句話（30 字內）背景，例：前家電賣場銷售 3 年、目前待業；對話沒提就留空，不要編造。'
   +'輸出格式：{"items":[{"i":0,"cat":1,"ta":"","bg":"","reason":"","human":false,"humanNote":"","prefer":"","agreed":"","reply":""}]}，i 要對應輸入的 i。';
  const list=(items||[]).slice(0,40).map(x=>({i:x.i,姓名:String(x.name||'').slice(0,30),進度:String(x.progress||'').slice(0,20),聯絡訊息:String(x.text||'').slice(0,3500)}));
  const out=await llmJson(sys,JSON.stringify({今天:new Date().toISOString().slice(0,10),應徵者:list}),Math.min(8000,400*list.length+400));
  const r=(Array.isArray(out.items)?out.items:[]).map(x=>({i:+x.i,cat:[2,3,4].includes(+x.cat)?+x.cat:(+x.cat===1?2:0),reason:String(x.reason||'').slice(0,200),prefer:String(x.prefer||'').slice(0,60),agreed:String(x.agreed||'').slice(0,60),human:!!x.human,humanNote:String(x.humanNote||'').slice(0,120),reply:+x.cat===3?String(x.reply||'').slice(0,600):'',ta:String(x.ta||'').slice(0,12),bg:String(x.bg||'').slice(0,60)}));
  return {items:r}}
async function authed(r){const t=(r.headers.authorization||'').replace(/^Bearer\s+/i,'');if(!t)return false;
  if(!SB_URL||!SB_KEY)return E.ALLOW_NO_AUTH==='1';
  try{const x=await req(SB_URL+'/auth/v1/user',{headers:{apikey:SB_KEY,authorization:'Bearer '+t},timeout:10000});return x.status===200}catch(e){return false}}

const STT_KEY=()=>E.STT_API_KEY||E.OPENAI_API_KEY||'';
async function transcribe(buf){const key=STT_KEY();if(!key)throw Object.assign(new Error('後端沒有設定語音轉文字金鑰（STT_API_KEY 或 OPENAI_API_KEY）'),{code:503});
  const base=(E.STT_API_BASE||'https://api.openai.com').replace(/\/+$/,''),fd=new FormData();
  fd.append('file',new Blob([buf],{type:'audio/wav'}),'a.wav');fd.append('model',E.STT_MODEL||'whisper-1');fd.append('language','zh');fd.append('prompt','特力屋管家招募電訪，繁體中文。');
  const r=await fetch(base+'/v1/audio/transcriptions',{method:'POST',headers:{authorization:'Bearer '+key},body:fd});const j=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(new Error((j.error&&j.error.message)||('語音轉文字回 '+r.status)),{code:502});return j.text||''}
async function logUsage(r,action,ok){try{const u=als.getStore()||{in:0,out:0},t=(r.headers.authorization||'').replace(/^Bearer\s+/i,'');if(!t||!SB_URL||typeof fetch!=='function')return;
  await fetch(SB_URL+'/rest/v1/ai_usage',{method:'POST',headers:{apikey:SB_KEY,authorization:'Bearer '+t,'content-type':'application/json',prefer:'return=minimal'},body:JSON.stringify({action,model:CFG.model,in_tokens:u.in,out_tokens:u.out,ok})})}catch(e){}}
module.exports={als,logUsage,PROVIDER,CFG,aiFill,aiSummary,aiReply,aiClassify,authed,llm,transcribe,sttOn:()=>!!STT_KEY()};
