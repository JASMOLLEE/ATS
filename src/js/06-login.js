/* ---------- login ---------- */
/* 門市帳號的名字就是店名，附上縣市與行政區，打「台中」「內湖」都找得到；門市在前，主管等其他帳號在後 */
function loginOpts(){let last='';try{last=localStorage.getItem('ats_last')||''}catch(e){}
  const at=r=>r.role==='hr'?ST_ALL.findIndex(s=>s.name===r.name):-1,L=loginList.map(r=>({r,i:at(r)})).sort((a,b)=>(a.i<0)-(b.i<0)||a.i-b.i);
  return '<option value="">輸入門市或姓名搜尋</option>'+L.map(({r,i})=>`<option value="${esc(r.email)}"${r.email===last?' selected':''}>${esc(r.name)}（${i<0?ROLE_N[r.role]||r.role:tw2(ST_ALL[i].county)+ST_ALL[i].dist}）</option>`).join('')}
function login(){const need=!cfg.url||!cfg.key;
  return `<div class="login"><section class="art"><div class="logo" style="font-size:28px">${logoHtml()}</div>
 <div><h1>門市招募，<br>從 104 到報到一條線。</h1><p style="max-width:34em;opacity:.95">一個門市、一套流程：實習生 分電話班與訊息班協作，主管只看重點摘要做決定。</p>
 <div class="flow">${FLOW.map(s=>`<span>${SL[s]}</span>`).join('')}</div></div>
 <p class="small mute">資料存在公司的 Supabase 資料庫，登入後才看得到。</p></section>
 <section class="who"><h2>${need?'連線設定':'登入'}</h2>
 ${need?`<p class="mute small" style="margin:0">第一次使用：填入 Supabase 專案網址與 anon（publishable）key，只會存在這台瀏覽器。也可以直接寫進檔案開頭的 SUPABASE_URL／SUPABASE_ANON_KEY。</p>
 <label>專案網址<input id="f-url" placeholder="https://xxxx.supabase.co" value="${esc(cfg.url)}"></label><label>anon key<input id="f-key" value="${esc(cfg.key)}"></label>
 <p id="lerr" role="alert" style="color:var(--ald);margin:0;font-weight:700"></p><button class="p" data-a="savecfg" style="min-height:44px">儲存並繼續</button>`
 :`${loginList.length?`<label>門市或姓名<select id="f-who">${loginOpts()}</select></label>`:''}
 ${loginList.length?'':'<label>Email<input id="f-acct" type="email" autocomplete="username"></label>'/* 名單讀不到時才用 Email，不然會沒辦法登入 */}<label>${loginList.length?'團隊通關碼':'密碼'}<input id="f-pw" type="password" autocomplete="current-password"></label>
 <p id="lerr" role="alert" style="color:var(--ald);margin:0;font-weight:700">${esc(authMsg||(window.supabase?'':'無法載入連線元件'))}</p>
 <button class="p" data-a="dologin" style="min-height:44px">登入</button>
 <p class="mute small" style="margin:0">帳號由管理者在 Supabase 建立並設定 實習生／主管角色。${cfg.url&&!SUPABASE_URL?'<a href="#" data-a="resetcfg">改連線設定</a>':''}</p>`}
</section></div>`}
