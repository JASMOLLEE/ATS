/* ===== 104 擴充功能（104-extension/）：有裝才出現「從 104 拉取」。擴充功能開 104、讀完交回來；讀取與比對規則和書籤同一份 ===== */
let xV='',xMsg='',xBusy=false;const xSent={};
/* 使用者 2026-12-29 指定：擴充功能先不用。要再開把 EXT_ON 改成 true（測試用 localStorage 的 ats-ext 打開） */
const EXT_ON=(()=>{try{return localStorage.getItem('ats-ext')==='1'}catch(e){return false}})();
const xOn=()=>EXT_ON&&!!xV,xPost=o=>postMessage({to:'atsx',...o},location.origin);
const xBtn=()=>xOn()?`<button class="p" id="xpull" data-a="xpull" ${xBusy?'disabled':''}>${xBusy?'拉取中…':'從 104 拉取'}</button>`:'';
const xBar=()=>`<div class="banner" id="xbar" role="status" style="margin-bottom:12px" ${xMsg?'':'hidden'}>${esc(xMsg)}</div>`;
/* 只改這兩塊，不整頁重畫，免得打斷正在看的視窗 */
function xDraw(){const a=document.getElementById('xbar'),p=document.getElementById('xpull');if(a){a.textContent=xMsg;a.hidden=!xMsg}if(p){p.disabled=xBusy;p.textContent=xBusy?'拉取中…':'從 104 拉取'}}
/* 起始頁用最近一次聊天的網址，左側就有對話清單 */
const xUrl=()=>{const L=S.cands.filter(c=>/^https:\/\/(vip|pda)\.104\.com\.tw\/message\//.test(c.chatUrl||'')).sort((a,b)=>(b.chatAt||0)-(a.chatAt||0));return L[0]?.chatUrl||''};
function xFill(x,o,text){const id=uid('x');xSent[id]={x,...o};xPost({t:'fill',id,name:x.name,url:x.url||'',text});toast('正在開啟 104 對話並填好訊息，看過後自己按傳送')}
/* 104 上真的送出後才記錄；內容以實際送出的為準 */
function xDone(id,text){const o=xSent[id];if(!o)return toast('104 已送出，但這一頁重新整理過，請在系統按「我已在 104 送出」');delete xSent[id];const {x,cat,dcat,md,key}=o;
  hlp.amS=hlp.amS||{};if(md==='slots')hlp.amS[key]=o.sel;recSent(x,cat,md==='tpl'?null:[key],dcat,text,md==='slots'?o.hrs:{});delete hlp.amS[key];impCls={sig:'',busy:false,res:{},err:''};
  if(dlg.open&&window.__impNm===x.name)dlg.close();save();render();toast(`已記錄：${x.name} 的訊息已在 104 送出`)}
function xData(b){try{const o=JSON.parse(decodeURIComponent(escape(atob(b.replace(/-/g,'+').replace(/_/g,'/')))));if(!o||!o.m)throw 0}catch(e){xMsg='104 交回來的內容讀不出來，請再拉取一次。';return xDraw()}
  sessionStorage.setItem('tlw-imp',b);impKeep.clear();impCls={sig:'',busy:false,res:{},err:''};xMsg='';xBusy=false;if(location.hash==='#import')render();else location.hash='import'}
addEventListener('message',ev=>{if(ev.source!==window||ev.origin!==location.origin||ev.data?.to!=='ats')return;const d=ev.data;
  if(!EXT_ON)return;
  if(d.t==='hi'){if(!me||!loaded||!isHR())return;const was=xV;xV=String(d.v||'1');xPost({t:'ready',tpl:invTpl(),days:impDays(),jobs:impJobs()});if(!was&&location.hash==='#import'&&!dlg.open)render();return}
  if(!me||!loaded||!isHR())return;
  if(d.t==='check'&&Array.isArray(d.rows))return xPost({t:'checked',id:d.id,r:chkReply(d.rows)});
  if(d.t==='step'){xBusy=true;xMsg=String(d.text||'');return xDraw()}
  if(d.t==='fail'||d.t==='none'){xBusy=false;xMsg=String(d.text||'');xDraw();return toast(xMsg)}
  if(d.t==='data'){xBusy=false;return xData(String(d.b||''))}
  if(d.t==='sent')return xDone(d.id,String(d.text||''));
  if(d.t==='nofill')return toast(String(d.text||''))});
function xPull(){xBusy=true;xMsg='正在開啟 104。要登入就先登入，之後會自動繼續。';xDraw();xPost({t:'pull',days:impDays(),jobs:impJobs(),url:xUrl()})}
