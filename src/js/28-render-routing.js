function render(){if(/^#offer=/.test(location.hash))return;const app=document.getElementById('app');
  if(!me){app.innerHTML=login();return}
  let h=location.hash.slice(1)||'home';const route=h.split('-')[0];
  const allow=isAdm()?['admin']:isDir()?['dash']:isMgr()?['pending','review','calendar','calls','list','cand','card','msgs','roster','log',...(isAdm()?['admin']:[])]:isMsg()?['home','helper','calls','sent','roster','list','cand']:isMgr()?['review','calendar','list','cand']:['home','list','calls','roster','phone','cand'];
  allow.push('region','mlog','chat');if(isHR())allow.push('perf');if(isHR())allow.push('import','tools');
  if(!allow.includes(route)){h=land();history.replaceState(null,'','#'+h)}
  let html;
  if(h.startsWith('cand-'))html=detail(h.slice(5));
  else if(h==='list')html=list();
  else if(h==='sent'&&isMsg())html=sent();
  else if(h==='roster'&&(isHR()||isMgr()))html=roster();
  else if(h==='calendar')html=calendar();
  else if(h==='calls'&&(isHR()||isMgr()))html=calls();
  else if(h.startsWith('phone')&&isHR()&&!isMsg())html=phonePage(h.slice(6));
  else if((h==='perf'||h.startsWith('perf-'))&&isHR())html=perfPage(h);
  else if(h==='mlog')html=mlogPage();
  else if(h==='chat')html=chatPage();
  else if(h==='review')html=review();
  else if(h==='import'&&isHR())html=importPage();
  else if(route==='card'&&isMgr())html=cardPage();
  else if(route==='region')html=regionPage();
  else if(h==='tools'&&isMsg())html=importPage(true);
  else if(h==='helper'&&isMsg())html=helperPage();
  else if(h==='dash'&&isDir())html=dash();
  else if(h==='pending'&&isMgr())html=pendingPage();
  else if(h==='log'&&isMgr())html=logPage();
  else if(h==='admin'&&isAdm())html=adminPage();
  else if(h==='msgs'&&isMgr())html=msgsPage();
  else html=isHR()?homeX():home();
  const o=document.getElementById('chatlog'),keep=o&&o.dataset.room===chatRoom()&&o.scrollHeight-o.scrollTop-o.clientHeight>=80?o.scrollTop:-1;
  app.innerHTML=html;enhance();
  {const L=document.getElementById('chatlog');if(L)L.scrollTop=keep>=0?keep:L.scrollHeight}
  const set=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v};
  set('f-scope',view.scope);set('f-ch',view.ch);set('f-type',view.type);set('f-src',view.src||'');}
addEventListener('hashchange',()=>{closeSheet();render();scrollTo(0,0)});

