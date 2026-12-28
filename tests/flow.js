// 全流程測試：用 dev/fake-import.js 的假書籤資料，從「帶入」一路走到「面談結果」，三種角色照真人的按法操作。
// 執行：npm run test:flow（約 1 分鐘，自己會起本機模擬後端，不連正式資料）
const {spawn}=require('child_process'),path=require('path'),{chromium}=require('playwright');
const PORT=process.env.TEST_PORT||'8793',URL='http://localhost:'+PORT+'/';let bad=0;
const ok=(c,m)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m)};
const DAY=n=>{const d=new Date(Date.now()+n*864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
(async()=>{const srv=spawn('node',[path.join(__dirname,'../dev/mock-server.js')],{env:{...process.env,PORT},stdio:'ignore'});
 try{for(let i=0;i<50;i++){try{if((await fetch(URL)).ok)break}catch(e){}await new Promise(r=>setTimeout(r,200))}
 const b=await chromium.launch({args:['--no-sandbox'],executablePath:process.env.PW_CHROME||undefined}),W=(p,n)=>p.waitForTimeout(n),T=(p,s='main')=>p.innerText(s),go=async(p,h)=>{await p.evaluate(h=>{location.hash=h},h);await W(p,250)};
 const watch=(p,w)=>{p.setDefaultTimeout(6000);p.on('pageerror',e=>ok(false,'程式錯誤 '+w+' '+e.message));p.dl=0;p.on('download',()=>p.dl++);return p};
 const open=async w=>{const p=watch(await (await b.newContext({viewport:{width:1440,height:900}})).newPage(),w);await p.goto(URL);await p.waitForSelector('#f-who');const o=await p.locator('#f-who option').allInnerTexts();await p.selectOption('#f-who',{index:o.findIndex(x=>x.startsWith(w))});await p.fill('#f-pw','ats2026');await p.click('[data-a=dologin]');await p.waitForSelector('main');await W(p,600);return p};
 const all=async p=>{await W(p,900);return p.evaluate(async()=>{const tk=JSON.parse(localStorage[Object.keys(localStorage).find(k=>/auth-token/.test(k))]).access_token;return (await(await fetch('/rest/v1/candidates?select=id,data',{headers:{authorization:'Bearer '+tk}})).json()).map(x=>x.data)})},who=async(p,n)=>(await all(p)).find(c=>c.name.startsWith(n));
 const okDlg=async(p,n=300)=>{await p.click('#dlgok');await W(p,n)};
 const names=['王小明','李小華'],P=await Promise.all(['陳小芳','測試主管',...names].map(open)),[z,m]=P;let t,c,A;
 /* ---- 訊息班：按書籤 → 給時段 ---- */
 const imp=async r=>{const y=watch(await z.context().newPage(),'帶入');await y.goto(URL+'dev/import?r='+r);await W(y,2200);return y},row=(y,n)=>y.locator('table.stack').first().locator('tbody tr',{hasText:n}).first();
 /* 同一格兩位都有空：輪流選第一位、第二位 */
 let wn=0;const pickWho=async y=>{while(await y.locator('.whr.need').count())await y.locator('.whr.need').first().locator('button').nth(wn++%2).click()};
 const sent=async(y,n)=>{await row(y,n).locator('[data-a=impfull]').click();await W(y,120);const msg=await y.inputValue('#f-chat');await pickWho(y);await y.click('[data-a=impsent]');await W(y,150);await okDlg(y,350);return msg};
 let y=await imp(1);t=await T(y);ok(/同意時間（1）[\s\S]*待確認（1[0-9]）[\s\S]*不接受電訪（\d）/.test(t)&&!/結束後又傳訊息|不處理|移回待確認|維持結束/.test(t)&&!/先前帶入|略過其他職缺|不再追蹤/.test(t)&&!/等對方回|測試十二號/.test(t),'書籤帶入分類正確');
 const D9=['一','二','三','四','五','六','七','八','九'].map(x=>'測試'+x+'號');for(const n of D9)await sent(y,n);for(const n of ['測試十號','測試十一號'])ok((await sent(y,n)).length>5,n+' 有婉拒回覆可傳');
 t=await T(y);ok((t.match(/測試二號/g)||[]).length===1&&/測試二號[\s\S]{0,60}已傳時段/.test(t),'回過的人只出現一次，不會再配一次時段');
 A=await all(z);const sl=A.filter(c=>D9.some(n=>c.name.startsWith(n+' '))).flatMap(c=>c.offeredSlots||[]);ok(sl.length===9&&new Set(sl).size===9,'九個人的時段不重複');
 ok(A.find(c=>/測試十號/.test(c.name)).reject.cat==='薪資'&&A.find(c=>/測試十一號/.test(c.name)).reject.cat==='地點通勤','婉拒原因自動分類');ok(/^09/.test(A.find(c=>/測試一號/.test(c.name)).phone),'電話從履歷帶入');await y.close();
 /* ---- 對方回覆 → 登記電訪 ---- */
 y=await imp(2);t=await T(y);ok(/同意時間（6）/.test(t)&&/測試七號/.test(t),'對方回覆：6 位同意、1 位婉拒');
 for(const n of D9.slice(0,6)){await row(y,n).locator('[data-a=impfull]').click();await W(y,200);const c=A.find(c=>c.name.startsWith(n+' '));if(+await y.locator('.scal .sl.on').getAttribute('data-t')!==c.offeredSlots[0])ok(false,n+' 沒有帶入同意的時段');if(await y.locator('.whr.need').count())ok(false,n+' 沒有帶入當初選的撥打人');await y.click('[data-a=impone]');await W(y,350)}
 await sent(y,'測試七號');A=await all(z);ok(D9.slice(0,6).every(n=>{const c=A.find(c=>c.name.startsWith(n+' '));return c.offeredHr[c.callAppt.at]===c.callAppt.hr}),'登記給當初選的撥打人');ok(A.filter(c=>/^測試/.test(c.name)&&c.stage==='phone'&&c.callAppt?.confirmed).length===6&&A.find(c=>/測試七號/.test(c.name)).stage==='reject','6 位登記電訪、1 位婉拒');await y.close();
 /* ---- 電話班：九項補齊 → 送審 ---- */
 const id=n=>A.find(c=>c.name.startsWith(n+' ')).id,uid=Object.fromEntries(require('../dev/seed').profiles.map(u=>[u.id,u.name])),hrOf=n=>P[2+names.indexOf(uid[A.find(c=>c.name.startsWith(n+' ')).callAppt.hr])];
 const call=async(n,city,txt)=>{const p=hrOf(n);await go(p,'phone-'+id(n));await W(p,700);const empty=await p.locator('#kcs [data-a=sendmgr]').click().then(()=>W(p,200)).then(()=>p.locator('#dlg[open]').count());if(empty)ok(false,n+' 沒問完卻能送出');
  for(let i=0;i<30;i++){const l=p.locator('.qa:has([data-need].r) textarea:not([disabled])');if(!await l.count())break;await l.first().fill(txt);await l.first().blur();await W(p,300)}
  await p.selectOption('#kcs [data-judge=rec]','推薦');await p.click('#kcs [data-a=sendmgr]');await W(p,250);const s=p.locator('#dlg select[name=gk]');if(await s.count())await s.selectOption(city);const ta=p.locator('#dlg select[name=ta]');if(n==='測試一號'){await ta.selectOption('');await okDlg(p,300);ok(await p.locator('#dlg[open]').count()===1,'沒選 TA 族群不能送主管')}if(!await ta.inputValue())await ta.selectOption('2 業務');await okDlg(p,900)};
 for(const [n,city,x] of [['測試一號','臺北市','可以，做過四年'],['測試三號','臺中市','可以，做過兩年'],['測試四號','高雄市','不行，沒辦法配合'],['測試五號','新北市','可以，做過五年']])await call(n,city,x);
 {const p=hrOf('測試二號');await go(p,'phone-'+id('測試二號'));await W(p,500);await p.click('.cbx [data-a=callres][data-v=未接]');await W(p,300);await okDlg(p,900);{const k=await who(p,'測試二號');ok(k.stage==='invite'&&k.missAt>0&&!k.callAppt,'未接傳訊息後回到訊息班待確認')}}
 await go(m,'pending');const fit=async n=>+(await T(m,`.mrow:has-text("${n}")`)).match(/(\d+)\s*匹配度/)[1];ok(await fit('測試一號')>=75&&await fit('測試四號')<50,'四位送審，都不行的人分數低');
 /* ---- 主管：補問、通過、不通過與改回 ---- */
 await go(m,'card-'+id('測試五號'));await m.click('.dbtn [data-a=m-ask]');await m.fill('#f-ask','週末可以上班嗎？');await okDlg(m,900);
 {await go(z,'home');await go(z,'ask');const w=z.locator('.mlc',{hasText:'測試五號'});await w.locator('[data-askr]').fill('可以，一個月休兩個週末');await w.locator('[data-a=askreply]').click();await W(z,900)}
 await go(m,'pending');ok(/補問完/.test(await T(m,'.mrow:has-text("測試五號")')),'補問回覆後回到待審核');
 for(const n of ['測試一號','測試三號','測試五號']){await go(m,'card-'+id(n));const d=m.dl;await m.click('.dbtn [data-a=m-pass]');await okDlg(m);for(let i=0;i<40&&m.dl<d+2;i++)await W(m,150);ok(m.dl===d+2,n+' 通過並下載兩份 PDF')}
 const fail=async()=>{await go(m,'card-'+id('測試四號'));await m.click('.dbtn [data-a=m-fail]');await W(m,150);await m.locator('#dlg textarea').first().fill('無法配合外勤');await okDlg(m)};
 await fail();await go(m,'card-'+id('測試四號'));await m.locator('[data-a=rvback]').first().click();await W(m,300);if(await m.locator('#dlg[open]').count())await okDlg(m);ok((await who(m,'測試四號')).review.state==='pending','不通過可以改回待審核');await fail();ok((await who(m,'測試四號')).stage==='reject','再次不通過');
 /* ---- 待確認 → 面談結果 ---- */
 const cf=n=>m.locator('.cfr',{hasText:n});await go(m,'confirm');await cf('測試三號').locator('[data-a=cfmok]').click();ok(/請先填面談日期/.test(await T(m,'#toast')),'沒填面談日期會擋下');
 for(const [n,d] of [['測試三號',3],['測試一號',-1]]){await m.fill('#f-ivd-'+id(n),DAY(d));await cf(n).locator('[data-a=cfmok]').click();await W(m,250)}
 await cf('測試五號').locator('[data-a=ivno]').click();await m.selectOption('#dlg select[name=why]',{index:2});await okDlg(m);
 await go(m,'result');await m.click('[data-a=rstab][data-v=todo]');await cf('測試一號').locator('[data-a=ivyes]').click();await okDlg(m);await m.click('[data-a=rstab][data-v=soon]');await cf('測試三號').locator('[data-a=ivmove]').click();await m.fill('#dlg input[name=t]',DAY(5));await okDlg(m);
 A=await all(m);const g=n=>A.find(c=>c.name.startsWith(n+' '));ok(g('測試一號').stage==='offer'&&g('測試五號').stage==='reject'&&g('測試三號').stage==='interview'&&/測試三號/.test(await T(m)),'錄取、婉拒、改期都對');
 {const p=hrOf('測試五號');await go(p,'home');await p.click('[data-tb=bell]');ok(!/測試五號[^\n]*交接/.test(await T(p,'#tbbell')),'結束的人不再出現在鈴鐺')}
 await b.close()}catch(e){ok(false,'中斷：'+e.message.slice(0,500))}finally{srv.kill()}
 console.log(bad?bad+' 項沒過':'全部通過');process.exit(bad?1:0)})();
