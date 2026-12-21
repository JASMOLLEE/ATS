// 104 側邊欄擴充功能的後端：把擴充功能的 5 個動作轉成對 Supabase 的操作。
// 身分＝HR 自己的帳號（名字＋通關碼），所有寫入都受資料庫的權限規則限制；不需要任何 104 帳密。
const SB=(process.env.SUPABASE_URL||'https://cvgsdmljfytzywkogxxi.supabase.co').replace(/\/+$/,'');
const KEY=process.env.SUPABASE_ANON_KEY||'sb_publishable_GSB6d1t23ZY_ijBbN09Qbw_-ASj5uKc';
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const unb64=s=>JSON.parse(Buffer.from(String(s),'base64url').toString());
const ROLE={hr:'HR',mgr:'管理員',dir:'總監'};
class Fail extends Error{}
async function sb(path,{method='GET',tok,body,headers={}}={}){
  const r=await fetch(SB+path,{method,headers:{apikey:KEY,'content-type':'application/json',...(tok?{authorization:'Bearer '+tok}:{}),...headers},body:body===undefined?undefined:JSON.stringify(body)});
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){j=t}return {status:r.status,json:j}}
const pack=(s,p)=>b64({a:s.access_token,r:s.refresh_token,e:Date.now()+(s.expires_in||3600)*1000,n:p.name,u:s.user?.id||p.u,ro:p.role});
async function session(token){
  let s;try{s=unb64(token)}catch(e){throw new Fail('登入已失效，請重新登入')}
  if(!s.a)throw new Fail('登入已失效，請重新登入');
  if(Date.now()<s.e-60000)return {s,newToken:null};
  const r=await sb('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:s.r}});
  if(r.status!==200)throw new Fail('登入已過期，請按「切換帳號」重新登入');
  const n={a:r.json.access_token,r:r.json.refresh_token,e:Date.now()+(r.json.expires_in||3600)*1000,n:s.n,u:s.u,ro:s.ro};
  return {s:n,newToken:b64(n)}}
const log=(c,text,by)=>{(c.timeline||(c.timeline=[])).unshift({t:Date.now(),by,text})};
const newId=()=>'c'+require('crypto').randomUUID().replace(/-/g,'').slice(0,16);
function mk(o){const now=Date.now();return Object.assign({source:'104 主動邀約',jobType:'全職',stage:'invite',status:'待聯繫',owner:null,phone:'',email:'',ta:'',bg:'',resume:'',pre:'',card:'',id104:'',via:'104 訊息邀約',contactAt:now,firstReply:null,note:'',stay90:'',createdAt:now,callback:null,callAppt:null,handoff:null,call:{rec:'',answers:{}},summary:null,review:null,interview:null,offer:null,onboard:null,reject:null,prevStage:null,reached:['invite'],timeline:[]},o)}
async function find(tok,id104,name){
  const q=async f=>{const r=await sb(`/rest/v1/candidates?select=id,data&${f}&limit=1`,{tok});if(r.status!==200)throw new Fail('讀取失敗：'+(r.json?.message||r.status));return r.json[0]||null};
  let row=null;if(id104)row=await q('data-%3E%3Eid104=eq.'+encodeURIComponent(id104));
  if(!row&&name)row=await q('data-%3E%3Ename=eq.'+encodeURIComponent(name));
  return row}
async function save(tok,id,data){const r=await sb('/rest/v1/candidates?on_conflict=id',{method:'POST',tok,body:[{id,data}],headers:{Prefer:'resolution=merge-duplicates,return=minimal'}});
  if(r.status>=300)throw new Fail('寫入失敗：'+(r.json?.message||r.status)+(r.status===403||r.status===401?'（這個帳號沒有寫入權限）':''))}
const fmtT=t=>t?new Date(t+8*3600e3).toISOString().slice(0,16).replace('T',' ').replace(/-/g,'/'):'';
const fmtD=t=>t?new Date(t+8*3600e3).toISOString().slice(0,10).replace(/-/g,'/'):'';
const toMs=s=>{s=String(s||'').trim();const m=s.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/);if(!m)return 0;const p=n=>String(n).padStart(2,'0');return Date.parse(`${m[1]}-${p(m[2])}-${p(m[3])}T${p(m[4]||0)}:${m[5]||'00'}:00+08:00`)||0};
function record(row){const c=row.data;return {id:row.id,callStatus:c.status||'',initialJudge:c.summary?.rec||'',taGroup:c.ta||'',workExp:c.bg||'',conditions:c.note||'',expectedSalary:'',earliestStart:'',initialReason:c.summary?.comment||'',toConfirm:c.summary?.todo||'',
  hrStore:c.mg?.store||c.interview?.store||'',hrInterviewDate:fmtT(c.interview?.at),hrResult:c.mg?.result||'',hrDeclineReason:c.reject?.hrCat||'',onboardDate:fmtD(c.mg?.start||c.onboard?.start||c.offer?.start),declineReason:c.reject?.cat||c.reject?.reason||'訊息婉拒'}}
const RES={'錄取':'錄取','待二面':'其他','未錄取':'不錄取','候選人婉拒':'其他'};
async function act(a,b,q){
  if(a==='login'){
    const ro=await sb('/rest/v1/rpc/login_roster',{method:'POST',body:{}});const list=Array.isArray(ro.json)?ro.json:[];
    const u=String(b.username||'').trim(),p=list.find(x=>x.name===u||x.email===u);
    if(!p)throw new Fail('找不到這個帳號。帳號請輸入名字，例如：小美');
    const r=await sb('/auth/v1/token?grant_type=password',{method:'POST',body:{email:p.email,password:String(b.pin||'')}});
    if(r.status!==200)throw new Fail('通關碼錯誤');
    return {token:pack(r.json,p),user:{username:p.name,role:ROLE[p.role]||p.role}}}
  const {s,newToken}=await session(b.token||q.token);const tok=s.a,by=s.n;
  const out=async data=>({data,newToken});
  if(a==='checkDuplicate'){const row=await find(tok,q.id104,q.name);
    if(!row)return out({status:'NEW'});const c=row.data;
    if(c.stage==='reject'&&(c.reject?.reason==='訊息婉拒'||c.reject?.cat))return out({status:'EXISTS_DECLINED',record:record(row)});
    return out({status:'EXISTS',record:record(row)})}
  const p=b.payload||{};
  if(a==='upsertFrom104'){if(!p.name&&!p.id104)throw new Fail('缺少姓名或識別碼');
    const row=await find(tok,p.id104,p.name);const reply=/回覆/.test(p.contactMethod||'');
    if(row){const c=row.data;if(p.resumeUrl)c.resume=p.resumeUrl;if(p.recentExperience&&!c.bg)c.bg=p.recentExperience;if(p.id104&&!c.id104)c.id104=p.id104;
      if(p.preferredArea&&!/希望工作地/.test(c.note||''))c.note=[c.note,'希望工作地：'+p.preferredArea].filter(Boolean).join('\n');
      log(c,'104 擴充功能更新資料',by);await save(tok,row.id,c);return out({mode:'UPDATED',candidateId:row.id})}
    const c=mk({id:newId(),name:p.name,id104:p.id104||'',resume:p.resumeUrl||'',bg:p.recentExperience||'',note:p.preferredArea?'希望工作地：'+p.preferredArea:'',source:reply?'104 應徵':'104 主動邀約',owner:s.ro==='hr'?s.u:null});
    if(reply)c.firstReply=Date.now();log(c,'由 104 擴充功能建檔（'+(p.contactMethod||'104')+'）',by);await save(tok,c.id,c);return out({mode:'CREATED',candidateId:c.id})}
  if(a==='addDeclinedFrom104'){const row=await find(tok,p.id104,p.name);
    const c=row?row.data:mk({id:newId(),name:p.name,id104:p.id104||'',resume:p.resumeUrl||'',owner:s.ro==='hr'?s.u:null});
    if(c.stage!=='reject'){c.prevStage=c.stage;c.stage='reject';c.firstReply=c.firstReply||Date.now();c.status='已結案';c.reject={reason:'訊息婉拒',note:'',cat:p.reasonCategory&&p.reasonCategory!=='訊息婉拒'?p.reasonCategory:'',hrCat:''};log(c,'104 擴充功能登記：訊息婉拒',by)}
    await save(tok,c.id,c);return out({recorded:true})}
  if(a==='updateStoreFeedback'){const r=await sb(`/rest/v1/candidates?select=id,data&id=eq.${encodeURIComponent(p.candidateId)}&limit=1`,{tok});const row=r.json&&r.json[0];if(!row)throw new Fail('找不到這位候選人');
    const c=row.data,mg=c.mg||(c.mg={});if(p.hrStore!==undefined)mg.store=p.hrStore;
    const at=toMs(p.hrInterviewDate);if(p.hrStore||at)c.interview={at:at||c.interview?.at||0,store:p.hrStore||c.interview?.store||''};
    if(p.hrResult!==undefined)mg.result=RES[p.hrResult]||'';
    if(p.hrDeclineReason){c.reject=c.reject||{reason:'',note:'',cat:'',hrCat:''};c.reject.hrCat=p.hrDeclineReason}
    if(p.onboardDate)mg.start=toMs(p.onboardDate);
    log(c,'104 擴充功能回寫面談資料',by);await save(tok,row.id,c);return out({candidateId:row.id,updated:true})}
  throw new Fail('不支援的動作：'+a)}
module.exports=async(req,res)=>{
  const send=(c,o)=>{res.statusCode=c;res.setHeader('content-type','application/json; charset=utf-8');res.setHeader('cache-control','no-store');res.end(JSON.stringify(o))};
  try{
    const q=req.query||{};let b={};
    if(req.method==='POST')b=typeof req.body==='string'?JSON.parse(req.body||'{}'):(req.body||{});
    const a=req.method==='POST'?b.action:q.action;
    if(!b.token&&!q.token){const h=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');if(h)b.token=h}
    const r=await act(a,b,q);
    if(a==='login')return send(200,{ok:true,data:r});
    send(200,{ok:true,data:r.data,...(r.newToken?{newToken:r.newToken}:{})});
  }catch(e){send(e instanceof Fail?200:500,{ok:false,message:e instanceof Fail?e.message:'伺服器錯誤：'+e.message})}
};
