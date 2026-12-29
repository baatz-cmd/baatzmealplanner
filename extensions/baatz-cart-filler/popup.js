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
}

async function init() {
  const res = await sendBg({ type: 'GET_STATE' });
  if (res.session) render(res.session);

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
