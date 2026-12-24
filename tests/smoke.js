// 冒煙測試：起本機模擬後端，5 種角色各用桌機與手機（iPhone 15 Pro Max 430×932）登入並逛過所有導覽頁，
// 確認沒有程式錯誤、沒有橫向溢出；另測電訪錄音：電話班上傳、主管播放。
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
    const login=async(who,phone)=>{const c=await b.newContext(phone?{viewport:{width:430,height:932},isMobile:true,hasTouch:true}:{viewport:{width:1300,height:900}});const p=await c.newPage();p.errs=[];
      p.on('pageerror',e=>p.errs.push('pageerror: '+e.message));
      p.on('console',m=>{if(m.type()==='error'&&!NOISE.test(m.text()))p.errs.push('console: '+m.text())});
      await p.goto(URL);await p.waitForSelector('#f-who',{timeout:10000});
      const opts=await p.locator('#f-who option').allInnerTexts();
      await p.selectOption('#f-who',{index:opts.findIndex(o=>o.startsWith(who))});
      await p.fill('#f-pw','ats2026');await p.click('[data-a=dologin]');await p.waitForTimeout(1500);return p};
    const done=(name,ok,note)=>{if(!ok)bad++;console.log((ok?'PASS ':'FAIL ')+name+(note?' '+note:''))};
    const walk=async(who,phone)=>{const p=await login(who,phone),wide=[];
      const hashes=await p.evaluate(()=>[...new Set([...document.querySelectorAll('.side a[href^="#"],main a[href^="#"]')].map(a=>a.getAttribute('href')))].slice(0,20));
      for(const h of hashes){await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(250);if(await p.evaluate(()=>document.scrollingElement.scrollWidth>innerWidth+1))wide.push(h)}
      if(who==='測試總監'){await p.evaluate(()=>{location.hash='dash'});await p.waitForTimeout(250)}
      const body=await p.evaluate(()=>document.body.innerText.length);const nav=!phone||/總監|管理員/.test(who)||await p.locator('.mtab').isVisible();
      done(who+(phone?'（手機）':''),(hashes.length>=3||(/總監|管理員/.test(who)&&body>200))&&!p.errs.length&&!wide.length&&nav,'頁數 '+hashes.length+(p.errs.length?' '+JSON.stringify(p.errs.slice(0,3)):'')+(wide.length?' 橫向溢出 '+wide.join(' '):'')+(nav?'':' 沒有底部選單'));
      await p.close()};
    await Promise.all(['王小明','陳小芳','測試主管','測試總監','測試管理員'].flatMap(w=>[walk(w,false),walk(w,true)]));
    // 錄音
    const n=16000,wav=Buffer.alloc(44+n*2);wav.write('RIFF',0);wav.writeUInt32LE(36+n*2,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(n*2,40);
    const hr=await login('王小明',true);await hr.evaluate(()=>{location.hash='phone'});await hr.waitForSelector('input[data-aud]',{state:'attached'});
    const id=await hr.getAttribute('input[data-aud]','data-aud');await hr.setInputFiles('input[data-aud]',{name:'t.wav',mimeType:'audio/wav',buffer:wav});await hr.waitForSelector('.audc [data-a=audplay]',{timeout:8000});await hr.waitForTimeout(800);
    const mg=await login('測試主管',true);await mg.evaluate(id=>{location.hash='cand-'+id},id);await mg.click('[data-a=audplay]',{timeout:8000});await mg.waitForTimeout(1000);
    const st=await mg.evaluate(()=>{const x=document.querySelector('#apl audio');return x&&[x.readyState,x.duration,x.error&&x.error.code]});
    done('錄音上傳與主管播放',!!st&&st[1]>1.9&&!st[2]&&!hr.errs.length&&!mg.errs.length,JSON.stringify(st));
    await b.close();
  }finally{stop()}
  process.exit(bad?1:0);
})();
