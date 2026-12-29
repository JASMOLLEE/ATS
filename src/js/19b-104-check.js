/* ===== 104 書籤先比對：書籤開 #check 小視窗，送來左側每個人的名字和那一列的文字，這裡回答誰要讀 =====
   只回答要不要讀（0 看過、1 新的、2 有更新），不把系統裡的資料傳給 104 頁面 */
const CHK=location.hash==='#check';
const chkPage=()=>'<div style="padding:24px"><h2 style="margin:0 0 8px">比對 104 名單</h2><p style="margin:0">比對完會自動關閉。如果沒有關閉，請回 104 再按一次書籤。</p></div>';
/* 比對用的文字：去掉空白、開頭的發話人、結尾的刪節號，只留前 60 字 */
const ckRaw=s=>String(s||'').replace(/\s+/g,'').replace(/^(您|你|我方|對方)[：:]/,'');
const ckCut=s=>ckRaw(s).replace(/(…|\.{3})$/,'');
const ckN=s=>ckCut(s).slice(0,60);
const ckSame=(p,k)=>{const a=ckN(p),b=ckN(k);return !!a&&!!b&&(a===b||/(…|\.{3})$/.test(ckRaw(p))&&a.length>=6&&b.startsWith(a))};
/* 列上的時間換成一段範圍 [最早, 最晚]；看不懂回 null，不是時間回 undefined */
function ckTime(L,now){const day=t=>[t,t+D-1],hm=(d,h,m,ap)=>{h=+h;if(/下午|晚上|pm/i.test(ap||'')&&h<12)h+=12;if(/上午|am/i.test(ap||'')&&h===12)h=0;const t=d+h*H+m*60e3;return [t,t+59999]},AP='(上午|下午|晚上|am|pm)?',T=`(?:\\s*${AP}\\s*(\\d{1,2}):(\\d{2})\\s*${AP})?`,d0=dayStart(now);let m;
  if(/^剛剛$/.test(L))return [now-6e4,now];
  if(m=L.match(/^(\d+)\s*(分鐘|小時|天)前$/)){const u={分鐘:6e4,小時:H,天:D}[m[2]];return [now-(+m[1]+1)*u,now-m[1]*u]}
  if(/^(\d+\s*(週|個月|年)前|(星期|週|周)[一二三四五六日天])$/.test(L))return null;
  if(m=L.match(new RegExp(`^${AP}\\s*(\\d{1,2}):(\\d{2})\\s*${AP}$`,'i')))return hm(d0,m[2],+m[3],m[1]||m[4]);
  if(m=L.match(new RegExp(`^(今天|昨天)${T}$`,'i'))){const d=m[1]==='今天'?d0:dayStart(d0-H);return m[3]?hm(d,m[3],+m[4],m[2]||m[5]):day(d)}
  if(m=L.match(new RegExp(`^(?:(\\d{4})[/-])?(\\d{1,2})[/-](\\d{1,2})${T}$`,'i'))){let t=+new Date(m[1]||new Date(now).getFullYear(),m[2]-1,+m[3]);if(!m[1]&&t>now)t=+new Date(new Date(now).getFullYear()-1,m[2]-1,+m[3]);return m[5]?hm(t,m[5],+m[6],m[4]||m[7]):day(t)}}
/* 一列拆成時間和最後訊息；名字、職缺、未讀數字不算 */
function ckRow(title,x,now){const tt=ckRaw(title),nm=ckRaw(String(title).split(/\s+/)[0]);let time=null;const say=[];
  String(x||'').split('\n').forEach(l=>{l=l.trim();if(!l)return;const t0=ckTime(l,now);if(t0!==undefined){time=time||t0;return}
    const c=ckCut(l);if(!c||c===nm||c.length>3&&tt.includes(c)||/^\d{1,3}\+?$/.test(c)||/^(已讀|未讀|new)$/i.test(c))return;
    /* 名字和時間在同一行 */
    if(l.startsWith(nm)){const t1=ckTime(l.slice(nm.length).trim(),now);if(t1!==undefined){time=time||t1;return}}
    say.push(l)});return {time,say:say.join('')}}
/* 系統上次看到這個人的時間和內容：候選人、刪除紀錄、還沒處理的清單、看過的紀錄，取最近一次；都沒有回 null */
function ckKnown(name){const K=S.cands.concat(S.trash).filter(c=>c.name===name).map(e=>{const h=(e.msgHist||[]).slice(-1)[0];return {at:e.chatAt||(h?h.at-10*60e3:0),row:e.chatRow||'',last:h?String(h.text).trim().split('\n').pop():'',sent:e.sentTxt||''}});
  S.impq.forEach(q=>{const x=q.iq;if(x.name===name&&x.ck)K.push({at:x.ck[1],row:x.ck[0],last:String(x.full||'').trim().split('\n').pop(),sent:''})});
  const s=S.seen?.list?.[name];if(s)K.push({at:s.t,row:s.r,last:'',sent:''});
  return K.sort((a,b)=>b.at-a.at)[0]||null}
function chkRows(rows,now=Date.now()){const cnt={};rows.forEach(r=>cnt[r.n]=(cnt[r.n]||0)+1);
  return rows.map(r=>{const k=ckKnown(r.n);if(!k)return 1;if(cnt[r.n]>1||!k.at)return 2;
    const {time,say}=ckRow(r.t,r.x,now);if(time&&time[1]<=k.at)return 0;/* 最後訊息比上次看的還早 */
    if(ckSame(say,k.sent))return 0;/* 最後一則是我們從系統送出的，對方還沒再回 */
    if(time&&time[0]>k.at)return 2;
    return ckSame(say,k.row)||ckSame(say,k.last)?0:2})}
addEventListener('message',ev=>{if(!CHK||ev.origin!=='https://vip.104.com.tw'||ev.data?.ats!=='check'||!Array.isArray(ev.data.rows)||!ev.source)return;
  const re=o=>ev.source.postMessage({ats:'checked',...o},ev.origin);
  if(!me){if(document.getElementById('f-pw'))re({state:'login'});return}/* 還在載入就先不回，書籤會再問 */
  if(!loaded)return;re(chkReply(ev.data.rows))});
/* 書籤和擴充功能共用同一個回答 */
const chkReply=rows=>!isHR()?{state:'role'}:{state:'ok',days:impDays(),jobs:impJobs(),need:chkRows(rows),wait:(impRaw()?0:impData()?.list?.length)||0};
/* 書籤這次讀過的每一列：姓名 → [最後訊息, 讀的時間] */
const ckMap=o=>Object.fromEntries((o.seen||[]).map(([n,t,x,at])=>[n,[ckRow(t,x,at).say.slice(0,160),at]]));
/* 記下看過了。清單上還沒處理的人存在 S.impq（impqSync），不在這裡記；提醒「已約好但像婉拒」的人也不記 */
function impMark(o){const m=ckMap(o),d=impData();if(!d||!Object.keys(m).length)return;let ch=0;const list={...(S.seen?.list||{})};
  for(const n in m){const x=(d.list||[]).find(y=>y.name===n),L=S.cands.concat(S.trash).filter(c=>c.name===n),e=L[0];if((d.bkNo||[]).includes(n))continue;if(L.length>1){if(!x){list[n]={t:m[n][1],r:m[n][0]};ch=1}continue}
    if(e){if(!x||e.stage==='invite'&&e.lastReply?.text&&e.lastReply.text===chatLastTheirs(x.full)){e.chatRow=m[n][0];e.chatAt=m[n][1]}}
    else if(!x){list[n]={t:m[n][1],r:m[n][0]};ch=1}}
  if(ch){for(const n in list)if(list[n].t<Date.now()-7*D)delete list[n];S.seen={at:Date.now(),list}}}
