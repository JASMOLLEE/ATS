/* ---------- 聊天室：全部人／實習生兩個群組（獨立資料表 chat，不走 COLL 整批同步；權限由資料庫 RLS 控管） ---------- */
const CHAT_ROOMS={all:'全部人',intern:'實習生'};
let chatRows=[],chatErr='',chatCh=null,chatSending=false;const chatDraft={all:'',intern:''};
const chatRoomsOf=()=>isHR()?['all','intern']:['all'];
const chatRoom=()=>chatRoomsOf().includes(view.chatRoom)?view.chatRoom:'all';
const chatSeenKey=r=>`tlw-chat-seen-${me?.id}-${r}`;
const chatSeen=r=>{try{return +localStorage.getItem(chatSeenKey(r))||0}catch(e){return 0}};
const chatIn=r=>chatRows.filter(x=>x.room===r);
const chatUnread=r=>{const s=chatSeen(r);return chatIn(r).filter(x=>x.uid!==me?.id&&x.t>s).length};
const chatUnreadAll=()=>chatRoomsOf().reduce((n,r)=>n+chatUnread(r),0);
const chatMark=r=>{const t=Math.max(0,...chatIn(r).map(x=>x.t));if(t>chatSeen(r))try{localStorage.setItem(chatSeenKey(r),t)}catch(e){}};
const chatRow=x=>({id:x.id,room:x.room,uid:x.uid,body:x.body,t:+new Date(x.at)});
function chatPut(x){const i=chatRows.findIndex(y=>y.id===x.id);if(i>=0)chatRows[i]=x;else chatRows.push(x);chatRows.sort((a,b)=>a.t-b.t)}
async function chatFetch(){
  const who=me?.id;const rs=await Promise.all(chatRoomsOf().map(r=>sb.from('chat').select('id,room,uid,body,at').eq('room',r).order('at',{ascending:false}).limit(200)));
  if(me?.id!==who)return false;const bad=rs.find(r=>r.error);
  if(bad){chatErr=bad.error.message||'讀取失敗';return false}
  chatErr='';chatRows=rs.flatMap(r=>r.data.map(chatRow)).sort((a,b)=>a.t-b.t);return true}
/* 資料表還沒建立時只有聊天室不能用，不影響其他頁；用獨立頻道，避免拖垮主要同步 */
async function chatStart(){if(chatCh){sb.removeChannel(chatCh);chatCh=null}chatRows=[];chatErr='';
  let ok=false;try{ok=await chatFetch()}catch(e){chatErr=e.message||String(e)}
  chatRefresh();if(!ok)return;
  chatCh=sb.channel('ats-chat').on('postgres_changes',{event:'*',schema:'public',table:'chat'},p=>{
    if(p.eventType==='DELETE')chatRows=chatRows.filter(x=>x.id!==p.old?.id);
    else if(p.new?.id&&chatRoomsOf().includes(p.new.room))chatPut(chatRow(p.new));
    chatRefresh()}).subscribe(s=>{if(s==='SUBSCRIBED')chatFetch().then(chatRefresh).catch(()=>{})})}
const chatOpen=()=>!!document.getElementById('chatlog');
/* 在聊天頁只換訊息區，不重畫輸入框，打到一半的字不會被洗掉 */
function chatRefresh(){if(!me)return;const L=document.getElementById('chatlog');if(!L){laterRender();return}
  if(chatErr||L.dataset.err){laterRender();return}
  const end=L.scrollHeight-L.scrollTop-L.clientHeight<80;L.innerHTML=chatLog();if(end)L.scrollTop=L.scrollHeight;
  if(!document.hidden)chatMark(chatRoom());const t=document.getElementById('chattabs');if(t)t.innerHTML=chatTabs()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&me&&chatOpen())chatRefresh()});
const chatTabs=()=>chatRoomsOf().map(r=>{const n=r===chatRoom()?0:chatUnread(r);return `<button data-a="chatroom" data-v="${r}" class="${r===chatRoom()?'on':''}">${CHAT_ROOMS[r]}${n?` <b class="chn">${n}</b>`:''}</button>`}).join('');
function chatLog(){const L=chatIn(chatRoom());if(!L.length)return '<p class="mute">還沒有留言，發第一則吧。</p>';let day='';
  return L.map(x=>{const d=fmtD(x.t),u=USERS.find(y=>y.id===x.uid),mine=x.uid===me.id;const h=d!==day?`<div class="chd">${d}</div>`:'';day=d;
    return h+`<div class="chm ${mine?'mine':''}"><div class="small mute">${esc(UN(x.uid))}${u?'｜'+(u.role==='hr'?(u.base==='msg'?'訊息班':'電話班'):ROLE_N[u.role]):''}　${fmt(x.t).slice(6)}${mine?` <button class="lk" data-a="chatdel" data-id="${esc(x.id)}">刪除</button>`:''}</div><div class="chb">${esc(x.body)}</div></div>`}).join('')}
function chatPage(){const r=chatRoom();if(!chatErr&&!document.hidden)chatMark(r);
  const body=chatErr?`<div class="card" id="chatlog" data-err="1"><b>聊天室還不能用</b><p class="small">${/schema cache|does not exist|PGRST205/i.test(chatErr)?'資料庫還沒有 chat 資料表。請管理者在 Supabase SQL Editor 執行 chat.sql，再按重試。':esc(chatErr)}</p><button data-a="chatretry">重試</button></div>`
    :`<div class="card chc"><div id="chatlog" data-room="${r}" class="chl" role="log" aria-label="${CHAT_ROOMS[r]}群組訊息">${chatLog()}</div><div class="chf"><textarea id="f-chatmsg" rows="2" maxlength="2000" aria-label="留言內容" placeholder="在「${CHAT_ROOMS[r]}」留言，Enter 送出，Shift+Enter 換行">${esc(chatDraft[r])}</textarea><button class="p" data-a="chatsend">送出</button></div></div>`;
  return shell('chat',`<h1>聊天室</h1><div class="row" style="margin-top:10px"><div class="seg" id="chattabs" role="group" aria-label="群組">${chatTabs()}</div><span class="small mute">${r==='all'?'所有成員都看得到':'只有實習生（電話班、訊息班）看得到'}</span></div>${body}`)}
async function chatSend(){const el=document.getElementById('f-chatmsg'),r=chatRoom(),body=(el?.value||'').trim();if(!body||chatSending)return;chatSending=true;
  const id=uid('h');try{const {error}=await sb.from('chat').insert({id,room:r,body});if(error)throw error;
    chatDraft[r]='';const n=document.getElementById('f-chatmsg');if(n&&chatRoom()===r&&n.value.trim()===body)n.value='';
    if(!chatRows.some(x=>x.id===id))chatPut({id,room:r,uid:me.id,body,t:Date.now()});chatRefresh();const L=document.getElementById('chatlog');if(L)L.scrollTop=L.scrollHeight}
  catch(e){toast('沒有送出：'+(e.message||e))}finally{chatSending=false}}
document.addEventListener('input',e=>{if(e.target.id==='f-chatmsg')chatDraft[chatRoom()]=e.target.value});
document.addEventListener('keydown',e=>{if(e.target.id==='f-chatmsg'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();chatSend()}});
