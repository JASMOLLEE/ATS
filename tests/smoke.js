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
    // 主管審核：列表不放按鈕，點進去才有；通過後拿到兩份 PDF；找人搜得到
    const mp=await login('測試主管',false);await mp.evaluate(()=>{location.hash='pending'});await mp.waitForSelector('.mrow');const none=await mp.locator('.mrow [data-a=m-pass]').count()===0;
    await mp.locator('.mrow:has-text("歐陽芷涵") .mgo').click();await mp.waitForSelector('.dbtn [data-a=m-pass]');const zones=await mp.locator('.zones h2 i').count();
    const dl=[];mp.on('download',d=>dl.push(d));await mp.click('.dbtn [data-a=m-pass]');await mp.click('#dlgok');for(let i=0;i<40&&dl.length<2;i++)await mp.waitForTimeout(250);
    const heads=[];for(const d of dl)heads.push(require('fs').readFileSync(await d.path()).subarray(0,5).toString());
    done('主管審核與兩份 PDF',none&&zones===4&&heads.length===2&&heads.every(h=>h==='%PDF-')&&!mp.errs.length,JSON.stringify([none,zones,heads,mp.errs]));
    // 凍結分數：通過當下把分數記進時間軸（格式「凍結分數 N、A/B/C 級」）
    await mp.evaluate(()=>{location.hash='find'});await mp.fill('#f-fq','歐陽芷涵');await mp.waitForTimeout(300);const fid=await mp.locator('#fres .fdc a').first().getAttribute('href');await mp.evaluate(h=>{location.hash='cand-'+h.split('-').pop()},fid);await mp.waitForTimeout(400);
    const frz=await mp.evaluate(()=>/審核通過（凍結分數 \d+、[ABC] 級）/.test(document.body.innerText));done('通過時凍結分數',frz&&!mp.errs.length,String(frz));
    await mp.evaluate(()=>{location.hash='find'});await mp.fill('#f-fq','五金 門市');await mp.waitForTimeout(300);const f=await mp.locator('#fres .fdc').count();done('找人',f>=1&&!mp.errs.length,'「五金 門市」'+f+' 位');
    await mp.click('[data-tb=bell]');const bl=await mp.locator('#tbbell a').count();await mp.fill('#tbq','鄭雅婷');const tr=await mp.locator('#tbres a[href^="#c"]').count();await mp.fill('#tbq','');done('鈴鐺與上方搜尋',bl>=1&&tr>=1&&!mp.errs.length,`待辦 ${bl}、結果 ${tr}`);
    await mp.evaluate(()=>{location.hash='find'});await mp.click('#f-lcq');await mp.locator('#f-lcq').pressSequentially('高雄');await mp.press('#f-lcq','Enter');await mp.waitForTimeout(200);done('縣市可輸入',await mp.inputValue('#f-lcq')==='高雄市'&&!mp.errs.length,await mp.inputValue('#f-lcq'));await mp.fill('#f-lcq','');await mp.press('#f-lcq','Enter');await mp.waitForTimeout(200);
    // 看板拖曳：邀約 → 電訪，狀態一起改，可以復原
    await mp.evaluate(()=>{location.hash='list'});const kc=mp.locator('.col[data-drop=invite] .kc').first(),kn=await kc.locator('.mgo').innerText();await kc.dragTo(mp.locator('.col[data-drop=phone] h3'),{sourcePosition:{x:25,y:15}});
    const inP=mp.locator('.col[data-drop=phone] .kc',{hasText:kn}),moved=await inP.waitFor({timeout:4000}).then(()=>true,()=>false);await mp.click('#kbs button',{timeout:4000}).catch(()=>{});await mp.waitForTimeout(300);
    done('看板拖曳與復原',moved&&await inP.count()===0&&!mp.errs.length,kn);
    // 面談結果：對方在排面談前就婉拒（潘柏安），不能算「面試後不錄取」；真的面談過又不錄取（石雅文）仍要算
    const mr=await login('測試主管',false);await mr.evaluate(()=>{location.hash='confirm'});await mr.waitForSelector('.cfr');
    await mr.locator('.cfr:has-text("潘柏安") [data-a=ivno]').click();await mr.selectOption('select[name=why]',{index:1});await mr.click('#dlgok');await mr.waitForTimeout(400);
    await mr.evaluate(()=>{location.hash='result'});await mr.waitForSelector('.cfr:has-text("石雅文") [data-a=ivno]');
    await mr.locator('.cfr:has-text("石雅文") [data-a=ivno]').click();await mr.selectOption('select[name=why]',{index:1});await mr.click('#dlgok');await mr.waitForTimeout(400);
    await mr.click('[data-a=rstab][data-v=done]');await mr.waitForTimeout(300);
    const declined=await mr.locator('.cfr:has-text("潘柏安")').count(),notHired=await mr.locator('.cfr:has-text("石雅文")').innerText();
    done('面談前婉拒不算不錄取、面談後不錄取照算',declined===0&&/不錄取/.test(notHired)&&!mr.errs.length,`潘柏安 ${declined} 筆、石雅文「${notHired.includes('不錄取')?'不錄取':'?'}」`+(mr.errs.length?' '+JSON.stringify(mr.errs.slice(0,2)):''));
    // 錄取分析：統計＋明細。前面主管通過了歐陽芷涵，所以她要有凍結分數；可搜尋、篩選；總監看得到但沒有連結
    {const an=async(who)=>{const p=await login(who,false);await p.evaluate(()=>{location.hash='analysis'});await p.waitForSelector('#ares tbody tr');return p};
      const m=await an('測試主管');const tops=await m.locator('.dk').count(),tabs=await m.locator('.an .dcard h3').allInnerTexts(),all=await m.locator('#ares tbody tr').count();
      await m.fill('#f-aq','歐陽');await m.waitForTimeout(300);const r1=await m.locator('#ares tbody tr').count(),txt=await m.locator('#ares tbody tr').first().innerText(),href=await m.locator('#ares tbody a').first().getAttribute('href');
      await m.fill('#f-aq','');await m.selectOption('#f-ars','pass');await m.waitForTimeout(400);const rp=await m.locator('#ares tbody tr').count();
      await m.selectOption('#f-agr','none');await m.waitForTimeout(300);const none=await m.locator('#ares tbody tr').count();
      done('錄取分析：統計與明細（主管）',tops===4&&tabs.length>=4&&all>10&&r1===1&&/\d+\s*（[ABC]）/.test(txt)&&/^#(card|cand)-/.test(href)&&rp>=1&&none<=rp&&!m.errs.length,JSON.stringify([tops,tabs,all,r1,txt.replace(/\s+/g,' '),href,rp,none,m.errs]));
      const d=await an('測試總監');const dl=await d.locator('#ares tbody a').count(),dr=await d.locator('#ares tbody tr').count(),back=await d.locator('a.btn:has-text("回主頁")').count();
      done('錄取分析：總監看得到、沒有連結',dr>10&&dl===0&&back===1&&!d.errs.length,JSON.stringify([dr,dl,back,d.errs]));
      const a=await an('測試管理員');done('錄取分析：管理員',await a.locator('.dk').count()===4&&!a.errs.length,JSON.stringify(a.errs))}
    await b.close();
  }finally{stop()}
  process.exit(bad?1:0);
})();
