/* ---------- 電訪錄音：上傳到 Supabase Storage 私有空間 call-audio，主管可播放，人選結果出來（不通過或錄取）滿 7 天停止播放並刪檔（規則見 audio-keep.sql） ---------- */
const AUD_B='call-audio',AUD_DAYS=7,AUD_MAX=50*1024*1024;
let audUpId='',audNow=null;
/* a.doneAt＝結果出來的時間，存檔時自動蓋上；改回進行中就拿掉。沒有結果前不倒數。資料庫（audio-keep.sql）看同一個欄位 */
const AUD_END=['reject','offer','onboard'];
function audStamp(){let n=0;for(const c of S.cands){const a=c.call?.audio;if(!a?.path||a.gone)continue;const end=AUD_END.includes(c.stage);
  if(end&&!a.doneAt){a.doneAt=(c.stage==='reject'&&c.rejAt)||Date.now();n++}else if(!end&&a.doneAt){delete a.doneAt;n++}}return n}
const audEnd=a=>a.doneAt?Math.max(a.doneAt,a.at)+AUD_DAYS*D:Infinity,audLive=a=>!!(a&&a.path&&!a.gone&&Date.now()<audEnd(a));
const audSize=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const audLeft=a=>{if(!a.doneAt)return '結果出來後保留 7 天';const h=(audEnd(a)-Date.now())/H;return h>=24?`還剩 ${Math.floor(h/24)} 天`:h>=1?`還剩 ${Math.floor(h)} 小時`:'不到 1 小時'};
const audCan=a=>isMgr()||a.by===me.id;/* 和 audio.sql 的讀取權限一致：主管、管理員、上傳的人 */
const audBtn=(c,cls='s')=>{const a=c.call?.audio;return !a?'<span class="small mute">沒有錄音</span>':!audLive(a)?'<span class="small mute">錄音已刪除</span>':audCan(a)?`<button class="${cls} aud" data-a="audplay" data-id="${c.id}">▶ 播放錄音</button>`:'<span class="small mute">有錄音（上傳者與主管可聽）</span>'};
/* ro：審核頁只播放，不能上傳或刪除 */
function audCard(c,ro){const a=c.call?.audio,busy=audUpId===c.id,can=!ro&&(isHR()||isMgr()),live=audLive(a);
  const pick=l=>`<label class="btn fbtn ${busy?'off':''}">${busy?'上傳中…':l}<input type="file" data-aud="${c.id}" accept="audio/*,.m4a,.mp3,.wav,.aac,.ogg,.webm,.mp4" ${busy?'disabled':''}></label>`;
  return `<div class="audc"><div class="row"><b>電訪錄音</b>${live?`<span class="pill a">${audLeft(a)}</span>`:''}<span class="sp"></span>${live?audBtn(c):''}${can?pick(live?'換檔':'上傳錄音檔'):''}${!ro&&live&&(isMgr()||a.by===me.id)?`<button class="s" data-a="auddel" data-id="${c.id}">刪除</button>`:''}</div>
  <p class="small mute" style="margin:6px 0 0" ${ro&&live?'hidden':''}>${live?`${esc(a.name)}（${audSize(a.size)}）｜${esc(UN(a.by))} 於 ${fmt(a.at)} 上傳｜${a.doneAt?fmt(audEnd(a))+' 自動刪除':'不通過或錄取後 7 天自動刪除'}`:a?`先前的錄音${a.gone?'已手動刪除':'結果出來已滿 7 天，於 '+fmt(audEnd(a))+' 失效並刪除'}。`:ro?'實習生還沒放錄音檔。':'50 MB 以內，不通過或錄取後 7 天自動刪除。'}</p></div>`}
/* 先確認瀏覽器播得出來，避免主管端打不開（例如部分手機的 amr） */
const audOk=f=>new Promise(r=>{const u=URL.createObjectURL(f),x=document.createElement('audio');let d=0;const end=v=>{if(d)return;d=1;clearTimeout(t);x.removeAttribute('src');URL.revokeObjectURL(u);r(v)};const t=setTimeout(()=>end({ok:true}),6000);x.preload='metadata';x.onloadedmetadata=()=>end({ok:true,dur:isFinite(x.duration)?Math.round(x.duration):0});x.onerror=()=>end({ok:false});x.src=u});
const audErr=m=>/bucket not found|expired_audio|schema cache/i.test(m)?'資料庫還沒開錄音空間，請管理者在 Supabase 執行 audio.sql':/row-level security|not authorized|unauthorized/i.test(m)?'沒有權限，請確認已執行 audio.sql，或重新登入':/exceeded|too large|maximum/i.test(m)?'檔案超過大小上限':/mime/i.test(m)?'不支援這種檔案格式':m;
const AUD_T={mp3:'audio/mpeg',m4a:'audio/mp4',mp4:'audio/mp4',wav:'audio/wav',aac:'audio/aac',ogg:'audio/ogg',webm:'audio/webm'};
async function audRemove(paths){const L=paths.filter(Boolean);if(!L.length||!sb)return true;try{const {error}=await sb.storage.from(AUD_B).remove(L);if(error)throw error;return true}catch(e){console.warn('audio',e.message);return false}}
async function audUp(id,f){if(!f)return;if(audUpId)return toast('另一個錄音還在上傳，請稍候');if(f.size>AUD_MAX)return toast(`檔案 ${audSize(f.size)}，超過 50 MB，請先壓縮或轉成 mp3`);
  audUpId=id;render();
  try{const ck=await audOk(f);if(!ck.ok)throw new Error('瀏覽器播不出這個檔案，請先轉成 mp3 或 m4a 再上傳');
    const ext=(f.name.match(/\.([a-z0-9]{2,4})$/i)||[])[1]?.toLowerCase()||'m4a',path=`${id}/${uid('a')}.${ext}`,type=AUD_T[ext]||(/^audio\//.test(f.type)?f.type:'audio/mpeg');
    const {error}=await sb.storage.from(AUD_B).upload(path,new File([f],'a.'+ext,{type}),{contentType:type,cacheControl:'0'});if(error)throw error;
    const k=byId(id);if(!k){await audRemove([path]);throw new Error('這位候選人已被刪除')}
    const old=k.call.audio;k.call.audio={path,name:f.name,size:f.size,dur:ck.dur||0,at:Date.now(),by:me.id};k.call.rec=f.name;connMark(k);log(k,(old?'更換':'上傳')+'電訪錄音，結果出來後保留 7 天');save();toast('錄音已上傳，主管可以播放');
    if(audLive(old))audRemove([old.path]);
    if(aiInfo.ok&&aiInfo.stt&&cur()===k&&document.getElementById('f-tr'))setTimeout(()=>sttRun(id,f),50)}
  catch(e){toast('錄音上傳失敗：'+audErr(e.message||String(e)))}finally{audUpId='';laterRender()}}
/* 播放器放在畫面外層，換頁或資料更新都不會中斷 */
function audStop(){const p=document.getElementById('apl');if(p){p.querySelector('audio')?.pause();p.remove()}audNow=null;document.body.classList.remove('hasapl')}
async function audPlay(id){const c=byId(id),a=c?.call?.audio;if(!audLive(a))return toast('錄音已超過保留期限刪除');
  /* 先建立播放器再取網址，手機瀏覽器才會認得是使用者點的 */
  audStop();audNow=id;const p=document.createElement('div');p.id='apl';p.setAttribute('role','region');p.setAttribute('aria-label','錄音播放器');
  p.innerHTML=`<div class="row"><b>${esc(c.name)}｜電訪錄音</b><span class="small mute">${audLeft(a)}</span><span class="sp"></span><select aria-label="播放速度">${[1,1.25,1.5,2].map(v=>`<option value="${v}">${v} 倍</option>`).join('')}</select><button class="s" type="button" aria-label="關閉播放器">關閉</button></div><audio controls preload="metadata"></audio><p class="small" role="status" style="margin:0">載入中…</p>`;
  document.body.appendChild(p);document.body.classList.add('hasapl');const x=p.querySelector('audio'),st=p.querySelector('p');
  p.querySelector('button').addEventListener('click',audStop);p.querySelector('select').addEventListener('change',e=>{x.playbackRate=+e.target.value});
  x.addEventListener('error',()=>{if(x.getAttribute('src'))st.textContent='播放失敗，錄音可能已刪除或格式不支援'});x.addEventListener('canplay',()=>{st.textContent=''});x.addEventListener('play',()=>{x.playbackRate=+p.querySelector('select').value});
  try{const {data,error}=await sb.storage.from(AUD_B).createSignedUrl(a.path,Math.max(60,Math.min(3600,Math.floor((audEnd(a)-Date.now())/1e3))));if(error)throw error;if(audNow!==id)return;x.src=data.signedUrl;x.play().catch(()=>{st.textContent='請按播放鍵開始'})}
  catch(e){if(audNow===id)st.textContent='打不開錄音：'+(/not found/i.test(e.message||'')&&!/bucket/i.test(e.message)?'檔案已刪除，或你沒有權限':audErr(e.message||String(e)))}}
/* 超過保留期限的檔案：每天由網站的排程刪除；這裡在登入時再補刪一次，排程沒跑也不會留著 */
async function audPurge(){try{const {data,error}=await sb.rpc('expired_audio');if(error||!Array.isArray(data)||!data.length)return;await audRemove(data)}catch(e){}}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.aud){const f=t.files[0];t.value='';audUp(t.dataset.aud,f)}});
