// 特力屋管家 ATS：從 ATS 開啟 104 對話時，自動把訊息帶入輸入框（不會送出，由 HR 自己按「傳送訊息」）
(function () {
  var m = location.hash.match(/[#&]atsfill=([^&]*)/);
  if (!m) return;
  var txt = '';
  try { txt = decodeURIComponent(m[1]); } catch (e) { return; }
  if (!txt) return;
  var n = 0;
  var iv = setInterval(function () {
    var ta = document.querySelector('textarea.inputbox-textarea');
    if (ta) {
      clearInterval(iv);
      setTimeout(function () {
        var set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
        set.call(ta, txt);
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.focus();
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      }, 800);
    } else if (++n > 120) clearInterval(iv);
  }, 500);
})();
