/* ---------- 本機 AI 後端（server/server.js）：金鑰只在後端 ---------- */
let AI_URL='';try{AI_URL=localStorage.getItem('tlw-ats-ai')||''}catch(e){}
const AI_CANDS=AI_URL?[AI_URL]:[location.origin,'http://localhost:8787'];
let aiInfo={ok:false};
/* 金鑰要到哪裡設定 */
const aiEnvAt=()=>'Cloudflare → Workers → 這個網站 → Settings → Variables and Secrets';
async function aiCheck(){for(const u of AI_CANDS){try{const r=await fetch(u+'/api/ai/status');if(r.ok){const j=await r.json();if(j&&j.ok){AI_URL=u;aiInfo=j;return}}}catch(e){}}aiInfo={ok:false}}
/* 履歷不交給 AI（使用者 2026-12-29 指定）：送出前比對系統裡每份履歷，出現履歷原句就不送。伺服器另有一道 resumeBlock */
const rzNm=t=>String(t||'').replace(/[\s，。、！？；：「」『』（）,.!?;:"'()～~…—｜|\\-]/g,''),rzLnM=new WeakMap();
const rzLn=c=>{const m=rzLnM.get(c);if(m&&m.t===c.resumeText)return m.L;const L=[...new Set(String(c.resumeText).split(/\n|。/).filter(x=>!/特力|管家|招募/.test(x)).map(rzNm).filter(x=>x.length>=20))];rzLnM.set(c,{t:c.resumeText,L});return L};
const rzFound=b=>{const s=[],w=v=>typeof v==='string'?s.push(v):v&&typeof v==='object'&&Object.values(v).forEach(w);w(b);const t=rzNm(s.join('\n'));return t.length>=20&&S.cands.some(c=>{if(!c.resumeText)return false;const h=rzLn(c).filter(x=>t.includes(x));return h.length>1||h.some(x=>x.length>=40)})};
async function aiCall(path,body){if(/\/(rcard|screen)$/.test(path)||rzFound(body))throw new Error('已擋下：內容含有履歷，履歷不能交給 AI，沒有送出');const {data}=await sb.auth.getSession();const tok=data.session?.access_token;if(!tok)throw new Error('登入已過期，請重新登入');
  let r;try{r=await fetch(AI_URL+path,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tok},body:JSON.stringify(body)})}catch(e){throw new Error('連不到本機 AI 後端（'+AI_URL+'）')}
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||('AI 後端回 '+r.status));return j}

let view={mode:'kan',q:'',scope:'all',ch:'',type:'',stage:'',src:''};try{Object.assign(view,JSON.parse(localStorage.getItem(VKEY))||{})}catch(e){}view.kcEd='';/* 重新開網頁時一律先是檢視，不停在編輯 */
let weekOff=0;
const save=()=>{try{localStorage.setItem(VKEY,JSON.stringify(view))}catch(e){}if(loaded){audStamp();push()}};
async function loadRoster(){try{const r=await Promise.race([sb.rpc('login_roster'),new Promise((_,j)=>setTimeout(()=>j(new Error('t')),8000))]);if(!r.error&&Array.isArray(r.data)&&r.data.length){loginList=r.data;try{localStorage.setItem('ats_roster',JSON.stringify(r.data))}catch(e){}return true}}catch(e){}
  if(!loginList.length){try{loginList=JSON.parse(localStorage.getItem('ats_roster')||'[]')}catch(e){}}return loginList.length>0}
async function boot(){
  if(/^#offer=/.test(location.hash)){offerPage();return}
  if(!cfg.url||!cfg.key||!window.supabase){render();return}
  sb=window.supabase.createClient(cfg.url,cfg.key,{auth:{persistSession:true,autoRefreshToken:true}});
  const TO=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error('連線逾時')),ms))]);let data={session:null};try{data=(await TO(sb.auth.getSession(),8000)).data}catch(e){authMsg='連不上 Supabase（'+(e.message||e)+'）。請確認專案沒有被暫停（Supabase 後台 Restore project）、網址與 anon key 正確。';try{await sb.auth.signOut({scope:'local'})}catch(_){}}
  if(data.session)await enter(data.session.user);else{try{const r=await TO(sb.rpc('login_roster'),8000);if(!r.error&&Array.isArray(r.data))loginList=r.data;else if(r.error&&!authMsg)authMsg='讀不到名單：'+r.error.message+'。請在 Supabase 執行 schema.sql / admin.sql / seed_users.sql。'}catch(e){if(!authMsg)authMsg='連不上 Supabase（'+(e.message||e)+'）。請確認專案沒有被暫停、網址與 anon key 正確。'}if(!loginList.length)await loadRoster();render()}
  sb.auth.onAuthStateChange((ev,s)=>{if(ev==='SIGNED_OUT'){me=null;loaded=false;render();loadRoster().then(ok=>{if(ok&&!me)render()})}});}
async function enter(user,fresh){
  try{document.getElementById('app').innerHTML='<p style="padding:24px">載入資料中…</p>';await loadAll()}
  catch(e){authMsg='讀取資料失敗：'+(e.message||e)+'。請確認已在 Supabase 執行 schema.sql。';await sb.auth.signOut();me=null;await loadRoster();render();return}
  const p=USERS.find(u=>u.id===user.id);
  if(!p){authMsg=`帳號 ${user.email} 還沒有設定角色，請管理者在 Supabase 的 profiles 表新增這個人。`;loaded=false;await sb.auth.signOut();me=null;await loadRoster();render();return}
  me={...p};if(me.role==='hr'){let s='';try{s=localStorage.getItem(SKEY)||''}catch(e){}me.shift=s||me.base}
  authMsg='';ssStart(me.id,fresh);aiCheck().then(()=>{if(/^(phone|cand|card)/.test(location.hash.slice(1)))render()});if(me.role!=='dir'){if(applyOffers())save();if(audStamp())save();if(nrSweep())save();if(migQ())save();if(trSweep())save();if(!synced.app_kv.size)push(true)}listen();audPurge();if(!location.hash)location.hash=land();render()}
const byId=id=>S.cands.find(c=>c.id===id);
const log=(c,text,by)=>{c.timeline.unshift({t:Date.now(),by:by||me?.name||'系統',text})};
const toast=m=>{const de=document.getElementById('dlgerr');if(de&&document.getElementById('dlg').open)de.textContent=m;const t=document.getElementById('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2400)};
const QORD=['q1','q2','q3','q22','q20','q4','q5','q10','q8','q6','q21','q9','q7','q11','q12','q13','q18','q14','q15','q16','q17','q19'];
/* 評分項目在電訪都要問到：舊題庫補上缺的三題，接在相關題目後面；[題號, 接在哪題後面] */
const QADD=[['q22','q3'],['q20','q22'],['q21','q6']];
function migQ(){const a=migQ1();if((S.mig||0)>=2)return a;
  const ins=(L,x,at,id)=>{const i=L.findIndex(y=>id(y)===at);i<0?L.push(x):L.splice(i+1,0,x)};
  for(const [q,at] of QADD){if(!S.bank.some(b=>b.id===q))ins(S.bank,{...DEF_BANK.find(b=>b.id===q)},at,b=>b.id);for(const t in S.scripts)if(!S.scripts[t].includes(q))ins(S.scripts[t],q,at,x=>x)}
  S.mig=2;return true}
function migQ1(){if((S.mig||0)>=1)return false;const ix=id=>{const i=QORD.indexOf(id);return i<0?99:i};
  S.bank.sort((a,b)=>ix(a.id)-ix(b.id));S.bank.forEach(b=>{if(b.id==='q10')b.q=b.q.replace('另外想輕鬆聊一下，您平時有 DIY 的習慣嗎？','想請問您平時有 DIY 的習慣嗎？')});
  for(const t in S.scripts)S.scripts[t]=[...S.scripts[t]].sort((a,b)=>ix(a)-ix(b));S.mig=1;return true}
const isHR=()=>me?.role==='hr';
const isMsg=()=>me?.role==='hr'&&me.shift==='msg';
const isMgr=()=>me?.role==='mgr'||me?.role==='adm';
const isAdm=()=>me?.role==='adm';
const isDir=()=>me?.role==='dir';
const ROLE_N={hr:'實習生',mgr:'主管',dir:'總監',adm:'管理員'};

