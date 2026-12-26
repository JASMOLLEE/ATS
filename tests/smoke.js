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
    // 管理中心的備份提醒：三種情境（剛備份、超過 7 天、從沒備份）；紀錄表要有兩種類型與各角色
    {const adm=async sc=>{await fetch(URL+'dev/reset?backup='+sc);const p=await login('測試管理員',false);await p.evaluate(()=>{location.hash='admin'});await p.waitForSelector('.dtabs');
        const top=await p.locator('.dsub').locator('xpath=following-sibling::*[1]').innerText(),warn=await p.locator('.dtabs ~ .banner, .dsub ~ .banner').count();
        await p.click('[data-a=atab][data-v=bk]');await p.waitForSelector('[data-a=bkrole]');const rows=await p.locator('main table tbody tr').allInnerTexts();return {p,top,warn,rows}};
      const ok=await adm('ok'),st=await adm('stale'),no=await adm('none');
      done('備份提醒：剛備份過',/上次完整備份.*3 天前.*測試管理員/.test(ok.top)&&ok.warn===0&&ok.rows.some(r=>/完整備份/.test(r)&&/測試管理員/.test(r))&&ok.rows.some(r=>/分析匯出/.test(r)&&/林小雅（實習生）/.test(r))&&ok.rows.some(r=>/王小明/.test(r))&&!ok.p.errs.length,JSON.stringify([ok.top,ok.warn,ok.rows.length]));
      done('備份提醒：超過 7 天會警示',/12 天前/.test(st.top)&&/已超過 7 天/.test(st.top)&&st.warn===1&&!st.p.errs.length,JSON.stringify([st.top,st.warn]));
      done('備份提醒：從沒備份會警示',/還沒有完整備份/.test(no.top)&&no.warn===1&&!no.rows.some(r=>/完整備份/.test(r))&&no.rows.some(r=>/分析匯出/.test(r))&&!no.p.errs.length,JSON.stringify([no.top,no.warn,no.rows.length]));
      await fetch(URL+'dev/reset?backup=ok')}
    // 分析匯出（Excel）：所有角色都能下載；完整備份（JSON）：依管理員勾選的角色
    {const EX=require('exceljs'),fs=require('fs');
      const openBk=async p=>{await p.locator('[data-a=backup]').first().evaluate(e=>e.click());await p.waitForSelector('[data-a=bkdl]')};
      const bm=await login('測試主管',false);await openBk(bm);
      const warn=await bm.locator('.banner:has-text("個資")').count();
      const [bd]=await Promise.all([bm.waitForEvent('download'),bm.click('[data-a=bkdl]')]);const bbuf=fs.readFileSync(await bd.path());
      const wb=new EX.Workbook();await wb.xlsx.load(bbuf);const ws=wb.getWorksheet('1 候選人紀錄');
      done('分析匯出（主管）',warn===1&&bbuf.subarray(0,2).toString()==='PK'&&/\.xlsx$/.test(bd.suggestedFilename())&&!!ws&&ws.actualRowCount>5&&!bm.errs.length,JSON.stringify([warn,bd.suggestedFilename(),ws&&ws.actualRowCount,bm.errs]));
      const [fd]=await Promise.all([bm.waitForEvent('download'),bm.click('[data-a=bkfull]')]);const fj=JSON.parse(fs.readFileSync(await fd.path(),'utf8'));
      done('完整備份（主管，預設有權限）',fj.format==='ats-full-backup'&&/\.json$/.test(fd.suggestedFilename())&&fj.data.candidates.length>5&&fj.data.app_kv.length>0&&fj.by==='測試主管'&&!bm.errs.length,JSON.stringify([fd.suggestedFilename(),fj.counts,bm.errs]));
      await bm.waitForTimeout(2500);
      // 管理中心看得到「已備份、被誰備份」
      const ad=await login('測試管理員',false);await ad.evaluate(()=>{location.hash='admin'});await ad.waitForSelector('.dtabs');const topTxt=await ad.locator('.dsub').locator('xpath=following-sibling::*[1]').innerText();
      await ad.click('[data-a=atab][data-v=bk]');await ad.waitForSelector('[data-a=bkrole]');const bkTxt=await ad.innerText('main');
      done('管理中心顯示誰備份',/由 測試主管 備份/.test(topTxt+bkTxt)&&/完整備份/.test(bkTxt)&&/分析匯出/.test(bkTxt)&&!ad.errs.length,JSON.stringify([topTxt.slice(0,60)]));
      // 總監：可下載分析匯出；沒有完整備份，硬點也下載不了
      const bdr=await login('測試總監',false);await openBk(bdr);
      const noFull=await bdr.locator('[data-a=bkfull]').count()===0;
      const [dd]=await Promise.all([bdr.waitForEvent('download'),bdr.click('[data-a=bkdl]')]);
      let got=false;bdr.on('download',()=>got=true);await bdr.evaluate(()=>{const x=document.createElement('button');x.dataset.a='bkfull';x.id='fake-bk';document.body.appendChild(x)});await bdr.click('#fake-bk',{force:true});await bdr.waitForTimeout(1500);
      done('總監：能下載分析匯出，不能完整備份',noFull&&/\.xlsx$/.test(dd.suggestedFilename())&&!got&&!bdr.errs.length,JSON.stringify([noFull,got,bdr.errs]));
      // 管理員取消「主管」後，主管就沒有完整備份按鈕
      await ad.locator('[data-a=bkrole][data-r=mgr]').click();await ad.waitForTimeout(2500);
      const bm2=await login('測試主管',false);await openBk(bm2);
      done('管理員可關閉某角色的完整備份',await bm2.locator('[data-a=bkfull]').count()===0&&await bm2.locator('[data-a=bkdl]').count()===1&&!ad.errs.length&&!bm2.errs.length);
    }
    await b.close();
  }finally{stop()}
  process.exit(bad?1:0);
})();
