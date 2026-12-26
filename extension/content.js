/**
 * ============================================================================
 * 特力屋管家 ATS — 104 VIP 後台側邊欄助手 v1.2
 * ============================================================================
 * 已精準對齊 104 VIP 實際 DOM 結構：
 *   - 卡片容器：[data-qa-id="resumeCard"] / .resume-info.user-info
 *   - 姓名與連結：h2[data-qa-id="cardBasicData"] .userInfo-wrap a.name
 *   - 104 識別碼：href 中的 idno 參數（正規化為標準履歷連結，避免 search_meta 干擾查重）
 *   - 偏好區域：li[data-qa-id="cardPreferArea"]（自動去除「希望工作地：」前綴）
 *   - 嚴格排除：.year（年齡）、.gender（性別）及任何家庭個資欄位
 * ============================================================================
 */
(() => {
  if (document.getElementById('trhw-ats-sidebar-host')) return;

  // 在 104 列表卡片上注入輕量 inline 樣式（不影響原頁版面）
  const pageStyle = document.createElement('style');
  pageStyle.textContent = `
    .trhw-inline-bar { display:inline-flex; align-items:center; gap:6px; margin-left:10px; vertical-align:middle; }
    .trhw-inline-btn { background:#ea580c; color:#fff; border:none; border-radius:6px; padding:2px 8px; font-size:12px; font-weight:700; cursor:pointer; line-height:1.5; }
    .trhw-inline-btn:hover { background:#c2410c; }
    .trhw-inline-tag { font-size:11px; font-weight:700; padding:2px 7px; border-radius:999px; }
    .trhw-tag-new { background:#dcfce7; color:#166534; }
    .trhw-tag-exists { background:#fef3c7; color:#92400e; }
    .trhw-tag-declined { background:#fee2e2; color:#991b1b; }
  `;
  document.head.appendChild(pageStyle);

  const host = document.createElement('div');
  host.id = 'trhw-ats-sidebar-host';
  host.style.cssText = 'position:fixed;top:76px;right:0;z-index:2147483647;font-family:system-ui,-apple-system,sans-serif;';
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `
    <style>
      :host { color-scheme: light !important; }
      * { box-sizing: border-box; font-family: "Noto Sans TC", system-ui, -apple-system, sans-serif; }
      .wrap { display: flex; align-items: flex-start; }
      .pull-tab {
        writing-mode: vertical-rl;
        background: #ea580c;
        color: #ffffff;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 2px;
        padding: 12px 7px;
        border-radius: 10px 0 0 10px;
        cursor: pointer;
        box-shadow: -2px 4px 12px rgba(15, 23, 42, 0.18);
        border: none;
        user-select: none;
      }
      .pull-tab:hover { background: #c2410c; }
      .panel {
        width: 320px;
        background: #ffffff;
        color: #0f172a;
        border: 2px solid #ea580c;
        border-right: none;
        border-radius: 0 0 0 14px;
        box-shadow: -4px 10px 28px rgba(15, 23, 42, 0.2);
        overflow: hidden;
      }
      .panel.collapsed { display: none; }
      .head {
        background: #ea580c;
        color: #ffffff;
        padding: 10px 12px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 6px;
      }
      .head-title { font-size: 13px; font-weight: 700; }
      .head-actions { display: flex; gap: 4px; }
      .head-btn {
        background: rgba(255, 255, 255, 0.22);
        color: #ffffff;
        border: none;
        border-radius: 6px;
        padding: 3px 7px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
      }
      .head-btn:hover { background: rgba(255, 255, 255, 0.34); }
      .body { padding: 12px; font-size: 12px; display: flex; flex-direction: column; gap: 8px; background: #ffffff; color: #0f172a; }
      label { display: block; font-size: 11px; color: #475569; margin-bottom: 3px; font-weight: 600; }
      input, select {
        width: 100%;
        padding: 6px 8px;
        border: 1px solid #cbd5e1;
        border-radius: 7px;
        font-size: 12px;
        background: #ffffff !important;
        color: #0f172a !important;
        color-scheme: light !important;
        outline: none;
      }
      input:focus, select:focus { border-color: #ea580c; box-shadow: 0 0 0 2px rgba(234, 88, 12, 0.15); }
      input::placeholder { color: #94a3b8 !important; }
      button.action {
        width: 100%;
        padding: 8px 10px;
        border: none;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .btn-primary { background: #ea580c; color: #ffffff; }
      .btn-primary:hover { background: #c2410c; }
      .btn-indigo { background: #4f46e5; color: #ffffff; }
      .btn-indigo:hover { background: #4338ca; }
      .btn-danger { background: #fee2e2; color: #b91c1c; }
      .btn-danger:hover { background: #fecaca; }
      .btn-sub { background: #f1f5f9; color: #334155; }
      .btn-sub:hover { background: #e2e8f0; }
      .badge { padding: 7px 9px; border-radius: 8px; font-size: 12px; font-weight: 700; line-height: 1.4; }
      .ok { background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
      .warn { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
      .err { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }
      .info { background: #e0e7ff; color: #3730a3; border: 1px solid #c7d2fe; }
      .meta { font-size: 11px; color: #64748b; }
      .row2 { display: flex; gap: 6px; }
      .row2 > button { flex: 1; }
    </style>
    <div class="wrap">
      <button id="pull-tab" class="pull-tab" title="展開／收合特力屋 ATS 側邊欄">特力屋 ATS</button>
      <div id="panel" class="panel">
        <div class="head">
          <span class="head-title">特力屋管家 ATS 助手</span>
          <div class="head-actions">
            <button id="btn-refresh" class="head-btn">重抓</button>
            <button id="btn-collapse" class="head-btn">收合</button>
          </div>
        </div>
        <div class="body" id="body-wrap"></div>
      </div>
    </div>
  `;

  const panel = shadow.getElementById('panel');
  const bodyWrap = shadow.getElementById('body-wrap');
  let activeCandidate = null;
  let lastUrl = window.location.href;
  let debounceTimer = null;

  shadow.getElementById('pull-tab').onclick = () => panel.classList.toggle('collapsed');
  shadow.getElementById('btn-collapse').onclick = () => panel.classList.add('collapsed');
  shadow.getElementById('btn-refresh').onclick = () => {
    injectButtonsOnSearchCards();
    render(true);
  };

  /**
   * 從單張 104 搜尋卡片 DOM 精準擷取合規白名單欄位
   * 嚴格排除 .year（年齡）與 .gender（性別）
   */
  function extractFromCardElement(cardEl) {
    const nameLink =
      cardEl.querySelector('h2[data-qa-id="cardBasicData"] .userInfo-wrap a.name') ||
      cardEl.querySelector('.userInfo-wrap a.name') ||
      cardEl.querySelector('a[href*="SearchResumeMaster"]');

    const name = nameLink ? nameLink.textContent.trim().replace(/\s+/g, ' ') : '';
    const rawHref = nameLink ? nameLink.getAttribute('href') || '' : '';
    const fullHref = rawHref.startsWith('http')
      ? rawHref
      : rawHref
      ? new URL(rawHref, window.location.origin).href
      : '';

    let id104 = '';
    const idMatch = fullHref.match(/[?&]idno=([0-9a-zA-Z_-]+)/i);
    if (idMatch) id104 = idMatch[1];

    // 正規化乾淨的履歷連結（去掉 search_meta / sn / loadTime）
    const resumeUrl = id104
      ? `${window.location.origin}/search/SearchResumeMaster?idno=${id104}`
      : fullHref.split('?')[0];

    // 偏好工作地：li[data-qa-id="cardPreferArea"]
    const areaEl = cardEl.querySelector('li[data-qa-id="cardPreferArea"]');
    let preferredArea = areaEl ? areaEl.textContent.trim().replace(/\s+/g, ' ') : '';
    preferredArea = preferredArea.replace(/^希望工作地\s*[：:]\s*/, '');

    // 最近經歷：優先取卡片內經歷項目（排除希望工作地與年齡性別）
    const expEl =
      cardEl.querySelector('[data-qa-id="cardRecentExp"], [data-qa-id="cardJobExp"], [data-qa-id*="Exp"]') ||
      cardEl.querySelector('.experience-item, .work-exp');
    const recentExperience = expEl
      ? expEl.textContent.trim().replace(/\s+/g, ' ').slice(0, 80)
      : '';

    return { id104, name, resumeUrl, recentExperience, preferredArea };
  }

  /**
   * 單頁（SearchResumeMaster / msgMaster）擷取
   */
  function extractFromSinglePage() {
    // 若頁面有 104 卡片元素且未指定 activeCandidate，先取第一張
    const firstCard = document.querySelector('[data-qa-id="resumeCard"], .resume-info.user-info');
    if (firstCard && !window.location.href.includes('msgMaster')) {
      return extractFromCardElement(firstCard);
    }

    const href = window.location.href;
    const idMatch = href.match(/[?&]idno=([0-9a-zA-Z_-]+)/i);
    let id104 = idMatch ? idMatch[1] : '';
    let resumeUrl = id104 ? `${window.location.origin}/search/SearchResumeMaster?idno=${id104}` : href.split('?')[0];

    const resumeAnchor = document.querySelector('a[href*="SearchResumeMaster"], a[href*="idno="]');
    if (!id104 && resumeAnchor) {
      const m = resumeAnchor.href.match(/[?&]idno=([0-9a-zA-Z_-]+)/i);
      if (m) {
        id104 = m[1];
        resumeUrl = `${window.location.origin}/search/SearchResumeMaster?idno=${id104}`;
      }
    }
    if (!id104) {
      const msgMatch = href.match(/\/msgMaster\/(\d+)\/(\d+)/i);
      if (msgMatch) id104 = 'MSG_' + msgMatch[2];
    }

    const nameEl = document.querySelector('a.name, [data-qa-id="candidate-name"], .candidate-name, .user-name, h1');
    const name = nameEl ? nameEl.textContent.trim().replace(/\s+/g, ' ') : '';

    const areaEl = document.querySelector('li[data-qa-id="cardPreferArea"], [data-qa-id="preferred-area"]');
    const preferredArea = areaEl
      ? areaEl.textContent.trim().replace(/\s+/g, ' ').replace(/^希望工作地\s*[：:]\s*/, '')
      : '';

    return { id104, name, resumeUrl, recentExperience: '', preferredArea };
  }

  /**
   * 在 104 搜尋結果頁（searchResult）每一張候選人卡片旁加上「ATS 帶入」按鈕與查重燈號
   */
  function injectButtonsOnSearchCards() {
    if (!window.location.href.includes('searchResult')) return;
    const cards = document.querySelectorAll('[data-qa-id="resumeCard"], .resume-info.user-info');
    cards.forEach((card) => {
      const wrap = card.querySelector('.userInfo-wrap');
      if (!wrap || wrap.querySelector('.trhw-inline-bar')) return;

      const cand = extractFromCardElement(card);
      if (!cand.name && !cand.id104) return;

      const bar = document.createElement('span');
      bar.className = 'trhw-inline-bar';
      bar.dataset.idno = cand.id104;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'trhw-inline-btn';
      btn.textContent = 'ATS 帶入';
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        activeCandidate = extractFromCardElement(card);
        panel.classList.remove('collapsed');
        render(true);
      };

      const tag = document.createElement('span');
      tag.className = 'trhw-inline-tag';
      tag.style.display = 'none';

      bar.appendChild(btn);
      bar.appendChild(tag);
      wrap.appendChild(bar);
    });
  }

  /* 網站已搬到 Cloudflare：以前存過舊網址（*.vercel.app）的人自動換成新的 */
  function moved(url) {
    return /^https:\/\/[\w-]+\.vercel\.app\//i.test(url || '') ? 'https://ats.jerry940917.workers.dev/api/bridge' : url || '';
  }

  async function callGas(method, paramsOrBody) {
    const gasUrl = moved((await chrome.storage.local.get(['gasUrl'])).gasUrl);
    if (!gasUrl) return { ok: false, message: '尚未設定後端 API 網址' };
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { type: 'GAS_FETCH', method, gasUrl: gasUrl.trim(), paramsOrBody },
        (response) => {
          if (chrome.runtime.lastError) {
            resolve({ ok: false, message: '擴充功能背景服務重啟中，請重新整理網頁再試' });
            return;
          }
          if (response && response.newToken) chrome.storage.local.set({ token: response.newToken });
          resolve(response || { ok: false, message: '未收到後端回應' });
        }
      );
    });
  }

  async function render(force = false) {
    const saved = await chrome.storage.local.get(['token', 'user', 'gasUrl']), { token, user } = saved, gasUrl = moved(saved.gasUrl);

    if (!token || !user || !gasUrl) {
      bodyWrap.innerHTML = `
        <div class="badge info">首次使用請填入後端 API 網址（自建系統或 GAS）並登入</div>
        <div>
          <label>後端 API 網址（自建系統或 GAS）</label>
          <input id="in-gas" value="${escapeAttr(gasUrl || 'https://ats.jerry940917.workers.dev/api/bridge')}" placeholder="https://你的網站/api/bridge" />
        </div>
        <div>
          <label>帳號（你的名字，例如：小美）</label>
          <input id="in-user" placeholder="例如：小美" />
        </div>
        <div>
          <label>團隊通關碼</label>
          <input id="in-pin" type="password" placeholder="請輸入通關碼" />
        </div>
        <button id="btn-login" class="action btn-primary">登入並啟用即時查重</button>
        <div id="login-msg"></div>
      `;

      shadow.getElementById('btn-login').onclick = async () => {
        const url = shadow.getElementById('in-gas').value.trim();
        const username = shadow.getElementById('in-user').value.trim();
        const pin = shadow.getElementById('in-pin').value.trim();
        if (!url || !username || !pin) {
          shadow.getElementById('login-msg').innerHTML = `<div class="badge err">請完整填寫後端網址、帳號與通關碼</div>`;
          return;
        }
        await chrome.storage.local.set({ gasUrl: url });
        shadow.getElementById('login-msg').innerHTML = `<div class="badge info">驗證中...</div>`;
        const res = await callGas('POST', { action: 'login', username, pin });
        if (res.ok) {
          await chrome.storage.local.set({ token: res.data.token, user: res.data.user });
          render(true);
        } else {
          shadow.getElementById('login-msg').innerHTML = `<div class="badge err">${res.message || '登入失敗'}</div>`;
        }
      };
      return;
    }

    const cand = activeCandidate || extractFromSinglePage();
    const isSearchList = window.location.href.includes('searchResult');

    bodyWrap.innerHTML = `
      <div class="meta">操作人員：<b>${user.username}</b>（${user.role}）</div>
      ${isSearchList ? `<button id="btn-scan-page" class="action btn-indigo">批次查重本頁所有 104 卡片</button>` : ''}
      <div id="dedup-box" class="badge info">正在向特力屋ATS即時查重...</div>
      <div class="meta">合規白名單擷取（已排除 .year 年齡與 .gender 性別）：</div>
      <div>
        <label>求職者姓名（D 欄）</label>
        <input id="f-name" value="${escapeAttr(cand.name)}" placeholder="點左側卡片「ATS 帶入」或手動輸入" />
      </div>
      <div>
        <label>104 人選識別碼（AZ 欄 idno）</label>
        <input id="f-id104" value="${escapeAttr(cand.id104)}" placeholder="idno 識別碼" />
      </div>
      <div>
        <label>最近工作職稱／年資（O 欄）</label>
        <input id="f-exp" value="${escapeAttr(cand.recentExperience)}" placeholder="例：門市銷售 3 年" />
      </div>
      <div>
        <label>偏好工作區域（W 欄）</label>
        <input id="f-area" value="${escapeAttr(cand.preferredArea)}" placeholder="自動抓希望工作地" />
      </div>
      <button id="btn-save" class="action btn-primary">一鍵帶入特力屋ATS</button>
      <button id="btn-decline" class="action btn-danger">標記寫入特力屋ATS 訊息婉拒</button>
      <div class="row2">
        <button id="btn-recheck" class="action btn-sub">手動再查重</button>
        <button id="btn-logout" class="action btn-sub">切換帳號</button>
      </div>
      <div id="hr-panel" style="display:none;border-top:1px solid #e2e8f0;padding-top:8px;margin-top:4px;display:none;flex-direction:column;gap:6px;">
        <div style="font-weight:700;color:#ea580c;font-size:12px;">HR 專屬｜電訪重點與排面談（AL–AP 欄）</div>
        <div id="hr-sixgrid" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:7px;font-size:11px;line-height:1.5;color:#334155;"></div>
        <div>
          <label>面談門市（AL 欄）</label>
          <input id="hr-store" placeholder="例：內湖店、南港興華店" />
        </div>
        <div>
          <label>面談日期時間（AM 欄）</label>
          <input id="hr-date" placeholder="例：2026/12/18 14:00" />
        </div>
        <div>
          <label>面試結果（AN 欄）</label>
          <select id="hr-result">
            <option value="">待面談</option>
            <option value="錄取">錄取</option>
            <option value="待二面">待二面</option>
            <option value="未錄取">未錄取</option>
            <option value="候選人婉拒">候選人婉拒</option>
          </select>
        </div>
        <div>
          <label>婉拒／未錄取原因（AO 欄，未錄取必填）</label>
          <input id="hr-decline" placeholder="例：薪資落差、不接受晚班輪班" />
        </div>
        <div>
          <label>到職日（AP 欄，自動推算 30/60/90 天）</label>
          <input id="hr-onboard" type="date" />
        </div>
        <button id="btn-hr-save" class="action btn-indigo">儲存面談／結果回寫工作台</button>
      </div>
      <div id="op-msg"></div>
    `;

    async function runDedup() {
      const box = shadow.getElementById('dedup-box');
      const id104 = shadow.getElementById('f-id104').value.trim();
      const name = shadow.getElementById('f-name').value.trim();
      if (!id104 && !name) {
        box.className = 'badge warn';
        box.textContent = isSearchList
          ? '請點擊左側任一候選人卡片旁的「ATS 帶入」按鈕'
          : '尚未偵測到人選識別碼，請手動輸入後按「手動再查重」';
        return;
      }
      box.className = 'badge info';
      box.textContent = '查詢雙表紀錄中...';
      const check = await callGas('GET', {
        action: 'checkDuplicate',
        token,
        id104,
        name,
        resumeUrl: cand.resumeUrl,
      });
      if (!check.ok) {
        box.className = 'badge err';
        box.textContent = '查重失敗：' + (check.message || '請重新登入');
      } else if (check.data.status === 'NEW') {
        box.className = 'badge ok';
        box.textContent = '綠燈：工作台查無紀錄，可安全建檔';
      } else if (check.data.status === 'EXISTS_DECLINED') {
        box.className = 'badge err';
        box.textContent = `紅燈：曾於特力屋ATS 訊息婉拒紀錄（${check.data.record.declineReason || '訊息婉拒'}）`;
      } else {
        const rec = check.data.record;
        box.className = 'badge warn';
        box.textContent = `黃燈：已有紀錄 編號 ${rec.id}（${rec.callStatus || '跟進中'}｜初判：${rec.initialJudge || '未初判'}）`;

        // 若登入者為 HR 或 Ally，自動展開電訪重點與排面談表單
        const hrPanel = shadow.getElementById('hr-panel');
        if (hrPanel && (user.role === 'HR' || user.role === 'Ally' || user.role === '管理員')) {
          hrPanel.style.display = 'flex';
          shadow.getElementById('hr-sixgrid').innerHTML = [
            `<b>TA：</b>${escapeAttr(rec.taGroup || '未分類')}｜<b>經歷：</b>${escapeAttr(rec.workExp || '—')}`,
            `<b>條件：</b>${escapeAttr(rec.conditions || '—')}`,
            `<b>期望薪資／到職：</b>${escapeAttr(rec.expectedSalary || '—')} / ${escapeAttr(rec.earliestStart || '—')}`,
            `<b>初判原因：</b>${escapeAttr(rec.initialReason || '—')}`,
            `<b>待確認：</b>${escapeAttr(rec.toConfirm || '無')}`,
          ].join('<br/>');
          shadow.getElementById('hr-store').value = rec.hrStore || '';
          shadow.getElementById('hr-date').value = rec.hrInterviewDate || '';
          shadow.getElementById('hr-result').value = rec.hrResult || '';
          shadow.getElementById('hr-decline').value = rec.hrDeclineReason || '';
          shadow.getElementById('hr-onboard').value = (rec.onboardDate || '').replace(/\//g, '-');

          shadow.getElementById('btn-hr-save').onclick = async () => {
            const msg = shadow.getElementById('op-msg');
            const hrResult = shadow.getElementById('hr-result').value;
            const hrDeclineReason = shadow.getElementById('hr-decline').value.trim();
            if (/未錄取|婉拒/.test(hrResult) && !hrDeclineReason) {
              msg.innerHTML = `<div class="badge err">面試結果為「${hrResult}」時必須填寫婉拒原因！</div>`;
              return;
            }
            msg.innerHTML = `<div class="badge info">正在寫回面談與結果...</div>`;
            const res = await callGas('POST', {
              action: 'updateStoreFeedback',
              token,
              payload: {
                candidateId: rec.id,
                hrStore: shadow.getElementById('hr-store').value.trim(),
                hrInterviewDate: shadow.getElementById('hr-date').value.trim(),
                hrResult,
                hrDeclineReason,
                onboardDate: shadow.getElementById('hr-onboard').value.replace(/-/g, '/'),
              },
            });
            msg.innerHTML = res.ok
              ? `<div class="badge ok">已寫回工作台（編號 ${rec.id}）</div>`
              : `<div class="badge err">${res.message || '寫回失敗'}</div>`;
          };
        }
      }
    }

    runDedup();

    // 搜尋結果頁：批次查重整頁所有卡片並直接亮燈在每張卡片上
    const scanBtn = shadow.getElementById('btn-scan-page');
    if (scanBtn) {
      scanBtn.onclick = async () => {
        injectButtonsOnSearchCards();
        const bars = Array.from(document.querySelectorAll('.trhw-inline-bar'));
        scanBtn.textContent = `查重中（0 / ${bars.length}）...`;
        let done = 0;
        for (const bar of bars) {
          const card = bar.closest('[data-qa-id="resumeCard"], .resume-info.user-info');
          if (!card) continue;
          const item = extractFromCardElement(card);
          const tag = bar.querySelector('.trhw-inline-tag');
          const res = await callGas('GET', {
            action: 'checkDuplicate',
            token,
            id104: item.id104,
            name: item.name,
            resumeUrl: item.resumeUrl,
          });
          if (res.ok && tag) {
            tag.style.display = 'inline-block';
            if (res.data.status === 'NEW') {
              tag.className = 'trhw-inline-tag trhw-tag-new';
              tag.textContent = '新名單';
            } else if (res.data.status === 'EXISTS_DECLINED') {
              tag.className = 'trhw-inline-tag trhw-tag-declined';
              tag.textContent = '曾婉拒';
            } else {
              tag.className = 'trhw-inline-tag trhw-tag-exists';
              tag.textContent = `已有：${res.data.record.callStatus || '跟進中'}`;
            }
          }
          done++;
          scanBtn.textContent = `查重中（${done} / ${bars.length}）...`;
        }
        scanBtn.textContent = `批次查重完成（共 ${done} 位）`;
      };
    }

    shadow.getElementById('btn-recheck').onclick = runDedup;

    shadow.getElementById('btn-save').onclick = async () => {
      const msg = shadow.getElementById('op-msg');
      msg.innerHTML = `<div class="badge info">寫入特力屋ATS中...</div>`;
      const id104 = shadow.getElementById('f-id104').value.trim();
      const payload = {
        name: shadow.getElementById('f-name').value.trim(),
        id104,
        resumeUrl: id104 ? `${window.location.origin}/search/SearchResumeMaster?idno=${id104}` : cand.resumeUrl,
        recentExperience: shadow.getElementById('f-exp').value.trim(),
        preferredArea: shadow.getElementById('f-area').value.trim(),
        contactMethod: window.location.href.includes('msgMaster') ? '104 訊息回覆' : '104 主動邀約',
      };
      const res = await callGas('POST', { action: 'upsertFrom104', token, payload });
      msg.innerHTML = res.ok
        ? `<div class="badge ok">成功（${res.data.mode}）編號：${res.data.candidateId}</div>`
        : `<div class="badge err">${res.message || '寫入失敗'}</div>`;
      if (res.ok) runDedup();
    };

    shadow.getElementById('btn-decline').onclick = async () => {
      const msg = shadow.getElementById('op-msg');
      msg.innerHTML = `<div class="badge info">寫入特力屋ATS 訊息婉拒中...</div>`;
      const id104 = shadow.getElementById('f-id104').value.trim();
      const payload = {
        name: shadow.getElementById('f-name').value.trim(),
        id104,
        resumeUrl: id104 ? `${window.location.origin}/search/SearchResumeMaster?idno=${id104}` : cand.resumeUrl,
        reasonCategory: '訊息婉拒',
      };
      const res = await callGas('POST', { action: 'addDeclinedFrom104', token, payload });
      msg.innerHTML = res.ok
        ? `<div class="badge ok">已寫入特力屋ATS 訊息婉拒</div>`
        : `<div class="badge err">${res.message || '寫入失敗'}</div>`;
      if (res.ok) runDedup();
    };

    shadow.getElementById('btn-logout').onclick = async () => {
      await chrome.storage.local.remove(['token', 'user']);
      render(true);
    };
  }

  function escapeAttr(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  function scheduleCheck() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      injectButtonsOnSearchCards();
      if (window.location.href !== lastUrl) {
        lastUrl = window.location.href;
        activeCandidate = null;
        render(true);
      }
    }, 500);
  }

  const origPush = history.pushState;
  history.pushState = function (...args) {
    origPush.apply(this, args);
    scheduleCheck();
  };
  const origReplace = history.replaceState;
  history.replaceState = function (...args) {
    origReplace.apply(this, args);
    scheduleCheck();
  };
  window.addEventListener('popstate', scheduleCheck);

  const observer = new MutationObserver(scheduleCheck);
  observer.observe(document.body, { childList: true, subtree: true });

  injectButtonsOnSearchCards();
  render(true);
})();
