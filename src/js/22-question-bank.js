/* ---------- 題庫／腳本設定（分頁） ---------- */
function cfgPanel(){const tab=view.cfg||'bank';
  const seg=`<div class="seg" style="max-width:320px;margin:10px 0"><button data-a="cfgtab" data-v="bank" class="${tab==='bank'?'on':''}">題庫</button><button data-a="cfgtab" data-v="script" class="${tab==='script'?'on':''}">腳本</button></div>`;
  const bank=`<section class="card"><h2>題庫</h2>${S.bank.map(b=>`<div class="sq"><span class="pill">${esc(b.key)}</span><span class="sp">${esc(b.q)}</span><button class="s g" data-a="delq" data-q="${b.id}">刪除</button></div>`).join('')}
  <div class="row" style="margin-top:10px"><input id="f-qk" placeholder="短標籤，例：證照" style="flex:1 1 110px"><input id="f-qq" placeholder="題目內容" style="flex:3 1 200px"><button data-a="addq">新增題目</button></div></section>
  </section>`;
  const scr=`<section class="card"><h2>通話腳本（依職缺類型）</h2><p class="small mute" style="margin:4px 0 8px">勾選要用的題目，箭頭調整順序。</p>
  ${['全職','兼職'].map(t=>`<h3 style="margin:14px 0 4px">${t}</h3>${[...S.scripts[t].map(id=>S.bank.find(b=>b.id===id)).filter(Boolean),...S.bank.filter(b=>!S.scripts[t].includes(b.id))].map(b=>{const on=S.scripts[t].includes(b.id);return `<div class="sq"><input type="checkbox" data-scr="${t}" data-q="${b.id}" ${on?'checked':''} aria-label="使用此題"><span class="sp ${on?'':'mute'}">${esc(b.q)}</span>${on?`<button class="s" data-a="mv" data-t="${t}" data-q="${b.id}" data-v="-1" aria-label="上移">↑</button><button class="s" data-a="mv" data-t="${t}" data-q="${b.id}" data-v="1" aria-label="下移">↓</button>`:''}</div>`}).join('')}`).join('')}</section>`;
  return seg+(tab==='bank'?bank:scr)}

