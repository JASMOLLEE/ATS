/* ---------- 操作紀錄／版本還原 ---------- */
const rowsOf=(src)=>{const o={};for(const t in COLL){const C=COLL[t];o[t]=src==='synced'?[...synced[t].entries()].map(([id,s])=>({id:String(id),data:JSON.parse(s)})):C.get().map(x=>({id:String(C.id(x)),data:JSON.parse(snap(t,x))}))}return o};
const snapMeta=o=>({cands:o.candidates.length,duty:o.duty.length,outreach:o.outreach.length});
function autoSnap(){if(!me||isDir()||!sb)return;let last=0;try{last=+localStorage.getItem('tlw-snap-t')||0}catch(e){}if(Date.now()-last<6e5)return;
  let o;try{o=rowsOf('synced')}catch(e){return}if(!o.candidates.length&&!o.duty.length)return;try{localStorage.setItem('tlw-snap-t',String(Date.now()))}catch(e){}
  sb.rpc('snap_if_due',{p:o,lbl:'自動（修改前）',nm:me.name,m:snapMeta(o)}).then(r=>{if(r.error)console.warn('snap',r.error.message)})}
let snapList=null;
async function loadSnaps(){try{const {data,error}=await sb.from('snapshots').select('id,at,by_name,label,meta').order('at',{ascending:false}).limit(60);if(error)throw error;snapList=data}catch(e){snapList=[];toast('讀取版本紀錄失敗：'+(e.message||e)+'（請確認已在 Supabase 執行 admin.sql）')}render()}
function snapBody(){if(snapList===null)loadSnaps();
  return `<div class="hdr"><h1>版本還原</h1><span class="sp"></span><button data-a="snaprefresh">重新整理</button><button class="p" data-a="snapnew">建立還原點</button></div>
  <p class="small mute">任何人修改資料時，系統會先自動存一份「修改前」的版本（至少間隔 30 分鐘，保留最近 60 份）。還原前會自動再存一份目前的資料，所以還原後也可以再還原回來。</p>
  <div class="tw"><table class="stack"><thead><tr><th>時間</th><th>類型</th><th>建立者</th><th>內容</th><th></th></tr></thead><tbody>${(snapList||[]).map(s=>`<tr><td>${fmt(+new Date(s.at))}</td><td>${esc(s.label)}</td><td>${esc(s.by_name||'')}</td><td class="small">候選人 ${s.meta?.cands??'—'} 位｜排班 ${s.meta?.duty??'—'} 格｜發送登記 ${s.meta?.outreach??'—'} 筆</td><td><button data-a="snaprestore" data-id="${s.id}">還原到此版本</button></td></tr>`).join('')||`<tr><td colspan="5" class="mute">${snapList===null?'載入中…':'目前沒有版本紀錄'}</td></tr>`}</tbody></table></div>`}
async function snapSave(label){const o=rowsOf('now');const {error}=await sb.from('snapshots').insert({by_name:me.name,label,data:o,meta:snapMeta(o)});if(error)throw error}
async function snapRestore(id){try{toast('還原中…');const {data,error}=await sb.from('snapshots').select('data,at').eq('id',id).single();if(error)throw error;
  await snapSave('還原前自動備份');
  for(const t in COLL){const C=COLL[t];const rows=data.data[t]||[];const V=rows.map(r=>C.unwrap?C.unwrap(r.id,r.data):r.data);C.set(t==='msgs'?S.msgs.concat(V.filter(x=>!S.msgs.some(y=>y.id===x.id))):t==='app_kv'?V.filter(x=>!['bkcfg','bklog'].includes(x.id)):V)}/* 備份紀錄與權限不跟著還原，免得紀錄被洗掉； 訊息的儲存紀錄只增不減 */
  push(true);toast('已還原到 '+fmt(+new Date(data.at))+' 的版本');snapList=null;render()}catch(e){toast('還原失敗：'+(e.message||e))}}
function logBody(){const q=(view.lq||'').trim().toLowerCase(),who=view.lw||'';
  let E=[];S.cands.concat(S.trash.filter(c=>c.timeline)).forEach(c=>(c.timeline||[]).forEach(e=>E.push({t:e.t,by:e.by||'系統',text:e.text,c})));
  const people=[...new Set(E.map(e=>e.by))].sort();
  E=E.filter(e=>(!who||e.by===who)&&(!q||(e.text+e.c.name+e.by).toLowerCase().includes(q))).sort((a,b)=>b.t-a.t);
  const n=view.lmax||100,show=E.slice(0,n);
  return `<div class="hdr"><h1>操作紀錄</h1><span class="sp"></span><span class="small mute">共 ${E.length} 筆</span></div>
  <div class="row" style="gap:10px;margin-bottom:10px"><select id="f-lwho" style="max-width:220px"><option value="">全部操作人</option>${people.map(p=>`<option ${p===who?'selected':''}>${esc(p)}</option>`).join('')}</select><input id="f-lq" placeholder="搜尋姓名或內容" value="${esc(view.lq||'')}" style="flex:1 1 200px"></div>
  <div class="tw"><table class="stack"><thead><tr><th>時間</th><th>操作人</th><th>候選人</th><th>內容</th></tr></thead><tbody>${show.map(e=>`<tr><td>${fmt(e.t)}</td><td>${esc(e.by)}</td><td><a href="#cand-${e.c.id}">${esc(e.c.name)}</a></td><td>${esc(e.text)}</td></tr>`).join('')||'<tr><td colspan="4" class="mute">沒有紀錄</td></tr>'}</tbody></table></div>${E.length>n?'<div class="row" style="margin-top:10px"><button data-a="logmore">顯示更多</button></div>':''}`}
