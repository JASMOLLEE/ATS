/* ===== 104 書籤小工具：在 104 頁面點一下，把人選帶到系統 ===== */
const BM_SRC=function(){var DD=__DAYS__,MD=14,JJ=__JOBS__,isJ=function(s){return /特力屋管家/.test(s)&&/居家修繕顧問/.test(s)},inJ=function(s,l){return isJ(s)&&l.some(function(k){return s.indexOf(k)>=0})},q=function(r,s){return r.querySelector(s)},t=function(e){return e?e.textContent.trim().replace(/\s+/g,' '):''},O=location.origin,APP='__APP__';
  var hf=location.hash.match(/[#&]atsfill=([^&]*)/);if(hf){var tx0='';try{tx0=decodeURIComponent(hf[1])}catch(e){}var ta0=document.querySelector('textarea.inputbox-textarea')||document.querySelector('textarea');if(!ta0){alert('找不到 104 的訊息輸入框，請先點進這個人的對話再按一次');return}Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(ta0,tx0);ta0.dispatchEvent(new Event('input',{bubbles:true}));ta0.focus();try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}return}
  /* 先跳出視窗說明這一頁能做什麼，按「開始」才動作；不是 104、或頁面不對時什麼都不讀（bv:16） */
  function pn(ti,tx,B){var o=document.getElementById('atspanel');if(o)o.remove();var el=function(g,c,x){var e=document.createElement(g);e.style.cssText=c;if(x)e.textContent=x;return e},
    d=el('div','all:initial;position:fixed;left:50%;top:18%;transform:translateX(-50%);width:400px;max-width:calc(100vw - 32px);box-sizing:border-box;z-index:2147483647;background:#fff;color:#222;border-radius:14px;border-top:6px solid #EC6C00;box-shadow:0 12px 48px rgba(0,0,0,.35);padding:20px 22px;font:15px/1.7 sans-serif;text-align:left'),
    r=el('div','display:flex;gap:8px;flex-wrap:wrap;margin-top:16px');d.id='atspanel';d.setAttribute('role','dialog');d.setAttribute('aria-label','特力屋ATS');
    d.appendChild(el('div','font-size:13px;color:#666','特力屋ATS'));d.appendChild(el('div','font-size:19px;font-weight:700;margin:2px 0 6px',ti));d.appendChild(el('div','white-space:pre-line',tx));
    (B||[['知道了']]).forEach(function(b,i){var k=el('button','font:700 15px sans-serif;padding:10px 18px;border-radius:9px;cursor:pointer;'+(i?'background:#fff;color:#222;border:1px solid #ccc':'background:#C25700;color:#fff;border:1px solid #C25700'),b[0]);k.type='button';k.onclick=function(){d.remove();if(b[1])b[1]()};r.appendChild(k)});
    d.appendChild(r);d.addEventListener('keydown',function(e){if(e.key==='Escape')d.remove()});document.body.appendChild(d);r.firstChild.focus()}
  /* X：由 Chrome 擴充功能執行時的接口（104-extension/），沒有就是書籤 */
  var X=window.__atsX;function alert(s){pn('沒有完成',s);if(X)X.fail(s)}
  var self_=arguments.callee,go1=window.__atsGo;window.__atsGo=0;
  if(!go1){var to=[['開啟 104',function(){window.open('https://vip.104.com.tw/','_blank')}],['關閉']],run1=function(){window.__atsGo=1;self_()};
    if(!/^(vip|pda)\.104\.com\.tw$/.test(location.hostname)){pn('這裡不是 104 企業後台','沒有讀取任何資料。\n請開啟 104，進到聊天頁或某個人的履歷頁，再按一次書籤。',to);return}
    var b0_=document.body.innerText||'',ch=document.querySelectorAll('.chat-list-title').length,cd=document.querySelectorAll('[data-qa-id="resumeCard"], .resume-info.user-info').length,K=null;
    if(ch||document.querySelector('.chat-dialog-text'))K=['帶入聊天回覆','會讀最近幾天「特力屋管家」職缺、對方有回覆的對話，連同履歷一起帶進系統。\n開始後先和系統比對，再告訴你要讀幾位。讀的時候請停在這一頁。'];
    else if(b0_.indexOf('最高學歷')>=0&&b0_.indexOf('工作經歷')>=0&&cd<2)K=['帶入這份履歷','會把目前這一位的履歷存進系統，接著請你確認是哪位人選。'];
    else if(cd)K=['帶入這一頁的人選','這一頁有 '+cd+' 位'+(cd>30?'，一次最多帶 30 位':'')+'。會先開確認頁，按下建立才會存進系統。'];
    else if([].slice.call(document.querySelectorAll('tr td')).some(function(c){return /^(有意願|無意願|面試同意|面試不同意|面試婉拒|面試拒絕|面試未回覆|未回覆|不確定)/.test((c.innerText||'').trim())})||/[^\s，。:：]{2,8}\s*在\s*\d{1,2}:\d{2}\s*已(接受|拒絕|婉拒)/.test(b0_))K=['帶入這一頁的回覆','會讀這一頁上對方的回覆，開啟確認頁讓你核對。'];
    else if(/[?&]idno=/i.test(location.href))K=['帶入這一位','會把目前這一位帶到系統，請你確認。'];
    if(!K){pn('這一頁沒有可以帶入的人選','沒有讀取任何資料。\n可以用的頁面：聊天頁、搜尋結果頁、某個人的履歷頁。\n如果頁面還在載入，等畫面出現後按「重新檢查」。',[['重新檢查',function(){self_()}],['關閉']]);return}
    pn(K[0],K[1],[['開始',run1],['取消']]);return}
  /* 同一個 104 頁面上次失敗的紀錄不沿用，每次按都重新試 */
  window.__atsNP=0;window.__atsPg=0;window.__atsMd=0;window.__atsBad={};
  function one(c){var a=q(c,'h2[data-qa-id="cardBasicData"] .userInfo-wrap a.name')||q(c,'.userInfo-wrap a.name')||q(c,'a[href*="SearchResumeMaster"]'),h=a?a.href:'',m=h.match(/[?&]idno=([0-9a-zA-Z_-]+)/i),id=m?m[1]:'',
    ar=t(q(c,'li[data-qa-id="cardPreferArea"]')).replace(/^希望工作地\s*[：:]\s*/,''),ex=q(c,'[data-qa-id="cardRecentExp"], [data-qa-id="cardJobExp"], [data-qa-id*="Exp"]')||q(c,'.experience-item, .work-exp');
    var rs=[].slice.call(c.querySelectorAll('li')).map(t).filter(function(s){return /^居住地/.test(s)})[0]||'';rs=rs.replace(/^居住地\s*[：:]\s*/,'');var ph=((c.innerText||'').match(/09\d{2}[-\s]?\d{3}[-\s]?\d{3}/)||[''])[0].replace(/\D/g,'');
    return {name:t(a),phone:ph,residence:rs,id104:id,resumeUrl:id?O+'/search/SearchResumeMaster?idno='+id:h.split('?')[0],recentExperience:t(ex).slice(0,80),preferredArea:ar}}
  /* 讀履歷：104 的履歷頁是開啟後才由程式畫出內容，直接抓原始碼是空的。先用看不見的內嵌頁等它畫完，不行再開一個小視窗讀，讀完關掉。
     畫完後按它的「列印」，以列印出來的內容為準；找不到列印才用履歷頁本身 */
  var PI='',ct=function(s){return String(s||'').replace(/[ \t]+/g,' ').replace(/\s*\n\s*/g,'\n').trim()},tx=function(b){var t=ct(b&&b.textContent),k=t.indexOf('最高學歷');if(k>40)t=t.slice(k-40);return t.slice(0,12000)},good=function(t){return t.length>60&&/最高學歷|工作經歷/.test(t)},
  tp=function(d){if(!d||!d.body)return '';var s=ct(d.body.innerText);[].slice.call(d.querySelectorAll('iframe')).forEach(function(f){try{s+='\n'+ct(f.contentDocument.body.innerText)}catch(x){}});return s.trim().slice(0,12000)},gp=function(t){return t.length>60&&/學歷|教育(背景|程度)|工作經歷|工作經驗/.test(t)},
  wt=function(get,ms,cb,T,G){T=T||function(d){return d&&d.body?tx({textContent:d.body.innerText}):''};G=G||good;var n=0,p='',f=function(){var s='';n+=400;try{s=T(get())}catch(x){cb('');return}if(G(s)&&s===p){cb(s);return}if(n>=ms){cb(G(s)?s:'');return}p=s;setTimeout(f,400)};setTimeout(f,400)},
  ifr=function(u){var f=document.createElement('iframe');f.setAttribute('sandbox','allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox');f.style.cssText='position:fixed;left:-3000px;top:0;width:1200px;height:900px;border:0';f.onload=function(){try{if(!f.contentDocument)f.ng=1}catch(x){f.ng=1}};f.src=u;document.body.appendChild(f);return f},
  pm=function(D){[].slice.call(D.styleSheets).forEach(function(s){var fx=function(m){if(!m||!m.mediaText)return;if(/\bprint\b/.test(m.mediaText)&&!/not\s+print/.test(m.mediaText))m.mediaText='all';else if(/\bscreen\b/.test(m.mediaText))m.mediaText='not all'};try{fx(s.media);[].slice.call(s.cssRules).forEach(function(r){fx(r.media)})}catch(x){}})},
  /* 列印頁：先用看不見的內嵌頁，再直接抓網頁，最後照 104 自己的方式開小視窗（擋掉列印對話框，才不會卡住）。哪一種讀得到，後面的人就直接用那一種 */
  /* 預覽頁上還有一個「列印」：內容等 4 秒還沒出來才替它按，並擋掉列印對話框 */
  pb2=function(W,st){try{W.print=function(){};if(!st.t)st.t=Date.now();if(st.k||Date.now()-st.t<4000||gp(tp(W.document)))return;var b=[].slice.call(W.document.querySelectorAll('button')).filter(function(e){return e.textContent.replace(/\s+/g,'')==='列印'})[0];if(b){st.k=1;PI+='；按了第二個列印';b.click()}}catch(x){}},
  ppg=function(u,nm,ft,OW,cb){var L=[],ks=[];try{new URL(u).searchParams.forEach(function(v,k){ks.push(k)})}catch(x){}PI+=' → '+u.split('?')[0]+(ks.length?'（參數 '+ks.join(',')+'）':'');
    var S1=function(nx){var f=ifr(u),ln=0,st={};wt(function(){if(f.ng)throw 0;pb2(f.contentWindow,st);return f.contentDocument},14000,function(s){var g=f.ng;f.remove();if(!s)PI+='；內嵌頁'+(g?'被擋':'讀到 '+ln+' 字');nx(s)},function(d){var t=tp(d);ln=t.length;return t},gp)},
      S2=function(nx){fetch(u,{credentials:'include'}).then(function(r){var c=(r.headers.get('content-type')||'').split(';')[0];if(!/html|text/.test(c)){PI+='；直接抓 '+r.status+' '+c;return ''}return r.text().then(function(h){var t=htx(h);if(!gp(t))PI+='；直接抓 '+r.status+' '+t.length+' 字';return gp(t)?t:''})}).catch(function(){PI+='；直接抓失敗';return ''}).then(nx)},
      S3=function(nx){var w=null,n=0,p='',best='',ln=0,ng=0,st={},no=function(){};try{w=OW(u,nm||'atsprint',ft||'width=1000,height=800')}catch(x){}if(!w)try{w=window.open(u,'atsprint','width=1000,height=800')}catch(x){}if(!w){PI+='；小視窗被擋';nx('');return}
        var tm=setInterval(function(){n++;var s='';try{w.print=no;if(!w.closed&&n%12===0){pb2(w,st);s=tp(w.document);ln=Math.max(ln,s.length)}}catch(x){ng=1}
          var hit=gp(s)&&s===p;if(gp(s))best=s;if(n%12===0)p=s;if(hit||w.closed||n>500){clearInterval(tm);try{w.close()}catch(x){}if(!best)PI+='；小視窗'+(ng?'讀不到':'讀到 '+ln+' 字');nx(best)}},30)},
      Q=[S1,S2,S3],k0=window.__atsPg,od=k0?[k0-1].concat([0,1,2].filter(function(k){return k!==k0-1})):[0,1,2],go=function(i){if(i>2){cb('');return}Q[od[i]](function(s){if(s){window.__atsPg=od[i]+1;PI+='；'+['內嵌頁','直接抓','小視窗'][od[i]]+'成功';cb(s)}else go(i+1)})};go(0)},
  htx=function(h){var d=new DOMParser().parseFromString(h,'text/html');d.querySelectorAll('script,style,noscript').forEach(function(e){e.remove()});d.querySelectorAll('div,p,li,tr,h1,h2,h3,h4,br').forEach(function(e){e.appendChild(d.createTextNode('\n'))});return ct(d.body.textContent).slice(0,12000)},
  prt=function(W,cb){var D,fin=0,cap='',cn='',cf='',OW=null,buf='',n=0,h0='',end=function(s){if(fin)return;fin=1;window.__atsNP=s?0:(window.__atsNP||0)+1;cb(s)},A=function(e,k){return e.getAttribute(k)||''};
    if(window.__atsNP>1){if(PI.indexOf('後面的人略過')<0)PI+='；連續兩位讀不到，後面的人略過列印版';cb('');return}
    try{D=W.document;h0=W.location.href}catch(x){end('');return}
    var L=[].slice.call(D.querySelectorAll('a,button,[role="button"],input[type="button"],[onclick],[title*="列印"],[aria-label*="列印"],[class*="print"],[id*="print"],[class*="Print"],li,span,i')).filter(function(e){var s=(e.textContent+(e.value||'')+A(e,'title')+A(e,'aria-label')+A(e,'alt')).replace(/\s+/g,'');return (/列印/.test(s)&&s.length<16)||/(btn|icon|button)[-_]?print|print[-_]?(btn|icon|button)/i.test(A(e,'class')+' '+A(e,'id'))}),
      ic=D.querySelector('.vip-icon-printer'),b=(ic&&(ic.closest('button,a,[role="button"]')||ic))||L.filter(function(e){return /^(A|BUTTON|INPUT)$/.test(e.tagName)})[0]||L[L.length-1];
    if(!b){PI='履歷頁上找不到「列印」';end('');return}
    PI='<'+b.tagName.toLowerCase()+' class="'+A(b,'class').slice(0,60)+'" id="'+A(b,'id').slice(0,40)+'">';
    var go=function(u){try{u=new URL(u,h0).href}catch(x){end('');return}ppg(u,cn,cf,function(a,b,c){return (OW||window.open).call(OW?W:window,a,b,c)},end)},
      an=b.closest('a[href]'),hr=an?an.getAttribute('href'):'';
    if(hr&&!/^(javascript|#)/i.test(hr)){go(an.href);return}
    var grab=function(){if(fin)return;try{pm(D);var s=tp(D);if(gp(s)){PI+=' → print()';end(s)}}catch(x){}},no=function(){},
      fk={document:{write:function(h){buf+=h},writeln:function(h){buf+=h},open:no,close:no},print:no,close:no,focus:no,addEventListener:no,location:''};
    try{W.print=function(){setTimeout(grab,0)};OW=W.open;W.open=function(u,a,c){if(u&&!/^about:/.test(u)){cap=String(u);cn=a||'';cf=c||''}return fk};b.click()}catch(x){end('');return}
    var w=function(){if(fin)return;n++;var lc=fk.location&&(fk.location.href||String(fk.location));if(cap||lc){go(cap||lc);return}
      if(buf&&n>2){var s=htx(buf);if(gp(s)){PI+=' → write()';end(s);return}}
      try{if(W.location.href!==h0){var s2=tp(W.document);if(gp(s2)){PI+=' → 換頁';end(s2);return}}
        var fs=[].slice.call(D.querySelectorAll('iframe'));for(var i=0;i<fs.length;i++){var s3='';try{s3=tp(fs[i].contentDocument)}catch(x){}if(n>3&&gp(s3)){PI+=' → iframe';end(s3);return}}}catch(x){}
      if(n>14){/* 按了沒反應：用履歷上的代碼直接組出預覽頁網址 */var cd=tp(D).match(/代碼\s*[:：]\s*(\d{6,})/);if(cd)go('/ResumeTools/resumePreview?pageSource=search&searchEngineIdNos='+cd[1]+'&snapshotIds=');else end('');return}setTimeout(w,250)};setTimeout(w,250)},
  live=function(u,done){var B=window.__atsBad=window.__atsBad||{},pop=function(){if(B.p>1){done(u,'');return}var w=null;try{w=window.open(u,'atsresume','width=1000,height=800')}catch(x){}if(!w){B.p=9;done(u,'');return}wt(function(){return w.document},12000,function(s){if(!s){try{w.close()}catch(x){}B.p=(B.p||0)+1;done(u,'');return}window.__atsMd=2;B.p=0;prt(w,function(ps){try{w.close()}catch(x){}done(u,ps||s,!!ps)})})};
    if(B.f>1||window.__atsMd===2){pop();return}var fr=ifr(u);
    wt(function(){if(fr.ng)throw 0;return fr.contentDocument},12000,function(s){if(s){window.__atsMd=1;B.f=0;prt(fr.contentWindow,function(ps){fr.remove();done(u,ps||s,!!ps)})}else{var g=fr.ng;fr.remove();B.f=g?9:(B.f||0)+1;pop()}})};
  var dt=[].slice.call(document.querySelectorAll('.chat-dialog-text'));
  if(dt.length||document.querySelector('.chat-list-title')){
    var sd=function(e){var c=e.parentElement;while(c&&c!==document.body){var ov=getComputedStyle(c).overflowY;if((ov==='auto'||ov==='scroll')&&c.scrollHeight>c.clientHeight)break;c=c.parentElement}c=c||document.body;var a=c.getBoundingClientRect(),r=e.getBoundingClientRect();return (a.right-r.right)<(r.left-a.left)?'我方：':'對方：'};
    var hdr=function(nm){var T=document.querySelectorAll('.chat-list-title'),LB=T.length>1?T[0]:null;while(LB&&!LB.contains(T[T.length-1]))LB=LB.parentElement;return [].slice.call(document.querySelectorAll('h1,h2,h3,h4,h5,span,div,p,a,strong,b')).some(function(x){if(x.childElementCount>3||(LB&&LB.contains(x))||x.closest('li,[class*="list-item"],.chat-dialog-text,#atsnote')||x.querySelector('.chat-list-title,.chat-dialog-text'))return false;var s=t(x);return s===nm||(s.indexOf(nm)===0&&s.length<200&&/特力屋管家/.test(s))})};
    if(!window.__atsFill){window.__atsFill=1;var ao=APP.replace(/^(https?:\/\/[^\/]+).*$/,'$1');window.addEventListener('message',function(ev){if(ev.origin!==ao||!ev.data||ev.data.ats!=='fill')return;var go=function(){var ta=document.querySelector('textarea.inputbox-textarea')||document.querySelector('textarea');if(!ta){alert('找不到 104 的訊息輸入框');return}var st=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;st.call(ta,String(ev.data.text||''));ta.dispatchEvent(new Event('input',{bubbles:true}));ta.focus()},n2=ev.data.name;if(n2){var it=[].slice.call(document.querySelectorAll('.chat-list-title')).filter(function(e){return (e.getAttribute('title')||'').indexOf(n2)===0})[0];if(it)it.click();var k=0,wf=function(){k++;if(hdr(n2)&&k>2){go();return}if(k>26){alert('沒辦法確認右側是「'+n2+'」的對話，所以沒有自動貼上。訊息已複製，請點進對方的對話、確認姓名後再貼上。');return}setTimeout(wf,300)};wf();return}go()})}
    var rd=function(){var d2=[].slice.call(document.querySelectorAll('.chat-dialog-text')),W=window.innerWidth;return d2.map(function(e){var x=e.textContent.trim().replace(/\s+/g,' ');return (/我們是特力屋招募團隊/.test(x)?'我方：':sd(e))+x}).join('\n')},
    all=[],rw=function(e){var li=e.closest('li,[class*="chat-list-item"],[class*="list-item"]')||(e.parentElement&&e.parentElement.parentElement);return li?li.innerText:''},ok5=function(e,nd){nd=nd||MD;var tx=rw(e),pl=tx.split('\n').map(function(l){return l.trim()}).filter(function(l){return /^((\d{4}[\/-])?\d{1,2}[\/-]\d{1,2}(\s+\d{1,2}:\d{2})?|\d+\s*(分鐘|小時|天|週|個月|年)前|(上午|下午|晚上)?\s*\d{1,2}:\d{2}|(今天|昨天|剛剛)(\s*\d{1,2}:\d{2})?|(\d{4}年)?\d{1,2}月\d{1,2}日(\s*\d{1,2}:\d{2})?|(星期|週|周)[一二三四五六日天])$/.test(l)})[0];if(pl){if(/^(星期|週|周)/.test(pl))return true;if(/^(今天|昨天|剛剛|上午|下午|晚上|\d{1,2}:)/.test(pl))return true;tx=pl.replace(/年|月|-/g,'/').replace(/日/,'')}var n=new Date(),rr=tx.match(/(\d+)\s*(分鐘|小時|天|週|個月|年)前/);if(rr)return rr[2]==='分鐘'||rr[2]==='小時'||(rr[2]==='天'&&+rr[1]<=nd)||(rr[2]==='週'&&rr[1]*7<nd);var m=tx.match(/(\d{4})\/(\d{1,2})\/(\d{1,2})/),d;if(m)d=new Date(+m[1],m[2]-1,+m[3]);else{m=tx.match(/(?:^|\D)(\d{1,2})\/(\d{1,2})(?![\d:])/);if(!m)return true;d=new Date(n.getFullYear(),m[1]-1,+m[2]);if(d>n)d.setFullYear(d.getFullYear()-1)}return (n-d)/864e5<=nd+0.99},getAll=function(){return [].slice.call(document.querySelectorAll('.chat-list-title')).filter(function(e){if(!ok5(e))return false;var t0=e.getAttribute('title')||'';return isJ(t0)&&!inv(e)})},inv=function(e){var li=e.closest('li,[class*="list-item"]')||(e.parentElement&&e.parentElement.parentElement);return !!li&&li.querySelectorAll('.chat-list-title').length<2&&/我們是特力屋招募/.test(li.innerText)};
    /* 先開系統小視窗，把左側的名字和最後訊息交給它比對，只讀新的人和有更新的人；比對規則在系統這邊（chkRows） */
    var AO=APP.replace(/^(https?:\/\/[^\/]+).*$/,'$1'),CK=null,BX=null,
    /* 右下角顯示目前做到哪；要人決定時放在畫面中間並附按鈕。不用瀏覽器的 confirm：小視窗關掉、視窗切換時它會自己消失，等於按了取消 */
    note=function(t,B){if(BX)BX.remove();BX=null;if(!t)return;if(X&&!B)X.step(t);BX=document.createElement('div');BX.id='atsnote';BX.style.cssText='position:fixed;'+(B?'left:50%;top:30%;transform:translateX(-50%);width:380px;':'right:20px;bottom:20px;max-width:320px;')+'z-index:2147483647;background:#222;color:#fff;padding:16px 20px;border-radius:10px;font:15px/1.7 sans-serif;text-align:left;white-space:pre-line;box-shadow:0 4px 24px rgba(0,0,0,.4)';var d=document.createElement('div');d.textContent=(B?'':'特力屋ATS：')+t;BX.appendChild(d);(B||[]).forEach(function(o,k){var b=document.createElement('button');b.type='button';b.textContent=o[0];b.style.cssText='margin:12px 10px 0 0;border:0;border-radius:6px;padding:9px 16px;font-size:15px;cursor:pointer;'+(k?'background:#555;color:#fff':'background:#EC6C00;color:#fff');b.addEventListener('click',function(){note();if(o[1])o[1]()});BX.appendChild(b)});document.body.appendChild(BX)},
    say=function(t){note(t,[['知道了']]);if(X)X.fail(t)},
    opn=function(u,nm,ft,cb){var w=null;try{w=window.open(u,nm,ft)}catch(x){}if(w){cb(w);return}note('瀏覽器擋住了彈出視窗。',[['按這裡繼續',function(){opn(u,nm,ft,cb)}]])};
    var shut=function(){try{CK&&CK.close()}catch(x){}},nmOf=function(e){return (e.getAttribute('title')||'').split(/\s+/)[0]},
    chk=function(cb){var rs=all.map(function(e){return {n:nmOf(e),t:e.getAttribute('title')||'',x:rw(e).slice(0,400)}}),n=0,mx=30,fin=0,tm=0,end=function(r){if(fin)return;fin=1;clearInterval(tm);window.removeEventListener('message',on);cb(r)},
      on=function(ev){if(ev.origin!==AO||!ev.data||ev.data.ats!=='checked')return;if(ev.data.state==='login'){if(mx<600){mx=600;note('請在小視窗登入（訊息班帳號），登入後會自動繼續。')}return}end(ev.data)},ask=function(){n++;if(n>mx||CK.closed){end(null);return}try{CK.postMessage({ats:'check',rows:rs},AO)}catch(x){}};
      note('和系統比對誰有更新…');if(X){X.check(rs,cb);return}opn(APP+'#check','atscheck','width=460,height=620',function(w){CK=w;note('和系統比對誰有更新…');window.addEventListener('message',on);tm=setInterval(ask,500);ask()})};
    var run=function(){all=getAll();if(!all.length){say('左側最近 '+MD+' 天沒有對方回覆過的「特力屋管家(居家修繕顧問)」對話。');return}
    var T1=document.title;document.title='[比對中] '+T1;chk(function(R){document.title=T1;note();
    if(R&&R.state==='role'){shut();say('目前登入的不是實習生帳號，請換成訊息班帳號後再按一次書籤。');return}
    shut();var nd=R&&R.days||DD,jj=R&&R.jobs||JJ,keep=all.map(function(e){return ok5(e,nd)&&inJ(e.getAttribute('title')||'',jj)});if(R&&R.need&&R.need.length===all.length)R.need=R.need.filter(function(v,k){return keep[k]});all=all.filter(function(e,k){return keep[k]});if(!all.length){say('左側最近 '+nd+' 天沒有「'+jj.join('、')+'」特力屋管家(居家修繕顧問) 的對話。');return}var N=all.length;
    if(R&&R.need&&R.need.length===N){var a1=R.need.filter(function(v){return v===1}).length,a2=R.need.filter(function(v){return v===2}).length;
      if(!(a1+a2)){var wn=+R.wait||0;if(X){X.done('','最近 '+nd+' 天的 '+N+' 位都看過了，沒有新訊息。');return}note('最近 '+nd+' 天的 '+N+' 位都看過了，沒有新訊息，不用再讀。'+(wn?'\n系統裡還有 '+wn+' 位等你處理。':''),(wn?[['看清單',function(){opn(APP+'#import','_blank','',function(){})}]]:[]).concat([['知道了'],['仍要全部重讀',go]]));return}
      if(X){all=all.filter(function(e,k){return R.need[k]});go();return}
      note('要讀 '+(a1+a2)+' 位：新的 '+a1+' 位、有更新 '+a2+' 位。'+(N>a1+a2?'\n其他 '+(N-a1-a2)+' 位看過了、沒有新訊息，直接略過。':'')+'\n會依序自動點開並讀取（變成已讀）。',[['開始讀取',function(){all=all.filter(function(e,k){return R.need[k]});go()}],['取消']]);return}
    if(X){say('連不到特力屋ATS，沒辦法比對誰已經看過。請確認系統已登入，再按一次。');return}
    note('連不到特力屋ATS，沒辦法比對誰已經看過。\n可以稍後再按一次書籤，或 '+N+' 位全部重讀。',[['先不讀'],['全部重讀',go]]);
    function go(){
      var out=[],noRep=[],fail=[],seen=[],HK=0,i=0,MX=Math.min(all.length,150),sg=function(){return rd()},tick=function(){
        if(i>=MX||out.length>=60){document.title=document.title.replace(/^\[.*?\]\s*/,'');
          if(!seen.length){say('讀不到對話內容：'+fail.join('、')+'。請再按一次書籤。');return}
          var en=function(){return btoa(unescape(encodeURIComponent(JSON.stringify({v:1,bv:16,m:'chats',list:out,seen:seen,noRep:noRep,fail:fail,pi:PI,left:all.length-i})))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},b4=en();
          [6000,3000,1500,600,0].forEach(function(n){if(b4.length>1800000){out.forEach(function(o){o.resumeText=o.resumeText.slice(0,n)});b4=en()}});
          note('讀完了，正在開啟系統…');if(X){note();X.done(b4,'');return}opn(APP+'#imp='+b4,'_blank','',function(){note()});return}
        var gr=function(cb){var ic=document.getElementById('vip-icon-resume');if(!ic){cb('','');return}var fd=false,done=function(u,t,p){if(fd)return;fd=true;cb(u||'',t||'',p?1:0)},lu='',load=function(u){var ab;try{ab=new URL(u,location.href).href}catch(x){done('','');return}lu=ab;live(ab,function(u,t,p){if(t){done(u,t,p);return}fetch(ab,{credentials:'include'}).then(function(r){return r.text()}).then(function(h){var d=new DOMParser().parseFromString(h,'text/html');d.querySelectorAll('script,style,noscript').forEach(function(n){n.remove()});d.querySelectorAll('div,p,li,tr,h1,h2,h3,h4,br').forEach(function(n){n.appendChild(d.createTextNode('\n'))});var ft=tx(d.body);done(ab,good(ft)?ft:'')}).catch(function(){done(ab,'')})})},an=ic.closest?ic.closest('a[href]'):null;setTimeout(function(){done(lu,'')},90000);if(an&&!/^javascript/i.test(an.getAttribute('href')||'')){load(an.href);return}var ow=window.open,cap='';window.open=function(u){cap=u?String(u):cap;return null};(ic.querySelector('i')||ic).click();var n=0,w=function(){n++;if(cap||n>12){window.open=ow;if(cap)load(cap);else done('','')}else setTimeout(w,250)};setTimeout(w,250)};
        var e=all[i],tt2=e.getAttribute('title')||'',nm1=tt2.split(/\s+/)[0],rx=rw(e).slice(0,400),before=sg(),pb=location.pathname,was=hdr(nm1),pv=null;document.title='['+(i+1)+'/'+MX+' 讀取中] '+document.title.replace(/^\[.*?\]\s*/,'');note('讀取第 '+(i+1)+'／'+MX+' 位，請不要關掉或切換這一頁。');e.click();var tries=0,w=function(){tries++;var cur=sg(),h=hdr(nm1),mv=location.pathname!==pb;if(h)HK=1;/* 右側標題要是這個人、內容要換過，才算讀到；不然寧可略過 */var ok=!!cur&&cur===pv&&(h?(cur!==before||(was&&!mv&&tries>8)):(!HK&&cur!==before&&mv&&tries>10));pv=cur;
          if(ok||tries>40){var nm0=nm1,jb0=tt2.split(/\s+/).slice(1).join(' ').slice(0,80);
            if(!ok){fail.push(nm0);i++;tick();return}
            seen.push([nm0,tt2,rx,Date.now()]);
            if(!/(^|\n)對方：/.test(cur)){noRep.push(nm0);i++;tick();return}
            var u0=(/\/message\/msgMaster\/\d+\/\d+/.test(location.pathname)?location.origin+location.pathname:'');
            gr(function(ru,rt,rp){out.push({pr:rp,url:u0,name:nm0,job:jb0,thread:cur.slice(-4000),resumeUrl:ru,resumeText:rt});i++;tick()})}else setTimeout(w,250)};setTimeout(w,300)};
      tick()}})};
    var ldAll=function(cb){var c0=document.querySelector('.chat-list-title'),sc=c0;while(sc&&sc!==document.body){var ov=getComputedStyle(sc).overflowY;if((ov==='auto'||ov==='scroll')&&sc.scrollHeight>sc.clientHeight)break;sc=sc.parentElement}if(!sc||sc===document.body){cb();return}var last=-1,same=0,n=0,T0=document.title,st=function(){var cur=document.querySelectorAll('.chat-list-title').length;document.title='[載入對話清單 '+cur+'] '+T0;note('載入左側名單，目前 '+cur+' 個對話…');var lt=document.querySelectorAll('.chat-list-title');if(cur===last)same++;else{same=0;last=cur}if(lt.length&&!ok5(lt[lt.length-1]))same=9;n++;if(same>=3||n>60){sc.scrollTop=0;document.title=T0;cb();return}sc.scrollTop=sc.scrollHeight;setTimeout(st,800)};st()};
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
    var cl=function(s){return s.replace(/[ \t]+/g,' ').replace(/\s*\n\s*/g,'\n').trim()},id0=(location.href.match(/[?&]idno=([0-9a-zA-Z_-]+)/i)||['',''])[1];
    var nw=X?{}:window.open('about:blank','_blank');if(X)X.step('讀取履歷…');if(!nw){alert('瀏覽器擋住了彈出視窗，請允許後再按一次。');return}try{nw.document.body.textContent='讀取履歷的列印版…'}catch(x){}
    var sent=0,snd=function(u,p,ok){if(sent)return;sent=1;var j0=JSON.stringify({v:1,bv:16,m:'resume',pr:ok?1:0,pi:PI,url:location.href,id104:id0,head:cl(bt0.slice(0,k0)).slice(-600),text:ok?p:cl(bt0.slice(Math.max(0,k0-40))).slice(0,20000)}),b0=btoa(unescape(encodeURIComponent(j0))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');if(X)X.done(b0,'');else nw.location=APP+'#imp='+b0};setTimeout(function(){snd('','',0)},50000);live(location.href,snd);return}
  var rows=[].slice.call(document.querySelectorAll('tr')),M='',L2=[],NR=[],now=new Date(),dk=now.getFullYear()+'/'+('0'+(now.getMonth()+1)).slice(-2)+'/'+('0'+now.getDate()).slice(-2);
  rows.forEach(function(r){var tx=r.innerText||'',tm=tx.match(/(\d{4})\/(\d{2})\/(\d{2})\s+(\d{2}):(\d{2})/);
    if(0){}
    else{var cs=[].slice.call(r.querySelectorAll('td')).map(function(c){return c.innerText.trim().replace(/\s+/g,' ')}),pi=-1;cs.forEach(function(c,k){if(/^(有意願|無意願|面試同意|面試不同意|面試婉拒|面試拒絕|面試未回覆|未回覆|不確定)/.test(c)&&pi<0)pi=k});
      if(pi>=1){M='resp';var jb0=(cs[pi+2]||''),rt=tx.match(/(\d+)\s*(分鐘|小時|天|週|個月|年)前/),ua=r.querySelector('a[href*="/message/msgMaster/"]');var ago=rt?(rt[2]==='分鐘'||rt[2]==='小時'?0:rt[2]==='天'?+rt[1]:rt[2]==='週'?rt[1]*7+1:99):tm?Math.floor((Date.now()-new Date(+tm[1],tm[2]-1,+tm[3]))/864e5):0;if(ago<=MD&&isJ(jb0)){if(/未回覆/.test(cs[pi]))NR.push(cs[pi-1]);else L2.push({ago:ago,url:ua?O+ua.getAttribute('href'):'',name:cs[pi-1],progress:cs[pi],snippet:(cs[pi+1]||'').slice(0,200),full:tx.replace(/\s+/g,' ').slice(0,3000),job:(cs[pi+2]||'').slice(0,60),phone:((tx.match(/09\d{2}[-\s]?\d{3}[-\s]?\d{3}/)||[''])[0]).replace(/\D/g,'')})}}}});
  if(!M){var bt=document.body.innerText||'',am,re2=/([^\s，。:：]{2,8})\s*在\s*(\d{1,2}:\d{2})\s*已(接受|拒絕|婉拒)/g;while((am=re2.exec(bt)))L2.push({name:am[1],state:am[3]==='接受'?'接受':'拒絕',at:am[2]});if(L2.length)M='accept'}
  if(M){if(!L2.length){alert(M==='resp'?'這一頁沒有最近 '+MD+' 天內、對方有回覆的特力屋管家人選。'+(NR.length?'\n對方未回覆、已略過：'+NR.length+' 位。':'')+'\n若職缺欄看不到，請把頁面往右捲或縮小再按一次。':'找不到可帶入的訊息。');return}
    var j2=JSON.stringify({v:1,bv:16,m:M,list:L2.slice(0,100),noRep:NR}),b2=btoa(unescape(encodeURIComponent(j2))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    if(X)X.done(b2,'');else if(!window.open(APP+'#imp='+b2,'_blank'))alert('瀏覽器擋住了彈出視窗，請允許後再按一次。');return}
    var L=[].slice.call(document.querySelectorAll('[data-qa-id="resumeCard"], .resume-info.user-info')).map(one).filter(function(x){return x.name||x.id104});
  if(!L.length){var im=location.href.match(/[?&]idno=([0-9a-zA-Z_-]+)/i),id=im?im[1]:'',ne=q(document,'a.name, [data-qa-id="candidate-name"], .candidate-name, .user-name'),ae=q(document,'li[data-qa-id="cardPreferArea"], [data-qa-id="preferred-area"]');
    if(id||ne)L=[{name:t(ne),id104:id,resumeUrl:id?O+'/search/SearchResumeMaster?idno='+id:location.href.split('?')[0],recentExperience:'',preferredArea:t(ae).replace(/^希望工作地\s*[：:]\s*/,'')}]}
  if(!L.length){alert('這一頁找不到人選。請在 104 的搜尋結果頁或履歷頁使用。');return}
  var j=JSON.stringify({v:1,m:/msgMaster/.test(location.href)?'reply':'invite',list:L.slice(0,30)}),b=btoa(unescape(encodeURIComponent(j))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  if(X)X.done(b,'');else if(!window.open(APP+'#imp='+b,'_blank'))alert('瀏覽器擋住了彈出視窗，請允許後再按一次。')}.toString();

const INV_TPL=`{姓名} 您好，

我們是特力屋招募團隊，看到您在 104 上的工作經歷，與目前招募的「特力屋管家」職缺相當符合，想邀請您進一步了解。

特力屋正從大型居家修繕賣場，轉型為一站式居家服務平台，並已於 10/30 正式上市。「特力屋管家」是推動這項轉型的重要角色。

這是一份顧問型業務職位，公司提供客源，門市也會考量您的居住地安排。新人前 6 個月保障月薪 4 萬元，並有完整培訓及 Mentor 支持。

更多資訊歡迎參考：https://www.youtube.com/watch?v=0pCzhf8a3Us

想邀請您安排一通約 15 分鐘的電話，簡單介紹職務內容，也了解您過去的工作經驗及對下一份工作的考量。

請問這幾天哪個時段方便通話呢？期待您的回覆，謝謝！`;
const invTpl=()=>{try{return localStorage.getItem('tlw-invtpl')||INV_TPL}catch(e){return INV_TPL}};
const BM2_SRC=function(){if(!/^(vip|pda)\.104\.com\.tw$/.test(location.hostname)){alert('這裡不是 104 企業後台，沒有填入任何內容。');return}var TPL=__TPL__,vis=function(e){return e.offsetParent!==null},
  ta=[].slice.call(document.querySelectorAll('textarea')).filter(vis).sort(function(a,b){return b.offsetWidth*b.offsetHeight-a.offsetWidth*a.offsetHeight})[0];
  if(!ta){alert('找不到聯絡內容欄。請先按「邀約」→「詢問意願」，開啟視窗後再點這個書籤。');return}
  if(ta.matches('.inputbox-textarea')){alert('這裡是聊天輸入框，沒有填入。請在「邀約」→「詢問意願」的視窗使用。');return}
  var root=ta.closest('[role="dialog"],.modal,.modal-dialog,[class*="dialog"],[class*="modal"]')||document.body,nm='',
    cs=[].slice.call(root.querySelectorAll('[class*="tag"],[class*="chip"],[class*="receiver"] span')).map(function(e){return e.textContent.replace(/[×✕xX]\s*$/,'').trim()}).filter(function(s){return s&&s.length<=12&&!/副本|職務/.test(s)});
  nm=cs[0]||'';if(!nm)nm=prompt('抓不到收件者姓名，請輸入：','')||'';
  var set=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;set.call(ta,TPL.replace(/\{姓名\}/g,nm));
  ta.dispatchEvent(new Event('input',{bubbles:true}));ta.dispatchEvent(new Event('change',{bubbles:true}));ta.focus()}.toString();
const bm2Href=()=>'javascript:('+encodeURIComponent(BM2_SRC.replace('__TPL__',JSON.stringify(invTpl())).replace(/^function\s*\(\)\s*/,'function()').replace(/\n\s*/g,' ')).replace(/'/g,'%27')+')()';
/* 104 帶入抓幾天內的訊息（含今天往前幾天），功能設定可改，全隊共用 */
const impDays=()=>Math.min(14,Math.max(1,Math.round(+S?.impcfg?.days)||7));
/* 抓哪些職缺：括號裡「特力屋_」後面的名稱。清單和勾選存在同一份設定，之後在功能設定新增 */
const JOB_DEF=['全台擴大招募','內湖店'];
const impJobList=()=>[...new Set([...JOB_DEF,...(S?.impcfg?.all||[])])];
const impJobs=()=>{const k=(S?.impcfg?.jobs||[]).filter(j=>impJobList().includes(j));return k.length?k:[JOB_DEF[0]]};
const impJobOk=s=>/特力屋管家/.test(s)&&/居家修繕顧問/.test(s)&&impJobs().some(k=>s.includes(k));
const bmHref=()=>'javascript:('+encodeURIComponent(BM_SRC.replace('__APP__',location.origin+location.pathname).replace('__DAYS__',impDays()).replace('__JOBS__',()=>JSON.stringify(impJobs())).replace(/^function\s*\(\)\s*/,'function()').replace(/\n\s*/g,' ')).replace(/'/g,'%27')+')()';
/* 對方明確表示無意願：104 進度就是無意願，或對話最後一則是對方婉拒 */
const NO_PG=/^(無意願|面試(不同意|婉拒|拒絕))/;
const impNo=x=>NO_PG.test(x.progress||'')||(/^對方：/.test(String(x.full||'').trim().split('\n').pop())&&impDecl(x.snippet));
/* 已經結束的不帶入：
   系統裡已結束（歷史人選庫）→ 沒有新訊息就略過，有新訊息就和其他人一樣分到待確認或不接受電訪；已刪除 → 略過；
   對方已婉拒且最後一則是我方回覆（declDone）→ 不用再回，略過；系統裡有這個人就順便記成訊息婉拒、已回覆（impAutoDecl）。略過的都列出名字，按名字可帶回來（避免同名誤判） */
const impKeep=new Set();
const thLines=t=>String(t||'').split('\n').filter(l=>/^對方：/.test(l)).map(l=>l.replace(/^對方：/,'').trim());
const impKey=x=>{const L=thLines(x.full||x.thread);return L.length?L.slice(-2).join('｜'):String(x.snippet||'').trim()};
const impSeen=(e,x)=>{const k=impKey(x);if(!k||e.endSeen===k)return true;return (e.msgHist||[]).some(h=>{const L=thLines(h.text);return L.length?L.join('｜').endsWith(k):String(h.text).includes(k)})};
/* 對方婉拒、我們也回過了：看最後一則是不是我方，再看對方最後一則是不是婉拒 */
const declDone=x=>/^我方：/.test(String(x.full||'').trim().split('\n').pop())&&(NO_PG.test(x.progress||'')||impDecl(chatLastTheirs(x.full)));
const impEnded=(x,e)=>{if(impKeep.has(x.name))return '';const dd=declDone(x);if(e&&dd&&(e.stage==='reject'||e.stage==='invite'&&!e.callAppt&&!e.notDecl))return '婉拒且已回覆';if(e?.noReply&&e.stage==='reject')return impKey(x)&&impKey(x)!==e.noReply.said?'':'系統已結束';
  if(e)return e.stage==='reject'||e.stage==='later'&&!(e.recontact&&e.recontact<=Date.now())?(impSeen(e,x)?'系統已結束':''):'';
  const d=S.trash.find(c=>x.id104&&c.id104===x.id104||c.name===x.name);if(d)return '已刪除';
  return dd?'婉拒且已回覆':''};
/* 婉拒原因用對方的話粗分，分不出來就留空給人選 */
const declGuess=s=>[['薪資',/薪|待遇/],['地點通勤',/通勤|太遠|距離|地點|交通/],['業績壓力',/業績|業務性質|推銷/],['輪班工時',/輪班|排班|假日|工時|晚班/],['已有工作／不轉職',/已有工作|已找到|找到工作|錄取|到職|不轉職|沒有轉職/],['職涯規劃',/職涯|規劃/],['工作內容',/工作內容|職務|不太適合|不適合/],['暫不考慮',/暫不|暫時/]].find(([,r])=>r.test(s||''))?.[0]||'';
function impAutoDecl(){const d=impData();if(d?.m!=='resp')return;(d.ended||[]).forEach(([n,w,x])=>{const e=impFind(x);if(w!=='婉拒且已回覆'||!e||e.stage==='reject'&&(e.reject?.reason!=='訊息婉拒'||e.reject.replied))return;const k=impMake(x,{m:'resp'},true);if(!k?.reject)return;k.reject.replied=true;k.reject.cat=k.reject.cat||declGuess(k.reject.note);log(k,'104 帶入：對方婉拒且我方已回覆，記成訊息婉拒、已回覆');impBF.decl.push(n)})}
const impNote=d=>[d.bv>=15?'':'<b>你用的是舊版書籤</b>，請到「功能設定」刪掉舊的、重新拖一次，新版只讀新的人和有更新的人，履歷也能讀到列印版。',d.bkNo?.length?`<b>已約好或面試中，但對方最新訊息像是婉拒：</b>${esc(d.bkNo.join('、'))}，請到 104 確認。`:'',(d.ended=(d.ended||[]).filter(([n])=>!impBF.decl.includes(n))).length?`<details><summary>已結束或已回覆婉拒，不顯示 ${d.ended.length} 位</summary>${d.ended.map(([n,w])=>`<button type="button" class="s" data-a="impkeep" data-n="${esc(n)}" title="按一下帶回清單">${esc(n)}（${w}）</button>`).join(' ')}</details>`:'',d.fail?.length?`<b>讀不到對話內容：</b>${esc(d.fail.join('、'))}，請再按一次書籤。`:'',d.left>0?`還有 ${d.left} 位沒讀到（一次最多帶入 60 位），處理完請再按一次書籤。`:''].filter(Boolean).map(t=>`<div>${t}</div>`).join('');
/* 還沒處理的人存在系統裡（S.impq）：關掉頁面、換人登入都還在，書籤也就不用為了顯示他們而重讀。這次讀到的以這次為準 */
const impqAdd=(o,sn)=>{S.impq.forEach(q=>{if(!sn.has(q.iq.name)&&!o.list.some(x=>x.name===q.iq.name))o.list.push({...q.iq})});return o};
function impqSync(raw){const m=impRaw()?.m;if(m&&m!=='chats')return false;const d=impData();if(!d)return false;let ch=0;const L=d.list||[];
  const keep=S.impq.filter(q=>L.some(x=>x.name===q.iq.name));if(keep.length!==S.impq.length){S.impq=keep;ch=1}
  if(raw)L.forEach(x=>{if(!x.ck||L.filter(y=>y.name===x.name).length>1)return;const q=S.impq.find(q=>q.iq.name===x.name);if(q){if(q.iq.ck?.[1]>=x.ck[1])return;q.iq=x}else{const t=Date.now();S.impq.push({id:uid('iq'),name:x.name,del:{at:t,by:me.name,stage:'',why:'104 帶入待處理',gone:t},iq:x})}ch=1});
  return !!ch}
const impData=()=>{try{const s=sessionStorage.getItem('tlw-imp');if(!s&&!S.impq.length)return null;const o=s?JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))))):{v:1,bv:99,m:'resp',list:[]};if(!s)impqAdd(o,new Set());else if(o.list)o.list=o.list.filter(x=>x.ago==null||x.ago<=impDays()&&(!x.job||impJobOk(x.job)));if(o&&o.m==='chats'&&o.list){o.m='resp';const nr=[],ck=ckMap(o);o.list=o.list.filter(x=>x.name&&x.thread).map(x=>({...x,thread:x.thread.replace(/^對方：(?=.*我們是特力屋招募團隊)/gm,'我方：')})).filter(x=>chatLastTheirs(x.thread)||(nr.push(x.name),false));o.noRep=[...(o.noRep||[]),...nr];o.list=o.list.map(x=>({url:x.url||'',name:x.name,job:x.job,progress:'有意願',snippet:chatLastTheirs(x.thread).slice(0,200),full:x.thread,resumeUrl:x.resumeUrl||'',resumeText:x.resumeText||'',pr:x.pr,ck:ck[x.name]}));impqAdd(o,new Set((o.seen||[]).map(r=>r[0])))}if(o&&o.m==='resp'&&o.list){o.list=o.list.filter(x=>/^(有意願|無意願|不確定|面試(同意|不同意|婉拒|拒絕))/.test(x.progress||''));const n0=o.list.length;o.list=o.list.filter(x=>!x.job||impJobOk(x.job));o.skipped=n0-o.list.length;const n1=o.list.length;o.list=o.list.filter(x=>{const e=impFind(x);if(e&&x.url)e.chatUrl=x.url;const hide=!!(e&&!['reject','later'].includes(e.stage)&&(e.callAppt||['interview','offer','onboard'].includes(e.stage)));if(hide&&impNo(x))(o.bkNo=o.bkNo||[]).push(x.name);return !hide});o.booked=n1-o.list.length;o.ended=[];o.list=o.list.filter(x=>{const w=impEnded(x,impFind(x));if(w)o.ended.push([x.name,w,x]);return !w});const n2=o.list.length;o.list=o.list.filter(x=>!impWaiting(impFind(x),x));o.waiting=n2-o.list.length}return o}catch(e){return null}};
/* 我們回過、對方訊息沒有更新：不重複列出，留在「待確認」最下面；對方再傳新訊息才會往上移 */
const impWaiting=(e,x)=>!!(e&&e.stage==='invite'&&!e.callAppt&&e.sentSlotsAt&&e.sentKey&&e.sentKey===impKey(x));
/* 已傳時段後對方回覆同意的時段（0＝沒有） */
const impPicked=(e,x)=>e&&e.stage==='invite'&&!e.callAppt&&e.sentSlotsAt&&e.sentKey&&e.sentKey!==impKey(x)&&!impNo(x)?inferSlot(chatLastTheirs(x.full)||x.snippet,e.offeredSlots||[])?.t||0:0;
const impRaw=()=>{try{const s=sessionStorage.getItem('tlw-imp');return s?JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))))):null}catch(e){return null}};
/* 帶入時先替「系統裡已有的人」補履歷：不論到哪個階段（含已約電訪、待主管審核）。同名超過一人就不自動補 */
let impBF={sig:'',ok:[],none:[],dup:[],decl:[]};
function impBackfill(){const raw=sessionStorage.getItem('tlw-imp')||'';if(!raw||impBF.sig===raw)return;impBF={sig:raw,ok:[],none:[],dup:[],decl:[]};const o=impRaw();if(!o||o.m!=='chats')return;
  (o.list||[]).forEach(x=>{const L=S.cands.filter(c=>c.name===x.name);if(!L.length)return;if(L.length>1){impBF.dup.push(x.name);return}
    const e=L[0],had=!!e.resumeText;impProfile(e,x);if(x.url)e.chatUrl=x.url;if(e.stage==='invite'&&!e.callAppt&&e.sentSlotsAt&&e.sentKey&&e.sentKey!==impKey(x)){const t=chatLastTheirs(x.thread);if(t&&t!==e.lastReply?.text&&t!==e.missSaid){e.lastReply={text:t,at:Date.now()};e.amSkip=0;log(e,'104 書籤：對方回覆「'+t.slice(0,60)+'」')}}if(!['reject','later'].includes(e.stage))impHist(e,x);/* 已結束的先不記，才分得出有沒有新訊息 */resAuto(e.id);
    if(!had&&e.resumeText){impBF.ok.push(e.name);log(e,'104 書籤：補上履歷')}else if(!had&&!['reject','later'].includes(e.stage))impBF.none.push(e.id)});
  impAutoDecl();impMark(o);impqSync(true);save()}
/* 履歷有抓到但不是列印版：說清楚，並附上按鈕線索方便回報 */
const impPrNote=o=>{if(!o||!(o.bv>=6)||o.m!=='chats')return '';const L=(o.list||[]).filter(x=>x.resumeText&&!x.pr);return L.length?`<div class="banner" style="margin-bottom:12px"><b>${L.length} 位沒讀到列印版，先用履歷頁內容：</b>${esc(L.map(x=>x.name).join('、'))}。<div class="small mute" style="margin-top:4px;overflow-wrap:anywhere">原因：${esc(o.pi||'沒有線索')}</div></div>`:''};
const impBFBar=()=>{const {ok,none,dup,decl}=impBF;return impPrNote(impRaw())+(ok.length+none.length+dup.length+decl.length?`<div class="banner" style="margin-bottom:12px">${ok.length?`<b>已替 ${ok.length} 位補上履歷：</b>${esc(ok.join('、'))}。`:''}${decl.length?` <b>已自動記成訊息婉拒 ${decl.length} 位：</b>${esc(decl.join('、'))}。看錯時，到「歷史人選庫」按「重新聯絡」。`:''}${none.length?` <b>${none.length} 位抓不到履歷：</b>${none.map(id=>{const c=byId(id);return !c?'':c.resume&&/^https?:/i.test(c.resume)?`<a href="${esc(c.resume)}" target="_blank" rel="noopener noreferrer">${esc(c.name)}</a>`:esc(c.name)}).filter(Boolean).join('、')}。請點名字（或在 104）打開他的履歷頁，再按一次書籤。`:''}${dup.length?` 同名多人，請到履歷頁個別帶入：${esc(dup.join('、'))}。`:''}</div>`:'')};
function resumePick(o){const hit=S.cands.filter(c=>(o.id104&&c.id104===o.id104)||(c.name&&(o.head||'').split(/\s+/).some(w=>w.startsWith(c.name)))),one=hit.length===1?hit[0].id:'';
  const L=S.cands.slice().sort((a,b)=>hit.includes(b)-hit.includes(a));
  return shell('import',`<div class="hdr"><h1>存入履歷</h1><span class="sp"></span><button data-a="impclear">取消</button></div><section class="card"><label>這份履歷是誰的<select id="f-rzwho"><option value="">請選擇</option>${L.map(c=>`<option value="${c.id}" ${c.id===one?'selected':''}>${esc(c.name)}｜${esc(SL[c.stage]||'')}｜${esc(stTxt(c))}${c.resumeText?'（已有履歷，會覆蓋）':''}</option>`).join('')}<option value="new">＋ 建立新候選人</option></select></label>
  <label style="display:block;margin-top:8px">新候選人姓名（選「建立新候選人」才要填）<input id="f-rzname"></label><p class="small mute">${one?'已依履歷上的姓名自動選好，請核對。':'系統沒有對到唯一的人，請自己選。'}</p>
  <div style="white-space:pre-wrap;max-height:320px;overflow:auto;background:#faf7f2;border-radius:8px;padding:8px 12px" class="small">${esc(((o.head||'').slice(-120)+'\n…\n'+(o.text||'')))}</div><div class="acts" style="margin-top:12px"><button class="p" data-a="rzsave">存入履歷</button></div></section>`)}
const impFind=x=>S.cands.find(c=>(x.id104&&c.id104===x.id104)||c.name===x.name);
function importPage(tools){if(!tools){const o=impRaw();if(o&&o.m==='resume')return resumePick(o);impBackfill();const a=impqSync(),b=nrSweep();if(a||b)save()}const d=impData();
  const setup=`<section class="card"><h2>備用：把「帶入特力屋ATS」加進書籤列</h2><p class="small mute" style="margin:4px 0 0">平常用「上傳履歷」就好，要一次讀很多 104 對話時才需要。</p><ol style="margin:6px 0 0;padding-left:20px;line-height:1.9"><li>按 Ctrl+Shift+B（Mac 是 ⌘+Shift+B）顯示書籤列。</li><li>把下面橘色按鈕用滑鼠<b>拖到書籤列</b>。</li><li>到 104 的聊天頁、搜尋結果頁或單一履歷頁，<b>點一下書籤</b>。會跳出視窗說明這一頁能帶入什麼，按「開始」才會動作；頁面不對時會告訴你，不會讀取資料。聊天頁抓不到履歷的人，打開他的履歷頁再點一次。</li><li>書籤更新後，請刪掉舊書籤再拖一次。</li></ol>
   <p style="margin:12px 0 4px"><a class="btn p" id="bm" href="${esc(bmHref())}" style="display:inline-block;padding:10px 18px;background:#EC6C00;color:#fff;border-radius:8px;text-decoration:none;font-weight:700" onclick="alert('請用拖曳的，把這個按鈕拖到書籤列。');return false">＋ 帶入特力屋ATS</a></p></section>`;
  const setup2=`<section class="card"><h2>備用：詢問意願，一鍵填入聯絡內容</h2><ol style="margin:6px 0 0;padding-left:20px;line-height:1.9"><li>把下面按鈕拖到書籤列（同上，只做一次）。</li><li>在 104 對人選按「邀約」→「詢問意願」，視窗開啟後<b>點一下書籤</b>，聯絡內容會自動填好（姓名取自收件者）。</li><li>確認內容後，由你自己按 104 的「確認」送出。</li></ol>
   <p style="margin:12px 0 4px"><a class="btn p" href="${esc(bm2Href())}" style="display:inline-block;padding:10px 18px;background:#EC6C00;color:#fff;border-radius:8px;text-decoration:none;font-weight:700" onclick="alert('請用拖曳的，把這個按鈕拖到書籤列。');return false">＋ 填入邀約訊息</a></p>
   <label class="small mute">邀約訊息範本（{姓名} 會換成收件者；改完按儲存後，需重新拖一次書籤）<textarea id="f-invtpl" rows="9">${esc(invTpl())}</textarea></label><div class="acts"><button data-a="invtplsave">儲存範本</button><button data-a="invtplreset">還原預設</button></div></section>`;
  const setup0=`<section class="card imprange"><h2>104 帶入範圍</h2><fieldset aria-label="抓哪些職缺">${impJobList().map(j=>`<label class="ck"><input type="checkbox" name="impjob" value="${esc(j)}" ${impJobs().includes(j)?'checked':''}> ${esc(j)}</label>`).join('')}<input id="f-impjob" aria-label="新增職缺" placeholder="新增職缺，例：士林店"></fieldset><select id="f-impdays" aria-label="抓最近幾天">${[...Array(14)].map((_,i)=>`<option value="${i+1}" ${impDays()===i+1?'selected':''}>最近 ${i+1} 天</option>`).join('')}</select><div class="acts"><button data-a="impdays">儲存</button></div></section>`;
  if(tools)return shell('tools',`<div class="hdr"><h1>功能設定</h1></div>${setup0}${setup}${setup2}`);
  const nt=d&&d.m==='resp'?impNote(d):'',nb=nt?`<div class="banner" style="margin-bottom:12px">${nt}</div>`:'';
  if(!d||!d.list?.length)return shell('import',`<div class="hdr"><h1>104 一鍵帶入</h1><span class="sp"></span>${xBtn()}<button class="p" data-a="newcand">上傳履歷</button></div>${xBar()}${nb}${impBFBar()}${amLists()}`);
  const sig=d.m==='resp'?d.list.map(x=>x.name+'|'+impText(x,impFind(x)).length).join(';'):'';
  if(d.m==='resp'&&impCls.sig!==sig){const res={};d.list.forEach((x,i)=>{const o=impCC.get(ccKey(x));if(o)res[i]={...o,i}});const all=Object.keys(res).length===d.list.length;impCls={sig,busy:!all,res,err:''};if(!all)setTimeout(()=>impRunCls(d,sig),0)}
  if(d.m==='resp')return impResp(d,nb);
  const rows=d.list.map((x,i)=>{const e=impFind(x),st=!e?['新名單','gr']:e.stage==='reject'?['曾婉拒／在歷史人選庫','r']:['系統已有：'+(e.status||SL[e.stage]),'a'],chk=d.m==='accept'?!!e&&x.state==='接受':!e;
    return `<tr><td><input type="checkbox" data-imp="${i}" ${chk?'checked':''} aria-label="選取"></td><td><b>${esc(x.name)}</b><br><span class="small mute">${esc(x.id104)}</span></td><td>${esc(d.m==='accept'?'對方'+x.state+'邀約（'+x.at+'）':(x.recentExperience||'—'))}</td><td>${esc(x.preferredArea||'—')}</td><td><span class="pill ${st[1]}">${st[0]}</span></td></tr>`}).join('');
  return shell('import',`<div class="hdr"><h1>${d.m==='accept'?'104 對方是否接受邀約':'確認要帶入的人選'}（${d.list.length}）</h1><span class="sp"></span><button data-a="impclear">取消</button></div>${impBFBar()}
   <section class="card"><div class="tw"><table class="stack"><thead><tr><th></th><th>姓名／識別碼</th><th>最近經歷</th><th>希望工作地</th><th>系統狀態</th></tr></thead><tbody>${rows}</tbody></table></div>
   <div class="acts" style="margin-top:12px"><button class="p" data-a="impgo">${d.m==='accept'?'套用：已接受者確認電訪':'帶入選取的人（建立候選人）'}</button><button data-a="impdecl">標記為訊息婉拒</button></div>
   </section>${amLists()}`)}
/* 聯絡訊息：這次抓到的和系統裡還沒回的放同一份清單，只分三類（4 同意時間、2 待確認、3 不接受電訪） */
function impResp(d,nb){
  const cats=d.list.map((x,i)=>{const e=impFind(x),cl=impCls.res?.[i]||{};let c=cl.cat||0;
    if(!c)c=impRuleCat(x,e)===3?3:chatPicked(x)||chatYes(x)?4:2;if(c===1)c=2;if(NO_PG.test(x.progress||''))c=3;
    if(c!==3&&impPicked(e,x))c=4;return {c,e,cl,at:c===4?agTime(e,x,cl):0,back:!!(e&&['reject','later'].includes(e.stage))}});
  impK=cats.map(k=>k.c);if(!impCls.busy)impAuto(d,impK);const G={4:[],2:[],3:[]};
  d.list.forEach((x,i)=>{const K=cats[i];G[K.c].push(amRow(x.name,x.snippet||x.progress,K.c,`data-i="${i}"`))});
  const er=impCls.busy?'<p class="small" style="margin:0 0 12px"><b>AI 正在判讀訊息…</b></p>':impCls.err?`<p class="small" style="margin:0 0 12px"><span style="color:#E60012">${impCls.bad&&impCls.bad.length<d.list.length?impCls.bad.length+' 位 AI 沒判讀成功（'+esc(impCls.bad.join('、'))+'），先用簡易規則。':'AI 分類失敗（'+esc(impCls.err)+'），已改用簡易規則。'}</span> <button type="button" data-a="impreclass">重新用 AI 分類</button></p>`:'';
  return shell('import',`<div class="hdr"><h1>104 一鍵帶入</h1><span class="sp"></span>${xBtn()}<button class="p" data-a="newcand">上傳履歷</button><button data-a="impclear">清除清單</button></div>${xBar()}${nb}${impBFBar()}${amLists(G,new Set(cats.map(k=>k.e?.id).filter(Boolean)),er)}`)}
/* 同意時間、待確認的人自動建檔，出現在看板「邀約」；不接受電訪的不建。清單裡仍要由人回覆。
   別人帶入的先等 2 分鐘再補建，免得兩台電腦同時建出兩筆 */
function impAuto(d,K){const T=d.list.filter((x,i)=>K[i]!==3&&x.name&&!impFind(x)&&d.list.filter(y=>y.name===x.name).length===1&&(impRaw()||!S.impq.some(q=>q.iq.name===x.name&&q.del.at>Date.now()-12e4)));
  if(T.length)setTimeout(()=>{let n=0;T.forEach(x=>{if(!impFind(x)&&impMake(x,{m:'resp'},false))n++});if(n){save();laterRender()}},0)}
/* 從文字讀出「月/日 時:分」，只收未來的 */
function txtTimes(s){const out=[],now=Date.now();for(const m of String(s||'').matchAll(/(\d{1,2})\s*[\/月]\s*(\d{1,2})\s*[日號]?([^\d:：\n]{0,14})(\d{1,2})(?:[:：](\d{2})|\s*點(半)?)/g)){let h=+m[4];if(/下午|晚上/.test(m[3])&&h<12)h+=12;const y=new Date(now).getFullYear();let t=+new Date(y,m[1]-1,+m[2],h,m[5]?+m[5]:m[6]?30:0);if(t<now-180*D)t=+new Date(y+1,m[1]-1,+m[2],h,m[5]?+m[5]:m[6]?30:0);if(t>now&&!out.includes(t))out.push(t)}return out}
/* 我方在對話裡問過的時間，對方同意哪一個（系統沒記到傳過的時段時用） */
function chatPicked(x){const L=String(x.full||'').split('\n');let j=L.length-1;while(j>=0&&!/^對方：/.test(L[j]))j--;let i=j;while(i>=0&&!/^我方：/.test(L[i]))i--;if(i<0)return 0;const ts=txtTimes(L.slice(i,j).join('\n'));return ts.length?inferSlot(L[j].replace(/^對方：/,''),ts)?.t||0:0}
/* 我們問過時段、對方答應，但讀不出是哪一格 */
const chatYes=x=>{const s=chatLastTheirs(x.full);return impAsked(null,x)&&/可以|好的|沒問題|方便|OK/i.test(s)&&!NEG.test(s)&&!/改|換|別的|其他時|另約/.test(s)};
/* 對方同意的時間；讀不出來就回 0，由人在日曆選，不猜 */
const agTime=(e,x,cl)=>impPicked(e,x)||chatPicked(x)||(l=>l.length===1?l[0]:0)(txtTimes(cl?.agreed));
const agPill=t=>t?`<span class="pill gr"><b>${slotL(t)}</b></span>`:'<span class="pill a">請看訊息選時間</span>';
dlg.addEventListener('close',()=>dlg.classList.remove('big'));
/* 我們問過時段了沒：系統有記，或對話裡對方最後一則之前我方給過時間 */
const impAsked=(e,x)=>{if(e?.sentSlotsAt&&e.offeredSlots?.length)return true;const L=String(x.full||'').split('\n');let i=L.length-1;while(i>=0&&!/^對方：/.test(L[i]))i--;while(i>=0&&!/^我方：/.test(L[i]))i--;return i>=0&&/以下時段|\d{1,2}[:：]\d{2}/.test(L[i])};
const amTag=(yes,asked)=>yes?'同意時間':asked?'要改時間':'想約，給時段';
/* 已傳的時段是跟誰約的 */
const offWho=(c,t)=>c.offeredHr?.[t]?`（${UN(c.offeredHr[t])}）`:'';
function recSent(x,cat,keys,dcat,txt,hrs){let e=impFind(x);const st=k=>{if(k&&txt)k.sentTxt=ckN(txt)};
  if(cat===3){const k=impMake(x,{m:'resp'},true);st(k);if(k?.reject){if(dcat&&k.reject.reason==='訊息婉拒')k.reject.cat=dcat;if(!k.reject.replied){k.reject.replied=true;log(k,'已禮貌回覆婉拒')}}save();toast('已標記為訊息婉拒，並記錄已回覆');return}
  e=impMake(x,{m:'resp'},false);if(!e)return;st(e);let sl=[];if(keys)keys.concat([e.id]).some(k=>{const v=hlp.amS?.[k];if(v&&v.length){sl=v;return true}});if(keys&&!sl.length)sl=e.pendSlots||[];
  e.offeredSlots=sl.slice();e.offeredHr=hrs||{};e.sentSlotsAt=Date.now();delete e.missAt;e.status=sl.length?'已傳時段，待對方回覆':'已回覆，待對方回覆';e.pendSlots=[];e.sentKey=x.am&&e.msgKey||impKey(x);e.notDecl=0;e.lastReply=null;e.replyTime=false;log(e,sl.length?'104 傳送電訪時段：'+sl.map(t=>fmtD(t).slice(5)+' '+fmt(t).slice(6)+offWho(e,t)).join('、'):'104 已傳訊息');toast('已記錄，等對方回覆');save()}
const chatLastTheirs=th=>{const L=String(th||'').split('\n').filter(l=>/^對方：/.test(l));return (L[L.length-1]||'').replace(/^對方：/,'')};
/* AI 判讀過的對話先記著，處理完一個人、名單變短時不用整份重新判讀 */
const impCC=new Map(),ccKey=x=>x.name+'|'+(x.full||x.snippet||'');
let impCls={sig:'',busy:false,res:{},err:''},impK=[],impPaste={};
const impText=(x,e)=>{const a=[];const add=t=>{t=String(t||'').trim();if(t&&!a.some(y=>y.includes(t)))a.push(t)};add(impPaste[x.name]);(e?.msgHist||[]).forEach(h=>add(h.text));add(x.full||x.snippet);return a.join('\n---\n').slice(0,3500)};
const impHist=(e,x)=>{if(x.url)e.chatUrl=x.url;if(x.am)return;e.msgKey=impKey(x);const t=impText(x,null).trim();if(!t)return;e.msgHist=e.msgHist||[];if(!e.msgHist.some(h=>h.text===t))e.msgHist.push({at:Date.now(),text:t});if(e.msgHist.length>12)e.msgHist.shift()};
const impRuleCat=(x,e)=>{if(NO_PG.test(x.progress||''))return 3;const t=impText(x,e);if(e&&e.callAppt&&e.callAppt.confirmed===false&&/^面試同意/.test(x.progress||''))return 4;const lt=chatLastTheirs(t.split('\n---\n').pop())||x.snippet||'';if(impDecl(lt)||(NEG.test(t)&&!TT(t)))return 3;return 2};
async function impRunCls(d,sig){try{if(!aiInfo.ok)await aiCheck();if(!aiInfo.ok)throw new Error('AI 還沒連線');
    const all=d.list.map((x,i)=>({i,name:x.name,progress:x.progress,text:impText(x,impFind(x))})).filter(a=>!impCls.res[a.i]),parts=[];for(let k=0;k<all.length;k+=4)parts.push(all.slice(k,k+4));
    /* 一批失敗只重試那一批裡沒結果的人，一次一位；不讓一個人拖累全部 */
    let err='';const one=async p=>{try{return (await aiCall('/api/ai/classify',{items:p})).items||[]}catch(e){err=e.message||String(e);return []}};
    const rs=await Promise.all(parts.map(async p=>{const r=(await one(p)).filter(o=>o.cat),miss=p.filter(x=>!r.some(o=>o.i===x.i));if(!miss.length||/登入|沒有設定|連不到/.test(err))return {items:r};
      for(const x of miss)r.push(...(await one([x])).map(o=>({...o,i:x.i})));return {items:r}}));
    const m={...impCls.res};rs.forEach(r=>(r.items||[]).forEach(o=>{if(o.cat){m[o.i]=o;const x=d.list[o.i];if(x){impCC.set(ccKey(x),o);x.aiTa=o.ta;x.aiBg=o.bg;const e=impFind(x);if(e)impProfile(e,x)}}}));if(impCls.sig!==sig)return;const bad=all.filter(x=>!m[x.i]).map(x=>x.name);impCls={sig,busy:false,res:m,err:bad.length?err||'AI 沒有回覆':'',bad}}
  catch(e){if(impCls.sig!==sig)return;impCls={sig,busy:false,res:impCls.res,err:e.message||String(e)}}
  if(location.hash.slice(1)==='import')render()}
function takenSet(cid){const t=new Set();S.cands.forEach(k=>{if(k.id!==cid&&!k.callAppt&&k.stage==='invite'){(k.offeredSlots||[]).forEach(x=>t.add(x));(hlp.amS?.[k.id]||[]).forEach(x=>t.add(x));(k.pendSlots||[]).forEach(x=>t.add(x))}});return t}
function assignSlots(c,n=3,peek,rsv){const now=Date.now(),pool=allFree(),taken=new Set(rsv||[]);
  S.cands.forEach(k=>{if(k.id!==c.id&&!k.callAppt&&k.stage==='invite'){(k.offeredSlots||[]).forEach(t=>taken.add(t));(hlp.amS?.[k.id]||[]).forEach(t=>taken.add(t));(k.pendSlots||[]).forEach(t=>taken.add(t))}});
  const cached=!peek&&(hlp.amS?.[c.id]||c.pendSlots);if(cached&&cached.length&&cached.every(t=>pool.includes(t)&&!taken.has(t)))return cached;
  const p=prefPool((c.prefer||'')+'，'+(c.lastReply?.text||''),pool.filter(t=>!taken.has(t)));
  const out=[],days=new Set();p.forEach(t=>{const dk=dayStart(t);if(out.length<n&&!days.has(dk)){days.add(dk);out.push(t)}});
  if(out.length<n)p.forEach(t=>{if(out.length<n&&!out.includes(t))out.push(t)});out.sort((a,b)=>a-b);if(rsv)out.forEach(t=>rsv.add(t));
  if(!peek){hlp.amS=hlp.amS||{};hlp.amS[c.id]=out;c.pendSlots=out}return out}
function setAppStore(e,job){e.job104=job;const m=job.match(/特力[屋家居]*[_＿\s]*([^()（）\s]{2,6}?)(店|館)/);if(!m)return;const nm=m[1].replace(/\/.*/,''),ex=stOf(nm+'店'),L=ex?[ex.name]:STORES.filter(s=>s.startsWith(nm.slice(0,2)));e.appHint=m[1]+m[2];if(L.length===1)e.appStore=L[0]}
function impProfile(e,x){if(!e.ta&&x.aiTa&&TAS.includes(x.aiTa)){e.ta=x.aiTa;e.taAi=1}if(!e.bg&&(x.aiBg||x.recentExperience))e.bg=x.aiBg||x.recentExperience;if(!e.resume&&x.resumeUrl)e.resume=x.resumeUrl;
  /* 履歷上有手機號碼就帶入，電話班不用再自己找 */
  if(!String(e.phone||'').replace(/\D/g,'')){const t=String(x.resumeText||'').match(/(?:^|\D)(09\d{2})[-\s]?(\d{3})[-\s]?(\d{3})(?!\d)/);if(t)e.phone=t[1]+'-'+t[2]+'-'+t[3]}
  /* 履歷以 104 列印版為準：列印版會取代先前從履歷頁抓的；已有列印版就不會被履歷頁的內容蓋掉 */
  if(x.resumeText&&(x.pr?x.resumeText!==e.resumeText:!(e.resumePrint&&e.resumeText)&&x.resumeText.length>(e.resumeText||'').length)){e.resumeText=x.resumeText;e.resumePrint=x.pr?1:0}}
function impMake(x,d,decl){const e=impMake0(x,d,decl);if(e&&x.ck){e.chatAt=x.ck[1];e.chatRow=x.ck[0]}return e}
function impMake0(x,d,decl){let e=impFind(x);const by=me.name;
  if(d.m==='accept'){if(!e)return null;const ca=e.callAppt;if(x.state==='接受'){if(ca&&ca.confirmed===false){ca.confirmed=true;if(e.status==='電訪暫定')e.status='已約電訪';log(e,'104：對方已接受邀約，電訪時間確認 '+fmt(ca.at))}else if(!ca){e.intent='yes';if(e.status!=='已約電訪')e.status='有意願，待約電訪';log(e,'104：對方已接受邀約，待登記電訪')}}else{log(e,'104：對方拒絕邀約');if(ca&&ca.confirmed===false)e.status='對方拒絕，請聯絡改時間'}return e}
  if(d.m==='resp'){const yes=/^(有意願|面試同意|不確定)/.test(x.progress||'');
    if(!e){if(!yes&&!decl)return null;e=mk({id:uid('c'),name:x.name,phone:x.phone||'',source:'104 應徵',owner:me.id,contactAt:Date.now()});if(x.job)setAppStore(e,x.job);e.timeline.unshift({t:Date.now(),by,text:'104 聯絡訊息帶入：'+(x.progress||'')});S.cands.unshift(e)}
    /* 結束後又傳訊息、我們決定回覆或登記：先回到邀約階段，舊紀錄收進「前次紀錄」 */
    if(!decl&&['reject','later'].includes(e.stage)){histBack(e);e.offeredSlots=[];e.offeredHr={};e.pendSlots=[];e.lastReply=null;e.amSkip=0}
    impHist(e,x);impProfile(e,x);
    if(decl){if(e.stage!=='reject'){e.prevStage=e.stage;e.stage='reject';e.firstReply=e.firstReply||Date.now();e.status='已結案';e.reject={reason:'訊息婉拒',note:x.snippet||(NO_PG.test(x.progress||'')?'104 進度：'+x.progress:''),cat:declGuess(x.snippet),hrCat:''};log(e,'104 聯絡訊息：對方無意願，標記訊息婉拒')}return e}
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

