/**
 * Manifest V3 Service Worker for Baatz Meal Planner — Cart Filler.
 * Coordinates semi-auto & guided cart filling across Amazon Grocery Delivery,
 * Costco Delivery, Wegmans Pickup, and Giant #106 with persistent queue state.
 */
importScripts('stores.js');

const STORAGE_KEY = 'baatzCartSession';
const PREFS_KEY = 'baatzCartPrefs';
const FEEDBACK_KEY = 'baatzCartFeedback';
const {
  SUPPORTED_STORES,
  STORE_ORDER,
  DEFAULT_USER_PREFS,
  normalizePrefKey,
  resolveUserPref,
  normalizeStoreId,
  cleanSearchQuery,
  shortenSearchQuery
} = self.BAATZ_STORES;

async function getPrefs() {
  const data = await chrome.storage.local.get(PREFS_KEY);
  return (data && data[PREFS_KEY] && typeof data[PREFS_KEY] === 'object') ? data[PREFS_KEY] : {};
}

async function savePrefs(prefs) {
  await chrome.storage.local.set({ [PREFS_KEY]: prefs });
}

async function getFeedbackLog() {
  const data = await chrome.storage.local.get(FEEDBACK_KEY);
  return Array.isArray(data?.[FEEDBACK_KEY]) ? data[FEEDBACK_KEY] : [];
}

async function saveFeedbackLog(list) {
  await chrome.storage.local.set({ [FEEDBACK_KEY]: list.slice(0, 200) });
}

function defaultSession() {
  return {
    weekOf: '',
    tripLabel: '',
    activeStore: 'Wegmans',
    mode: 'semi-auto', // 'semi-auto' | 'guided'
    autoContinueOnMiss: true, // Auto-flag misses & keep filling queue instead of freezing
    status: 'idle',    // 'idle' | 'running' | 'paused' | 'waiting_user' | 'done'
    statusMessage: '',
    tabId: null,
    currentIndex: -1,
    stores: {
      'Amazon Fresh': [],
      'Costco': [],
      'Wegmans': [],
      'Giant': []
    }
  };
}

async function getSession() {
  const data = await chrome.storage.local.get(STORAGE_KEY);
  const s = data[STORAGE_KEY];
  if (!s || !s.stores) return defaultSession();
  if (typeof s.autoContinueOnMiss !== 'boolean') s.autoContinueOnMiss = true;
  for (const id of STORE_ORDER) {
    if (!Array.isArray(s.stores[id])) s.stores[id] = [];
  }
  return s;
}

async function saveSession(session) {
  await chrome.storage.local.set({ [STORAGE_KEY]: session });
  try {
    chrome.runtime.sendMessage({ type: 'SESSION_UPDATED', session }).catch(() => {});
  } catch (_) {}
}

function normalizeImportedPayload(raw) {
  const stores = { 'Amazon Fresh': [], 'Costco': [], 'Wegmans': [], 'Giant': [] };
  let weekOf = raw?.weekOf || '';
  let tripLabel = raw?.tripLabel || '';

  function pushItem(storeKey, it) {
    const sid = normalizeStoreId(storeKey || it.storeId || it.store);
    if (!sid || !stores[sid]) return;
    const itemName = String(it.item || it.label || it.name || '').trim();
    if (!itemName) return;
    stores[sid].push({
      id: `${sid}-${stores[sid].length}-${Date.now()}`,
      item: itemName,
      quantity: String(it.quantity || it.qtyText || '1').trim(),
      aisle: String(it.aisle || '').trim(),
      brandHint: String(it.brandHint || it.brand || '').trim(),
      status: 'pending', // 'pending' | 'working' | 'added' | 'needs_review' | 'not_found' | 'skipped'
      matchedTitle: '',
      matchedPrice: '',
      reason: ''
    });
  }

  // Case 1: Multi-store bridge payload { stores: { 'Amazon Fresh': [...], ... } }
  if (raw && raw.stores && typeof raw.stores === 'object') {
    for (const [sid, list] of Object.entries(raw.stores)) {
      if (Array.isArray(list)) list.forEach(it => pushItem(sid, it));
    }
  }
  // Case 2: Single-store Cart JSON exported from Shop/Export modal { store, storeId, items: [...] }
  else if (raw && Array.isArray(raw.items)) {
    const fallbackStore = normalizeStoreId(raw.storeId || raw.store) || 'Giant';
    raw.items.forEach(it => pushItem(it.storeId || it.store || fallbackStore, it));
  }
  // Case 3: Plain array of items
  else if (Array.isArray(raw)) {
    raw.forEach(it => pushItem(it.storeId || it.store || 'Wegmans', it));
  }

  return { stores, weekOf, tripLabel };
}

function findNextPendingIndex(list, startFrom = 0) {
  for (let i = Math.max(0, startFrom); i < list.length; i++) {
    if (list[i].status === 'pending') return i;
  }
  return -1;
}

function waitForTabComplete(tabId, timeoutMs = 18000) {
  return new Promise(resolve => {
    let done = false;
    let sawLoading = false;
    const finish = () => {
      if (done) return;
      done = true;
      chrome.tabs.onUpdated.removeListener(onUpdated);
      // Small settle delay so React/Next.js SPA storefronts start mounting results
      setTimeout(resolve, 650);
    };
    const onUpdated = (id, info) => {
      if (id !== tabId) return;
      if (info.status === 'loading') sawLoading = true;
      if (info.status === 'complete') finish();
    };
    chrome.tabs.onUpdated.addListener(onUpdated);
    // Guard against fast cached loads that already completed before listener attached
    setTimeout(async () => {
      if (done || sawLoading) return;
      try {
        const t = await chrome.tabs.get(tabId);
        if (t && t.status === 'complete') finish();
      } catch (_) {
        finish();
      }
    }, 1200);
    setTimeout(finish, timeoutMs);
  });
}

async function ensureShoppingTab(session, url) {
  if (session.tabId) {
    try {
      const tab = await chrome.tabs.get(session.tabId);
      if (tab) {
        await chrome.tabs.update(session.tabId, { url, active: true });
        return session.tabId;
      }
    } catch (_) {
      session.tabId = null;
    }
  }
  const tab = await chrome.tabs.create({ url, active: true });
  session.tabId = tab.id;
  return tab.id;
}

async function processNextInQueue() {
  const session = await getSession();
  if (session.status !== 'running') return;

  const storeId = session.activeStore;
  const storeCfg = SUPPORTED_STORES[storeId];
  const list = session.stores[storeId] || [];

  const nextIdx = findNextPendingIndex(list, Math.max(0, session.currentIndex));
  if (nextIdx === -1) {
    session.status = 'done';
    session.currentIndex = -1;
    const added = list.filter(i => i.status === 'added').length;
    const review = list.filter(i => i.status === 'needs_review' || i.status === 'not_found').length;
    const skipped = list.filter(i => i.status === 'skipped').length;
    session.statusMessage = `Done! ${added} added · ${review} flagged for review · ${skipped} skipped.`;
    await saveSession(session);
    if (session.tabId) {
      try {
        await chrome.tabs.sendMessage(session.tabId, {
          type: 'SHOW_COMPLETE_HUD',
          cartUrl: storeCfg.cartUrl,
          flaggedCount: review,
          summary: `${added} added to ${storeCfg.label}${review ? ` (${review} flagged for quick review)` : ''}. Review quantities & checkout when ready!`
        });
      } catch (_) {}
    }
    return;
  }

  session.currentIndex = nextIdx;
  const entry = list[nextIdx];
  entry.status = 'working';
  entry.reason = '';
  const allPrefs = await getPrefs();
  const userPref = resolveUserPref(entry.item, allPrefs);
  const hadCustomQuery = Boolean((entry.customQuery || '').trim());
  const initialQuery = (entry.customQuery || '').trim() || cleanSearchQuery(entry.item, entry.brandHint, storeId, userPref);
  const tryQueries = [initialQuery];
  if (!hadCustomQuery) {
    const shorter = shortenSearchQuery(initialQuery);
    if (shorter && shorter.toLowerCase() !== initialQuery.toLowerCase()) {
      tryQueries.push(shorter);
    }
  }
  entry.customQuery = '';

  let result = null;
  let usedQuery = initialQuery;

  for (let attempt = 0; attempt < tryQueries.length; attempt++) {
    usedQuery = tryQueries[attempt];
    session.statusMessage = attempt === 0
      ? `Searching ${storeCfg.short} (${nextIdx + 1}/${list.length}): "${usedQuery}"`
      : `Retrying simpler search on ${storeCfg.short}: "${usedQuery}"`;
    await saveSession(session);

    const searchUrl = storeCfg.searchUrl(usedQuery);
    const tabId = await ensureShoppingTab(session, searchUrl);
    await saveSession(session);
    await waitForTabComplete(tabId, 18000);

    // Re-read session in case user paused or stopped during navigation
    const fresh = await getSession();
    if (fresh.status !== 'running' || fresh.currentIndex !== nextIdx) return;

    // Inject store helper + automation content script cleanly
    try {
      await chrome.scripting.executeScript({ target: { tabId }, files: ['stores.js', 'content-store.js'] });
    } catch (err) {
      fresh.status = 'paused';
      fresh.stores[storeId][nextIdx].status = 'needs_review';
      fresh.stores[storeId][nextIdx].reason = 'Could not access store tab (make sure page loaded cleanly).';
      fresh.statusMessage = `Paused on ${entry.item}: could not inject helper.`;
      await saveSession(fresh);
      return;
    }

    const willAutoContinue = fresh.mode !== 'guided' && fresh.autoContinueOnMiss !== false && attempt === tryQueries.length - 1;
    try {
      result = await chrome.tabs.sendMessage(tabId, {
        type: 'PROCESS_ITEM',
        storeId,
        storeLabel: storeCfg.label,
        index: nextIdx,
        total: list.length,
        item: entry.item,
        quantity: entry.quantity,
        brandHint: entry.brandHint,
        searchQuery: usedQuery,
        mode: fresh.mode,
        autoContinue: willAutoContinue,
        userPref,
        isCustomQuery: hadCustomQuery
      });
    } catch (err) {
      result = { status: 'needs_review', reason: 'Page navigated or reloaded before matching completed.' };
    }

    // Stop retrying if added, auth_required, or guided mode
    if (!result || result.status === 'added' || result.status === 'auth_required' || fresh.mode === 'guided') {
      break;
    }
    // Only auto-retry with shorter query if 0 cards or low confidence
    const shouldRetry = attempt + 1 < tryQueries.length && (result.status === 'not_found' || (result.status === 'needs_review' && (result.score || 0) < 24));
    if (!shouldRetry) break;
  }

  const latest = await getSession();
  if (latest.status !== 'running' || latest.currentIndex !== nextIdx) return;

  const targetItem = latest.stores[storeId][nextIdx];
  if (result && result.status === 'added') {
    targetItem.status = 'added';
    targetItem.matchedTitle = result.matchedTitle || '';
    targetItem.matchedPrice = result.matchedPrice || '';
    targetItem.reason = '';
    latest.currentIndex = nextIdx + 1;
    latest.statusMessage = `Added: ${result.matchedTitle || targetItem.item}`;
    await saveSession(latest);
    // Polite human-like pause before next search (1.2s - 2.0s)
    const delay = 1200 + Math.floor(Math.random() * 800);
    setTimeout(() => { processNextInQueue(); }, delay);
  } else if (result && result.status === 'auth_required') {
    targetItem.status = 'pending';
    targetItem.reason = result.reason || 'Sign-in required';
    latest.status = 'paused';
    latest.statusMessage = `Paused: ${result.reason || `Sign into ${storeCfg.label} in the open tab, then click Resume.`}`;
    await saveSession(latest);
  } else if (latest.mode !== 'guided' && latest.autoContinueOnMiss !== false) {
    // Semi-Auto with Auto-Continue ON: flag this item for review at the end and keep filling the rest of the cart!
    targetItem.status = result?.status === 'not_found' ? 'not_found' : 'needs_review';
    targetItem.matchedTitle = result?.matchedTitle || '';
    targetItem.matchedPrice = result?.matchedPrice || '';
    targetItem.reason = result?.reason || `Flagged for review ("${usedQuery}")`;
    latest.currentIndex = nextIdx + 1;
    latest.statusMessage = `Flagged "${targetItem.item}" for review — moving on (${nextIdx + 1}/${list.length})...`;
    await saveSession(latest);
    setTimeout(() => { processNextInQueue(); }, 1300);
  } else {
    // Guided mode or Auto-Continue OFF -> pause cleanly on tab so user can pick or edit search in HUD
    targetItem.status = result?.status === 'not_found' ? 'not_found' : 'needs_review';
    targetItem.matchedTitle = result?.matchedTitle || '';
    targetItem.matchedPrice = result?.matchedPrice || '';
    targetItem.reason = result?.reason || `Needs quick selection ("${usedQuery}")`;
    latest.status = 'waiting_user';
    latest.statusMessage = `Waiting on "${targetItem.item}": pick on store page (or try simpler search in HUD) & click ✓ Added — Next →.`;
    await saveSession(latest);
  }
}

async function importFromOpenMealPlannerTab() {
  const tabs = await chrome.tabs.query({});
  const isMealPlannerUrl = rawUrl => {
    const u = String(rawUrl || '').toLowerCase();
    if (!u || u.startsWith('chrome://') || u.startsWith('chrome-extension://')) return false;
    // Never match Gmail, Google Docs/Drive, GitHub, or store sites just because 'baatz' is in email/title
    if (/^https?:\/\/(mail|docs|drive|calendar|accounts)\.google\.com\//.test(u)) return false;
    if (/^https?:\/\/github\.com\//.test(u)) return false;
    return (
      u.includes('baatzmealplanner') ||
      u.includes('meal_planner_dashboard') ||
      /^https?:\/\/[^/]+\.(workers|pages)\.dev\//.test(u) ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(u) ||
      (u.startsWith('file://') && u.includes('meal_planner'))
    );
  };

  const candidateTabs = tabs
    .filter(t => isMealPlannerUrl(t.url))
    .sort((a, b) => {
      const aExact = (a.url || '').toLowerCase().includes('baatzmealplanner') ? 1 : 0;
      const bExact = (b.url || '').toLowerCase().includes('baatzmealplanner') ? 1 : 0;
      if (bExact !== aExact) return bExact - aExact;
      return (b.active ? 1 : 0) - (a.active ? 1 : 0);
    });

  if (!candidateTabs.length) {
    return { ok: false, error: 'No open Baatz Meal Planner tab found. Open baatzmealplanner1.brendonbaatz.workers.dev first, then click Pull from Tab.' };
  }

  let lastErr = '';
  for (const tab of candidateTabs) {
    try {
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const el = document.getElementById('baatz-cart-bridge');
          if (!el || !el.textContent) return null;
          try { return JSON.parse(el.textContent); } catch (e) { return null; }
        }
      });
      const payload = results && results[0] && results[0].result;
      if (payload && payload.stores) {
        return { ok: true, payload };
      }
      lastErr = 'Refresh your Meal Planner tab once so the live Cart Filler bridge loads, then click Pull from Tab again.';
    } catch (err) {
      lastErr = `Could not read Meal Planner tab: ${err.message || err}`;
    }
  }
  return { ok: false, error: lastErr || 'Refresh your Meal Planner tab once, then click Pull from Tab again.' };
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    if (!msg || !msg.type) return sendResponse({ ok: false });

    if (msg.type === 'GET_STATE') {
      const session = await getSession();
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'IMPORT_FROM_PLANNER_TAB') {
      const res = await importFromOpenMealPlannerTab();
      if (!res.ok) return sendResponse(res);
      const { stores, weekOf, tripLabel } = normalizeImportedPayload(res.payload);
      const session = await getSession();
      session.stores = stores;
      session.weekOf = weekOf;
      session.tripLabel = tripLabel;
      session.status = 'idle';
      session.currentIndex = -1;
      // Pick first store that has items (preferring current activeStore if non-empty)
      if (!(stores[session.activeStore] && stores[session.activeStore].length)) {
        const firstNonEmpty = STORE_ORDER.find(id => stores[id].length > 0);
        if (firstNonEmpty) session.activeStore = firstNonEmpty;
      }
      const total = STORE_ORDER.reduce((acc, id) => acc + stores[id].length, 0);
      session.statusMessage = `Imported ${total} items (${tripLabel || 'Active days'}) across 4 stores!`;
      await saveSession(session);
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'LOAD_CART_DATA') {
      const { stores, weekOf, tripLabel } = normalizeImportedPayload(msg.payload);
      const session = await getSession();
      // Merge only non-empty store arrays when importing a single-store file, or replace all if multi-store
      if (msg.payload && msg.payload.stores) {
        session.stores = stores;
      } else {
        for (const id of STORE_ORDER) {
          if (stores[id].length > 0) {
            session.stores[id] = stores[id];
            session.activeStore = id;
          }
        }
      }
      if (weekOf) session.weekOf = weekOf;
      if (tripLabel) session.tripLabel = tripLabel;
      session.status = 'idle';
      session.currentIndex = -1;
      const cnt = (session.stores[session.activeStore] || []).length;
      session.statusMessage = `Loaded ${cnt} items for ${SUPPORTED_STORES[session.activeStore].label}`;
      await saveSession(session);
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'SET_ACTIVE_STORE') {
      const session = await getSession();
      if (SUPPORTED_STORES[msg.storeId] && session.status !== 'running') {
        session.activeStore = msg.storeId;
        session.currentIndex = -1;
        session.status = 'idle';
        await saveSession(session);
      }
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'SET_MODE') {
      const session = await getSession();
      session.mode = msg.mode === 'guided' ? 'guided' : 'semi-auto';
      await saveSession(session);
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'SET_AUTO_CONTINUE') {
      const session = await getSession();
      session.autoContinueOnMiss = Boolean(msg.enabled);
      await saveSession(session);
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'REVIEW_FLAGGED') {
      const session = await getSession();
      const list = session.stores[session.activeStore] || [];
      let resetCount = 0;
      list.forEach(it => {
        if (it.status === 'needs_review' || it.status === 'not_found') {
          it.status = 'pending';
          it.reason = '';
          resetCount++;
        }
      });
      if (!resetCount) {
        session.statusMessage = 'No flagged items left to review.';
        await saveSession(session);
        return sendResponse({ ok: false, session });
      }
      session.mode = 'guided';
      session.currentIndex = 0;
      session.status = 'running';
      session.statusMessage = `Reviewing ${resetCount} flagged item${resetCount === 1 ? '' : 's'} in Guided mode...`;
      await saveSession(session);
      processNextInQueue();
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'START_RUN' || msg.type === 'RESUME_RUN') {
      const session = await getSession();
      const list = session.stores[session.activeStore] || [];
      if (!list.length) {
        session.statusMessage = 'No items loaded for this store yet.';
        await saveSession(session);
        return sendResponse({ ok: false, session });
      }
      if (msg.type === 'START_RUN') {
        // Reset any working items back to pending
        list.forEach(it => { if (it.status === 'working') it.status = 'pending'; });
        if (findNextPendingIndex(list, 0) === -1) {
          // Allow re-running items marked needs_review / not_found
          list.forEach(it => { if (it.status === 'needs_review' || it.status === 'not_found') it.status = 'pending'; });
        }
        session.currentIndex = 0;
      } else {
        // Resume from current index if it was waiting_user/paused
        if (session.currentIndex >= 0 && list[session.currentIndex]) {
          if (list[session.currentIndex].status !== 'added' && list[session.currentIndex].status !== 'skipped') {
            list[session.currentIndex].status = 'pending';
          }
        }
      }
      session.status = 'running';
      await saveSession(session);
      processNextInQueue();
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'PAUSE_RUN') {
      const session = await getSession();
      session.status = 'paused';
      session.statusMessage = 'Paused. Click Resume whenever ready.';
      await saveSession(session);
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'STOP_RUN') {
      const session = await getSession();
      const list = session.stores[session.activeStore] || [];
      list.forEach(it => { if (it.status === 'working') it.status = 'pending'; });
      session.status = 'idle';
      session.currentIndex = -1;
      session.statusMessage = 'Stopped.';
      if (session.tabId) {
        try { chrome.tabs.sendMessage(session.tabId, { type: 'REMOVE_HUD' }).catch(() => {}); } catch (_) {}
      }
      await saveSession(session);
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'MARK_CURRENT_ADDED_AND_NEXT') {
      const session = await getSession();
      const list = session.stores[session.activeStore] || [];
      if (session.currentIndex >= 0 && list[session.currentIndex]) {
        list[session.currentIndex].status = 'added';
        list[session.currentIndex].reason = 'Added manually';
        session.currentIndex++;
      }
      session.status = 'running';
      await saveSession(session);
      processNextInQueue();
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'SKIP_CURRENT') {
      const session = await getSession();
      const list = session.stores[session.activeStore] || [];
      if (session.currentIndex >= 0 && list[session.currentIndex]) {
        list[session.currentIndex].status = 'skipped';
        list[session.currentIndex].reason = 'Skipped by user';
        session.currentIndex++;
      }
      session.status = 'running';
      await saveSession(session);
      processNextInQueue();
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'RETRY_ITEM') {
      const session = await getSession();
      const list = session.stores[session.activeStore] || [];
      const idx = msg.index;
      if (idx >= 0 && list[idx]) {
        list[idx].status = 'pending';
        list[idx].reason = '';
        list[idx].customQuery = '';
        session.currentIndex = idx;
        session.status = 'running';
        await saveSession(session);
        processNextInQueue();
      }
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'RETRY_WITH_QUERY') {
      const session = await getSession();
      const list = session.stores[session.activeStore] || [];
      const idx = session.currentIndex;
      const customQ = String(msg.query || '').trim();
      if (idx >= 0 && list[idx] && customQ) {
        list[idx].status = 'pending';
        list[idx].reason = '';
        list[idx].customQuery = customQ;
        session.status = 'running';
        await saveSession(session);
        processNextInQueue();
      }
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'RESET_STORE_STATUSES') {
      const session = await getSession();
      const list = session.stores[session.activeStore] || [];
      list.forEach(it => { it.status = 'pending'; it.matchedTitle = ''; it.matchedPrice = ''; it.reason = ''; });
      session.status = 'idle';
      session.currentIndex = -1;
      session.statusMessage = 'Reset queue to pending.';
      await saveSession(session);
      return sendResponse({ ok: true, session });
    }

    if (msg.type === 'OPEN_CART_TAB') {
      const session = await getSession();
      const cfg = SUPPORTED_STORES[msg.storeId || session.activeStore];
      if (cfg) {
        await chrome.tabs.create({ url: cfg.cartUrl, active: true });
      }
      return sendResponse({ ok: true });
    }

    if (msg.type === 'OPEN_ITEM_SEARCH') {
      const session = await getSession();
      const cfg = SUPPORTED_STORES[session.activeStore];
      const list = session.stores[session.activeStore] || [];
      const it = list[msg.index];
      if (cfg && it) {
        const allPrefs = await getPrefs();
        const pref = resolveUserPref(it.item, allPrefs);
        const url = cfg.searchUrl(cleanSearchQuery(it.item, it.brandHint, session.activeStore, pref));
        await chrome.tabs.create({ url, active: true });
      }
      return sendResponse({ ok: true });
    }

    if (msg.type === 'GET_FEEDBACK_DATA') {
      const [feedback, prefs] = await Promise.all([getFeedbackLog(), getPrefs()]);
      return sendResponse({ ok: true, feedback, prefs, defaults: DEFAULT_USER_PREFS });
    }

    if (msg.type === 'SUBMIT_ITEM_FEEDBACK') {
      const session = await getSession();
      const storeId = msg.storeId || session.activeStore;
      const itemName = String(msg.item || '').trim();
      const matchedTitle = String(msg.matchedTitle || '').trim();
      const issueType = String(msg.issueType || 'wrong_brand').trim();
      const preferredBrand = String(msg.preferredBrand || '').trim();
      const preferredQuery = String(msg.preferredQuery || '').trim();
      const avoidWords = String(msg.avoidWords || '')
        .split(/[,;]+/)
        .map(s => s.trim())
        .filter(Boolean);
      const note = String(msg.note || '').trim();

      const feedback = await getFeedbackLog();
      feedback.unshift({
        id: `fb-${Date.now()}`,
        timestamp: new Date().toISOString(),
        storeId,
        item: itemName,
        matchedTitle,
        issueType,
        preferredBrand,
        preferredQuery,
        avoidWords,
        note
      });
      await saveFeedbackLog(feedback);

      const prefs = await getPrefs();
      const key = normalizePrefKey(itemName);
      if (key && (preferredBrand || preferredQuery || avoidWords.length)) {
        const existing = prefs[key] || {};
        const mergedAvoid = Array.from(new Set([...(existing.avoidWords || []), ...avoidWords]));
        prefs[key] = {
          preferredBrand: preferredBrand || existing.preferredBrand || '',
          preferredQuery: preferredQuery || existing.preferredQuery || '',
          avoidWords: mergedAvoid,
          updatedAt: new Date().toISOString()
        };
        await savePrefs(prefs);
      }

      if (typeof msg.index === 'number' && session.stores[storeId] && session.stores[storeId][msg.index]) {
        session.stores[storeId][msg.index].feedbackLogged = true;
        await saveSession(session);
      }
      return sendResponse({ ok: true, feedback, prefs, session });
    }

    if (msg.type === 'DELETE_USER_PREF') {
      const prefs = await getPrefs();
      const key = normalizePrefKey(msg.key || '');
      if (key && prefs[key]) {
        delete prefs[key];
        await savePrefs(prefs);
      }
      return sendResponse({ ok: true, prefs });
    }

    if (msg.type === 'CLEAR_FEEDBACK_LOG') {
      await saveFeedbackLog([]);
      return sendResponse({ ok: true, feedback: [] });
    }

    return sendResponse({ ok: false });
  })();
  return true;
});
