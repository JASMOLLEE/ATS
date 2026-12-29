// 履歷不交給 AI：① 伺服器擋下履歷，連模型都不呼叫 ② 網頁整個電訪流程送出的 AI 內容都沒有履歷。全部是虛構資料，不連真的 AI。
const {spawn}=require('child_process'),http=require('http'),path=require('path'),{chromium}=require('playwright');
const PORT=process.env.TEST_PORT_AI||'8798',URL='http://localhost:'+PORT+'/',EXE=process.env.PW_CHROME;let bad=0;
const ok=(n,c,x='')=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+n+(c?'':' '+x))},K=['青鳥家電','藍鯨燈飾','紫藤高工'];
const RZ=`個人資料\n聯絡電話\n0900-000-321\n居住地\n桃園市中壢區\n自備車輛\n普通重型機車\n工作經歷\n${K[0]} 門市銷售專員 4 年 2 個月\n工作內容\n1. 向客人介紹冰箱與洗衣機並完成每月業績目標。2. 每週兩天到府安裝與場勘。\n${K[1]} 倉管 1 年\n教育背景\n最高學歷 ${K[2]}\n求職條件\n希望地點\n桃園市、新北市\n希望待遇\n月薪 38,000 元以上\n可上班日\n錄取後兩週內可上班\n自傳\n我喜歡自己動手裝櫃子，也常被老客人指名服務。`;
(async()=>{
 const got=[],ai=http.createServer((r,s)=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{got.push(b);s.writeHead(200,{'content-type':'application/json'});s.end(JSON.stringify({content:[{type:'text',text:'{"answers":{},"items":[],"v":{},"m":{},"pros":["可"],"cons":[],"points":["可"],"rec":"推薦","fit":80}'}],stop_reason:'end_turn'}))})}).listen(0);await new Promise(r=>ai.once('listening',r));
 Object.assign(process.env,{AI_PROVIDER:'anthropic',ANTHROPIC_API_BASE:'http://127.0.0.1:'+ai.address().port,ANTHROPIC_API_KEY:'test',ALLOW_NO_AUTH:'1',SUPABASE_URL:'',SUPABASE_ANON_KEY:''});
 const h=require('../api/ai/[action].js'),call=(a,body)=>new Promise(r=>{const res={setHeader(){},end(t){r({s:this.statusCode,j:JSON.parse(t)})}};h({query:{action:a},method:'POST',headers:{authorization:'Bearer t'},body},res)});
 const deny=[['rcard',{resume:RZ}],['screen',{resume:RZ}],['card',{facts:[{k:'x',t:'y'}],resume:RZ}],['interview',{points:['x'],resumeText:RZ}],['fill',{transcript:RZ,questions:[{id:'q1',q:'x'}]}],['summary',{answers:[{key:'經驗',text:RZ}]}],['classify',{items:[{i:0,text:RZ}]}],['record',{transcript:RZ}],['reply',{message:RZ}]];
 for(const [a,b] of deny){const r=await call(a,b);ok('伺服器擋下 '+a,r.s===403&&/履歷/.test(r.j.error),JSON.stringify(r))}ok('擋下時完全沒有呼叫模型',got.length===0,String(got.length));
 let r=await call('fill',{transcript:'我：有車嗎\n對方：有機車，之前做門市三年',questions:[{id:'q7',q:'交通工具',ref:K[0]+' 門市銷售專員'}]});ok('一般逐字稿照常可用，履歷參考不轉送',r.s===200&&got.length===1&&!K.some(k=>got[0].includes(k))&&!got[0].includes('履歷參考'),JSON.stringify(r));
 r=await call('transcribe',Buffer.from('%PDF-1.4 履歷'));ok('錄音轉文字不收 PDF',r.s===400,JSON.stringify(r));ai.close();
 const srv=spawn('node',[path.join(__dirname,'../dev/mock-server.js')],{env:{...process.env,PORT},stdio:'ignore'});
 try{for(let i=0;i<50;i++){try{if((await fetch(URL)).ok)break}catch(e){}await new Promise(r=>setTimeout(r,200))}
  const b=await chromium.launch({args:['--no-sandbox'],...(EXE?{executablePath:EXE}:{})}),p=await b.newPage({viewport:{width:1440,height:1000}}),sent=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>ok('程式錯誤',false,e.message));
  p.on('request',q=>{if(/\/api\/ai\/(?!status)/.test(q.url()))sent.push([q.url().split('/').pop(),q.postData()||''])});
  await p.goto(URL);await p.waitForSelector('#f-whoq');const o=await p.locator('#f-who option').allInnerTexts();await p.selectOption('#f-who',{index:o.findIndex(x=>x.startsWith('王小明'))},{force:true});await p.fill('#f-pw','ats2026');await p.click('[data-a=dologin]');await p.waitForSelector('main');
  await p.evaluate(()=>{location.hash='phone'});await p.waitForSelector('#f-phsel');let id='';for(const v of await p.locator('#f-phsel option').evaluateAll(L=>L.map(x=>x.value))){await p.evaluate(v=>{location.hash='phone-'+v},v);await p.waitForTimeout(250);if(await p.locator('textarea[data-ref]').count()){id=v;break}}/* 找一位還沒填回答的 */
  await p.evaluate(id=>{location.hash='cand-'+id},id);await p.evaluate(()=>document.querySelectorAll('details.more').forEach(d=>d.open=true));await p.locator('[data-a=resumeadd]').first().click();await p.fill('#dlg textarea[name=t]',RZ);await p.click('#dlgok');await p.waitForTimeout(500);
  await p.evaluate(id=>{location.hash='phone-'+id},id);await p.waitForSelector('[data-ans=q3]');const v=q=>p.inputValue(`[data-ans=${q}]`);await p.waitForTimeout(1200);
  const ref=await p.locator('textarea[data-ref]').count();ok('打開電訪頁不會送 AI',!sent.length,JSON.stringify(sent).slice(0,200));
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'-phone.png',fullPage:true});
  ok('履歷由程式帶入題目',ref>0,'ref='+ref);const L={};for(const q of ['q2','q3','q7','q11','q13','q14'])L[q]=await v(q);console.log('  '+JSON.stringify(L));
  ok('確認後照常算回答',await(async()=>{const x=p.locator('[data-a=refok]');const n=await x.count();for(let i=0;i<n;i++){await p.locator('[data-a=refok]').first().click();await p.waitForTimeout(80)}return n>0&&!await x.count()})());
  await p.fill('#f-tr','交通工具：有機車，每天騎車通勤\n到職：兩週');await p.click('[data-a=aifill]');await p.waitForTimeout(2500);ok('逐字稿 AI 照常可用',sent.some(x=>x[0]==='fill')&&sent.some(x=>x[0]==='card'),sent.map(x=>x[0]).join());
  ok('送出的 AI 內容沒有任何履歷原句',!sent.some(x=>K.some(k=>x[1].includes(k))||/38,000|冰箱|場勘|普通重型/.test(x[1])),JSON.stringify(sent.filter(x=>/青鳥|藍鯨|紫藤|38,000|冰箱|場勘|普通重型/.test(x[1]))).slice(0,900));
  const n=sent.length;await p.fill('#f-tr',RZ);await p.click('[data-a=aifill]');await p.waitForTimeout(500);ok('把履歷貼進逐字稿會擋下',sent.length===n&&/已擋下/.test(await p.innerText('#toast')),await p.innerText('#toast'));
  await b.close()}catch(e){bad++;console.log('FAIL',e.message.slice(0,900))}finally{srv.kill()}
 console.log(bad?bad+' 項失敗':'全部通過');process.exit(bad?1:0)})();
