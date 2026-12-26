/* ---------- 完整備份（JSON）、備份紀錄與權限 ----------
   兩種匯出，用途不同：
   ・分析匯出（Excel，04-backup-xlsx.js）：給人看與分析，所有角色都能下載。
   ・完整備份（JSON，這個檔）：整份資料原樣存成檔案，出事時救資料用。誰能下載由管理員在「管理中心 → 備份」勾選。
   備份紀錄 bklog、權限設定 bkcfg 都存在 app_kv，所有人看到同一份。 */
const BK_STALE_DAYS=7;
/* 管理員一定有權限（免得把自己鎖在外面）；總監是唯讀帳號，寫不進備份紀錄，所以不開放完整備份 */
const BK_ROLES=[['hr','實習生'],['mgr','主管']];
const bkCan=()=>!!me&&!isDir()&&(isAdm()||(S.bkcfg?.roles||[]).includes(me.role));
const bkLast=()=>(S.bklog?.list||[]).find(x=>x.kind==='full');
/* 記一筆誰在什麼時候匯出了什麼。總監唯讀，寫不進資料庫，就不記 */
function bkNote(kind,n){if(!me||isDir())return;const t=Date.now();S.bklog={at:t,list:[{at:t,by:me.name,role:me.role,kind,n},...(S.bklog?.list||[])].slice(0,50)};save()}
function bkStat(){const l=bkLast();
  if(!l)return {ok:false,txt:'還沒有完整備份的紀錄。'};
  const d=Math.floor((Date.now()-l.at)/D);
  return {ok:d<BK_STALE_DAYS,txt:`上次完整備份：${fmt(l.at)}（${d?d+' 天前':'今天'}），由 ${esc(l.by)} 備份。`+(d>=BK_STALE_DAYS?`已超過 ${BK_STALE_DAYS} 天，建議再備份一次。`:'')}}
const bkBanner=()=>{const s=bkStat();return s.ok?`<p class="small mute" style="margin:0 0 10px">✓ ${s.txt}</p>`:`<div class="banner">⚠ ${s.txt}到「備份」分頁或左下選單的「備份」下載。</div>`};
function bkSave(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const bkStamp=()=>{const n=new Date();return `${n.getFullYear()}${p2(n.getMonth()+1)}${p2(n.getDate())}-${p2(n.getHours())}${p2(n.getMinutes())}`};
/* 內容和「版本還原」存的是同一份：所有資料表的每一列（候選人含已刪除、排班、發送登記、錄用、訊息、設定）。
   不含：錄音、履歷原檔（在 Storage）、帳號（在 Supabase Authentication）、週報 */
function buildFullBackup(){const data=rowsOf('now');
  return {name:`特力屋ATS_完整備份_${bkStamp()}.json`,n:data.candidates.length,
    json:JSON.stringify({format:'ats-full-backup',version:1,at:Date.now(),by:me.name,counts:Object.fromEntries(Object.entries(data).map(([k,v])=>[k,v.length])),data})}}
function downloadFull(){try{const {name,n,json}=buildFullBackup();bkSave(name,new Blob([json],{type:'application/json'}));bkNote('full',n);render();toast(`已下載完整備份（${n} 位候選人）`)}catch(e){console.error(e);toast('完整備份失敗：'+(e.message||e))}}
const BK_KIND={full:'完整備份',excel:'分析匯出'};
function bkBody(){const roles=S.bkcfg?.roles||[],L=S.bklog?.list||[],can=bkCan();
  return bkBanner()
   +dsec('誰可以做完整備份','管理員設定',`<div class="dcard" style="margin-top:0"><p class="small mute" style="margin-top:0">完整備份含全部個資與內部紀錄，預設開放給管理員、實習生、主管。可以依貴公司的分工調整。分析匯出（Excel）不受這裡限制，所有角色都能下載。</p>
     <label class="row" style="gap:8px"><input type="checkbox" checked disabled> 管理員（固定開放）</label>
     ${BK_ROLES.map(([r,l])=>`<label class="row" style="gap:8px"><input type="checkbox" data-a="bkrole" data-r="${r}" ${roles.includes(r)?'checked':''} ${isAdm()?'':'disabled'}> ${l}</label>`).join('')}
     <p class="small mute" style="margin-bottom:0">總監是唯讀帳號，無法寫入備份紀錄，所以不開放完整備份。${isAdm()?'':'只有管理員能修改這裡。'}</p></div>`)
   +dsec('匯出紀錄',`最近 ${Math.min(L.length,50)} 筆`,dtbl(['時間','類型','誰','內容'],L.map(x=>[fmt(x.at),BK_KIND[x.kind]||esc(x.kind),esc(x.by)+'（'+(ROLE_N[x.role]||'')+'）',x.n+' 位候選人']),'還沒有匯出紀錄',false))
   +`<div class="row" style="margin-top:12px;gap:8px">${can?'<button type="button" class="p" data-a="bkfull">下載完整備份（.json）</button>':''}<button type="button" data-a="bkdl">下載分析匯出（.xlsx）</button></div>`}
