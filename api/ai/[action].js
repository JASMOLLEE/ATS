// 雲端 AI 端點（由 cloudflare/worker.js 呼叫）：/api/ai/status、/api/ai/fill、/api/ai/summary、/api/ai/reply、/api/ai/classify，以及 ai-core.js 的 EXTRA（card、record、interview、rejects、weekly）。履歷一律不收，見 resumeBlock
// 只需要在 Cloudflare 設定 Secret ANTHROPIC_API_KEY（Claude Console 的金鑰）；金鑰不會進網頁。
const core=require('../../server/ai-core');
module.exports=(req,res)=>core.als.run({in:0,out:0},()=>handle(req,res));
async function handle(req,res){
  const a=req.query.action;
  const send=(c,o)=>{res.statusCode=c;res.setHeader('content-type','application/json; charset=utf-8');res.setHeader('cache-control','no-store');res.end(JSON.stringify(o))};
  try{
    if(a==='status')return send(200,{ok:true,host:core.HOST,provider:core.PROVIDER,model:core.CFG.model,configured:!!core.CFG.key,stt:core.sttOn()});
    if(!await core.authed(req))return send(401,{error:'請先登入'});
    if(req.method!=='POST')return send(405,{error:'POST only'});
    if(a==='transcribe'){let buf=req.body;if(!Buffer.isBuffer(buf)){const ch=[];for await(const x of req)ch.push(x);buf=Buffer.concat(ch)}if(!buf.length)return send(400,{error:'沒有收到音檔'});return send(200,{text:await core.transcribe(buf)})}
    const b=typeof req.body==='string'?JSON.parse(req.body||'{}'):(req.body||{});
    {const z=core.resumeBlock(a,b);if(z)return send(403,{error:z})}
    if(a==='fill'){if(!b.transcript||!Array.isArray(b.questions))return send(400,{error:'缺少 transcript 或 questions'});{const o=await core.aiFill(b);await core.logUsage(req,a,true);return send(200,o)}}
    if(a==='summary'){if(!Array.isArray(b.answers))return send(400,{error:'缺少 answers'});{const o=await core.aiSummary(b);await core.logUsage(req,a,true);return send(200,o)}}
    if(a==='reply'){if(!b.message)return send(400,{error:'缺少 message'});{const o=await core.aiReply(b);await core.logUsage(req,a,true);return send(200,o)}}
    if(a==='classify'){if(!Array.isArray(b.items))return send(400,{error:'缺少 items'});{const o=await core.aiClassify(b);await core.logUsage(req,a,true);return send(200,o)}}
    const x=Object.hasOwn(core.EXTRA,a)&&core.EXTRA[a];if(x){const m=x.bad(b);if(m)return send(400,{error:m});const o=await x.fn(b);await core.logUsage(req,a,true);return send(200,o)}
    send(404,{error:'not found'});
  }catch(e){console.error(a,e.message);if(['fill','summary','reply','classify',...Object.keys(core.EXTRA)].includes(a))await core.logUsage(req,a,false);send(e.code>=400&&e.code<600?e.code:502,{error:e.message})}
}
