/* ---------- 資料：Supabase（四張表：candidates、duty、outreach、app_kv） ---------- */
const cfg=(()=>{let c={};try{c=JSON.parse(localStorage.getItem(CKEY)||'{}')}catch(e){}return {url:SUPABASE_URL||c.url||'',key:SUPABASE_ANON_KEY||c.key||''}})();
let sb=null;
const emptyState=()=>({cands:[],trash:[],impq:[],duty:[],outreach:[],offers:[],msgs:[],bank:DEF_BANK.map(x=>({...x})),scripts:{'全職':DEF_BANK.map(b=>b.id),'兼職':DEF_BANK.map(b=>b.id)},statuses:DEF_STATUSES.slice(),templates:DEF_TPL.map(x=>({...x})),goal:{text:'',by:'',at:0},regions:{},storeHC:JSON.parse(JSON.stringify(DEF_STOREHC)),aiRej:{at:0},rubric:{at:0},bkcfg:{at:0,roles:['hr','mgr']},bklog:{at:0,list:[]},seen:{at:0,list:{}},impcfg:{at:0,days:2},mig:0});
let S=emptyState();
let loaded=false,syncState='',syncErr='';
const KV=['bank','scripts','statuses','templates','goal','regions','storeHC','aiRej','rubric','bkcfg','bklog','seen','impcfg','mig'];
/* 還沒人存過就不送出預設值，免得蓋掉別人剛存的 */
const KV_LAZY=['rubric','bkcfg','bklog','seen','impcfg'];
const dutyId=x=>`${x.u}|${x.d}|${x.s}${x.g?'|'+x.g:''}`;
const COLL={candidates:{/* x.iq＝104 帶入後還沒處理的人，一人一筆；同時標 del，還開著舊版網頁的人不會把它當成候選人 */get:()=>S.cands.concat(S.trash,S.impq),set:v=>{S.cands=v.filter(x=>!x.del);S.trash=v.filter(x=>x.del&&!x.iq);S.impq=v.filter(x=>x.iq)},id:x=>x.id},duty:{get:()=>S.duty,set:v=>S.duty=v,id:dutyId},outreach:{get:()=>S.outreach,set:v=>S.outreach=v,id:x=>x.id},offers:{get:()=>S.offers,set:v=>S.offers=v,id:x=>x.id},msgs:{get:()=>S.msgs,set:v=>S.msgs=v,id:x=>x.id},
  /* 評分標準還沒人存過就不送出預設值，免得蓋掉主管剛存的 */
  app_kv:{get:()=>KV.filter(k=>!KV_LAZY.includes(k)||S[k]?.at||synced.app_kv.has(k)).map(k=>({id:k,v:S[k]})),set:v=>v.forEach(x=>{if(KV.includes(x.id))S[x.id]=x.v}),id:x=>x.id,wrap:x=>x.v,unwrap:(id,d)=>({id,v:d})}};
const synced={};for(const t in COLL)synced[t]=new Map();
const snap=(t,x)=>JSON.stringify(COLL[t].wrap?COLL[t].wrap(x):x);
async function fetchAll(t){const out=[];for(let from=0;;from+=1000){const {data,error}=await sb.from(t).select('id,data').order('id').range(from,from+999);if(error)throw error;out.push(...data);if(data.length<1000)break}return out}
async function loadAll(){
  const [P,...R]=await Promise.all([sb.from('profiles').select('id,name,role,base,active'),...Object.keys(COLL).map(fetchAll)]);
  if(P.error)throw P.error;USERS=P.data.filter(u=>u.active).map(u=>({...u,shift:u.base}));
  const fresh=emptyState();S.cands=[];S.trash=[];S.impq=[];S.duty=[];S.outreach=[];S.offers=[];S.msgs=[];KV.forEach(k=>S[k]=fresh[k]);
  Object.keys(COLL).forEach((t,i)=>{synced[t].clear();const C=COLL[t];const items=R[i].map(r=>C.unwrap?C.unwrap(r.id,r.data):r.data);
    if(t==='app_kv'){C.set(items);items.forEach(x=>synced[t].set(x.id,JSON.stringify(x.v)))}
    else{C.set(items);items.forEach(x=>synced[t].set(C.id(x),JSON.stringify(x)))}});
  S.cands.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));loaded=true}
let pushT=null,pushing=false,again=false;
function push(now){clearTimeout(pushT);if(now)return doPush();pushT=setTimeout(doPush,700)}
async function doPush(){if(!sb||!loaded)return;if(pushing){again=true;return}pushing=true;setSync('saving');autoSnap();
  try{for(const t in COLL){const C=COLL[t],cur=new Map(C.get().map(x=>[C.id(x),x])),ups=[],dels=[];
      cur.forEach((x,id)=>{const s=snap(t,x);if(synced[t].get(id)!==s)ups.push({id,data:JSON.parse(s),_s:s})});
      if(t!=='app_kv'&&t!=='msgs')synced[t].forEach((_,id)=>{if(!cur.has(id))dels.push(id)});
      for(let i=0;i<ups.length;i+=200){const part=ups.slice(i,i+200);const {error}=await sb.from(t).upsert(part.map(({id,data})=>({id,data})));if(error)throw error;part.forEach(u=>synced[t].set(u.id,u._s))}
      for(let i=0;i<dels.length;i+=200){const part=dels.slice(i,i+200);const {error}=await sb.from(t).delete().in('id',part);if(error)throw error;part.forEach(id=>synced[t].delete(id))}}
    setSync('ok')}
  catch(e){console.error(e);setSync('err',e.message||String(e));clearTimeout(pushT);pushT=setTimeout(doPush,5000)}
  finally{pushing=false;if(again){again=false;push()}}}
const dirty=()=>{for(const t in COLL){const C=COLL[t];const items=C.get();if(items.length!==synced[t].size)return true;for(const x of items)if(synced[t].get(C.id(x))!==snap(t,x))return true}return false};
function setSync(s,err){syncState=s;syncErr=err||'';const el=document.getElementById('sync');if(el){el.className='sync '+s;el.textContent=syncLabel();el.title=syncErr}}
const syncLabel=()=>({saving:'儲存中…',ok:'已同步',err:'未同步，重試中'}[syncState]||'已同步');
addEventListener('beforeunload',e=>{if(loaded&&dirty()){doPush();e.preventDefault();e.returnValue=''}});
/* 其他人改資料時：即時套用（自己還沒存的那筆不覆蓋） */
let rtCh=null,rtRender=false;
function listen(){rtCh?.unsubscribe?.();rtCh=sb.channel('ats');
  Object.keys(COLL).forEach(t=>rtCh.on('postgres_changes',{event:'*',schema:'public',table:t},p=>applyRemote(t,p)));
  rtCh.on('postgres_changes',{event:'*',schema:'public',table:'profiles'},()=>sb.from('profiles').select('id,name,role,base,active').then(({data})=>{if(data){USERS=data.filter(u=>u.active).map(u=>({...u,shift:u.base}));laterRender()}}));
  rtCh.subscribe()}
let rtQ=[];
function applyRemote(t,p){if(document.getElementById('dlg')?.open){rtQ.push([t,p]);return}const C=COLL[t];const id=(p.new&&p.new.id)||(p.old&&p.old.id);if(!id)return;
  const items=C.get(),i=items.findIndex(x=>C.id(x)===id),local=i>=0?snap(t,items[i]):null;
  if(i>=0&&local!==synced[t].get(id))return;/* 本機有未存的修改，以本機為準 */
  if(p.eventType==='DELETE'){if(t==='app_kv'){/* 還開著舊版網頁的人不認得新設定，會把它刪掉；這裡補存回去 */if(KV.includes(id)&&synced[t].delete(id))push();return}if(i>=0)items.splice(i,1);if(t==='candidates')C.set(items);synced[t].delete(id)}
  else{const s=JSON.stringify(p.new.data);if(local===s)return;
    if(t==='app_kv'){if(KV.includes(id))S[id]=p.new.data}
    else if(i>=0)items[i]=p.new.data;else items.unshift(p.new.data);
    if(t==='candidates')C.set(items);
    synced[t].set(id,s)}
  if(t==='offers'&&isMgr())setTimeout(()=>{if(applyOffers())save()},0);
  laterRender()}
function laterRender(){const a=document.activeElement;if(document.getElementById('dlg')?.open||(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&a.id!=='f-q')){rtRender=true;return}render()}
document.addEventListener('focusout',()=>setTimeout(()=>{if(rtRender&&!document.getElementById('dlg')?.open&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')){rtRender=false;render()}},50));
document.addEventListener('close',e=>{if(e.target.id!=='dlg')return;const q=rtQ;rtQ=[];setTimeout(()=>{q.forEach(([t,p])=>applyRemote(t,p));if(rtRender){rtRender=false;render()}},0)},true);

let me=null,authMsg='';
