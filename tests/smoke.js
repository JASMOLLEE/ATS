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
      await p.goto(URL);await p.waitForSelector('#f-whoq',{timeout:10000});
      const opts=await p.locator('#f-who option').allInnerTexts();
      await p.selectOption('#f-who',{index:opts.findIndex(o=>o.startsWith(who))},{force:true});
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
    // 提早結束：沒填必填也能結束；沒寫原因會擋下；不適合的送主管審核，主管不通過後不列入待傳婉拒訊息；可以復原
    {const p=await login('王小明',false);await p.evaluate(()=>{location.hash='phone'});await p.waitForSelector('[data-a=endearly]');
      const id=await p.getAttribute('[data-a=endearly]','data-id'),nm=(await p.innerText('.cbx h2')).trim();
      const get=()=>p.evaluate(async id=>{const tk=JSON.parse(localStorage[Object.keys(localStorage).find(k=>/auth-token/.test(k))]).access_token;return (await(await fetch('/rest/v1/candidates?select=id,data&id=eq.'+id,{headers:{authorization:'Bearer '+tk}})).json()).map(x=>x.data).find(x=>x.id===id)},id);
      const end=async(r,t)=>{await p.click('[data-a=endearly][data-id="'+id+'"]');await p.selectOption('#f-endr',r,{force:true});await p.fill('#f-note',t);await p.click('#dlgok');await p.waitForTimeout(300)};
      await p.evaluate(id=>{location.hash='phone-'+id},id);await p.waitForTimeout(300);
      await end('no','');const blocked=await p.locator('#dlg[open]').count()===1;await p.click('#dlgf button[value=cancel]');await p.waitForTimeout(200);
      await end('no','不能接受外勤');await p.waitForTimeout(1300);const x=await get();
      done('提早結束：不適合',blocked&&x.stage==='phone'&&!x.reject&&x.review?.state==='pending'&&x.review.early===1&&x.summary.rec==='不推薦'&&x.summary.comment==='不能接受外勤'&&x.callAppt.done,JSON.stringify([nm,blocked,x.stage,x.review,x.summary?.rec]));
      await p.locator('button',{hasText:'復原'}).first().click();await p.waitForTimeout(1500);const y=await get();
      await p.evaluate(id=>{location.hash='phone-'+id},id);await p.waitForTimeout(400);await end('decl','已經找到工作');await p.waitForTimeout(1300);const z=await get();
      done('提早結束：復原與對方沒意願',y.stage==='phone'&&!y.review&&z.stage==='reject'&&z.reject.reason==='候選人婉拒'&&!z.reject.tell&&!p.errs.length,JSON.stringify([y.stage,z.reject,p.errs]));
      // 主管看得到「提早結束」與原因；按不通過後，實習生不用傳婉拒訊息
      await p.evaluate(()=>{location.hash='home'});await p.waitForTimeout(200);await p.evaluate(()=>{location.hash='phone'});await p.waitForSelector('[data-a=endearly]');
      const id2=await p.getAttribute('[data-a=endearly]','data-id');await p.click('[data-a=endearly]');await p.fill('#f-note','只想做內勤');await p.click('#dlgok');await p.waitForTimeout(1500);
      const m=await login('測試主管',false);await m.evaluate(()=>{location.hash='pending'});await m.waitForTimeout(400);const tag=/提早結束/.test(await m.innerText('main'));
      await m.evaluate(i=>{location.hash='card-'+i},id2);await m.waitForTimeout(500);const why=/只想做內勤/.test(await m.innerText('main'));
      await m.click('[data-a=m-fail]');await m.click('#dlgok');await m.waitForTimeout(1500);
      const w=await m.evaluate(async i=>{const tk=JSON.parse(localStorage[Object.keys(localStorage).find(k=>/auth-token/.test(k))]).access_token;return (await(await fetch('/rest/v1/candidates?select=id,data',{headers:{authorization:'Bearer '+tk}})).json()).map(x=>x.data).find(x=>x.id===i)},id2);
      done('提早結束：主管審核',tag&&why&&w.stage==='reject'&&w.reject.reason==='主管未通過'&&!w.reject.tell&&!m.errs.length,JSON.stringify([tag,why,w.stage,w.reject,m.errs]));await m.close();await p.close()}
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
    // 不通過也要凍結：實際對范姜士傑按「不通過」，時間軸要出現「審核不通過（凍結分數 N、X 級）」
    await mp.evaluate(()=>{location.hash='pending'});await mp.waitForSelector('.mrow');await mp.locator('.mrow:has-text("范姜士傑") .mgo').click();await mp.waitForSelector('.dbtn [data-a=m-fail]');
    await mp.click('.dbtn [data-a=m-fail]');await mp.click('#dlgok');await mp.waitForTimeout(500);
    await mp.evaluate(()=>{location.hash='find'});await mp.fill('#f-fq','范姜士傑');await mp.waitForTimeout(300);const fh=await mp.locator('#fres .fdc a').first().getAttribute('href');await mp.evaluate(h=>{location.hash='cand-'+h.split('-').pop()},fh);await mp.waitForTimeout(400);
    const failTl=await mp.evaluate(()=>document.body.innerText);
    done('不通過時凍結分數',/審核不通過（凍結分數 \d+、[ABC] 級）/.test(failTl)&&!mp.errs.length,String(/凍結分數/.test(failTl)));
    await mp.evaluate(()=>{location.hash='find'});await mp.fill('#f-fq','五金 門市');await mp.waitForTimeout(300);const f=await mp.locator('#fres .fdc').count();done('找人',f>=1&&!mp.errs.length,'「五金 門市」'+f+' 位');
    await mp.click('[data-tb=bell]');const bl=await mp.locator('#tbbell a').count();await mp.fill('#tbq','鄭雅婷');const tr=await mp.locator('#tbres a[href^="#c"]').count();await mp.fill('#tbq','');done('鈴鐺與上方搜尋',bl>=1&&tr>=1&&!mp.errs.length,`待辦 ${bl}、結果 ${tr}`);
    await mp.evaluate(()=>{location.hash='find'});await mp.click('#f-lcq');await mp.locator('#f-lcq').pressSequentially('高雄');await mp.press('#f-lcq','Enter');await mp.waitForTimeout(200);done('縣市可輸入',await mp.inputValue('#f-lcq')==='高雄市'&&!mp.errs.length,await mp.inputValue('#f-lcq'));await mp.fill('#f-lcq','');await mp.press('#f-lcq','Enter');await mp.waitForTimeout(200);
    // 看板拖曳：邀約 → 電訪，狀態一起改，可以復原
    await mp.evaluate(()=>{location.hash='list'});const kc=mp.locator('.col[data-drop=invite] .kc').first(),kn=await kc.locator('.mgo').innerText();await kc.dragTo(mp.locator('.col[data-drop=phone] h3'),{sourcePosition:{x:25,y:15}});
    const inP=mp.locator('.col[data-drop=phone] .kc',{hasText:kn}),moved=await inP.waitFor({timeout:4000}).then(()=>true,()=>false);await mp.click('#kbs button',{timeout:4000}).catch(()=>{});await mp.waitForTimeout(300);
    done('看板拖曳與復原',moved&&await inP.count()===0&&!mp.errs.length,kn);
    // 面談結果：對方在排面談前就婉拒（潘柏安），不能算「面試後不錄取」；真的面談過又不錄取（石雅文）仍要算
    const mr=await login('測試主管',false);
    // 假資料裡本來就有：曾子豪（面談前婉拒）、范家銘（面談後不錄取）。修正前兩人都會被算成面試後不錄取
    await mr.evaluate(()=>{location.hash='result'});await mr.waitForSelector('[data-a=rstab]');await mr.click('[data-a=rstab][data-v=done]');await mr.waitForTimeout(300);
    const seedDone=await mr.locator('.cfr').allInnerTexts(),hrF=await login('王小明',false);await hrF.evaluate(()=>{location.hash='perf'});await hrF.waitForTimeout(800);
    const ivNo=+((await hrF.innerText('main')).match(/面試後未錄用\s*(\d+)/)||[])[1];
    // 用假資料自己算出正確答案（王小明打的電訪裡，真的面談過才被淘汰的人），不寫死數字，之後別人加假資料也不會壞
    const me1='00000000-0000-4000-8000-000000000011',seedC=require('../dev/seed').make().candidates.map(r=>r.data).filter(c=>c.callAppt?.hr===me1&&c.stage==='reject');
    const held=c=>!!(c.interview?.at||c.mg?.result),want=seedC.filter(c=>c.prevStage==='interview'?held(c):['offer','onboard'].includes(c.prevStage)).length,wrong=seedC.filter(c=>['interview','offer','onboard'].includes(c.prevStage)).length;
    done('假資料：面談前婉拒不進已有結果與漏斗',seedDone.some(x=>x.startsWith('范家銘'))&&!seedDone.some(x=>x.startsWith('曾子豪'))&&ivNo===want&&wrong>want&&!mr.errs.length&&!hrF.errs.length,JSON.stringify([seedDone.length,ivNo,want,wrong]));
    await mr.click('[data-a=rstab][data-v=todo]');
    await mr.evaluate(()=>{location.hash='confirm'});await mr.waitForSelector('.cfr');
    await mr.locator('.cfr:has-text("潘柏安") [data-a=ivno]').click();await mr.selectOption('select[name=why]',{index:1});await mr.click('#dlgok');await mr.waitForTimeout(400);
    await mr.evaluate(()=>{location.hash='result'});await mr.waitForSelector('.cfr:has-text("石雅文") [data-a=ivno]');
    await mr.locator('.cfr:has-text("石雅文") [data-a=ivno]').click();await mr.selectOption('select[name=why]',{index:1});await mr.click('#dlgok');await mr.waitForTimeout(400);
    await mr.click('[data-a=rstab][data-v=done]');await mr.waitForTimeout(300);
    const declined=await mr.locator('.cfr:has-text("潘柏安")').count(),notHired=await mr.locator('.cfr:has-text("石雅文")').innerText();
    done('面談前婉拒不算不錄取、面談後不錄取照算',declined===0&&/不錄取/.test(notHired)&&!mr.errs.length,`潘柏安 ${declined} 筆、石雅文「${notHired.includes('不錄取')?'不錄取':'?'}」`+(mr.errs.length?' '+JSON.stringify(mr.errs.slice(0,2)):''));
    // 錄取分析：總覽與明細分成兩個分頁；假資料（dev/seed.js 的分析情境）讓每個部分都有東西可驗證
    {const an=async(who,tab)=>{const p=await login(who,false);await p.evaluate(()=>{location.hash='analysis'});await p.waitForSelector('.an .dtabs');if(tab){await p.click('[data-a=antab][data-v='+tab+']');await p.waitForSelector('#ares tbody tr')}return p};
      const card=(p,t)=>p.locator('.an .dcard',{has:p.locator('h3',{hasText:t})});
      const m=await an('測試主管');
      // 總覽：四張數字卡、六個表、百分比與「樣本太少」都有出現；明細不在這一頁
      const kpi=await m.locator('.an .dk').count(),h3=await m.locator('.an .dcard h3').allInnerTexts(),noDetail=await m.locator('#ares').count()===0;
      const gr=await card(m,'依分數等級').locator('tbody tr').allInnerTexts(),grA=gr.find(x=>/^A 級/.test(x))||'',grC=gr.find(x=>/^C 級/.test(x))||'',grN=gr.find(x=>/^未凍結/.test(x))||'';
      const sc=await card(m,'凍結分數').locator('tbody tr').allInnerTexts();
      const endH=await card(m,'結束原因').locator('thead th').allInnerTexts();
      const ta=await card(m,'依 TA').locator('tbody tr').allInnerTexts();
      const ends=['訊息婉拒','邀約階段結束','電訪後結束','主管未通過','面談前婉拒','面談後不錄取','錄取後婉拒'];
      done('錄取分析：總覽的每個部分',kpi===4&&h3.length===6&&noDetail&&gr.length===4&&/%/.test(grA)&&/樣本太少/.test(grC)&&/^未凍結\s+\d/.test(grN)&&sc.length===6&&sc.every(x=>/\d+\s*分/.test(x)&&!/樣本太少/.test(x))&&ends.every(e=>endH.includes(e))&&ta.length>=7&&ta.some(x=>/樣本太少/.test(x))&&ta.some(x=>/%/.test(x))&&!m.errs.length,JSON.stringify([kpi,h3,gr,sc,endH,ta.length,m.errs]));
      // 從總覽點「A 級」跳到明細，只剩 A 級的人
      await card(m,'依分數等級').locator('button.lk',{hasText:'A 級'}).click();await m.waitForSelector('#ares tbody tr');
      const dtOn=await m.locator('[data-a=antab][data-v=dt].on').count(),aRows=await m.locator('#ares tbody tr').allInnerTexts();
      done('錄取分析：點分組跳到明細',dtOn===1&&aRows.length>=10&&aRows.every(x=>/（A）/.test(x)),JSON.stringify([dtOn,aRows.length]));
      // 明細：搜尋、結果篩選、TA 篩選、清除；邱柏翰與曾怡君（已錄取）要有凍結分數，且連回人選
      await m.click('[data-a=anclr]').catch(()=>{});await m.fill('#f-aq','邱柏翰');await m.waitForTimeout(300);const q1=await m.locator('#ares tbody tr').allInnerTexts(),href=await m.locator('#ares tbody a').first().getAttribute('href');
      await m.fill('#f-aq','曾怡君');await m.waitForTimeout(300);const q2=await m.locator('#ares tbody tr').allInnerTexts();
      await m.fill('#f-aq','歐陽');await m.waitForTimeout(300);const q3=await m.locator('#ares tbody tr').allInnerTexts();
      await m.fill('#f-aq','');await m.selectOption('#f-ars','no');await m.waitForTimeout(400);const no=await m.locator('#ares tbody tr').allInnerTexts();
      await m.selectOption('#f-ars','kept');await m.waitForTimeout(400);const kept=await m.locator('#ares tbody tr').allInnerTexts();
      await m.selectOption('#f-ars','fail');await m.waitForTimeout(400);const fl=await m.locator('#ares tbody tr').allInnerTexts();
      await m.selectOption('#f-ars','');await m.selectOption('#f-ata','1 門市服務');await m.waitForTimeout(400);const t1=await m.locator('#ares tbody tr').allInnerTexts();
      await m.click('[data-a=anclr]');await m.waitForSelector('#ares tbody tr');const shown=await m.locator('#ares tbody tr').count(),all=+((await m.innerText('#ares [role=status]')).match(/共\s*(\d+)\s*位/)||[])[1];
      done('錄取分析：明細的搜尋與篩選',q1.length===1&&/（A）/.test(q1[0])&&!/未凍結/.test(q1[0])&&/^#(card|cand)-/.test(href)&&q2.length===1&&/（B）/.test(q2[0])&&!/未凍結/.test(q2[0])&&q3.length===1&&/（[ABC]）/.test(q3[0])&&no.length>=6&&no.every(x=>/不錄取/.test(x))&&kept.length>=8&&kept.every(x=>/90 天在職/.test(x))&&fl.length>=9&&t1.length>=8&&t1.every(x=>/1 門市服務/.test(x))&&all>=60&&shown===50&&!m.errs.length,JSON.stringify([q1,q2,q3,no.length,kept.length,fl.length,t1.length,all,m.errs]));
      // 凍結分數與「現在重算」不同時，兩個都要看得到
      await m.fill('#f-aq','趙心怡');await m.waitForTimeout(300);const dr=(await m.locator('#ares tbody tr').first().innerText()).replace(/\s+/g,' ');
      done('錄取分析：凍結與現在重算並列',/92（A）/.test(dr)&&/現在重算 98/.test(dr),dr);
      const d=await an('測試總監','dt');const dl=await d.locator('#ares tbody a').count(),dr2=await d.locator('#ares tbody tr').count(),back=await d.locator('a.btn:has-text("回主頁")').count();
      done('錄取分析：總監看得到、沒有連結',dr2>10&&dl===0&&back===1&&!d.errs.length,JSON.stringify([dr2,dl,back,d.errs]));
      const a=await an('測試管理員');done('錄取分析：管理員',await a.locator('.an .dk').count()===4&&!a.errs.length,JSON.stringify(a.errs))}
    // 管理中心的備份提醒：三種情境（剛備份、超過 7 天、從沒備份）；紀錄表要有兩種類型與各角色
    {const adm=async sc=>{await fetch(URL+'dev/reset?backup='+sc);const p=await login('測試管理員',false);await p.evaluate(()=>{location.hash='admin'});await p.waitForSelector('.dtabs');
        const top=await p.locator('.dsub').locator('xpath=following-sibling::*[1]').innerText(),warn=await p.locator('.dtabs ~ .banner, .dsub ~ .banner').count();
        await p.click('[data-a=atab][data-v=bk]');await p.waitForSelector('[data-a=bkrole]');const rows=await p.locator('main table tbody tr').allInnerTexts();return {p,top,warn,rows}};
      const ok=await adm('ok'),st=await adm('stale'),no=await adm('none');
      done('備份提醒：剛備份過',/上次完整備份.*3 天前.*測試管理員/.test(ok.top)&&ok.warn===0&&ok.rows.some(r=>/完整備份/.test(r)&&/測試管理員/.test(r))&&ok.rows.some(r=>/分析匯出/.test(r)&&/陳小芳（實習生）/.test(r))&&ok.rows.some(r=>/王小明/.test(r))&&!ok.p.errs.length,JSON.stringify([ok.top,ok.warn,ok.rows.length]));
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
