/* ===== 104 書籤小工具：在 104 頁面點一下，把人選帶到系統 ===== */
const BM_SRC=function(){var q=function(r,s){return r.querySelector(s)},t=function(e){return e?e.textContent.trim().replace(/\s+/g,' '):''},O=location.origin,APP='__APP__';
  var hf=location.hash.match(/[#&]atsfill=([^&]*)/);if(hf){var tx0='';try{tx0=decodeURIComponent(hf[1])}catch(e){}var ta0=document.querySelector('textarea.inputbox-textarea')||document.querySelector('textarea');if(!ta0){alert('找不到 104 的訊息輸入框，請先點進這個人的對話再按一次');return}Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(ta0,tx0);ta0.dispatchEvent(new Event('input',{bubbles:true}));ta0.focus();try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}return}
  function one(c){var a=q(c,'h2[data-qa-id="cardBasicData"] .userInfo-wrap a.name')||q(c,'.userInfo-wrap a.name')||q(c,'a[href*="SearchResumeMaster"]'),h=a?a.href:'',m=h.match(/[?&]idno=([0-9a-zA-Z_-]+)/i),id=m?m[1]:'',
    ar=t(q(c,'li[data-qa-id="cardPreferArea"]')).replace(/^希望工作地\s*[：:]\s*/,''),ex=q(c,'[data-qa-id="cardRecentExp"], [data-qa-id="cardJobExp"], [data-qa-id*="Exp"]')||q(c,'.experience-item, .work-exp');
    var rs=[].slice.call(c.querySelectorAll('li')).map(t).filter(function(s){return /^居住地/.test(s)})[0]||'';rs=rs.replace(/^居住地\s*[：:]\s*/,'');var ph=((c.innerText||'').match(/09\d{2}[-\s]?\d{3}[-\s]?\d{3}/)||[''])[0].replace(/\D/g,'');
    return {name:t(a),phone:ph,residence:rs,id104:id,resumeUrl:id?O+'/search/SearchResumeMaster?idno='+id:h.split('?')[0],recentExperience:t(ex).slice(0,80),preferredArea:ar}}
  var dt=[].slice.call(document.querySelectorAll('.chat-dialog-text'));
  if(dt.length||document.querySelector('.chat-list-title')){
    var sd=function(e){var c=e.parentElement;while(c&&c!==document.body){var ov=getComputedStyle(c).overflowY;if((ov==='auto'||ov==='scroll')&&c.scrollHeight>c.clientHeight)break;c=c.parentElement}c=c||document.body;var a=c.getBoundingClientRect(),r=e.getBoundingClientRect();return (a.right-r.right)<(r.left-a.left)?'我方：':'對方：'};
    if(!window.__atsFill){window.__atsFill=1;var ao=APP.replace(/^(https?:\/\/[^\/]+).*$/,'$1');window.addEventListener('message',function(ev){if(ev.origin!==ao||!ev.data||ev.data.ats!=='fill')return;var go=function(){var ta=document.querySelector('textarea.inputbox-textarea')||document.querySelector('textarea');if(!ta){alert('找不到 104 的訊息輸入框');return}var st=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;st.call(ta,String(ev.data.text||''));ta.dispatchEvent(new Event('input',{bubbles:true}));ta.focus()},n2=ev.data.name;if(n2){var it=[].slice.call(document.querySelectorAll('.chat-list-title')).filter(function(e){return (e.getAttribute('title')||'').indexOf(n2)===0})[0];if(it){it.click();setTimeout(go,900);return}}go()})}
    var rd=function(){var d2=[].slice.call(document.querySelectorAll('.chat-dialog-text')),W=window.innerWidth;return d2.map(function(e){var x=e.textContent.trim().replace(/\s+/g,' ');return (/我們是特力屋招募團隊/.test(x)?'我方：':sd(e))+x}).join('\n')},
    all=[],ok5=function(e){var li=e.closest('li,[class*="chat-list-item"],[class*="list-item"]')||(e.parentElement&&e.parentElement.parentElement),tx=li?li.innerText:'',n=new Date(),rr=tx.match(/(\d+)\s*(分鐘|小時|天|週|個月|年)前/);if(rr)return rr[2]==='分鐘'||rr[2]==='小時'||(rr[2]==='天'&&+rr[1]<=5);var m=tx.match(/(\d{4})\/(\d{1,2})\/(\d{1,2})/),d;if(m)d=new Date(+m[1],m[2]-1,+m[3]);else{m=tx.match(/(?:^|\D)(\d{1,2})\/(\d{1,2})(?![\d:])/);if(!m)return true;d=new Date(n.getFullYear(),m[1]-1,+m[2]);if(d>n)d.setFullYear(d.getFullYear()-1)}return (n-d)/864e5<=5.99},getAll=function(){return [].slice.call(document.querySelectorAll('.chat-list-title')).filter(function(e){if(!ok5(e))return false;var t0=e.getAttribute('title')||'';return /全台擴大招募/.test(t0)&&/特力屋管家/.test(t0)&&/居家修繕顧問/.test(t0)})};
    var run=function(){all=getAll();if(!all.length){alert('左側沒有「(特力屋_全台擴大招募)特力屋管家(居家修繕顧問)」的對話。');return}
    if(!confirm('左側找到 '+all.length+' 位最近 5 天「(特力屋_全台擴大招募)特力屋管家(居家修繕顧問)」的對話（已讀、未讀都算）。\n只帶入對方有回覆的人；只有我們發出邀約、對方沒回的會略過。\n按「確定」＝依序自動點開並讀取（會變成已讀）；\n按「取消」＝什麼都不做。'))return;
    {
      var out=[],noRep=[],fail=[],i=0,MX=Math.min(all.length,150),sg=function(){return rd()},tick=function(){
        if(i>=MX||out.length>=60){document.title=document.title.replace(/^\[.*?\]\s*/,'');
          if(!out.length){alert('讀了 '+i+' 位，沒有對方回覆的對話。'+(fail.length?'\n讀不到內容：'+fail.join('、'):''));return}
          var en=function(){return btoa(unescape(encodeURIComponent(JSON.stringify({v:1,bv:2,m:'chats',list:out,noRep:noRep,fail:fail,left:all.length-i})))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},b4=en();
          [1500,600,0].forEach(function(n){if(b4.length>1800000){out.forEach(function(o){o.resumeText=o.resumeText.slice(0,n)});b4=en()}});
          if(!window.open(APP+'#imp='+b4,'_blank'))alert('瀏覽器擋住了彈出視窗，請允許後再按一次。');return}
        var tx=function(b){var t=((b&&b.textContent)||'').replace(/[ \t]+/g,' ').replace(/\s*\n\s*/g,'\n').trim(),k=t.indexOf('最高學歷');if(k>40)t=t.slice(k-40);return t.slice(0,3000)},gr=function(cb){var ic=document.getElementById('vip-icon-resume');if(!ic){cb('','');return}var fd=false,done=function(u,t){if(fd)return;fd=true;cb(u||'',t||'')},load=function(u){var ab;try{ab=new URL(u,location.href).href}catch(x){done('','');return}fetch(ab,{credentials:'include'}).then(function(r){return r.text()}).then(function(h){var d=new DOMParser().parseFromString(h,'text/html');d.querySelectorAll('script,style,noscript').forEach(function(n){n.remove()});d.querySelectorAll('div,p,li,tr,h1,h2,h3,h4,br').forEach(function(n){n.appendChild(d.createTextNode('\n'))});done(ab,tx(d.body))}).catch(function(){done(ab,'')})},an=ic.closest?ic.closest('a[href]'):null;setTimeout(function(){done('','')},9000);if(an&&!/^javascript/i.test(an.getAttribute('href')||'')){load(an.href);return}var ow=window.open,cap='';window.open=function(u){cap=u?String(u):cap;return null};(ic.querySelector('i')||ic).click();var n=0,w=function(){n++;if(cap||n>12){window.open=ow;if(cap)load(cap);else done('','')}else setTimeout(w,250)};setTimeout(w,250)};
        var e=all[i],tt2=e.getAttribute('title')||'',before=sg(),pb=location.pathname,pv=null;document.title='['+(i+1)+'/'+MX+' 讀取中] '+document.title.replace(/^\[.*?\]\s*/,'');e.click();var tries=0,w=function(){tries++;var cur=sg(),ok=cur&&cur===pv&&(cur!==before||(tries>5&&location.pathname!==pb)||tries>12);pv=cur;
          if(ok||tries>24){var nm0=tt2.split(/\s+/)[0],jb0=tt2.split(/\s+/).slice(1).join(' ').slice(0,80);
            if(!cur){fail.push(nm0);i++;tick();return}
            if(!/(^|\n)對方：/.test(cur)){noRep.push(nm0);i++;tick();return}
            var u0=(/\/message\/msgMaster\/\d+\/\d+/.test(location.pathname)?location.origin+location.pathname:'');
            gr(function(ru,rt){out.push({url:u0,name:nm0,job:jb0,thread:cur.slice(-4000),resumeUrl:ru,resumeText:rt});i++;tick()})}else setTimeout(w,250)};setTimeout(w,300)};
      tick();return}};
    var ldAll=function(cb){var c0=document.querySelector('.chat-list-title'),sc=c0;while(sc&&sc!==document.body){var ov=getComputedStyle(sc).overflowY;if((ov==='auto'||ov==='scroll')&&sc.scrollHeight>sc.clientHeight)break;sc=sc.parentElement}if(!sc||sc===document.body){cb();return}var last=-1,same=0,n=0,T0=document.title,st=function(){var cur=document.querySelectorAll('.chat-list-title').length;document.title='[載入對話清單 '+cur+'] '+T0;var lt=document.querySelectorAll('.chat-list-title');if(cur===last)same++;else{same=0;last=cur}if(lt.length&&!ok5(lt[lt.length-1]))same=9;n++;if(same>=3||n>60){sc.scrollTop=0;document.title=T0;cb();return}sc.scrollTop=sc.scrollHeight;setTimeout(st,800)};st()};
    ldAll(run);return}
  if(dt.length){var ti=[].slice.call(document.querySelectorAll('.chat-list-title')),pk=null;ti.forEach(function(e){if(!pk&&e.closest('[class*="active"],[class*="select"],[class*="current"]'))pk=e});
    var tt=((pk||ti[0]||{}).getAttribute?(pk||ti[0]).getAttribute('title'):'')||'',nm=tt.split(/\s+/)[0]||'',jb=tt.split(/\s+/).slice(1).join(' '),W=window.innerWidth,
    th=dt.map(function(e){return sd(e)+e.textContent.trim().replace(/\s+/g,' ')}).join('\n').slice(-6000);
    if(!window.__atsFill){window.__atsFill=1;var ao=APP.replace(/^(https?:\/\/[^\/]+).*$/,'$1');window.addEventListener('message',function(ev){if(ev.origin!==ao||!ev.data||ev.data.ats!=='fill')return;var ta=document.querySelector('textarea.inputbox-textarea')||document.querySelector('textarea');if(!ta){alert('找不到 104 的訊息輸入框');return}var st=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;st.call(ta,String(ev.data.text||''));ta.dispatchEvent(new Event('input',{bubbles:true}));ta.focus()})}
    var j3=JSON.stringify({v:1,m:'chat',name:nm,job:jb.slice(0,80),thread:th}),b3=btoa(unescape(encodeURIComponent(j3))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    if(!window.open(APP+'#imp='+b3,'_blank'))alert('瀏覽器擋住了彈出視窗，請允許後再按一次。');return}
  /* 單一履歷頁：整份履歷帶回系統，由使用者確認是哪位候選人 */
  var bt0=document.body.innerText||'',k0=bt0.indexOf('最高學歷');
  if(k0>=0&&bt0.indexOf('最高學歷',k0+4)<0&&bt0.indexOf('工作經歷')>=0&&document.querySelectorAll('[data-qa-id="resumeCard"]').length<2){
    var cl=function(s){return s.replace(/[ \t]+/g,' ').replace(/\s*\n\s*/g,'\n').trim()},id0=(location.href.match(/[?&]idno=([0-9a-zA-Z_-]+)/i)||['',''])[1],
    j0=JSON.stringify({v:1,m:'resume',url:location.href,id104:id0,head:cl(bt0.slice(0,k0)).slice(-600),text:cl(bt0.slice(Math.max(0,k0-40))).slice(0,6000)}),b0=btoa(unescape(encodeURIComponent(j0))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    if(!window.open(APP+'#imp='+b0,'_blank'))alert('瀏覽器擋住了彈出視窗，請允許後再按一次。');return}
  var rows=[].slice.call(document.querySelectorAll('tr')),M='',L2=[],NR=[],now=new Date(),dk=now.getFullYear()+'/'+('0'+(now.getMonth()+1)).slice(-2)+'/'+('0'+now.getDate()).slice(-2);
  rows.forEach(function(r){var tx=r.innerText||'',tm=tx.match(/(\d{4})\/(\d{2})\/(\d{2})\s+(\d{2}):(\d{2})/);
    if(0){}
    else{var cs=[].slice.call(r.querySelectorAll('td')).map(function(c){return c.innerText.trim().replace(/\s+/g,' ')}),pi=-1;cs.forEach(function(c,k){if(/^(有意願|無意願|面試同意|面試不同意|面試婉拒|面試拒絕|面試未回覆|未回覆|不確定)/.test(c)&&pi<0)pi=k});
      if(pi>=1){M='resp';var jb0=(cs[pi+2]||''),rt=tx.match(/(\d+)\s*(分鐘|小時|天|週|個月|年)前/),ua=r.querySelector('a[href*="/message/msgMaster/"]');if((rt?(rt[2]==='分鐘'||rt[2]==='小時'||(rt[2]==='天'&&+rt[1]<=5)):(!tm||(Date.now()-new Date(+tm[1],tm[2]-1,+tm[3]))/864e5<=5.99))&&/全台擴大招募/.test(jb0)&&/特力屋管家/.test(jb0)&&/居家修繕顧問/.test(jb0)){if(/未回覆/.test(cs[pi]))NR.push(cs[pi-1]);else L2.push({url:ua?O+ua.getAttribute('href'):'',name:cs[pi-1],progress:cs[pi],snippet:(cs[pi+1]||'').slice(0,200),full:tx.replace(/\s+/g,' ').slice(0,3000),job:(cs[pi+2]||'').slice(0,60),phone:((tx.match(/09\d{2}[-\s]?\d{3}[-\s]?\d{3}/)||[''])[0]).replace(/\D/g,'')})}}}});
  if(!M){var bt=document.body.innerText||'',am,re2=/([^\s，。:：]{2,8})\s*在\s*(\d{1,2}:\d{2})\s*已(接受|拒絕|婉拒)/g;while((am=re2.exec(bt)))L2.push({name:am[1],state:am[3]==='接受'?'接受':'拒絕',at:am[2]});if(L2.length)M='accept'}
  if(M){if(!L2.length){alert(M==='resp'?'這一頁沒有最近 5 天內、對方有回覆的特力屋管家（全台擴大招募）人選。'+(NR.length?'\n對方未回覆、已略過：'+NR.length+' 位。':'')+'\n若職缺欄看不到，請把頁面往右捲或縮小再按一次。':'找不到可帶入的訊息。');return}
    var j2=JSON.stringify({v:1,bv:2,m:M,list:L2.slice(0,100),noRep:NR}),b2=btoa(unescape(encodeURIComponent(j2))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    if(!window.open(APP+'#imp='+b2,'_blank'))alert('瀏覽器擋住了彈出視窗，請允許後再按一次。');return}
    var L=[].slice.call(document.querySelectorAll('[data-qa-id="resumeCard"], .resume-info.user-info')).map(one).filter(function(x){return x.name||x.id104});
  if(!L.length){var im=location.href.match(/[?&]idno=([0-9a-zA-Z_-]+)/i),id=im?im[1]:'',ne=q(document,'a.name, [data-qa-id="candidate-name"], .candidate-name, .user-name, h1'),ae=q(document,'li[data-qa-id="cardPreferArea"], [data-qa-id="preferred-area"]');
    if(id||ne)L=[{name:t(ne),id104:id,resumeUrl:id?O+'/search/SearchResumeMaster?idno='+id:location.href.split('?')[0],recentExperience:'',preferredArea:t(ae).replace(/^希望工作地\s*[：:]\s*/,'')}]}
  if(!L.length){alert('這一頁找不到人選。請在 104 的搜尋結果頁或履歷頁使用。');return}
  var j=JSON.stringify({v:1,m:/msgMaster/.test(location.href)?'reply':'invite',list:L.slice(0,30)}),b=btoa(unescape(encodeURIComponent(j))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  if(!window.open(APP+'#imp='+b,'_blank'))alert('瀏覽器擋住了彈出視窗，請允許後再按一次。')}.toString();

const INV_TPL=`{姓名} 您好，

我們是特力屋招募團隊，看到您在 104 上的工作經歷，與目前招募的「特力屋管家」職缺相當符合，想邀請您進一步了解。

特力屋正從大型居家修繕賣場，轉型為一站式居家服務平台，並已於 10/30 正式上市。「特力屋管家」是推動這項轉型的重要角色。

這是一份顧問型業務職位，公司提供客源，門市也會考量您的居住地安排。新人前 6 個月保障月薪 4 萬元，並有完整培訓及 Mentor 支持。

更多資訊歡迎參考：https://www.youtube.com/watch?v=0pCzhf8a3Us

想邀請您安排一通約 15 分鐘的電話，簡單介紹職務內容，也了解您過去的工作經驗及對下一份工作的考量。

請問這幾天哪個時段方便通話呢？期待您的回覆，謝謝！`;
const invTpl=()=>{try{return localStorage.getItem('tlw-invtpl')||INV_TPL}catch(e){return INV_TPL}};
const BM2_SRC=function(){var TPL=__TPL__,vis=function(e){return e.offsetParent!==null},
  ta=[].slice.call(document.querySelectorAll('textarea')).filter(vis).sort(function(a,b){return b.offsetWidth*b.offsetHeight-a.offsetWidth*a.offsetHeight})[0];
  if(!ta){alert('找不到聯絡內容欄。請先按「邀約」→「詢問意願」，開啟視窗後再點這個書籤。');return}
  var root=ta.closest('[role="dialog"],.modal,.modal-dialog,[class*="dialog"],[class*="modal"]')||document.body,nm='',
    cs=[].slice.call(root.querySelectorAll('[class*="tag"],[class*="chip"],[class*="receiver"] span')).map(function(e){return e.textContent.replace(/[×✕xX]\s*$/,'').trim()}).filter(function(s){return s&&s.length<=12&&!/副本|職務/.test(s)});
  nm=cs[0]||'';if(!nm)nm=prompt('抓不到收件者姓名，請輸入：','')||'';
  var set=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;set.call(ta,TPL.replace(/\{姓名\}/g,nm));
  ta.dispatchEvent(new Event('input',{bubbles:true}));ta.dispatchEvent(new Event('change',{bubbles:true}));ta.focus()}.toString();
const bm2Href=()=>'javascript:('+encodeURIComponent(BM2_SRC.replace('__TPL__',JSON.stringify(invTpl())).replace(/^function\s*\(\)\s*/,'function()').replace(/\n\s*/g,' ')).replace(/'/g,'%27')+')()';
const bmHref=()=>'javascript:('+encodeURIComponent(BM_SRC.replace('__APP__',location.origin+location.pathname).replace(/^function\s*\(\)\s*/,'function()').replace(/\n\s*/g,' ')).replace(/'/g,'%27')+')()';
/* 對方明確表示無意願：104 進度就是無意願，或對話最後一則是對方婉拒 */
const NO_PG=/^(無意願|面試(不同意|婉拒|拒絕))/;
const impNo=x=>NO_PG.test(x.progress||'')||(/^對方：/.test(String(x.full||'').trim().split('\n').pop())&&impDecl(x.snippet));
const impNote=d=>[d.bv?'':'<b>你用的是舊版書籤</b>，請到「功能設定」刪掉舊的、重新拖一次，不然已讀的人可能抓不到。',d.bkNo?.length?`<b>已約好或面試中，但對方最新訊息像是婉拒：</b>${esc(d.bkNo.join('、'))}，請到 104 確認。`:'',d.noRep?.length?`對方沒回覆、未帶入 ${d.noRep.length} 位：${esc(d.noRep.join('、'))}。`:'',d.fail?.length?`<b>讀不到對話內容：</b>${esc(d.fail.join('、'))}，請再按一次書籤。`:'',d.left>0?`還有 ${d.left} 位沒讀到（一次最多帶入 60 位），處理完請再按一次書籤。`:''].filter(Boolean).map(t=>`<div>${t}</div>`).join('');
const impData=()=>{try{const s=sessionStorage.getItem('tlw-imp');if(!s)return null;const o=JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));if(o&&o.m==='chats'&&o.list){o.m='resp';const nr=[];o.list=o.list.filter(x=>x.name&&x.thread).map(x=>({...x,thread:x.thread.replace(/^對方：(?=.*我們是特力屋招募團隊)/gm,'我方：')})).filter(x=>chatLastTheirs(x.thread)||(nr.push(x.name),false));o.noRep=[...(o.noRep||[]),...nr];o.list=o.list.map(x=>({url:x.url||'',name:x.name,job:x.job,progress:'有意願',snippet:chatLastTheirs(x.thread).slice(0,200),full:x.thread,resumeUrl:x.resumeUrl||'',resumeText:x.resumeText||''}))}if(o&&o.m==='resp'&&o.list){o.list=o.list.filter(x=>/^(有意願|無意願|不確定|面試(同意|不同意|婉拒|拒絕))/.test(x.progress||''));const n0=o.list.length;o.list=o.list.filter(x=>!x.job||(/全台擴大招募/.test(x.job)&&/特力屋管家/.test(x.job)&&/居家修繕顧問/.test(x.job)));o.skipped=n0-o.list.length;const n1=o.list.length;o.list=o.list.filter(x=>{const e=impFind(x);if(e&&x.url)e.chatUrl=x.url;const hide=!!(e&&((e.callAppt&&e.callAppt.confirmed!==false)||['interview','offer','onboard'].includes(e.stage)));if(hide&&e.stage!=='reject'&&impNo(x))(o.bkNo=o.bkNo||[]).push(x.name);return !hide});o.booked=n1-o.list.length}return o}catch(e){return null}};
const impRaw=()=>{try{const s=sessionStorage.getItem('tlw-imp');return s?JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))))):null}catch(e){return null}};
/* 帶入時先替「系統裡已有的人」補履歷：不論到哪個階段（含已約電訪、待主管審核）。同名超過一人就不自動補 */
let impBF={sig:'',ok:[],none:[],dup:[]};
function impBackfill(){const raw=sessionStorage.getItem('tlw-imp')||'';if(!raw||impBF.sig===raw)return;impBF={sig:raw,ok:[],none:[],dup:[]};const o=impRaw();if(!o||o.m!=='chats')return;
  (o.list||[]).forEach(x=>{const L=S.cands.filter(c=>c.name===x.name);if(!L.length)return;if(L.length>1){impBF.dup.push(x.name);return}
    const e=L[0],had=!!(e.resume||e.resumeText);impProfile(e,x);if(x.url)e.chatUrl=x.url;impHist(e,x);
    if(!had&&(e.resume||e.resumeText)){impBF.ok.push(e.name);log(e,'104 書籤：補上履歷')}else if(!had)impBF.none.push(e.name)});
  save()}
const impBFBar=()=>{const {ok,none,dup}=impBF;return ok.length+none.length+dup.length?`<div class="banner" style="margin-bottom:12px">${ok.length?`<b>已替 ${ok.length} 位補上履歷：</b>${esc(ok.join('、'))}。`:''}${none.length?` <b>${none.length} 位抓不到履歷：</b>${esc(none.join('、'))}。請在 104 打開他的履歷頁，再按一次書籤。`:''}${dup.length?` 同名多人，請到履歷頁個別帶入：${esc(dup.join('、'))}。`:''}</div>`:''};
function resumePick(o){const hit=S.cands.filter(c=>(o.id104&&c.id104===o.id104)||(c.name&&(o.head||'').split(/\s+/).some(w=>w.startsWith(c.name)))),one=hit.length===1?hit[0].id:'';
  const L=S.cands.slice().sort((a,b)=>hit.includes(b)-hit.includes(a));
  return shell('import',`<div class="hdr"><h1>存入履歷</h1><span class="sp"></span><button data-a="impclear">取消</button></div><section class="card"><label>這份履歷是誰的<select id="f-rzwho"><option value="">請選擇</option>${L.map(c=>`<option value="${c.id}" ${c.id===one?'selected':''}>${esc(c.name)}｜${esc(SL[c.stage]||'')}｜${esc(c.status||'')}${c.resumeText?'（已有履歷，會覆蓋）':''}</option>`).join('')}<option value="new">＋ 建立新候選人</option></select></label>
  <label style="display:block;margin-top:8px">新候選人姓名（選「建立新候選人」才要填）<input id="f-rzname"></label><p class="small mute">${one?'已依履歷上的姓名自動選好，請核對。':'系統沒有對到唯一的人，請自己選。'}</p>
  <div style="white-space:pre-wrap;max-height:320px;overflow:auto;background:#faf7f2;border-radius:8px;padding:8px 12px" class="small">${esc(((o.head||'').slice(-120)+'\n…\n'+(o.text||'')))}</div><div class="acts" style="margin-top:12px"><button class="p" data-a="rzsave">存入履歷</button></div></section>`)}
const impFind=x=>S.cands.find(c=>(x.id104&&c.id104===x.id104)||c.name===x.name);
function importPage(tools){if(!tools){const o=impRaw();if(o&&o.m==='resume')return resumePick(o);impBackfill()}const d=impData();
  const setup=`<section class="card"><h2>一次設定：把「帶入特力屋ATS」加進書籤列</h2><ol style="margin:6px 0 0;padding-left:20px;line-height:1.9"><li>按 Ctrl+Shift+B（Mac 是 ⌘+Shift+B）顯示書籤列。</li><li>把下面橘色按鈕用滑鼠<b>拖到書籤列</b>。</li><li>到 104 的聊天頁、搜尋結果頁或單一履歷頁，<b>點一下書籤</b>，就會在這個系統開啟確認頁。聊天頁會一併抓履歷；抓不到的人，打開他的履歷頁再點一次。</li><li>書籤更新後，請刪掉舊書籤再拖一次。</li></ol>
   <p style="margin:12px 0 4px"><a class="btn p" id="bm" href="${esc(bmHref())}" style="display:inline-block;padding:10px 18px;background:#EC6C00;color:#fff;border-radius:8px;text-decoration:none;font-weight:700" onclick="alert('請用拖曳的，把這個按鈕拖到書籤列。');return false">＋ 帶入特力屋ATS</a></p></section>`;
  const setup2=`<section class="card"><h2>詢問意願：一鍵填入聯絡內容</h2><ol style="margin:6px 0 0;padding-left:20px;line-height:1.9"><li>把下面按鈕拖到書籤列（同上，只做一次）。</li><li>在 104 對人選按「邀約」→「詢問意願」，視窗開啟後<b>點一下書籤</b>，聯絡內容會自動填好（姓名取自收件者）。</li><li>確認內容後，由你自己按 104 的「確認」送出。</li></ol>
   <p style="margin:12px 0 4px"><a class="btn p" href="${esc(bm2Href())}" style="display:inline-block;padding:10px 18px;background:#EC6C00;color:#fff;border-radius:8px;text-decoration:none;font-weight:700" onclick="alert('請用拖曳的，把這個按鈕拖到書籤列。');return false">＋ 填入邀約訊息</a></p>
   <label class="small mute">邀約訊息範本（{姓名} 會換成收件者；改完按儲存後，需重新拖一次書籤）<textarea id="f-invtpl" rows="9">${esc(invTpl())}</textarea></label><div class="acts"><button data-a="invtplsave">儲存範本</button><button data-a="invtplreset">還原預設</button></div></section>`;
  if(tools)return shell('tools',`<div class="hdr"><h1>功能設定</h1></div>${setup}${setup2}`);
  const nt=d&&d.m==='resp'?impNote(d):'',nb=nt?`<div class="banner" style="margin-bottom:12px">${nt}</div>`:'';
  if(!d||!d.list?.length)return shell('import',`<div class="hdr"><h1>104 一鍵帶入</h1></div>${nb}${impBFBar()}${amLists()}`);
  const sig=d.m==='resp'?d.list.map(x=>x.name+'|'+impText(x,impFind(x)).length).join(';'):'';
  if(d.m==='resp'&&impCls.sig!==sig){impCls={sig,busy:true,res:{},err:''};setTimeout(()=>impRunCls(d,sig),0)}
  const KT={2:'待給時段',3:'不能電訪',4:'已約好時間',5:'曾婉拒／已淘汰'};
  const catOf=(x,i)=>{const e=impFind(x),cl=impCls.res?.[i]||{};let c=cl.cat||0;
    if(!c)c=impRuleCat(x,e);if(c===1)c=2;if(NO_PG.test(x.progress||''))c=3;
    if(e&&e.stage==='reject')c=5;
    const sysBooked=!!(e&&e.callAppt&&e.callAppt.confirmed!==false&&e.stage!=='reject');
    const def=c===5?0:(sysBooked?0:1);
    return {c,e,cl,sysBooked,def}};
  const cats=d.list.map(catOf);impK=cats.map(k=>k.c);
  const order=d.list.map((x,i)=>i).sort((a,b)=>(d.m==='resp'?cats[a].c-cats[b].c:0)||a-b),cnt=[0,1,2,3,4,5].map(r=>cats.filter(c=>c.c===r).length);let lastR=-1;
  const rsvSet=new Set();const sg=i=>{const k=cats[i];if(k.c!==2)return '';const x=d.list[i],ts=assignSlots({id:'imp'+i,prefer:k.cl.prefer,lastReply:{text:x.snippet||''}},1,true,rsvSet);return ts.length?`<div class="small" style="margin-top:6px">${ts.map(t=>`<span class="pill">${fmtD(t).slice(5)}（週${WK[wdOf(t)]}）${fmt(t).slice(6)}</span>`).join(' ')}</div>`:'<div class="small mute" style="margin-top:6px">近期沒有可給的空檔，請先到「排班」登記上班時段</div>'};
  const rows=order.map(i=>{const x=d.list[i],K=cats[i],e=K.e,st=d.m==='resp'?[K.sysBooked?'系統已約好':e?'系統已有':'新名單',K.sysBooked?'gr':e?'a':'gr']:!e?['新名單','gr']:e.stage==='reject'?['曾婉拒／已淘汰','r']:['系統已有：'+(e.status||SL[e.stage]),'a'],isR=d.m==='resp'||d.m==='accept',chk=d.m==='accept'?!!e&&x.state==='接受':isR?!!K.def:!e;
    const hd=d.m==='resp'&&K.c!==lastR?(lastR=K.c,`<tr><td colspan="5" style="background:#FFF3E6"><b>${KT[K.c]}（${cnt[K.c]}）</b></td></tr>`):'';
    const extra=d.m==='resp'?`<div style="margin-top:6px"><button type="button" data-a="impfull" data-i="${i}">看完整訊息</button></div>`+(/^我方：/.test(String(x.full||'').trim().split('\n').pop())?'<div class="small" style="margin-top:4px"><span class="pill">最後一則是我方訊息，等對方回</span></div>':'')+(K.c===2&&K.cl.prefer?`<div class="small mute" style="margin-top:4px">對方偏好：${esc(K.cl.prefer)}</div>`:K.c===4&&K.cl.agreed?`<div class="small mute" style="margin-top:4px">約定：${esc(K.cl.agreed)}</div>`:'')+sg(i):'';
    return hd+`<tr><td>${d.m==='resp'?'':`<input type="checkbox" data-imp="${i}" ${chk?'checked':''}  aria-label="選取">`}</td><td><b>${esc(x.name)}</b><br><span class="small mute">${esc(x.id104)}</span></td><td>${esc(d.m==='accept'?'對方'+x.state+'邀約（'+x.at+'）':isR?((K.c===3&&!NO_PG.test(x.progress||'')?'暫不考慮':x.progress)+'｜'+(x.snippet||'')):(x.recentExperience||'—'))}${extra}</td><td>${esc(x.preferredArea||'—')}</td><td><span class="pill ${st[1]}">${st[0]}</span></td></tr>`}).join('');
  const sum=d.m==='resp'?`<p class="small" style="margin:0 0 12px">${impCls.busy?'<b>AI 正在判讀訊息…</b>':impCls.err?'<span style="color:#E60012">AI 分類失敗（'+esc(impCls.err)+'），已改用簡易規則。</span> <button type="button" data-a="impreclass">重新用 AI 分類</button>':''}${[2,3,4].map(k=>`${KT[k]} <b>${cnt[k]}</b>`).join('　｜　')}${cnt[5]?'　｜　曾婉拒 <b>'+cnt[5]+'</b>':''}${d.skipped?`　｜　略過其他職缺 ${d.skipped}`:''}${d.booked?`　｜　已約好的 ${d.booked} 人不再追蹤`:''}</p>`:'';
  return shell('import',`<div class="hdr"><h1>${d.m==='accept'?'104 對方是否接受邀約':d.m==='resp'?'104 聯絡訊息':'確認要帶入的人選'}（${d.list.length}）</h1><span class="sp"></span><button data-a="impclear">取消</button></div>${nb}${impBFBar()}
   <section class="card">${sum}<div class="tw"><table class="stack"><thead><tr><th></th><th>姓名／識別碼</th><th>${d.m==='resp'?'104 進度｜對方回覆':'最近經歷'}</th><th>希望工作地</th><th>系統狀態</th></tr></thead><tbody>${rows}</tbody></table></div>
   <div class="acts" style="margin-top:12px">${d.m==='resp'?'':`<button class="p" data-a="impgo">${d.m==='accept'?'套用：已接受者確認電訪':d.m==='resp'?'套用勾選的人':'帶入選取的人（建立候選人）'}</button><button data-a="impdecl">標記為訊息婉拒</button>`}</div>
   </section>${amLists(true)}`)}
dlg.addEventListener('close',()=>dlg.classList.remove('big'));
function recSent(x,cat,keys){let e=impFind(x);
  if(cat===3){const k=impMake(x,{m:'resp'},true);if(k&&k.reject&&!k.reject.replied){k.reject.replied=true;log(k,'已禮貌回覆婉拒')}save();toast('已標記為訊息婉拒，並記錄已回覆');return}
  e=impMake(x,{m:'resp'},false);if(!e)return;let sl=[];(keys||[]).concat([e.id]).some(k=>{const v=hlp.amS?.[k];if(v&&v.length){sl=v;return true}});if(!sl.length)sl=e.pendSlots||[];
  if(!sl.length){log(e,'104 已傳訊息');toast('已記錄');save();return}
  e.offeredSlots=sl.slice();e.sentSlotsAt=Date.now();e.status='已傳時段，待對方回覆';e.pendSlots=[];log(e,'104 傳送電訪時段：'+sl.map(t=>fmtD(t).slice(5)+' '+fmt(t).slice(6)).join('、'));toast('已記錄，等對方回覆');save()}
const chatLastTheirs=th=>{const L=String(th||'').split('\n').filter(l=>/^對方：/.test(l));return (L[L.length-1]||'').replace(/^對方：/,'')};
let impCls={sig:'',busy:false,res:{},err:''},impK=[],impPaste={};
const impText=(x,e)=>{const a=[];const add=t=>{t=String(t||'').trim();if(t&&!a.some(y=>y.includes(t)))a.push(t)};add(impPaste[x.name]);(e?.msgHist||[]).forEach(h=>add(h.text));add(x.full||x.snippet);return a.join('\n---\n').slice(0,3500)};
const impHist=(e,x)=>{if(x.url)e.chatUrl=x.url;const t=impText(x,null).trim();if(!t)return;e.msgHist=e.msgHist||[];if(!e.msgHist.some(h=>h.text===t))e.msgHist.push({at:Date.now(),text:t});if(e.msgHist.length>12)e.msgHist.shift()};
const impRuleCat=(x,e)=>{if(NO_PG.test(x.progress||''))return 3;const t=impText(x,e);if(e&&e.callAppt&&e.callAppt.confirmed===false&&/^面試同意/.test(x.progress||''))return 4;const lt=chatLastTheirs(t.split('\n---\n').pop())||x.snippet||'';if(impDecl(lt)||(NEG.test(t)&&!TT(t)))return 3;return 2};
async function impRunCls(d,sig){try{if(!aiInfo.ok)await aiCheck();if(!aiInfo.ok)throw new Error('AI 還沒連線');
    const all=d.list.map((x,i)=>({i,name:x.name,progress:x.progress,text:impText(x,impFind(x))})),parts=[];for(let k=0;k<all.length;k+=6)parts.push(all.slice(k,k+6));
    const rs=await Promise.all(parts.map(async p=>{try{return await aiCall('/api/ai/classify',{items:p})}catch(e1){return await aiCall('/api/ai/classify',{items:p})}}));
    if(impCls.sig!==sig)return;const m={};rs.forEach(r=>(r.items||[]).forEach(o=>{if(o.cat){m[o.i]=o;const x=d.list[o.i];if(x){x.aiTa=o.ta;x.aiBg=o.bg;const e=impFind(x);if(e)impProfile(e,x)}}}));impCls={sig,busy:false,res:m,err:''}}
  catch(e){if(impCls.sig!==sig)return;impCls={sig,busy:false,res:{},err:e.message||String(e)}}
  if(location.hash.slice(1)==='import')render()}
function takenSet(cid){const t=new Set();S.cands.forEach(k=>{if(k.id!==cid&&!k.callAppt&&k.stage==='invite'){(k.offeredSlots||[]).forEach(x=>t.add(x));(hlp.amS?.[k.id]||[]).forEach(x=>t.add(x));(k.pendSlots||[]).forEach(x=>t.add(x))}});return t}
function pendCell(d,h){return S.cands.filter(c=>!c.callAppt&&c.stage==='invite'&&c.sentSlotsAt&&(c.offeredSlots||[]).some(t=>t>=d+h*H&&t<d+(h+.5)*H)).map(c=>{const ts=c.offeredSlots.filter(t=>t>=d+h*H&&t<d+(h+.5)*H);return `<span class="ev pend" title="已傳此時段給 ${esc(c.name)}，對方還沒確認">${ts.map(t=>fmt(t).slice(6)).join('、')} ${esc(c.name)}？</span>`}).join('')}
function assignSlots(c,n=3,peek,rsv){const now=Date.now(),pool=allFree(),taken=new Set(rsv||[]);
  S.cands.forEach(k=>{if(k.id!==c.id&&!k.callAppt&&k.stage==='invite'){(k.offeredSlots||[]).forEach(t=>taken.add(t));(hlp.amS?.[k.id]||[]).forEach(t=>taken.add(t));(k.pendSlots||[]).forEach(t=>taken.add(t))}});
  const cached=!peek&&(hlp.amS?.[c.id]||c.pendSlots);if(cached&&cached.length&&cached.every(t=>pool.includes(t)&&!taken.has(t)))return cached;
  const txt=(c.prefer||'')+' '+(c.lastReply?.text||''),tod=/上午|早上|早班/.test(txt)?[9,12]:/下午|午後/.test(txt)?[12,17]:/晚上|晚班|下班後/.test(txt)?[17,22]:/中午/.test(txt)?[11,14]:null,wk=/週末|假日|六日/.test(txt)?'we':/平日/.test(txt)?'wd':null;
  let p=pool.filter(t=>!taken.has(t));
  const f1=tod?p.filter(t=>{const h=new Date(t).getHours();return h>=tod[0]&&h<tod[1]}):p;if(f1.length)p=f1;
  if(wk){const f2=p.filter(t=>{const w=new Date(t).getDay();return wk==='we'?(w===0||w===6):(w>0&&w<6)});if(f2.length)p=f2}
  const out=[],days=new Set();p.forEach(t=>{const dk=dayStart(t);if(out.length<n&&!days.has(dk)){days.add(dk);out.push(t)}});
  if(out.length<n)p.forEach(t=>{if(out.length<n&&!out.includes(t))out.push(t)});out.sort((a,b)=>a-b);if(rsv)out.forEach(t=>rsv.add(t));
  if(!peek){hlp.amS=hlp.amS||{};hlp.amS[c.id]=out;c.pendSlots=out}return out}
function setAppStore(e,job){e.job104=job;const m=job.match(/特力[屋家居]*[_＿\s]*([^()（）\s]{2,6}?)(店|館)/);if(!m)return;const nm=m[1].replace(/\/.*/,''),ex=stOf(nm+'店'),L=ex?[ex.name]:STORES.filter(s=>s.startsWith(nm.slice(0,2)));e.appHint=m[1]+m[2];if(L.length===1)e.appStore=L[0]}
function impProfile(e,x){if(!e.ta&&x.aiTa&&TAS.includes(x.aiTa))e.ta=x.aiTa;if(!e.bg&&(x.aiBg||x.recentExperience))e.bg=x.aiBg||x.recentExperience;if(!e.resume&&x.resumeUrl)e.resume=x.resumeUrl;if(x.resumeText&&x.resumeText.length>(e.resumeText||'').length)e.resumeText=x.resumeText}
function impMake(x,d,decl){let e=impFind(x);const by=me.name;
  if(d.m==='accept'){if(!e)return null;const ca=e.callAppt;if(x.state==='接受'){if(ca&&ca.confirmed===false){ca.confirmed=true;if(e.status==='電訪暫定')e.status='已約電訪';log(e,'104：對方已接受邀約，電訪時間確認 '+fmt(ca.at))}else if(!ca){e.intent='yes';if(e.status!=='已約電訪')e.status='有意願，待約電訪';log(e,'104：對方已接受邀約，待登記電訪')}}else{log(e,'104：對方拒絕邀約');if(ca&&ca.confirmed===false)e.status='對方拒絕，請聯絡改時間'}return e}
  if(d.m==='resp'){const yes=/^(有意願|面試同意|不確定)/.test(x.progress||'');
    if(!e){if(!yes&&!decl)return null;e=mk({id:uid('c'),name:x.name,phone:x.phone||'',source:'104 應徵',owner:me.id,contactAt:Date.now()});if(x.job)setAppStore(e,x.job);e.timeline.unshift({t:Date.now(),by,text:'104 聯絡訊息帶入：'+(x.progress||'')});S.cands.unshift(e)}
    impHist(e,x);impProfile(e,x);
    if(decl){if(e.stage!=='reject'){e.prevStage=e.stage;e.stage='reject';e.firstReply=e.firstReply||Date.now();e.status='已結案';e.reject={reason:'訊息婉拒',note:x.snippet||(NO_PG.test(x.progress||'')?'104 進度：'+x.progress:''),cat:'',hrCat:''};log(e,'104 聯絡訊息：對方無意願，標記訊息婉拒')}return e}
    if(/^面試同意/.test(x.progress||'')&&e.callAppt&&e.callAppt.confirmed===false){e.callAppt.confirmed=true;if(e.status==='電訪暫定')e.status='已約電訪';log(e,'104 聯絡訊息：面試同意，電訪時間確認 '+fmt(e.callAppt.at))}
    if(yes&&e.stage==='invite'&&!e.callAppt&&!e.sentSlotsAt&&e.intent==='yes'&&TT(x.snippet)&&(x.snippet||'')!==(e.lastReply?.text||'')){e.amSkip=0;e.lastReply={text:x.snippet||'',at:Date.now()};e.replyTime=true;e.respKind=/^面試同意/.test(x.progress||'')?'面試同意':'有意願';log(e,'104 聯絡訊息：對方回覆時間「'+(x.snippet||'').slice(0,60)+'」');return e}
    if(yes&&e.stage==='invite'&&!e.callAppt&&e.sentSlotsAt){e.amSkip=0;e.lastReply={text:x.snippet||'',at:Date.now()};e.respKind=/^面試同意/.test(x.progress||'')?'面試同意':'有意願';log(e,'104 聯絡訊息：對方回覆「'+(x.snippet||'').slice(0,60)+'」');return e}
    if(yes&&e.stage==='invite'&&!e.callAppt){e.respKind=/^面試同意/.test(x.progress||'')?'面試同意':'有意願';e.intent='yes';if(TT(x.snippet)){e.lastReply={text:x.snippet||'',at:Date.now()};e.replyTime=true}e.firstReply=e.firstReply||Date.now();e.status='有意願，待約電訪';log(e,'104 聯絡訊息：對方「'+x.progress+'」，可登記電訪')}return e}
  if(e&&x.phone&&(!e.phone||e.phone==='未填'))e.phone=x.phone;
  if(e&&x.residence&&(!e.region||e.region==='未填'))e.region=x.residence;
  if(e&&x.job)setAppStore(e,x.job);
  if(e){if(x.resumeUrl&&!e.resume)e.resume=x.resumeUrl;if(x.id104&&!e.id104)e.id104=x.id104;if(decl&&e.stage!=='reject'){e.prevStage=e.stage;e.stage='reject';e.firstReply=e.firstReply||Date.now();e.status='已結案';e.reject={reason:'訊息婉拒',note:'',cat:'',hrCat:''};log(e,'104 一鍵帶入：標記訊息婉拒')}return e}
  const reply=d.m==='reply';e=mk({id:uid('c'),name:x.name,phone:x.phone||'',region:x.residence||'',id104:x.id104||'',resume:x.resumeUrl||'',bg:x.recentExperience||'',note:x.preferredArea?'希望工作地：'+x.preferredArea:'',source:reply?'104 應徵':'104 主動邀約',owner:me.id});
  if(reply)e.firstReply=Date.now();
  if(decl){e.prevStage='invite';e.stage='reject';e.firstReply=e.firstReply||Date.now();e.status='已結案';e.reject={reason:'訊息婉拒',note:'',cat:'',hrCat:''};e.timeline.unshift({t:Date.now(),by,text:'104 一鍵帶入：訊息婉拒'})}
  else e.timeline.unshift({t:Date.now(),by,text:'104 一鍵帶入建檔'});
  S.cands.unshift(e);return e}

