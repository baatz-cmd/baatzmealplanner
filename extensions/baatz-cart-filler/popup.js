/**
 * Popup controller for Baatz Meal Planner — Cart Filler.
 */
const { SUPPORTED_STORES, STORE_ORDER } = window.BAATZ_STORES;

let currentSession = null;

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sendBg(msg) {
  return new Promise(resolve => {
    chrome.runtime.sendMessage(msg, resp => resolve(resp || { ok: false }));
  });
}

function render(session) {
  currentSession = session;
  const activeStore = session.activeStore || 'Wegmans';
  const storeCfg = SUPPORTED_STORES[activeStore];
  const list = session.stores?.[activeStore] || [];
  const isRunning = session.status === 'running';
  const isPaused = session.status === 'paused';
  const isWaiting = session.status === 'waiting_user';

  // Header metadata
  const metaEl = document.getElementById('meta-line');
  if (session.weekOf || session.tripLabel) {
    metaEl.textContent = `${session.tripLabel || 'Active days'}${session.weekOf ? ' · Week of ' + session.weekOf : ''}`;
  } else {
    metaEl.textContent = 'Amazon · Costco · Wegmans Pickup · Giant';
  }

  // Store selector tabs
  const tabsEl = document.getElementById('store-tabs');
  tabsEl.innerHTML = STORE_ORDER.map(sid => {
    const cfg = SUPPORTED_STORES[sid];
    const items = session.stores?.[sid] || [];
    const added = items.filter(i => i.status === 'added').length;
    const countTxt = items.length ? `${added}/${items.length}` : '0';
    return `
      <button type="button" class="store-tab ${sid === activeStore ? 'active' : ''}" data-store="${esc(sid)}" ${isRunning ? 'disabled' : ''}>
        ${esc(cfg.short)} (${countTxt})
        <small>${esc(cfg.mode)}</small>
      </button>
    `;
  }).join('');
  tabsEl.querySelectorAll('.store-tab').forEach(btn => {
    btn.onclick = async () => {
      const res = await sendBg({ type: 'SET_ACTIVE_STORE', storeId: btn.dataset.store });
      if (res.session) render(res.session);
    };
  });

  // Mode buttons & Auto-Continue checkbox
  const isGuided = session.mode === 'guided';
  document.getElementById('mode-semi').classList.toggle('active', !isGuided);
  document.getElementById('mode-guided').classList.toggle('active', isGuided);
  const autoBar = document.getElementById('auto-continue-bar');
  const chkAuto = document.getElementById('chk-auto-continue');
  if (autoBar) autoBar.classList.toggle('hidden', isGuided);
  if (chkAuto) chkAuto.checked = session.autoContinueOnMiss !== false;

  // Progress bar & status
  const addedCount = list.filter(i => i.status === 'added').length;
  const flaggedCount = list.filter(i => i.status === 'needs_review' || i.status === 'not_found').length;
  const processedCount = list.filter(i => i.status !== 'pending' && i.status !== 'working').length;
  const pct = list.length ? Math.round((processedCount / list.length) * 100) : 0;
  document.getElementById('progress-badge').textContent = flaggedCount
    ? `${addedCount}/${list.length} · ${flaggedCount} ⚠`
    : `${addedCount}/${list.length} added`;
  document.getElementById('progress-fill').style.width = `${pct}%`;
  document.getElementById('status-text').textContent = session.statusMessage || (
    list.length
      ? `${list.length} items ready for ${storeCfg.label}. Make sure you're signed in, then press Start.`
      : `No items loaded for ${storeCfg.label}. Click "Pull from Tab" or upload Cart JSON.`
  );

  // Action buttons visibility
  const btnStart = document.getElementById('btn-start');
  const btnReviewFlagged = document.getElementById('btn-review-flagged');
  const btnResume = document.getElementById('btn-resume');
  const btnMarkNext = document.getElementById('btn-mark-next');
  const btnSkip = document.getElementById('btn-skip');
  const btnPause = document.getElementById('btn-pause');
  const btnStop = document.getElementById('btn-stop');

  btnStart.classList.toggle('hidden', isRunning || isPaused || isWaiting);
  btnStart.disabled = !list.length;
  btnStart.textContent = isGuided ? `▶ Start Guided (${storeCfg.short})` : `▶ Start Semi-Auto (${storeCfg.short})`;

  if (btnReviewFlagged) {
    btnReviewFlagged.classList.toggle('hidden', isRunning || isPaused || isWaiting || flaggedCount === 0);
    btnReviewFlagged.textContent = `⚠ Review Flagged (${flaggedCount})`;
  }

  btnResume.classList.toggle('hidden', !isPaused);
  btnMarkNext.classList.toggle('hidden', !isWaiting);
  btnSkip.classList.toggle('hidden', !(isRunning || isWaiting));
  btnPause.classList.toggle('hidden', !isRunning);
  btnStop.classList.toggle('hidden', !(isRunning || isPaused || isWaiting));

  document.getElementById('btn-open-cart').textContent = `🛒 Open ${storeCfg.short} Cart ↗`;

  // Item list
  const listEl = document.getElementById('item-list');
  if (!list.length) {
    listEl.innerHTML = `
      <div class="empty-state">
        <strong>No items queued for ${esc(storeCfg.label)}</strong><br/>
        1. Open your Baatz Meal Planner tab &amp; click <strong>⟳ Pull from Tab</strong> above, OR<br/>
        2. Download <strong>Cart JSON</strong> from <em>Shop / Export ↗</em> and click <strong>📄 JSON</strong>.
      </div>
    `;
    return;
  }

  const pillMap = {
    pending: ['Queued', 'pill-pending'],
    working: ['Searching...', 'pill-working'],
    added: ['✓ Added', 'pill-added'],
    needs_review: ['⚠ Pick', 'pill-warn'],
    not_found: ['⚠ Not found', 'pill-warn'],
    skipped: ['Skipped', 'pill-skip']
  };

  listEl.innerHTML = list.map((it, idx) => {
    const [pLabel, pCls] = pillMap[it.status] || pillMap.pending;
    return `
      <div class="item-row ${esc(it.status)}">
        <div class="item-main">
          <div class="item-name">
            ${it.quantity ? `<span class="item-qty">${esc(it.quantity)}</span>` : ''}${esc(it.item)}
          </div>
          <div class="item-meta">${esc(it.aisle || 'Grocery')}${it.brandHint ? ' · ' + esc(it.brandHint) : ''}</div>
          ${it.matchedTitle ? `<div class="item-match" title="${esc(it.matchedTitle)}">Matched: ${esc(it.matchedTitle)}${it.matchedPrice ? ' (' + esc(it.matchedPrice) + ')' : ''}</div>` : ''}
          ${it.reason ? `<div class="item-note">${esc(it.reason)}</div>` : ''}
        </div>
        <div class="item-right">
          <span class="pill ${pCls}">${pLabel}</span>
          <div class="row-links">
            ${it.status !== 'working' ? `<button type="button" class="link-btn" data-open="${idx}" title="Open search on ${esc(storeCfg.short)}">Search ↗</button>` : ''}
            ${(it.status === 'needs_review' || it.status === 'not_found' || it.status === 'skipped') ? `<button type="button" class="link-btn" data-retry="${idx}">Retry</button>` : ''}
            ${it.status !== 'working' ? `<button type="button" class="link-btn warn" data-fb="${idx}" title="Report wrong pick or save preferred brand">${it.feedbackLogged ? '✓ Noted' : '👎 Fix'}</button>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');

  listEl.querySelectorAll('[data-open]').forEach(b => {
    b.onclick = () => sendBg({ type: 'OPEN_ITEM_SEARCH', index: Number(b.dataset.open) });
  });
  listEl.querySelectorAll('[data-retry]').forEach(b => {
    b.onclick = async () => {
      const res = await sendBg({ type: 'RETRY_ITEM', index: Number(b.dataset.retry) });
      if (res.session) render(res.session);
    };
  });
  listEl.querySelectorAll('[data-fb]').forEach(b => {
    b.onclick = () => openFeedbackForIndex(Number(b.dataset.fb));
  });
}

let activeFbTarget = null;
let selectedIssueType = 'wrong_brand';
let cachedFeedbackData = { feedback: [], prefs: {}, defaults: {} };

async function refreshFeedbackData() {
  const r = await sendBg({ type: 'GET_FEEDBACK_DATA' });
  if (r && r.ok) {
    cachedFeedbackData = r;
    const btnFb = document.getElementById('btn-feedback');
    if (btnFb) {
      const n = (r.feedback || []).length;
      btnFb.textContent = n ? `📝 Feedback (${n})` : '📝 Feedback';
    }
  }
  return cachedFeedbackData;
}

function openFeedbackForIndex(idx) {
  if (!currentSession) return;
  const storeId = currentSession.activeStore || 'Wegmans';
  const it = (currentSession.stores?.[storeId] || [])[idx];
  if (!it) return;
  activeFbTarget = { index: idx, storeId, item: it.item, matchedTitle: it.matchedTitle || '' };
  selectedIssueType = it.status === 'not_found' ? 'not_found' : 'wrong_brand';

  document.getElementById('feedback-drawer').classList.add('hidden');
  document.getElementById('fb-title').textContent = `👎 Feedback: ${it.item}`;
  document.getElementById('fb-sub').textContent = it.matchedTitle
    ? `Store: ${storeId} · Picked: "${it.matchedTitle}"`
    : `Store: ${storeId} · Status: ${it.status}`;

  const key = window.BAATZ_STORES.normalizePrefKey(it.item);
  const existing = (cachedFeedbackData.prefs || {})[key] || (cachedFeedbackData.defaults || {})[key] || {};
  document.getElementById('fb-brand').value = existing.preferredBrand || '';
  document.getElementById('fb-avoid').value = Array.isArray(existing.avoidWords) ? existing.avoidWords.join(', ') : '';
  document.getElementById('fb-note').value = '';

  document.querySelectorAll('#fb-tags .fb-tag').forEach(t => {
    t.classList.toggle('active', t.dataset.issue === selectedIssueType);
  });
  document.getElementById('feedback-box').classList.remove('hidden');
}

function renderFeedbackDrawer() {
  const prefsEl = document.getElementById('fb-prefs-list');
  const logEl = document.getElementById('fb-log-list');
  const savedPrefs = cachedFeedbackData.prefs || {};
  const defaults = cachedFeedbackData.defaults || {};
  const allKeys = Array.from(new Set([...Object.keys(defaults), ...Object.keys(savedPrefs)]));

  prefsEl.innerHTML = `<div class="fb-section-title">★ Learned Family Brand &amp; Cut Rules (${allKeys.length})</div>` + (
    allKeys.length
      ? allKeys.map(k => {
          const p = savedPrefs[k] || defaults[k];
          const isCustom = Boolean(savedPrefs[k]);
          const bits = [];
          if (p.preferredBrand) bits.push(`Prefer: <strong>${esc(p.preferredBrand)}</strong>`);
          if (p.preferredQuery) bits.push(`Search: "${esc(p.preferredQuery)}"`);
          if (p.avoidWords && p.avoidWords.length) bits.push(`Avoid: ${esc(p.avoidWords.join(', '))}`);
          return `
            <div class="fb-card">
              <div class="fb-card-row">
                <div><strong>${esc(k)}</strong> — ${bits.join(' · ') || 'Custom rule'}</div>
                ${isCustom ? `<button type="button" class="link-btn warn" data-del-pref="${esc(k)}">✕</button>` : '<span style="color:#78716c;font-size:9.5px;">built-in</span>'}
              </div>
            </div>
          `;
        }).join('')
      : '<div class="fb-card">No custom brand rules yet — click <strong>👎 Fix</strong> on any item to teach one!</div>'
  );

  prefsEl.querySelectorAll('[data-del-pref]').forEach(b => {
    b.onclick = async () => {
      await sendBg({ type: 'DELETE_USER_PREF', key: b.dataset.delPref });
      await refreshFeedbackData();
      renderFeedbackDrawer();
    };
  });

  const fbList = cachedFeedbackData.feedback || [];
  logEl.innerHTML = `<div class="fb-section-title">📋 Submitted Trip Feedback (${fbList.length})</div>` + (
    fbList.length
      ? fbList.slice(0, 20).map(f => `
          <div class="fb-card">
            <div><strong>${esc(f.item)}</strong> <span style="color:#78716c;">(${esc(f.storeId)} · ${esc(f.issueType.replace('_', ' '))})</span></div>
            ${f.matchedTitle ? `<div style="color:#b45309;">Picked: ${esc(f.matchedTitle)}</div>` : ''}
            ${f.preferredBrand ? `<div style="color:#15803d;">Always prefer: <strong>${esc(f.preferredBrand)}</strong></div>` : ''}
            ${f.avoidWords && f.avoidWords.length ? `<div style="color:#57534e;">Avoid: ${esc(f.avoidWords.join(', '))}</div>` : ''}
            ${f.note ? `<div style="color:#44403c;">Note: ${esc(f.note)}</div>` : ''}
          </div>
        `).join('')
      : '<div class="fb-card">No feedback logged yet. After any cart run, click <strong>👎 Fix</strong> on any wrong pick!</div>'
  );
}

function formatFeedbackMarkdown(fbList, prefs) {
  const lines = ['### Baatz Cart Filler — Trip Feedback Report', ''];
  if (fbList.length) {
    lines.push('**Items to Improve:**');
    for (const f of fbList) {
      const parts = [`- **${f.item}** (${f.storeId}, ${f.issueType.replace('_', ' ')})`];
      if (f.matchedTitle) parts.push(`picked: "${f.matchedTitle}"`);
      if (f.preferredBrand) parts.push(`always prefer brand: **${f.preferredBrand}**`);
      if (f.avoidWords && f.avoidWords.length) parts.push(`avoid: ${f.avoidWords.join(', ')}`);
      if (f.note) parts.push(`note: ${f.note}`);
      lines.push(parts.join(' · '));
    }
  } else {
    lines.push('_(No trip feedback items logged yet.)_');
  }
  const customKeys = Object.keys(prefs || {});
  if (customKeys.length) {
    lines.push('', '**Saved Local Brand Rules:**');
    for (const k of customKeys) {
      const p = prefs[k];
      lines.push(`- ${k}: prefer=${p.preferredBrand || '—'}, avoid=${(p.avoidWords || []).join(', ') || '—'}`);
    }
  }
  return lines.join('\n');
}

async function init() {
  const res = await sendBg({ type: 'GET_STATE' });
  if (res.session) render(res.session);
  await refreshFeedbackData();

  document.getElementById('btn-import-tab').onclick = async () => {
    document.getElementById('status-text').textContent = 'Reading open Baatz Meal Planner tab...';
    const r = await sendBg({ type: 'IMPORT_FROM_PLANNER_TAB' });
    if (r.ok && r.session) render(r.session);
    else document.getElementById('status-text').textContent = r.error || 'Could not pull list from Meal Planner tab.';
  };

  document.getElementById('mode-semi').onclick = async () => {
    const r = await sendBg({ type: 'SET_MODE', mode: 'semi-auto' });
    if (r.session) render(r.session);
  };
  document.getElementById('mode-guided').onclick = async () => {
    const r = await sendBg({ type: 'SET_MODE', mode: 'guided' });
    if (r.session) render(r.session);
  };
  const chkAuto = document.getElementById('chk-auto-continue');
  if (chkAuto) {
    chkAuto.onchange = async () => {
      const r = await sendBg({ type: 'SET_AUTO_CONTINUE', enabled: chkAuto.checked });
      if (r.session) render(r.session);
    };
  }
  const btnReviewFlagged = document.getElementById('btn-review-flagged');
  if (btnReviewFlagged) {
    btnReviewFlagged.onclick = async () => {
      const r = await sendBg({ type: 'REVIEW_FLAGGED' });
      if (r.session) render(r.session);
    };
  }

  // Inline feedback card events
  document.querySelectorAll('#fb-tags .fb-tag').forEach(tag => {
    tag.onclick = () => {
      selectedIssueType = tag.dataset.issue;
      document.querySelectorAll('#fb-tags .fb-tag').forEach(t => t.classList.toggle('active', t === tag));
    };
  });
  const closeFbBox = () => {
    activeFbTarget = null;
    document.getElementById('feedback-box').classList.add('hidden');
  };
  document.getElementById('btn-fb-close').onclick = closeFbBox;
  document.getElementById('btn-fb-cancel').onclick = closeFbBox;
  document.getElementById('btn-fb-save').onclick = async () => {
    if (!activeFbTarget) return;
    const r = await sendBg({
      type: 'SUBMIT_ITEM_FEEDBACK',
      index: activeFbTarget.index,
      storeId: activeFbTarget.storeId,
      item: activeFbTarget.item,
      matchedTitle: activeFbTarget.matchedTitle,
      issueType: selectedIssueType,
      preferredBrand: document.getElementById('fb-brand').value,
      avoidWords: document.getElementById('fb-avoid').value,
      note: document.getElementById('fb-note').value
    });
    closeFbBox();
    await refreshFeedbackData();
    if (r.session) render(r.session);
    document.getElementById('status-text').textContent = '✓ Feedback saved & brand preference learned for future trips!';
  };

  // Feedback & Learned Rules drawer events
  const drawer = document.getElementById('feedback-drawer');
  document.getElementById('btn-feedback').onclick = async () => {
    document.getElementById('feedback-box').classList.add('hidden');
    if (drawer.classList.contains('hidden')) {
      await refreshFeedbackData();
      renderFeedbackDrawer();
      drawer.classList.remove('hidden');
    } else {
      drawer.classList.add('hidden');
    }
  };
  document.getElementById('btn-drawer-close').onclick = () => drawer.classList.add('hidden');
  document.getElementById('btn-copy-fb').onclick = async () => {
    const md = formatFeedbackMarkdown(cachedFeedbackData.feedback || [], cachedFeedbackData.prefs || {});
    const btn = document.getElementById('btn-copy-fb');
    try {
      await navigator.clipboard.writeText(md);
      btn.textContent = '✓ Copied! Paste in Antigravity chat';
      setTimeout(() => { btn.textContent = '📋 Copy Feedback Report (for Antigravity)'; }, 2500);
    } catch (_) {
      btn.textContent = 'Could not copy';
    }
  };
  document.getElementById('btn-clear-fb').onclick = async () => {
    await sendBg({ type: 'CLEAR_FEEDBACK_LOG' });
    await refreshFeedbackData();
    renderFeedbackDrawer();
  };

  document.getElementById('file-json').onchange = async e => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const payload = JSON.parse(await f.text());
      const r = await sendBg({ type: 'LOAD_CART_DATA', payload });
      if (r.session) render(r.session);
    } catch (_) {
      document.getElementById('status-text').textContent = 'Invalid JSON file.';
    }
    e.target.value = '';
  };

  const pasteBox = document.getElementById('paste-box');
  document.getElementById('btn-toggle-paste').onclick = () => pasteBox.classList.toggle('hidden');
  document.getElementById('btn-paste-cancel').onclick = () => pasteBox.classList.add('hidden');
  document.getElementById('btn-paste-load').onclick = async () => {
    const raw = document.getElementById('paste-json').value.trim();
    if (!raw) return;
    try {
      const payload = JSON.parse(raw);
      const r = await sendBg({ type: 'LOAD_CART_DATA', payload });
      if (r.session) {
        pasteBox.classList.add('hidden');
        document.getElementById('paste-json').value = '';
        render(r.session);
      }
    } catch (_) {
      document.getElementById('status-text').textContent = 'Invalid JSON — copy Cart JSON from Shop / Export.';
    }
  };

  document.getElementById('btn-start').onclick = async () => {
    const r = await sendBg({ type: 'START_RUN' });
    if (r.session) render(r.session);
  };
  document.getElementById('btn-resume').onclick = async () => {
    const r = await sendBg({ type: 'RESUME_RUN' });
    if (r.session) render(r.session);
  };
  document.getElementById('btn-mark-next').onclick = async () => {
    const r = await sendBg({ type: 'MARK_CURRENT_ADDED_AND_NEXT' });
    if (r.session) render(r.session);
  };
  document.getElementById('btn-skip').onclick = async () => {
    const r = await sendBg({ type: 'SKIP_CURRENT' });
    if (r.session) render(r.session);
  };
  document.getElementById('btn-pause').onclick = async () => {
    const r = await sendBg({ type: 'PAUSE_RUN' });
    if (r.session) render(r.session);
  };
  document.getElementById('btn-stop').onclick = async () => {
    const r = await sendBg({ type: 'STOP_RUN' });
    if (r.session) render(r.session);
  };
  document.getElementById('btn-reset').onclick = async () => {
    const r = await sendBg({ type: 'RESET_STORE_STATUSES' });
    if (r.session) render(r.session);
  };
  document.getElementById('btn-open-cart').onclick = () => sendBg({ type: 'OPEN_CART_TAB' });

  chrome.runtime.onMessage.addListener(msg => {
    if (msg && msg.type === 'SESSION_UPDATED' && msg.session) {
      render(msg.session);
    }
  });
}

init();
