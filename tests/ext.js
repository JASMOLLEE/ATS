// 104 擴充功能：真的把 104-extension/ 裝進 Chromium，104 用模擬頁面。從系統按拉取 → 登入 → 自動讀完 → 填訊息 → 人按傳送 → 自動記錄。
const {spawn}=require('child_process'),path=require('path'),fs=require('fs'),os=require('os'),{chromium}=require('playwright');
const PORT=process.env.TEST_PORT_EX||'8797',URL='http://localhost:'+PORT+'/',EXE=process.env.PW_CHROME,EXT=path.join(__dirname,'../104-extension');
const J='(特力屋_全台擴大招募)特力屋管家(居家修繕顧問)',P=['測甲一','測乙二','測丙三'];
const chat=`<!doctype html><meta charset=utf-8><div style="display:flex"><ul style="width:300px">${P.map((n,i)=>`<li><div class="chat-list-title" title="${n} ${J}" data-i="${i}">${n}</div><div>${J}</div><div>回覆 ${n}</div><div>剛剛</div></li>`).join('')}</ul><section style="flex:1"><div id=H></div><div id=D style="display:grid"></div><textarea class="inputbox-textarea"></textarea><button id=S>傳送訊息</button></section></div><script>
const P=${JSON.stringify(P)},J=${JSON.stringify(J)},add=(t,me)=>{const d=document.createElement('div');d.className='chat-dialog-text';d.style.cssText='width:40%;justify-self:'+(me?'end':'start');d.textContent=t;D.append(d)};function go(i){history.pushState(null,'','/message/msgMaster/1/'+i);H.innerHTML='<b>'+P[i]+'</b> <span>'+J+'</span>';D.innerHTML='';setTimeout(()=>{add('我們是特力屋招募團隊',1);add('我是'+P[i]+'，平日下午可以電訪',0)},200)}
const ta=document.querySelector('textarea');S.onclick=()=>{add(ta.value,1);ta.value=''};document.querySelectorAll('.chat-list-title').forEach(e=>e.onclick=()=>go(+e.dataset.i));go(+(location.pathname.match(/\\/(\\d+)$/)||[0,0])[1])</script>`;
(async()=>{const srv=spawn('node',[path.join(__dirname,'../dev/mock-server.js')],{env:{...process.env,PORT},stdio:'ignore'}),dir=fs.mkdtempSync(path.join(os.tmpdir(),'atsx'));let bad=0,cx;const ok=(n,c,x='')=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+x))};
 try{for(let i=0;i<50;i++){try{if((await fetch(URL)).ok)break}catch(e){}await new Promise(r=>setTimeout(r,200))}
  cx=await chromium.launchPersistentContext(dir,{headless:false,viewport:{width:1300,height:850},...(EXE?{executablePath:EXE}:{channel:'chromium'}),args:['--headless=new','--no-sandbox','--disable-extensions-except='+EXT,'--load-extension='+EXT]});cx.setDefaultTimeout(15000);await cx.addInitScript(()=>{try{localStorage.setItem('ats-ext','1')}catch(e){}});/* 擴充功能預設關閉，測試時打開 */
  let signed=false;await cx.route(/^https:\/\/[a-z]+\.104\.com\.tw\//,r=>{const u=r.request().url(),h=b=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset=utf-8>'+b});
   if(u.startsWith('https://bsignin.')){if(/ok=1/.test(u)){signed=true;return r.fulfill({status:302,headers:{location:'https://vip.104.com.tw/home'}})}return h('<h1>104 登入</h1><a id=in href="?ok=1">登入</a>')}
   if(!signed)return h('<script>location.replace("https://bsignin.104.com.tw/login")</script>');return /\/message\//.test(u)?r.fulfill({contentType:'text/html',body:chat}):h('<h1>104 首頁</h1><a href="/message/msgMaster/1/0">訊息</a>')});
  const a=await cx.newPage();a.on('pageerror',e=>ok('系統錯誤',false,e.message));await a.goto(URL+'#import');await a.waitForSelector('#f-whoq');ok('沒登入時沒有拉取按鈕',!await a.locator('#xpull').count());
  const o=await a.locator('#f-who option').allInnerTexts();await a.selectOption('#f-who',{index:o.findIndex(x=>x.startsWith('陳小芳'))},{force:true});await a.fill('#f-pw','ats2026');await a.click('[data-a=dologin]');await a.waitForSelector('.sm');await a.evaluate(()=>{location.hash='import'});await a.waitForSelector('#xpull');ok('裝了擴充功能才出現拉取按鈕',true);
  const cands=()=>a.evaluate(async()=>{const tk=JSON.parse(localStorage[Object.keys(localStorage).find(k=>/auth-token/.test(k))]).access_token;return (await(await fetch('/rest/v1/candidates?select=id,data',{headers:{authorization:'Bearer '+tk}})).json()).map(x=>x.data)});
  const [p]=await Promise.all([cx.waitForEvent('page'),a.click('#xpull')]);p.on('pageerror',e=>ok('104 頁錯誤',false,e.message));await p.waitForSelector('#in');ok('沒登入會停在 104 登入頁',/bsignin/.test(p.url()));
  await p.click('#in');await p.waitForSelector('.chat-list-title',{timeout:20000});ok('登入後自動回到聊天頁',true);if(process.env.SHOT){await p.waitForTimeout(1500);await p.screenshot({path:process.env.SHOT+'-read.png'})}
  await a.waitForFunction(n=>n.every(x=>document.querySelector('main').innerText.includes(x)),P,{timeout:40000});ok('讀完自動回到系統，三位都在',true);await a.waitForTimeout(1500);
  let c=await cands();ok('對話沒有配錯人',P.every(n=>{const k=c.find(x=>x.name===n);return k&&JSON.stringify(k.msgHist).includes('我是'+n)&&/msgMaster/.test(k.chatUrl)}),JSON.stringify(c.filter(x=>P.includes(x.name)).map(x=>[x.name,x.chatUrl])));
  if(process.env.SHOT)await a.screenshot({path:process.env.SHOT+'-ats.png'});
  /* 填訊息：開到第二位，填好但不送 */
  await a.locator('tr',{hasText:P[1]}).locator('[data-a=impfull]').first().click();for(let i=0;i<5&&await a.locator('.whr.need').count();i++)await a.locator('.whr.need').first().locator('button').first().click();const msg=await a.inputValue('#f-chat');await a.click('[data-a=impfill]');
  await p.waitForFunction(()=>document.querySelector('textarea')?.value.length>10&&/已填好/.test(document.querySelector('#atsx').shadowRoot.textContent));ok('開到對的人並填好訊息',await p.inputValue('textarea')===msg&&await p.innerText('#H b')===P[1]);
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'-fill.png'});await p.waitForTimeout(1200);c=(await cands()).find(x=>x.name===P[1]);ok('沒按傳送就不送出、不記錄',!c.sentSlotsAt&&!(await p.innerText('#D')).includes(msg.slice(0,20)));
  await p.click('#S');await a.waitForFunction(()=>!document.querySelector('#dlg').open);await a.waitForTimeout(1200);c=(await cands()).find(x=>x.name===P[1]);ok('自己按傳送後自動記錄',c.sentSlotsAt>0&&c.offeredSlots.length>0,JSON.stringify([c.status,c.offeredSlots]));
  /* 再拉一次：都看過，不重讀 */
  await a.click('#xpull');await a.waitForFunction(()=>/都看過了/.test(document.querySelector('#xbar').textContent),null,{timeout:25000});ok('再拉一次只比對，不重讀',await a.locator('#xpull').isEnabled());
  /* 頁面被關掉 */
  await a.click('#xpull');await p.waitForTimeout(300);await p.close();await a.waitForFunction(()=>/被關掉|都看過了/.test(document.querySelector('#xbar').textContent)&&!document.querySelector('#xpull').disabled);ok('104 分頁關掉會說明',true);
  /* 右側選單：在 104 按，結果開回系統 */
  const s=await cx.newPage();await s.goto('https://vip.104.com.tw/home');await s.locator('#atsx #o').click();await s.locator('#atsx #r').click();await s.waitForSelector('#atspanel');ok('頁面不對時不讀取',/沒有可以帶入/.test(await s.innerText('#atspanel')));
 }catch(e){bad++;console.log('FAIL',e.message.slice(0,600));if(process.env.SHOT&&cx)for(const [i,p] of cx.pages().entries()){console.log(p.url());await p.screenshot({path:process.env.SHOT+'-err'+i+'.png'}).catch(()=>{})}}finally{await cx?.close().catch(()=>{});srv.kill();fs.rmSync(dir,{recursive:true,force:true})}
 console.log(bad?bad+' 項失敗':'全部通過');process.exit(bad?1:0)})();
