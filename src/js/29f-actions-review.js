/* 動作表（圖卡、PDF、三階段、找人、歷史人選庫）：由 29z-actions-dispatch.js 合併 */
ACT_PARTS.push(({b,a})=>{const k=b.dataset.id?byId(b.dataset.id):null;return {
   kced(){view.kcEd=view.kcEd===k.id?'':k.id;render()},
   kcai(){const go=force=>aiJob('kc'+k.id,async()=>{await kcAI(k.id,{only:'pc',force});toast('已重新整理推薦點與疑慮點')});
     if(k.kc?.ed?.pros||k.kc?.ed?.cons)modal('AI 重新思考','<p>會蓋掉你們改過的推薦點與疑慮點，備註和其他欄位不變。</p>',()=>{setTimeout(()=>go(true),0)},'重新思考');else go(false)},
   kcfill(){readAnswers(k);aiJob('kc'+k.id,async()=>{await kcAI(k.id);toast('圖卡已整理，請逐項確認')})},
   undoend(){if(!undoOk(k))return;const u=undoPt(k);stageBack(k);save();render();u(`${k.name} 已恢復，狀態「${k.status}」`)},
   rvback(){const go=()=>{const u=undoPt(k);if(k.stage==='reject')stageBack(k);else{rvReset(k);if(k.stage==='interview'){k.interview=null;k.slotOffer='';k.cfmAt=0;setStage(k,'phone')}k.status='待主管審核';log(k,'主管改回待審核')}save();render();u(`${k.name} 已改回待審核`)};
     if(!isMgr()||!k.review||k.offer)return;if(k.stage==='interview'&&k.interview?.at)modal('改回待審核｜'+k.name,`<p style="margin:0">會取消 ${fmtIv(k.interview.at)} 的面談，並請你重新審核。</p>`,()=>{setTimeout(go,0)},'改回待審核');else go()},
   pdfres(){pdfDl(k.id,['res'])},
   pdfcard(){pdfDl(k.id,['card'])},
   kbundo(){kbBack()},
   cfmlater(){const u=undoPt(k);k.cfmAt=Date.now();log(k,'對方還沒回覆，2 天後再提醒');save();render();u(k.name+' 2 天後再提醒')},
   cfmok(){const dv=val('f-ivd-'+k.id);if(!dv){toast('請先填面談日期');document.getElementById('f-ivd-'+k.id)?.focus();return}const u=undoPt(k),t=parseDate(dv),st=val('f-ivs-'+k.id),ct=document.querySelector(`[data-geo="f-ivs-${k.id}"]`)?.value||'';k.interview={at:t,store:st||'',county:ct};k.status='已排面試';log(k,`已約好面談 ${fmtIv(t)}${st?'｜'+st:''}`);save();render();u(`${k.name} 面談 ${fmtIv(t)}，已移到「面談結果」`)},
   rstab(){view.rst=b.dataset.v;save();render()},
   ivyes(){modal('錄取 '+k.name,reasonBody(OFFER_R,`<label>預計報到日<input type="date" name="start" required value="${toLocalDate(Date.now()+7*D)}"></label>`),f=>{if(!f.start){toast('請選預計報到日');return false}const u=undoPt(k);k.offer={reason:f.reason,note:f.note,start:parseDate(f.start)};k.mg=Object.assign({},k.mg,{result:'錄取',start:k.offer.start});setStage(k,'offer');k.status='待報到';log(k,`錄取：${f.reason}${f.note?'｜'+f.note:''}，預計到職 ${fmtD(k.offer.start)}`);u('已記錄錄取：'+k.name)},'確認錄取')},
   ivno(){const had=!!k.interview?.at||!!b.dataset.r;modal((had?'不錄取 ':'婉拒 ')+k.name,`<label>原因<select name="why">${opts(had?NG_R.concat(HR_DECL):HR_DECL.concat(NG_R),'','（請選擇）')}</select></label><label>備註<textarea name="note" placeholder="選填"></textarea></label><p class="small mute" style="margin:0">會移到歷史人選庫，之後可以再找回來。</p>`,f=>{if(!f.why){toast('請選原因');return false}const u=undoPt(k);const theirs=HR_DECL.includes(f.why)&&f.why!=='其他';k.prevStage='interview';k.rejAt=Date.now();k.reject={reason:theirs?'候選人婉拒':had?'面試未通過':'其他',note:f.note,cat:'',hrCat:f.why};if(had){k.mg=Object.assign({},k.mg,{result:'不錄取'});if(!theirs)rejTell(k)}setStage(k,'reject');k.status='已結案';log(k,`${had?'面談結果不錄取':'對方婉拒面談'}，移到歷史人選庫：${f.why}${f.note?'｜'+f.note:''}`);u(k.name+' 已移到歷史人選庫')},'確定')},
   ivmove(){const old=k.interview?.at;modal('改期｜'+k.name,`<label>新的面談日期<input type="date" name="t" required></label><p class="small mute" style="margin:0">原本：${fmtIv(old)}。改完還是在「面談結果」。</p><label>原因（選填）<input name="why" placeholder="例：對方臨時有事、沒有出現"></label>`,f=>{if(!f.t){toast('請填新的面談日期');return false}const t=parseDate(f.t);if(t===old){toast('和原本同一天');return false}const u=undoPt(k);if(sched(k,t,k.interview?.store||'')===false)return false;if(f.why)log(k,'改期原因：'+f.why);view.rst=resDue(k)?'todo':'soon';u(`${k.name} 改到 ${fmtIv(t)}`)},'儲存')},
   fdq(){const v=b.dataset.v,L=fdQOn();view.fqk=(L.includes(v)?L.filter(x=>x!==v):L.concat(v)).join(',');view.fmax=30;save();render()},
   fdclr(){view.fqk=view.fq=view.fst=view.ftag=view.fany=view.lc=view.ls='';save();render()},
   fdmore(){view.fmax=(view.fmax||30)+30;const r=document.getElementById('fres');if(r)r.innerHTML=findRes()},
   hctab(){view.hc=b.dataset.v;view.hmax=40;save();render()},
   histmore(){view.hmax=(view.hmax||40)+40;render()},
   histclr(){view.hq=view.ftag=view.lc=view.ls='';save();render()},
   histback(){modal('重新聯絡｜'+k.name,`<p>會回到「邀約」階段重新開始${isHR()?'，由你負責':''}。先前的電訪、圖卡與審核結果會收在這個人的「前次紀錄」。</p>`,()=>{histBack(k);toast('已回到邀約階段，可以重新聯絡')},'重新聯絡')},
   rgz(){const s=document.querySelector('.rgright .twsvg');if(!s)return;if(+b.dataset.v)rgZoom(s,+b.dataset.v);else{rgVB=null;s.setAttribute('viewBox',s.dataset.vb)}},
   rgall(){rgGo('')},
   rbtab(){view.rbt=b.dataset.v;render()},rbsave(){rbSave()},rbundo(){rbD=null;render()},rbdef(){rbD=rbClone(RB_DEF);render()},
}});
