// Vercel 函式：/api/ai/status、/api/ai/fill、/api/ai/summary、/api/ai/reply
// 只需要在 Vercel 設定環境變數 ANTHROPIC_API_KEY（Claude Console 的金鑰）；金鑰不會進網頁。
const core=require('../../server/ai-core');
module.exports=async(req,res)=>{
  const a=req.query.action;
  const send=(c,o)=>{res.statusCode=c;res.setHeader('content-type','application/json; charset=utf-8');res.setHeader('cache-control','no-store');res.end(JSON.stringify(o))};
  try{
    if(a==='status')return send(200,{ok:true,provider:core.PROVIDER,model:core.CFG.model,configured:!!core.CFG.key});
    if(!await core.authed(req))return send(401,{error:'請先登入'});
    if(req.method!=='POST')return send(405,{error:'POST only'});
    const b=typeof req.body==='string'?JSON.parse(req.body||'{}'):(req.body||{});
    if(a==='fill'){if(!b.transcript||!Array.isArray(b.questions))return send(400,{error:'缺少 transcript 或 questions'});return send(200,await core.aiFill(b))}
    if(a==='summary'){if(!Array.isArray(b.answers))return send(400,{error:'缺少 answers'});return send(200,await core.aiSummary(b))}
    if(a==='reply'){if(!b.message)return send(400,{error:'缺少 message'});return send(200,await core.aiReply(b))}
    send(404,{error:'not found'});
  }catch(e){console.error(a,e.message);send(e.code>=400&&e.code<600?e.code:502,{error:e.message})}
};
