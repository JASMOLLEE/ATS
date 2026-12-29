/* ---------- 管理員中心 ---------- */
let acctList=null,usageList=null,usageErr='';
async function loadAccts(){try{const [p,r]=await Promise.all([sb.from('profiles').select('*').order('created_at'),sb.rpc('login_roster')]);if(p.error)throw p.error;const em={};(r.data||[]).forEach(x=>em[x.name]=x.email);acctList=p.data.map(u=>({...u,email:em[u.name]||''}))}catch(e){acctList=[];toast('讀取帳號失敗：'+(e.message||e))}render()}
async function loadUsage(){try{const {data,error}=await sb.from('ai_usage').select('at,uid,action,model,in_tokens,out_tokens,ok').order('at',{ascending:false}).limit(5000);if(error)throw error;usageList=data;usageErr=''}catch(e){usageList=[];usageErr=e.message||String(e)}render()}
const AH=[['log','異動紀錄'],['snap','版本還原'],['bk','備份'],['users','帳號'],['logins','登入紀錄'],['ai','AI 用量與設定']];
function adminPage(){const tab=view.at||'log';let pane;
  if(tab==='log')pane=logBody();else if(tab==='snap')pane=snapBody();else if(tab==='bk')pane=bkBody();
  else if(tab==='logins')pane=loginPane();
  else if(tab==='users'){if(acctList===null)loadAccts();const RN={hr:'HR',mgr:'主管',dir:'總監',adm:'管理員'};
    pane=dsec('帳號','共 '+(acctList||[]).length+' 個',dtbl(['姓名','Email','角色','門市','預設班別','狀態'],(acctList||[]).map(u=>[`<b>${esc(u.name)}</b>`,esc(u.email||'—'),RN[u.role]||u.role,u.store?esc(hcRows().find(x=>x.code===u.store)?.name||u.store):'—',u.role==='hr'?(u.base==='msg'?'訊息班':'電話班'):'—',u.active?'<span class="pill gr">啟用</span>':'<span class="pill">停用</span>']),'讀取中…',false))
     +`<p class="small mute">新增或停用帳號：Supabase → Authentication 新增使用者，再到 Table Editor 的 profiles 資料表新增一列（id 填該使用者的 UUID，name、role、base）。停用帳號把 active 改成 false。</p>`}
  else{if(usageList===null)loadUsage();const U=usageList||[],now=Date.now(),inD=d=>U.filter(x=>+new Date(x.at)>=now-d*D),sum=(L,k)=>L.reduce((a,x)=>a+(x[k]||0),0),nm={};USERS.forEach(u=>nm[u.id]=u.name);
    const byA=tally(U.map(x=>x.action)),byU=tally(U.map(x=>nm[x.uid]||'（未知）')),AN={fill:'AI 填答',summary:'AI 摘要',reply:'AI 回覆建議',classify:'104 訊息分類',screen:'履歷預審',rcard:'履歷圖卡',interview:'面試題建議',rejects:'退件分析',weekly:'每週週報',card:'制式化圖卡'};
    pane=dsec('AI 狀態','',dk([['服務',aiInfo.ok?(aiInfo.configured?'已連線':'未設定金鑰'):'未連線',aiInfo.ok?esc(aiInfo.provider||''):'找不到 /api/ai'],['模型',esc(aiInfo.model||'—'),'由 ANTHROPIC_MODEL 決定'],['近 7 天呼叫',inD(7).length,'次'],['近 30 天呼叫',inD(30).length,'次']],0))
     +(usageErr?`<div class="banner">讀不到用量紀錄：${esc(usageErr)}。請在 Supabase SQL Editor 執行 <b>admin2.sql</b> 建立 ai_usage 資料表；建立後新的 AI 呼叫才會開始累計。</div>`:'')
     +dk([['近 30 天輸入 tokens',sum(inD(30),'in_tokens').toLocaleString(),''],['近 30 天輸出 tokens',sum(inD(30),'out_tokens').toLocaleString(),''],['失敗次數（30 天）',inD(30).filter(x=>!x.ok).length,'次'],['累計呼叫',U.length,'次']],0)
     +`<div class="d2"><div class="dcard"><h3>依功能</h3>${dtbl(['功能','次數'],byA.map(([l,n])=>[esc(AN[l]||l),n]),'尚無紀錄')}</div><div class="dcard"><h3>依使用者</h3>${dtbl(['使用者','次數'],byU.map(([l,n])=>[esc(l),n]),'尚無紀錄')}</div></div>`
     +dsec('API 設定與擴充','',`<div class="dcard" style="margin-top:0"><ul class="todo" style="margin:0"><li><b>金鑰</b><span>${aiEnvAt()}：<code>ANTHROPIC_API_KEY</code>（${aiInfo.configured?'已設定':'<b style="color:#C4000F">未設定</b>'}）</span></li><li><b>模型</b><span><code>ANTHROPIC_MODEL</code>，沒設定時用 claude-haiku-5-5</span></li><li><b>已接功能</b><span>/api/ai/fill（逐字稿填答）、/api/ai/summary（電訪摘要）、/api/ai/reply（回覆建議）、classify（訊息分類）、screen（履歷預審與追問）、interview（面試題）、rejects（退件分析）、weekly（週報）、card（制式化圖卡與推薦點／疑慮點）</span></li><li><b>改設定後</b><span>重新部署才會生效</span></li></ul><p class="small mute" style="margin:10px 0 0">想新增 AI 功能，告訴開發者即可，會新增一個 /api/ai/ 端點並自動計入這裡的用量。</p></div>`)}
  return shell('admin',`<h1 class="dh1">管理中心</h1><p class="dsub">帳號、異動紀錄、版本還原、備份與 AI 用量</p>${tab==='bk'?'':bkBanner()}<div class="dtabs">${AH.map(([k,l])=>`<button data-a="atab" data-v="${k}" class="${tab===k?'on':''}">${l}</button>`).join('')}</div>${pane}`)}

