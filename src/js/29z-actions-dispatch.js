/* 點擊分派：把各 29x-actions-*.js 的動作表合併後依 data-a 執行 */
document.addEventListener('click',e=>{
  const go=e.target.closest('[data-go]');if(go){location.hash='cand-'+go.dataset.go;return}
  const off=e.target.closest('[data-off]');if(off){toast('這個時段沒有電話班上班，請先看「排班」');return}
  const sl=e.target.closest('[data-slot]');if(sl&&!e.target.closest('a')){openBook(+sl.dataset.slot);return}
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;const c=cur();
  const A=Object.assign({},...ACT_PARTS.map(f=>f({e,b,a,c})));
  if(A[a]){e.preventDefault&&a!=='poolview'&&e.preventDefault();A[a]()}
});
document.addEventListener('toggle',e=>{if(e.target.id==='setdet')view.setOpen=e.target.open;if(e.target.id==='rankdet')view.rankOpen=e.target.open;if(e.target.dataset?.rgst){if(e.target.open)view.rgOpen=e.target.dataset.rgst;else if(view.rgOpen===e.target.dataset.rgst)view.rgOpen=''}if(e.target.id==='fltd'&&isM())view.fo=e.target.open},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='f-pw')document.querySelector('[data-a=dologin]')?.click()});
document.addEventListener('change',e=>{const t=e.target;const c=cur();
  if(t.dataset.declcat){const k=byId(t.dataset.declcat);if(k){k.reject=k.reject||{reason:'訊息婉拒',note:'',cat:'',hrCat:''};k.reject.cat=t.value;save();render()}return}
  if(t.id==='f-sug'){const v=window.__impSug&&window.__impSug[+t.value],ta=document.getElementById('f-chat');if(ta&&v!=null){ta.value=v;window.__impAuto=!!window.__impSlotChip&&+t.value===0}return}
  if(t.id==='f-who'){document.getElementById('f-acctw').style.display=t.value?'none':'';return}
  if(t.id==='f-lwho'){view.lw=t.value;view.lmax=100;render();return}
  if(t.id==='f-trf'){const f=t.files[0];if(f)f.text().then(x=>{document.getElementById('f-tr').value=x.replace(/^\d+\s*$/gm,'').replace(/^[\d:.,]+\s*-->.*$/gm,'').replace(/^WEBVTT.*$/gm,'').replace(/\n{2,}/g,'\n').trim();toast('已讀入逐字稿，請按「AI 填入各題」')});return}
  if(t.id==='f-rs'){restoreFile(t.files[0]);return}
  if(t.id==='f-kind'){document.getElementById('declw').style.display=t.value==='decl'?'grid':'none';document.getElementById('laterw').style.display=t.value==='later'?'grid':'none';return}
  if(t.dataset.f&&c){c[t.dataset.f]=t.value;save();if(t.dataset.f==='jobType')render();return}
  if(t.dataset.fd&&c){c[t.dataset.fd]=t.value?parseDate(t.value):null;save();return}
  if(t.dataset.pick&&c){const a=c.call.answers[t.dataset.pick]||(c.call.answers[t.dataset.pick]={text:'',pick:''});a.pick=t.value;save();return}
  if(t.id==='f-scope'||t.id==='f-ch'||t.id==='f-type'||t.id==='f-src'){view[t.id.slice(2)]=t.value;save();render();return}
  if(t.id==='f-status'&&c){log(c,`狀態：${c.status} → ${t.value}`);c.status=t.value;save();render();return}
  if(t.dataset.doc!==undefined&&c){const d=DOCS[+t.dataset.doc];c.onboard.docs[d]=t.checked;log(c,(t.checked?'勾選文件：':'取消文件：')+d);save();render();return}
  if(t.id==='f-cid'){document.getElementById('newc').style.display=t.value==='new'?'grid':'none';return}
  if(t.id==='f-phsel'){if(t.value)location.hash='#phone-'+t.value;return}
  if(t.dataset.hc){const H0=S.storeHC&&S.storeHC.rows?S.storeHC:(S.storeHC=JSON.parse(JSON.stringify(DEF_STOREHC)));H0.rows=hcRows().map(x=>({...x}));const r=H0.rows.find(x=>x.code===t.dataset.c);if(r){r[t.dataset.hc]=Math.max(0,+t.value||0);save();render()}return}
  if(t.dataset.rg){const n=t.dataset.n,es=S.regions||(S.regions={}),g=es[n]||(es[n]={need:hcNeed()[n]||0,focus:false,note:''});if(t.dataset.rg==='need'){g.need=Math.max(0,+t.value||0);g.manual=true}else if(t.dataset.rg==='focus')g.focus=t.checked;else g.note=t.value.trim();save();render();return}
  if(t.id==='f-bd'){const bt=document.getElementById('f-bt');if(bt){bt.innerHTML=timeOpts(t.value,openSlots(),0);bt.dispatchEvent(new Event('change',{bubbles:true}))}return}
  if(t.id==='f-bt'){const el=document.getElementById('bkduty2'),sh=document.getElementById('f-bthr');if(el&&t.value){const ts=+new Date(t.value);el.innerHTML=dutyTxt(ts);if(sh)sh.innerHTML=dutyOpts(ts,sh.value)}return}
  if(t.id==='f-bk'){const el=document.getElementById('bkduty'),sh=document.getElementById('f-bkhr');if(el&&t.value){const ts=+new Date(t.value);el.innerHTML=dutyTxt(ts);if(sh)sh.innerHTML=dutyOpts(ts,sh.value)}return}
  if(t.dataset.scr){const arr=S.scripts[t.dataset.scr];if(t.checked)arr.push(t.dataset.q);else S.scripts[t.dataset.scr]=arr.filter(x=>x!==t.dataset.q);save();render()}
});
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.am){hlp.am=hlp.am||{};hlp.am[t.dataset.am]=t.value;return}
  if(t.id==='f-lq'){view.lq=t.value;view.lmax=100;const pos=t.selectionStart;render();const n=document.getElementById('f-lq');n.focus();n.setSelectionRange(pos,pos);return}
  if(t.id==='f-q'){view.q=t.value;save();const pos=t.selectionStart;render();const n=document.getElementById('f-q');n.focus();n.setSelectionRange(pos,pos)}
  if(t.id==='f-fit'){document.getElementById('fitv').textContent=t.value}
  if(t.dataset.judge){const c=cur();if(c){(c.call.judge||(c.call.judge={}))[t.dataset.judge]=t.value;save()}return}
  if(t.dataset.ans){const c=cur();if(c){const a=c.call.answers[t.dataset.ans]||(c.call.answers[t.dataset.ans]={text:'',pick:''});a.text=t.value;save()}}});
addEventListener('claude:export',e=>e.detail.setRows('#app',filtered().map(c=>({姓名:c.name,階段:SL[c.stage],狀態:c.status,類型:c.jobType,TA:c.ta,負責:UN(c.owner),班別:chName(c)}))));
const fatal=m=>{const a=document.getElementById('app');if(a&&/^\s*載入中/.test(a.textContent)){const d=document.createElement('p');d.style.cssText='padding:24px';d.textContent='頁面載入失敗：'+m+'（'+navigator.userAgent.slice(0,90)+'）。請把這行文字截圖給管理者。';a.innerHTML='';a.appendChild(d)}};window.addEventListener('error',e=>fatal(e.message||'未知錯誤'));window.addEventListener('unhandledrejection',e=>fatal(String(e.reason&&e.reason.message||e.reason)));setTimeout(()=>fatal('逾時，程式沒有啟動'),12000);
boot().catch(e=>fatal(String(e&&e.message||e)));

