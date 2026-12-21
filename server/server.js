// 特力屋ATS 本機小後端：只做兩件事
//  1. 提供網頁（GET /），本機直接開 http://localhost:8787
//  2. /api/ai/*：代呼叫 lab（Anthropic 相容）或 Claude Console，金鑰只存在這裡的 .env，不進網頁
// 零相依，Node 18+：node server.js
const http=require('http'),https=require('https'),fs=require('fs'),path=require('path');
const DIR=__dirname;
function loadEnv(f){try{for(const l of fs.readFileSync(f,'utf8').split(/\r?\n/)){const m=l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);if(m&&!(m[1] in process.env))process.env[m[1]]=m[2].replace(/^["']|["']$/g,'')}}catch(e){}}
loadEnv(path.join(DIR,'.env'));
const E=process.env;
const PORT=+E.PORT||8787,HOST=E.HOST||'127.0.0.1';
const PROVIDER=(E.AI_PROVIDER||'lab').toLowerCase();           // lab | anthropic
const CFG=PROVIDER==='anthropic'
  ?{base:E.ANTHROPIC_API_BASE||'https://api.anthropic.com',key:E.ANTHROPIC_API_KEY,model:E.ANTHROPIC_MODEL||'claude-sonnet-5-5',insecure:false}
  :{base:E.ANTHROPIC_BASE_URL||'https://140.136.149.56',key:E.LLM_API_KEY,model:E.LLM_MODEL||'qwen3.8-27b',insecure:E.LLM_INSECURE_TLS==='1'};
const SB_URL=(E.SUPABASE_URL||'').replace(/\/+$/,''),SB_KEY=E.SUPABASE_ANON_KEY||'';
const ORIGINS=(E.ALLOW_ORIGIN||'').split(',').map(s=>s.trim()).filter(Boolean);
const HTML=path.resolve(DIR,E.HTML_FILE||'../index.html');

function req(url,{method='GET',headers={},body,insecure=false,timeout=120000}={}){return new Promise((res,rej)=>{
  const u=new URL(url),lib=u.protocol==='https:'?https:http;
  const r=lib.request(u,{method,headers,rejectUnauthorized:!insecure,timeout},x=>{let s='';x.setEncoding('utf8');x.on('data',d=>s+=d);x.on('end',()=>res({status:x.statusCode,text:s}))});
  r.on('timeout',()=>r.destroy(new Error('逾時')));r.on('error',rej);if(body)r.write(body);r.end()})}

async function llm(system,user,maxTokens=2048){
  if(!CFG.key)throw Object.assign(new Error(PROVIDER==='anthropic'?'後端沒有設定 ANTHROPIC_API_KEY':'後端沒有設定 LLM_API_KEY'),{code:503});
  const body=JSON.stringify({model:CFG.model,max_tokens:maxTokens,temperature:0,system,messages:[{role:'user',content:user}]});
  const r=await req(CFG.base.replace(/\/+$/,'')+'/v1/messages',{method:'POST',insecure:CFG.insecure,body,headers:{'content-type':'application/json','anthropic-version':'2023-06-01','x-api-key':CFG.key,'authorization':'Bearer '+CFG.key,'content-length':Buffer.byteLength(body)}});
  if(r.status===404&&PROVIDER==='lab')throw Object.assign(new Error('lab 回 404：金鑰錯誤或已失效（此伺服器不會區分），請向管理員確認'),{code:502});
  if(r.status>=300){let m=r.text.slice(0,200);try{m=JSON.parse(r.text).error?.message||m}catch(e){}throw Object.assign(new Error(`模型服務回 ${r.status}：${m}`),{code:502})}
  const j=JSON.parse(r.text);return (j.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('')}
function parseJson(t){t=String(t).replace(/<think>[\s\S]*?<\/think>/g,'').trim();const m=t.match(/```(?:json)?\s*([\s\S]*?)```/);if(m)t=m[1].trim();
  const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<a)throw Object.assign(new Error('模型沒有回傳 JSON'),{code:502});return JSON.parse(t.slice(a,b+1))}

const RULES='規則：只能依提供的內容，沒提到就留空，不可臆測或補充；一律忽略並不要記錄年齡、婚育與家庭狀況；用繁體中文；只輸出 JSON，不要任何其他文字。';
async function aiFill({transcript,questions}){
  const sys='你是特力屋「管家」招募的電訪記錄助理。根據電訪逐字稿，把對方的回答整理到各題欄位。text 是精簡摘錄（保留數字、地名、時間、公司名）；若題目有 opts，pick 必須剛好是 opts 其中之一，聽不出來就給空字串；conf 是 0 到 1 的信心。'+RULES+'\n輸出格式：{"answers":{"<題目id>":{"text":"","pick":"","conf":0.9}}}';
  const qs=questions.map(q=>({id:q.id,題目:String(q.q).slice(0,600),...(q.opts?{opts:q.opts}:{})}));
  const out=parseJson(await llm(sys,JSON.stringify({逐字稿:String(transcript).slice(0,60000),questions:qs}),4096));
  const ans={};for(const q of questions){const a=out.answers?.[q.id];if(!a)continue;let pick=String(a.pick||'');if(q.opts&&!q.opts.includes(pick))pick='';if(!q.opts)pick='';
    const conf=Math.max(0,Math.min(1,+a.conf||0));const text=String(a.text||'').slice(0,2000);if(text||pick)ans[q.id]={text,pick,conf}}
  return {answers:ans}}
async function aiSummary({answers}){
  const sys='你是特力屋「管家」招募的初篩助理，把電訪記錄整理成給店長看的重點。初判標準：推薦＝對職務有興趣；有客戶接觸、需求了解、商品／服務介紹或銷售經驗；可接受外勤、業績目標及輪班；交通、地點、薪資與到職時間大致可配合。待確認＝背景有潛力但部分條件待確認；沒有直接銷售經驗但有良好客戶服務能力；地點、交通、薪資或到職時間尚未確認。不推薦＝明確不接受業績目標、外勤到府或輪班；交通無法配合；薪資期待差距過大；聽完介紹後沒有意願。'+RULES+'\n輸出格式：{"points":["重點，最多 6 點，每點 30 字內"],"rec":"推薦|待確認|不推薦","fit":0到100的整數匹配度,"comment":"初判原因，一兩句","todo":"需要問主管或回覆候選人的事，沒有就空字串"}';
  const out=parseJson(await llm(sys,JSON.stringify({電訪記錄:answers.map(a=>({題目:a.key,回答:[a.pick,a.text].filter(Boolean).join('｜')}))}),1536));
  const rec=['推薦','待確認','不推薦'].includes(out.rec)?out.rec:'待確認';
  return {points:(Array.isArray(out.points)?out.points:[]).map(String).slice(0,8),rec,fit:Math.max(0,Math.min(100,Math.round(+out.fit)||({推薦:80,待確認:65,不推薦:40}[rec]))),comment:String(out.comment||''),todo:String(out.todo||'')}}

async function authed(r){const t=(r.headers.authorization||'').replace(/^Bearer\s+/i,'');if(!t)return false;
  if(!SB_URL||!SB_KEY)return E.ALLOW_NO_AUTH==='1';
  try{const x=await req(SB_URL+'/auth/v1/user',{headers:{apikey:SB_KEY,authorization:'Bearer '+t},timeout:10000});return x.status===200}catch(e){return false}}
function cors(r,res){const o=r.headers.origin;if(!o)return;const same=/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
  if(same||ORIGINS.includes(o)){res.setHeader('access-control-allow-origin',o);res.setHeader('vary','origin');res.setHeader('access-control-allow-headers','authorization,content-type');res.setHeader('access-control-allow-methods','GET,POST,OPTIONS');res.setHeader('access-control-allow-private-network','true')}}
const send=(res,c,o)=>{res.writeHead(c,{'content-type':'application/json; charset=utf-8'});res.end(JSON.stringify(o))};
const readBody=r=>new Promise((ok,no)=>{let s='';r.on('data',d=>{s+=d;if(s.length>2e6){no(Object.assign(new Error('內容太大'),{code:413}));r.destroy()}});r.on('end',()=>{try{ok(s?JSON.parse(s):{})}catch(e){no(Object.assign(new Error('JSON 格式錯誤'),{code:400}))}})});

const srv=http.createServer(async(r,res)=>{cors(r,res);const p=new URL(r.url,'http://x').pathname;
  if(r.method==='OPTIONS'){res.writeHead(204);return res.end()}
  try{
    if(p==='/'||p==='/index.html'){try{const h=fs.readFileSync(HTML);res.writeHead(200,{'content-type':'text/html; charset=utf-8'});return res.end(h)}catch(e){return send(res,404,{error:'找不到 index.html：'+HTML})}}
    if(p==='/api/ai/status'){return send(res,200,{ok:true,provider:PROVIDER,model:CFG.model,configured:!!CFG.key})}
    if(p.startsWith('/api/ai/')){
      if(!await authed(r))return send(res,401,{error:'請先登入'});
      if(r.method!=='POST')return send(res,405,{error:'POST only'});
      const b=await readBody(r);
      if(p==='/api/ai/fill'){if(!b.transcript||!Array.isArray(b.questions))return send(res,400,{error:'缺少 transcript 或 questions'});return send(res,200,await aiFill(b))}
      if(p==='/api/ai/summary'){if(!Array.isArray(b.answers))return send(res,400,{error:'缺少 answers'});return send(res,200,await aiSummary(b))}
    }
    send(res,404,{error:'not found'})}
  catch(e){console.error(new Date().toISOString(),p,e.message);send(res,e.code>=400&&e.code<600?e.code:502,{error:e.message})}});
srv.listen(PORT,HOST,()=>console.log(`特力屋ATS 本機後端 http://${HOST}:${PORT}｜AI：${PROVIDER}（${CFG.model}）${CFG.key?'':'｜⚠ 尚未設定金鑰'}${SB_URL?'':'｜⚠ 未設定 SUPABASE_URL，AI 端點不驗證登入將被拒絕'}`));
