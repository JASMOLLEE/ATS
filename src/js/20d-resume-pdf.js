/* ---------- 新增候選人：一定要上傳 104 下載的履歷 PDF，在這台電腦上直接讀文字（不送外部），先填好再由人核對 ---------- */
let pdfjsP;
const pdfLib=()=>pdfjsP||=import(new URL('/vendor/pdf/pdf.min.mjs',location.href).href).then(m=>{m.GlobalWorkerOptions.workerSrc='/vendor/pdf/pdf.worker.min.mjs';return m}).catch(e=>{pdfjsP=null;throw new Error('讀取工具載入失敗，請重新整理再試')});
/* PDF 常把「金、女」存成長得一樣的部首字，換回一般的字才搜尋得到 */
const kxFix=s=>s.replace(/[\u2F00-\u2FDF\uF900-\uFAFF\uFF10-\uFF19\uFF20-\uFF5A]/g,x=>x.normalize('NFKC')).replace(/[\u0000\u200B-\u200D\uFEFF]/g,'');
/* 同一高度的字接成一行，標題和內容才會在一起。回傳每行文字與字高（姓名通常是第一頁最大的字） */
async function pdfLines(file){const L=await pdfLib(),task=L.getDocument({data:new Uint8Array(await file.arrayBuffer()),cMapUrl:'/vendor/pdf/cmaps/',cMapPacked:true,isEvalSupported:false,useSystemFonts:true});
  try{const d=await task.promise,out=[];for(let p=1;p<=Math.min(d.numPages,30);p++){const rows=[],t=await (await d.getPage(p)).getTextContent();
      for(const i of t.items){if(!i.str?.trim())continue;const [x,y,h]=[i.transform[4],i.transform[5],i.height||Math.abs(i.transform[3])||10],r=rows.find(r=>Math.abs(r.y-y)<Math.max(2,Math.min(r.h,h)*.4));if(r){r.it.push([x,i.str,i.width]);r.h=Math.max(r.h,h)}else rows.push({y,h,it:[[x,i.str,i.width]]})}
      rows.sort((a,b)=>b.y-a.y).forEach(r=>{let s='',end=null;r.it.sort((a,b)=>a[0]-b[0]).forEach(([x,str,w])=>{if(end!==null&&x-end>r.h*.3)s+=' ';s+=str;end=x+w});s=kxFix(s).replace(/[ \u3000]+/g,' ').trim();if(s)out.push({s,h:r.h,p})})}
    return out}
  catch(e){throw new Error(e.name==='PasswordException'?'這份 PDF 有密碼，請從 104 重新下載':e.name==='InvalidPDFException'?'這不是能讀的 PDF，請從 104 重新下載':e.message)}finally{task.destroy()}}
const RZ_NO=/履歷|資料|經歷|背景|條件|專長|自傳|附件|證照|能力|特力|管家|應徵|招募|職務|公司|大學|高中|最高|聯絡|姓名|性別|男性|女性|待業|在職|人力|銀行|列印|下載|代碼|更新/;
/* 只取履歷上明寫的；讀不到就留空，不猜。姓名若是從最大的字或檔名取得，sure＝0，畫面會請人核對 */
function rzParse(L,fname=''){const text=L.map(x=>x.s).join('\n'),own=text.split(/\n(?:推薦人|工作經歷|自傳)/)[0],o={text,name:'',sure:1,phone:'',email:'',id104:'',jt:'',bg:'',county:'',dist:''},nm='([\\u4e00-\\u9fff·]{2,6}|[A-Za-z][A-Za-z .\'-]{2,30})';
  const m=text.match(new RegExp('(?:^|\\n)(?:中文)?姓名[ :：]+'+nm+'(?=$|[ \\n(（｜|])'))||own.match(new RegExp('(?:^|\\n)'+nm+' ?[｜|,，/(（ ]+ ?(?:男|女|\\d{2} ?歲)'));
  if(m&&!RZ_NO.test(m[1]))o.name=m[1].trim();
  else{o.sure=0;const ok=s=>/^[\u4e00-\u9fff·]{2,4}$/.test(s)&&!RZ_NO.test(s),P=L.filter(x=>x.p===1),mx=Math.max(0,...P.map(x=>x.h)),big=P.filter(x=>x.h>=mx*.95&&ok(x.s)),f=fname.replace(/\.pdf$/i,'').split(/[^\u4e00-\u9fff·]+|的?履歷表?/).filter(ok);o.name=big.length===1?big[0].s:f.length===1?f[0]:''}
  /* 推薦人的電話、Email 不是本人的，先切掉 */
  const mine=text.split(/\n推薦人/)[0],tel=s=>{const t=s.match(/(?:^|[^\d])(?:\+?886[- ]?\(?0?\)?|0)(9\d{2})[- ]?(\d{3})[- ]?(\d{3})(?!\d)/);return t?'0'+t[1]+'-'+t[2]+'-'+t[3]:''};
  const at=mine.search(/聯絡電話|行動電話|手機/);o.phone=at>=0&&tel(mine.slice(at,at+80))||tel(mine);
  o.email=(mine.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)||[''])[0];
  o.id104=(text.match(/(?:履歷|會員|104)?\s*(?:代碼|編號)[ :：]*(\d{6,})/)||[,''])[1];
  const jt=text.match(/(?:^|\n)工作性質[ :：\n]*([^\n]+)/)?.[1]||'';o.jt=/全職/.test(jt)?'全職':/兼職|打工/.test(jt)?'兼職':'';
  o.bg=(text.match(/(?:^|\n)最近工作[ :：\n]+([^\n]{2,60})/)||[,''])[1].trim();
  const g=liveText(text);if(g){o.county=g.county;o.dist=g.dist||''}
  o.is=(text.match(/工作經歷|教育背景|求職條件|個人資料|希望職稱|最高學歷|自傳/g)||[]).filter((x,i,a)=>a.indexOf(x)===i).length>=2;return o}

const ncRow=()=>{const n=view.nc,r=n?.r,to=n?.to&&byId(n.to);if(!n?.file)return to?'<p class="small mute" style="margin:0">系統會補上空白的電話、Email 等欄位，已經填過的不會改。</p>':'<p class="small mute" style="margin:0">選好檔案後，系統會先填姓名、電話等資料，你再核對。只需要這一份履歷。</p>';
  if(n.busy)return '<p class="small" style="margin:0" role="status">正在讀履歷…</p>';if(n.err)return `<div class="banner" style="margin:0" role="alert">${esc(n.err)}</div>`;
  const ok=[['姓名',r.name],['電話',r.phone],['Email',r.email],['居住地區',r.county],['104 識別碼',r.id104]],no=ok.filter(x=>!x[1]).map(x=>x[0]);
  if(to)return `<div class="banner ${r.name&&r.name!==to.name?'r':''}" style="margin:0" role="status">${!r.text?'<b>這份是圖片，讀不到文字。</b>會存檔，但資料要自己填。':r.name&&r.name!==to.name?`<b>履歷上的姓名是「${esc(r.name)}」</b>，和「${esc(to.name)}」不同，請確認沒有選錯檔。`:'<b>讀好了</b>，按「存入履歷」。'}</div>`;
  return `${(n.hit||[]).map(c=>`<div class="banner" style="margin:0 0 8px"><div class="row"><span><b>${esc(c.name)}</b> 已經在系統（${esc(stTxt(c))}）</span><span class="sp"></span><button type="button" class="s p" data-a="ncto" data-id="${c.id}">履歷存到這個人</button></div></div>`).join('')}<div class="banner" style="margin:0" role="status">${r.text?`<b>已填：</b>${ok.filter(x=>x[1]).map(x=>x[0]).join('、')||'沒有讀到'}。${no.length?`<br><b>履歷上沒讀到：</b>${no.join('、')}，請自己補${no.includes('電話')?'（104 可能把聯絡方式隱藏）':''}。`:''}${r.name&&!r.sure?'<br><b>姓名請核對</b>，履歷沒有明寫「姓名」欄。':''}${r.is?'':'<br><b>這份看起來不像 104 履歷</b>，請確認有沒有選錯檔。'}`:'<b>這份是圖片，讀不到文字。</b>請改用 104 直接下載的 PDF；要用這份也可以，資料請自己填。'}</div>`};
/* bk：從「登記電訪」進來的，建好後回到同一個時段繼續登記 */
function openNew(bk,file){view.dupk='';view.nc={bk};
  modal('新增候選人',`<label>104 下載的履歷（PDF，必填）<input type="file" id="f-ncf" accept="application/pdf,.pdf"></label><div id="ncs">${ncRow()}</div>
   <div id="ncw" style="display:none;gap:12px"><label>姓名<input name="name" id="f-cn"></label>
    <div class="grid2" style="gap:8px"><label>電話<input name="phone" id="f-cp" inputmode="tel"></label><label>Email（選填）<input name="email" inputmode="email"></label><label>職缺類型<select name="jt"><option>全職</option><option>兼職</option></select></label>
    <label>來源<select name="src"><option>104 主動邀約</option><option>104 應徵</option><option>手動建檔</option></select></label>
    <label>TA 族群<select name="ta">${opts(TAS,'','之後再選')}</select></label><label>104 人選識別碼（選填）<input name="id104"></label></div><div class="fl">居住地區（知道再填）<span id="ncl">${liveSel({},{id:'f-ng',cname:'gk',name:'gs'})}</span></div>
    <label>背景細項<input name="bg" placeholder="例：專櫃、房仲、系統櫃銷售"></label>${bk?'<input type="hidden" name="kind" value="invite">':`<label>聯繫日期<input type="date" name="cd" value="${toLocalDate(Date.now())}"></label>
    <label>登記為<select name="kind" id="f-kind"><option value="invite">邀約中（已傳訊息，等對方回覆）</option><option value="decl">訊息婉拒（首次回覆即婉拒）</option><option value="later">暫緩聯絡（對方之後才能聯絡，例如過年後）</option></select></label>
    <div id="laterw" style="display:none;gap:8px"><label>預計再聯絡日<input type="date" name="rc"></label><label>備註<input name="rn" placeholder="例：過年後再聯絡"></label></div>
    <div id="declw" style="display:none;gap:8px"><label>首次回覆日<input type="date" name="fr" value="${toLocalDate(Date.now())}"></label><label>婉拒原因分類<select name="cat">${opts(DECL_CAT,'','（請選擇）')}</select></label><label>婉拒原因說明<textarea name="dn"></textarea></label></div>`}</div>`,f=>{newSave(f);return false},'新增');if(file)newFile(file)}
/* 替系統裡已有的人補上履歷：只補空白欄位，人填過的不動 */
function openUp(id){const c=byId(id);if(!c||!isHR())return;if(ro(c)&&c.resumeText)return toast(roMsg(c));view.nc={to:id};modal('上傳履歷｜'+c.name,`<label>104 下載的履歷（PDF）<input type="file" id="f-ncf" accept="application/pdf,.pdf"></label><div id="ncs">${ncRow()}</div>`,()=>{upTo(id);return false},'存入履歷')}
async function resPut(id,file){const path=`${id}/${uid('r')}.pdf`;if(!sb)throw new Error('還沒連上資料庫');const {error}=await sb.storage.from(RES_B).upload(path,new File([file],'r.pdf',{type:'application/pdf'}),{contentType:'application/pdf',cacheControl:'0'});if(error)throw new Error(resErr(error.message||'上傳失敗'));return path}
async function upTo(id){const n=view.nc,r=n?.r,file=n?.file;if(!n||n.saving)return;if(!file)return toast('請先選 104 下載的履歷 PDF');if(n.busy)return toast('還在讀履歷，請稍等');if(!r)return toast(n.err||'這份履歷不能用，請換一份');
  n.saving=true;let path;try{path=await resPut(id,file)}catch(e){n.saving=false;return toast('履歷沒有存成功：'+e.message)}
  const k=byId(id);if(view.nc!==n||!dlg.open||!k){n.saving=false;resRemove(path);return toast('已取消，沒有存入')}
  const old=k.resumeFile?.path;k.resumeFile={path,name:file.name,size:file.size,at:Date.now(),by:me.id};if(r.text){k.resumeText=r.text.slice(0,3e4);k.resumePrint=1}
  const got=[];for(const [f,l] of [['phone','電話'],['email','Email'],['id104','104 識別碼'],['bg','背景']])if(!k[f]&&r[f]){k[f]=r[f];got.push(l)}
  log(k,'上傳 104 履歷'+(got.length?'，自動補上'+got.join('、'):''));save();dlg.close();view.nc=null;render();resRemove(old);toast('已存入 '+k.name+' 的履歷');if(n.bk)openBook(n.bk.t,id,n.bk.note,n.bk.fix)}
async function newFile(file){const n=view.nc,$=x=>dlgf.querySelector(x);if(!n)return;const draw=()=>{if(view.nc!==n||!$('#ncs'))return false;$('#ncs').innerHTML=ncRow();if($('#ncw'))$('#ncw').style.display=n.r?'grid':'none';return true};
  n.file=file||null;n.r=null;n.err='';n.busy=!!file;view.dupk='';if(!draw()||!file)return;
  if(file.size>20*1024*1024)n.err='檔案超過 20 MB，請從 104 重新下載';
  else if(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf')n.err='只收 PDF，請在 104 履歷頁下載 PDF';
  else try{const r=rzParse(await pdfLines(file),file.name);if(n.file!==file)return;n.r=r}catch(e){if(n.file!==file)return;n.err=e.message||'讀不到這份 PDF'}
  n.busy=false;n.hit=!n.to&&n.r?dupOf(n.r).map(x=>x.c).slice(0,3):[];if(!draw()||!n.r||n.to)return;const r=n.r,set=(k,v)=>{const i=$(`#ncw [name=${k}]`);if(i&&(v||k!=='jt'))i.value=v};
  /* 換一份檔案時整組換掉，不留前一個人的電話 */
  ['name','phone','email','id104','bg','jt'].forEach(k=>set(k,r[k]));$('#ncl').innerHTML=liveSel({county:r.county,dist:r.dist},{id:'f-ng',cname:'gk',name:'gs'});cbMute=true;cbInit();cbMute=false;$(r.name?'#f-cp':'#f-cn')?.focus()}
async function newSave(f){const n=view.nc,r=n?.r;if(!n||n.saving)return;if(!n.file)return toast('請先上傳 104 下載的履歷 PDF');if(n.busy)return toast('還在讀履歷，請稍等');if(!r)return toast(n.err||'這份履歷不能用，請換一份');
  const nm=(f.name||'').trim();if(!nm)return toast('請填姓名');if(f.kind==='later'&&!f.rc)return toast('請選預計再聯絡日');
  /* 可能重複先提醒一次，內容沒改再按一次就照樣新增 */
  const L=dupOf({...f,name:nm}),key=[nm,f.phone,f.id104].join('|');if(L.length&&view.dupk!==key){view.dupk=key;return toast(`系統已有${L.slice(0,3).map(x=>`「${x.c.name}」（${x.why}）`).join('、')}。確定不是同一個人，再按一次「新增」`)}
  const btn=document.getElementById('dlgok'),id=uid('c'),file=n.file;let path;n.saving=true;if(btn){btn.disabled=true;btn.textContent='上傳履歷中…'}
  try{path=await resPut(id,file)}
  catch(e){n.saving=false;if(btn){btn.disabled=false;btn.textContent='新增'}return toast('履歷沒有存成功，還沒建檔：'+e.message)}
  /* 上傳途中按了取消或關掉視窗：不建檔，檔案也收回 */
  if(view.nc!==n||!dlg.open||!dlgf.querySelector('#f-ncf')){n.saving=false;resRemove(path);return toast('已取消，沒有建檔')}
  const now=Date.now(),k=mk({id,name:nm,phone:f.phone.trim(),email:(f.email||'').trim(),jobType:f.jt,source:f.src,ta:f.ta,bg:f.bg.trim(),id104:f.id104.trim(),contactAt:f.cd?parseDate(f.cd):now,owner:me.id,county:f.gk||'',dist:f.gs||'',resumeText:r.text.slice(0,3e4),resumePrint:r.text?1:0,resumeFile:{path,name:file.name,size:file.size,at:now,by:me.id}});
  const tl=t=>k.timeline.unshift({t:now,by:me.name,text:t});
  if(f.kind==='decl'){k.firstReply=f.fr?parseDate(f.fr):now;k.prevStage='invite';k.stage='reject';k.status='已結案';k.reject={reason:'訊息婉拒',note:f.dn||'',cat:f.cat||'',hrCat:''};tl('建檔（已上傳履歷）：首次回覆即婉拒'+(f.cat?'（'+f.cat+'）':''))}
  else if(f.kind==='later'){k.recontact=parseDate(f.rc);k.recontactNote=f.rn||'';k.status='暫緩聯絡';tl('建檔（已上傳履歷）：暫緩聯絡，預計 '+f.rc+' 再聯絡'+(f.rn?'：'+f.rn:''))}
  else tl('建檔（'+f.src+'，已上傳履歷）');
  view.dupk='';S.cands.unshift(k);save();dlg.close();view.nc=null;render();toast('已新增 '+nm);
  if(n.bk)openBook(n.bk.t,id,n.bk.note,n.bk.fix)}
document.addEventListener('change',e=>{if(e.target.id==='f-ncf')newFile(e.target.files[0]);
  /* 登記電訪時先選履歷：填好資料後回到同一個時段 */
  if(e.target.id==='f-bkf'&&e.target.files[0]){const b=view.bk||{},t=+new Date(document.getElementById('f-bt')?.value)||b.t;openNew({t,note:document.getElementById('f-btn')?.value||'',fix:b.fix},e.target.files[0])}});
