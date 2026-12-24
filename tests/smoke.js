// 冒煙測試：起本機模擬後端，5 種角色各登入並逛過所有導覽頁，確認沒有程式錯誤。
const {spawn}=require('child_process');const path=require('path');
const {chromium}=require('playwright');
const PORT=process.env.TEST_PORT||'8791',URL='http://localhost:'+PORT+'/';
const NOISE=/\/api\/ai\/|ERR_CONNECTION_REFUSED|Failed to load resource/;
(async()=>{
  const srv=spawn('node',[path.join(__dirname,'../dev/mock-server.js')],{env:{...process.env,PORT},stdio:'ignore'});
  const stop=()=>{try{srv.kill()}catch(e){}};
  let bad=0;
  try{
    for(let i=0;i<50;i++){try{const r=await fetch(URL);if(r.ok)break}catch(e){}await new Promise(r=>setTimeout(r,200))}
    const b=await chromium.launch({args:['--no-sandbox']});
    for(const who of ['王小明','陳小芳','測試主管','測試總監','測試管理員']){
      const p=await (await b.newContext({viewport:{width:1300,height:900}})).newPage();const errs=[];
      p.on('pageerror',e=>errs.push('pageerror: '+e.message));
      p.on('console',m=>{if(m.type()==='error'&&!NOISE.test(m.text()))errs.push('console: '+m.text())});
      await p.goto(URL);await p.waitForSelector('#f-who',{timeout:10000});
      const opts=await p.locator('#f-who option').allInnerTexts();
      await p.selectOption('#f-who',{index:opts.findIndex(o=>o.startsWith(who))});
      await p.fill('#f-pw','ats2026');await p.click('[data-a=dologin]');await p.waitForTimeout(1500);
      const hashes=await p.evaluate(()=>[...new Set([...document.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href')))].slice(0,20));
      for(const h of hashes){await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(250)}
      if(who==='測試總監'){await p.evaluate(()=>{location.hash='dash'});await p.waitForTimeout(250)}
      const body=await p.evaluate(()=>document.body.innerText.length);const ok=(hashes.length>=3||(who==='測試總監'&&body>200))&&!errs.length;if(!ok)bad++;
      console.log((ok?'PASS ':'FAIL ')+who+' 頁數 '+hashes.length+(errs.length?' '+JSON.stringify(errs.slice(0,3)):''));
      await p.close();
    }
    await b.close();
  }finally{stop()}
  process.exit(bad?1:0);
})();
