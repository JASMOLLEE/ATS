/* ---------- login ---------- */
function login(){const need=!cfg.url||!cfg.key;
  return `<div class="login"><section class="art"><div class="logo" style="font-size:28px">${logoHtml()}</div>
 <div><h1>門市招募，<br>從 104 到報到一條線。</h1><p style="max-width:34em;opacity:.95">一個門市、一套流程：實習生 分電話班與訊息班協作，主管只看重點摘要做決定。</p>
 <div class="flow">${FLOW.map(s=>`<span>${SL[s]}</span>`).join('')}</div></div>
 <p class="small mute">資料存在公司的 Supabase 資料庫，登入後才看得到。</p></section>
 <section class="who"><h2>${need?'連線設定':'登入'}</h2>
 ${need?`<p class="mute small" style="margin:0">第一次使用：填入 Supabase 專案網址與 anon（publishable）key，只會存在這台瀏覽器。也可以直接寫進檔案開頭的 SUPABASE_URL／SUPABASE_ANON_KEY。</p>
 <label>專案網址<input id="f-url" placeholder="https://xxxx.supabase.co" value="${esc(cfg.url)}"></label><label>anon key<input id="f-key" value="${esc(cfg.key)}"></label>
 <p id="lerr" role="alert" style="color:var(--ald);margin:0;font-weight:700"></p><button class="p" data-a="savecfg" style="min-height:44px">儲存並繼續</button>`
 :`${loginList.length?`<fieldset id="f-who" class="whopick"><legend>我是</legend>${loginList.map(r=>`<label><input type="radio" name="who" value="${esc(r.email)}"${r.email===(localStorage.getItem('ats_last')||'')?' checked':''}><span><b>${esc(r.name)}</b><small>${ROLE_N[r.role]||r.role}</small></span></label>`).join('')}</fieldset>`:''}
 ${loginList.length?'':'<label>Email<input id="f-acct" type="email" autocomplete="username"></label>'/* 名單讀不到時才用 Email，不然會沒辦法登入 */}<label>${loginList.length?'團隊通關碼':'密碼'}<input id="f-pw" type="password" autocomplete="current-password"></label>
 <p id="lerr" role="alert" style="color:var(--ald);margin:0;font-weight:700">${esc(authMsg||(window.supabase?'':'無法載入連線元件'))}</p>
 <button class="p" data-a="dologin" style="min-height:44px">登入</button>
 <p class="mute small" style="margin:0">帳號由管理者在 Supabase 建立並設定 實習生／主管角色。${cfg.url&&!SUPABASE_URL?'<a href="#" data-a="resetcfg">改連線設定</a>':''}</p>`}
</section></div>`}
