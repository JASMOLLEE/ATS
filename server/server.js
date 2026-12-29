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
const {PROVIDER,CFG,aiFill,aiSummary,aiReply,aiClassify,EXTRA,resumeBlock,authed,transcribe,sttOn}=require('./ai-core');
const SB_URL=(E.SUPABASE_URL||'');
const ORIGINS=(E.ALLOW_ORIGIN||'').split(',').map(s=>s.trim()).filter(Boolean);
const HTML=path.resolve(DIR,E.HTML_FILE||'../index.html');

function cors(r,res){const o=r.headers.origin;if(!o)return;const same=/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
  if(same||ORIGINS.includes(o)){res.setHeader('access-control-allow-origin',o);res.setHeader('vary','origin');res.setHeader('access-control-allow-headers','authorization,content-type');res.setHeader('access-control-allow-methods','GET,POST,OPTIONS');res.setHeader('access-control-allow-private-network','true')}}
const send=(res,c,o)=>{res.writeHead(c,{'content-type':'application/json; charset=utf-8'});res.end(JSON.stringify(o))};
const readBody=r=>new Promise((ok,no)=>{let s='';r.on('data',d=>{s+=d;if(s.length>2e6){no(Object.assign(new Error('內容太大'),{code:413}));r.destroy()}});r.on('end',()=>{try{ok(s?JSON.parse(s):{})}catch(e){no(Object.assign(new Error('JSON 格式錯誤'),{code:400}))}})});

const srv=http.createServer(async(r,res)=>{cors(r,res);const p=new URL(r.url,'http://x').pathname;
  if(r.method==='OPTIONS'){res.writeHead(204);return res.end()}
  try{
    if(p==='/'||p==='/index.html'){try{const h=fs.readFileSync(HTML);res.writeHead(200,{'content-type':'text/html; charset=utf-8'});return res.end(h)}catch(e){return send(res,404,{error:'找不到 index.html：'+HTML})}}
    if(p==='/api/ai/status'){return send(res,200,{ok:true,provider:PROVIDER,model:CFG.model,configured:!!CFG.key,stt:sttOn()})}
    if(p.startsWith('/api/ai/')){
      if(!await authed(r))return send(res,401,{error:'請先登入'});
      if(r.method!=='POST')return send(res,405,{error:'POST only'});
      if(p==='/api/ai/transcribe'){const ch=[];let n=0;for await(const x of r){n+=x.length;if(n>5e6)return send(res,413,{error:'音檔片段太大'});ch.push(x)}const buf=Buffer.concat(ch);if(!buf.length)return send(res,400,{error:'沒有收到音檔'});return send(res,200,{text:await transcribe(buf)})}
      const b=await readBody(r);{const z=resumeBlock(p.slice(8),b);if(z)return send(res,403,{error:z})}
      if(p==='/api/ai/fill'){if(!b.transcript||!Array.isArray(b.questions))return send(res,400,{error:'缺少 transcript 或 questions'});return send(res,200,await aiFill(b))}
      if(p==='/api/ai/reply'){if(!b.message)return send(res,400,{error:'缺少 message'});return send(res,200,await aiReply(b))}
      if(p==='/api/ai/classify'){if(!Array.isArray(b.items))return send(res,400,{error:'缺少 items'});return send(res,200,await aiClassify(b))}
      if(p==='/api/ai/summary'){if(!Array.isArray(b.answers))return send(res,400,{error:'缺少 answers'});return send(res,200,await aiSummary(b))}
      const k=p.slice(8),x=Object.hasOwn(EXTRA,k)&&EXTRA[k];if(x){const m=x.bad(b);return m?send(res,400,{error:m}):send(res,200,await x.fn(b))}
    }
    send(res,404,{error:'not found'})}
  catch(e){console.error(new Date().toISOString(),p,e.message);send(res,e.code>=400&&e.code<600?e.code:502,{error:e.message})}});
srv.listen(PORT,HOST,()=>console.log(`特力屋ATS 本機後端 http://${HOST}:${PORT}｜AI：${PROVIDER}（${CFG.model}）${CFG.key?'':'｜⚠ 尚未設定金鑰'}${SB_URL?'':'｜⚠ 未設定 SUPABASE_URL，AI 端點不驗證登入將被拒絕'}`));
