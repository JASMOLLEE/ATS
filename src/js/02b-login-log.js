/* ---------- 登入紀錄：每次使用一列（登入、最後使用、登出）。時間由資料庫蓋（login-log.sql），前端改不了；寫不進去不影響登入 ---------- */
const SS_KEY='ats_sess',SS_IDLE=30*60e3;/* 超過 30 分鐘沒動靜，回來算新的一次 */
let ssRows=null,ssErr='',ssBusy=false;
const ssGet=()=>{try{return JSON.parse(localStorage.getItem(SS_KEY))}catch(e){return null}};
const ssSet=v=>{try{v?localStorage.setItem(SS_KEY,JSON.stringify(v)):localStorage.removeItem(SS_KEY)}catch(e){}};
async function ssStart(uid,fresh){const s=ssGet();if(!fresh&&s&&s.uid===uid&&Date.now()-s.at<SS_IDLE)return ssPing();
  try{const {data,error}=await sb.rpc('session_start');if(!error&&data)ssSet({id:data,uid,at:Date.now()})}catch(e){}}
async function ssPing(){const s=ssGet();if(!s||!me||s.uid!==me.id)return;if(Date.now()-s.at>=SS_IDLE)return ssStart(me.id,true);
  ssSet({...s,at:Date.now()});try{await sb.rpc('session_ping',{p:s.id})}catch(e){}}
async function ssEnd(){const s=ssGet();ssSet(null);if(s)try{await sb.rpc('session_end',{p:s.id})}catch(e){}}
setInterval(()=>{if(me&&document.visibilityState==='visible')ssPing()},5*60e3);
document.addEventListener('visibilitychange',()=>{if(me&&document.visibilityState==='visible')ssPing()});
addEventListener('hashchange',()=>{ssRows=null});
async function ssLoad(){if(ssBusy)return;ssBusy=true;try{const {data,error}=await sb.from('login_sessions').select('uid,login_at,last_at,logout_at').order('login_at',{ascending:false}).limit(1000);if(error)throw error;ssRows=data;ssErr=''}catch(e){ssRows=[];ssErr=e.message||String(e)}ssBusy=false;render()}
document.addEventListener('change',e=>{if(e.target.id==='f-lgu'){view.lgu=e.target.value;render()}});
function loginPane(){if(ssRows===null)ssLoad();const t=x=>fmt(+new Date(x)),who=view.lgu||'',L=(ssRows||[]).filter(r=>!who||r.uid===who);
  const out=r=>r.logout_at?t(r.logout_at):Date.now()-new Date(r.last_at)<10*60e3?'<span class="pill gr">使用中</span>':`<span class="mute">未按登出，最後使用 ${t(r.last_at)}</span>`;
  return (ssErr?`<div class="banner">讀不到登入紀錄：${esc(ssErr)}。請在 Supabase SQL Editor 執行 <b>login-log.sql</b>。</div>`:'')
    +`<div class="row" style="margin:0 0 10px"><label class="small mute" for="f-lgu">帳號</label><select id="f-lgu"><option value="">全部帳號</option>${USERS.map(u=>`<option value="${u.id}" ${who===u.id?'selected':''}>${esc(u.name)}</option>`).join('')}</select><span class="sp"></span><button class="s" data-a="lgref">重新整理</button></div>`
    +dtbl(['帳號','角色','登入','登出'],L.slice(0,200).map(r=>{const u=USERS.find(x=>x.id===r.uid);return [`<b>${esc(u?.name||'（未知）')}</b>`,u?ROLE_N[u.role]||u.role:'—',t(r.login_at),out(r)]}),ssRows===null?'讀取中…':'還沒有紀錄',false)}
