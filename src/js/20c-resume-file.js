/* ---------- 履歷檔案：由 104 書籤帶入的內容自動產生，或新增候選人時上傳的 104 PDF 原檔（20d），存在 Supabase 私有空間 resume-files（規則見 resume.sql） ---------- */
const RES_B='resume-files',RES_T={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png'};
const resHas=c=>!!c.resumeFile?.path,resCan=()=>isHR()||isMgr();
const resErr=m=>/bucket not found|schema cache/i.test(m)?'資料庫還沒開履歷空間，請管理者在 Supabase 執行 resume.sql':/row-level security|not authorized|unauthorized/i.test(m)?'沒有權限，請確認已執行 resume.sql，或重新登入':/exceeded|too large|maximum/i.test(m)?'檔案超過大小上限':/mime/i.test(m)?'只能上傳 PDF、JPG、PNG':/not found/i.test(m)?'找不到檔案，可能已刪除':m;
async function resRemove(p){if(!p||!sb)return;try{await sb.storage.from(RES_B).remove([p])}catch(e){console.warn('resume',e.message)}}
/* 約好電訪就把 104 帶入的履歷存成 PDF。以前上傳過的原檔不會被蓋掉；一次存一份，避免同時佔用 */
let resQ=Promise.resolve();
const resAutoOk=c=>!!(c?.callAppt&&c.resumeText&&!c.del&&(!c.resumeFile?.path||c.resumeFile.auto&&c.resumeFile.n!==c.resumeText.length));
const resAuto=id=>resQ=resQ.then(async()=>{const c=byId(id);if(!sb||!resAutoOk(c))return;const n=c.resumeText.length,b=await pdfResText(c),path=`${id}/${uid('r')}.pdf`;
  const {error}=await sb.storage.from(RES_B).upload(path,new File([b],'r.pdf',{type:'application/pdf'}),{contentType:'application/pdf',cacheControl:'0'});if(error)throw error;
  const k=byId(id);if(!k||!resAutoOk(k))return resRemove(path);const old=k.resumeFile?.path;k.resumeFile={path,name:pdfFile(k,'履歷'),size:b.size,at:Date.now(),by:me?.id,auto:true,n};log(k,'約好電訪，自動存下履歷檔案');save();resRemove(old);laterRender()}).catch(e=>console.warn('resume',e.message));
async function resBlob(c){const {data,error}=await sb.storage.from(RES_B).download(c.resumeFile.path);if(error)throw new Error(resErr(error.message||'讀取失敗'));return data}
/* 先開分頁再取檔，手機瀏覽器才不會擋 */
async function resOpen(c){const w=window.open('','_blank');try{const b=await resBlob(c),ext=c.resumeFile.path.split('.').pop(),u=URL.createObjectURL(new Blob([b],{type:RES_T[ext]||'application/pdf'}));if(w)w.location=u;else dlBlob(c.resumeFile.name,b);setTimeout(()=>URL.revokeObjectURL(u),6e4)}catch(e){w?.close();toast('打不開履歷：'+e.message)}}
