// 自動產生，請改 src/js/19-104-bookmarklet.js 後執行 npm run build
(function(){if(!/^(vip|pda)\.104\.com\.tw$/.test(location.hostname)){alert('這裡不是 104 企業後台，沒有填入任何內容。');return}var TPL=window.__atsTpl||"{姓名} 您好，\n\n我們是特力屋招募團隊，看到您在 104 上的工作經歷，與目前招募的「特力屋管家」職缺相當符合，想邀請您進一步了解。\n\n特力屋正從大型居家修繕賣場，轉型為一站式居家服務平台，並已於 10/30 正式上市。「特力屋管家」是推動這項轉型的重要角色。\n\n這是一份顧問型業務職位，公司提供客源，門市也會考量您的居住地安排。新人前 6 個月保障月薪 4 萬元，並有完整培訓及 Mentor 支持。\n\n更多資訊歡迎參考：https://www.youtube.com/watch?v=0pCzhf8a3Us\n\n想邀請您安排一通約 15 分鐘的電話，簡單介紹職務內容，也了解您過去的工作經驗及對下一份工作的考量。\n\n請問這幾天哪個時段方便通話呢？期待您的回覆，謝謝！",vis=function(e){return e.offsetParent!==null},
  ta=[].slice.call(document.querySelectorAll('textarea')).filter(vis).sort(function(a,b){return b.offsetWidth*b.offsetHeight-a.offsetWidth*a.offsetHeight})[0];
  if(!ta){alert('找不到聯絡內容欄。請先按「邀約」→「詢問意願」，開啟視窗後再點這個書籤。');return}
  if(ta.matches('.inputbox-textarea')){alert('這裡是聊天輸入框，沒有填入。請在「邀約」→「詢問意願」的視窗使用。');return}
  var root=ta.closest('[role="dialog"],.modal,.modal-dialog,[class*="dialog"],[class*="modal"]')||document.body,nm='',
    cs=[].slice.call(root.querySelectorAll('[class*="tag"],[class*="chip"],[class*="receiver"] span')).map(function(e){return e.textContent.replace(/[×✕xX]\s*$/,'').trim()}).filter(function(s){return s&&s.length<=12&&!/副本|職務/.test(s)});
  nm=cs[0]||'';if(!nm)nm=prompt('抓不到收件者姓名，請輸入：','')||'';
  var set=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set;set.call(ta,TPL.replace(/\{姓名\}/g,nm));
  ta.dispatchEvent(new Event('input',{bubbles:true}));ta.dispatchEvent(new Event('change',{bubbles:true}));ta.focus()})();
