/**
 * Store page automation & floating HUD for Baatz Cart Filler.
 * Runs inside the user's already-authenticated Chrome tab on:
 *   - Amazon Grocery (amazon.com)
 *   - Costco Delivery (sameday.costco.com)
 *   - Wegmans Pickup (shop.wegmans.com / wegmans.com)
 *   - Giant #106 (giantfood.com)
 *
 * Safety rules:
 *   - NEVER navigates to checkout or clicks Place Order / Checkout buttons.
 *   - NEVER attempts to bypass login walls or CAPTCHAs (pauses cleanly for user).
 */
(() => {
  if (window.__BAATZ_STORE_CONTENT_LOADED__) return;
  window.__BAATZ_STORE_CONTENT_LOADED__ = true;

  const HUD_ID = 'baatz-cart-filler-hud';
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function ensureHud() {
    let hud = document.getElementById(HUD_ID);
    if (hud) return hud;
    hud = document.createElement('div');
    hud.id = HUD_ID;
    Object.assign(hud.style, {
      position: 'fixed',
      bottom: '16px',
      right: '16px',
      zIndex: '2147483647',
      width: '340px',
      maxWidth: 'calc(100vw - 32px)',
      background: '#1c1917',
      color: '#f6f5f0',
      border: '2px solid #2c6e49',
      borderRadius: '14px',
      boxShadow: '0 12px 32px rgba(0,0,0,0.38)',
      fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
      fontSize: '12px',
      lineHeight: '1.4',
      padding: '12px 14px'
    });
    document.body.appendChild(hud);
    return hud;
  }

  function removeHud() {
    const hud = document.getElementById(HUD_ID);
    if (hud) hud.remove();
  }

  function buildPageDebugSnapshot() {
    const btns = queryAllDeep(document, 'button, input[type="submit"], [role="button"], a[class*="add" i]')
      .filter(b => isVisible(b, true))
      .slice(0, 12)
      .map(b => ({
        tag: b.tagName,
        txt: (b.innerText || b.value || getDeepText(b) || '').replace(/\s+/g, ' ').trim().slice(0, 45),
        aria: (b.getAttribute('aria-label') || '').slice(0, 55),
        testId: b.getAttribute('data-testid') || b.getAttribute('data-qa') || '',
        cls: (typeof b.className === 'string' ? b.className : '').slice(0, 55)
      }));
    return JSON.stringify({ url: location.href, title: document.title, visibleBtns: btns }, null, 2);
  }

  function renderHud({ storeLabel, index, total, item, quantity, brandHint, searchQuery = '', statusText, statusTone = 'info', matchedTitle = '', showManualControls = false, showDebugButton = false }) {
    const hud = ensureHud();
    const toneColors = {
      info: '#38bdf8',
      success: '#4ade80',
      warn: '#fbbf24',
      error: '#f87171'
    };
    const accent = toneColors[statusTone] || toneColors.info;

    hud.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
        <span style="font-weight:700;color:#86efac;font-size:12px;">🛒 Baatz Cart Filler · ${escapeHtml(storeLabel)}</span>
        <span style="background:#292524;color:#d6d3d1;padding:1px 7px;border-radius:999px;font-size:11px;font-weight:600;">${index + 1} / ${total}</span>
      </div>
      <div style="font-size:13px;font-weight:600;color:#fafaf9;margin-bottom:2px;">
        ${quantity ? `<span style="color:#86efac;">${escapeHtml(quantity)}</span> ` : ''}${escapeHtml(item)}
      </div>
      ${searchQuery ? `<div style="font-size:10.5px;color:#a8a29e;margin-bottom:3px;">Search: "${escapeHtml(searchQuery)}"${brandHint ? ` · Pref: ${escapeHtml(brandHint.slice(0, 32))}` : ''}</div>` : (brandHint ? `<div style="font-size:11px;color:#a8a29e;margin-bottom:4px;">Hint: ${escapeHtml(brandHint)}</div>` : '')}
      <div style="font-size:11.5px;color:${accent};font-weight:600;margin-top:4px;">${escapeHtml(statusText)}</div>
      ${matchedTitle ? `<div style="font-size:11px;color:#d6d3d1;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${escapeHtml(matchedTitle)}">Match: ${escapeHtml(matchedTitle)}</div>` : ''}
      ${showManualControls ? `
        <div style="display:flex;gap:5px;margin-top:8px;">
          <input id="baatz-hud-q" type="text" value="${escapeHtml(searchQuery || item)}" placeholder="Try simpler search..." style="flex:1;min-width:0;background:#292524;color:#fafaf9;border:1px solid #44403c;border-radius:6px;padding:5px 7px;font-size:11px;outline:none;" />
          <button data-baatz-act="research" style="background:#0369a1;color:#fff;border:0;border-radius:6px;padding:5px 9px;font-weight:600;cursor:pointer;font-size:11px;white-space:nowrap;">🔍 Try</button>
        </div>
      ` : ''}
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
        ${showManualControls ? `<button data-baatz-act="done" style="flex:1;background:#2c6e49;color:#fff;border:0;border-radius:7px;padding:6px 10px;font-weight:600;cursor:pointer;font-size:11.5px;">✓ Added — Next →</button>` : ''}
        <button data-baatz-act="skip" style="background:#292524;color:#e7e5e4;border:1px solid #44403c;border-radius:7px;padding:6px 10px;font-weight:600;cursor:pointer;font-size:11.5px;">⏭ Skip</button>
        <button data-baatz-act="pause" style="background:#292524;color:#fbbf24;border:1px solid #44403c;border-radius:7px;padding:6px 9px;font-weight:600;cursor:pointer;font-size:11.5px;">⏸ Pause</button>
        <button data-baatz-act="stop" style="background:#292524;color:#f87171;border:1px solid #44403c;border-radius:7px;padding:6px 9px;font-weight:600;cursor:pointer;font-size:11.5px;">✕ Stop</button>
      </div>
      ${showDebugButton ? `<div style="margin-top:6px;text-align:right;"><button data-baatz-act="debug" style="background:none;border:0;color:#a8a29e;font-size:10px;cursor:pointer;text-decoration:underline;padding:0;">📋 Copy page debug info</button></div>` : ''}
    `;

    const qInput = hud.querySelector('#baatz-hud-q');
    const triggerResearch = () => {
      const q = (qInput?.value || '').trim();
      if (q) chrome.runtime.sendMessage({ type: 'RETRY_WITH_QUERY', query: q });
    };
    if (qInput) {
      qInput.onkeydown = e => {
        if (e.key === 'Enter') { e.preventDefault(); triggerResearch(); }
      };
    }

    hud.querySelectorAll('[data-baatz-act]').forEach(btn => {
      btn.onclick = async () => {
        const act = btn.getAttribute('data-baatz-act');
        if (act === 'done') chrome.runtime.sendMessage({ type: 'MARK_CURRENT_ADDED_AND_NEXT' });
        else if (act === 'skip') chrome.runtime.sendMessage({ type: 'SKIP_CURRENT' });
        else if (act === 'pause') chrome.runtime.sendMessage({ type: 'PAUSE_RUN' });
        else if (act === 'research') triggerResearch();
        else if (act === 'debug') {
          try {
            await navigator.clipboard.writeText(buildPageDebugSnapshot());
            btn.textContent = '✓ Copied! Paste in chat';
          } catch (_) {
            btn.textContent = 'Could not copy';
          }
        }
        else if (act === 'stop') { removeHud(); chrome.runtime.sendMessage({ type: 'STOP_RUN' }); }
      };
    });
  }

  function queryAllDeep(root, selector, out = []) {
    if (!root || !root.querySelectorAll) return out;
    try {
      const found = root.querySelectorAll(selector);
      for (const el of found) out.push(el);
    } catch (_) {}
    try {
      const all = root.querySelectorAll('*');
      for (const el of all) {
        if (el.shadowRoot) queryAllDeep(el.shadowRoot, selector, out);
      }
    } catch (_) {}
    return out;
  }

  function isVisible(el, allowTransparentOverlay = false) {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    if (style.opacity === '0') {
      if (!allowTransparentOverlay) return false;
      // Amazon's .a-button-input overlays a visible .a-button-inner/.a-button span with opacity:0
      const wrap = el.closest('.a-button, .a-button-inner, label, button');
      if (!wrap) return false;
      const ws = window.getComputedStyle(wrap);
      if (ws.display === 'none' || ws.visibility === 'hidden' || ws.opacity === '0') return false;
      const wr = wrap.getBoundingClientRect();
      return wr.width > 8 && wr.height > 8;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 8 && rect.height > 8;
  }

  function getDeepText(node) {
    if (!node) return '';
    if (node.nodeType === 3) return node.textContent || '';
    if (node.nodeType !== 1 && node.nodeType !== 11) return '';
    if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE' || node.tagName === 'NOSCRIPT') return '';
    let out = '';
    if (node.shadowRoot) out += ' ' + getDeepText(node.shadowRoot);
    const kids = node.childNodes || [];
    for (const k of kids) {
      out += ' ' + getDeepText(k);
    }
    if (!out.trim() && node.innerText) return node.innerText;
    return out;
  }

  function isAuthOrGatePage(storeId) {
    const url = location.href.toLowerCase();
    const text = (document.body?.innerText || '').slice(0, 4500);
    const textLow = text.toLowerCase();
    if (/\/(ap\/signin|signin|login|auth|captcha|errors\/validatecaptcha)/i.test(url)) return true;
    if (storeId === 'Costco' && /sameday\.costco\.com\/\?next=/i.test(url)) return true;
    if (/enter the characters you see below|type the characters you see in this image|verify you are human|are you a robot|slide right to secure your access|sign in via costco\.com|amazon fresh is not available for this location/i.test(text)) return true;
    if (document.querySelector('iframe[title*="DataDome" i], iframe[src*="captcha-delivery.com" i]')) return true;
    const cfg = window.BAATZ_STORES?.SUPPORTED_STORES?.[storeId];
    if (cfg && cfg.loginHints && cfg.loginHints.some(h => {
      const hLow = h.toLowerCase();
      return hLow.startsWith('/') || hLow.startsWith('?') ? url.includes(hLow) : (url.includes(hLow) || textLow.includes(hLow));
    })) return true;
    return false;
  }

  const FORBIDDEN_BTN_RE = /\b(checkout|place order|buy now|subscribe|save for later|remove|delete|decrease|decrement|minus|subtract|wish ?list|registry|save to list|create list|favorites?|saved items|filter|sort|clear|cancel|close|sign in|log in)\b/i;

  function classifyAddButton(b, storeId) {
    if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return null;
    const isAmzInput = storeId === 'Amazon Fresh' && (b.tagName === 'INPUT' || b.classList.contains('a-button-input'));
    if (!isVisible(b, isAmzInput)) return null;

    const rawTxt = (b.innerText || b.value || getDeepText(b) || '').replace(/\s+/g, ' ').trim();
    const wrapTxt = isAmzInput ? (b.closest('.a-button')?.innerText || '').replace(/\s+/g, ' ').trim() : '';
    const txt = rawTxt || wrapTxt;
    const aria = (b.getAttribute('aria-label') || b.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
    const testId = (b.getAttribute('data-testid') || b.getAttribute('data-test') || b.getAttribute('data-qa') || '').toLowerCase();
    const cls = typeof b.className === 'string' ? b.className.toLowerCase() : '';
    const nameAttr = (b.getAttribute('name') || '').toLowerCase();
    const combined = `${txt} ${aria}`;

    if (txt === '-' || txt === '−' || FORBIDDEN_BTN_RE.test(combined)) return null;

    // 1. Wegmans live storefront (www.wegmans.com/shop/search): icon-only button.default-add-button
    if (storeId === 'Wegmans') {
      const isWegAdd =
        b.classList.contains('default-add-button') ||
        Boolean(b.closest('.component--add-to-cart-mini-form')) ||
        /^add\s+\d+\s*/i.test(aria) ||
        /\badd\b.*\b(cart|bag|order)\b/i.test(aria) ||
        /^(\+\s*)?add(\s+to\s+cart)?(\b|$)/i.test(txt);
      if (isWegAdd) {
        return { btn: b, listOnlyMode: /\bto list\s*$/i.test(aria) };
      }
    }

    // 2. Amazon Grocery / Fresh (handles both <button> and opacity:0 <input class="a-button-input">)
    if (storeId === 'Amazon Fresh') {
      if (
        nameAttr.includes('submit.addtocart') ||
        /add to (fresh )?cart/i.test(aria) ||
        /^add to (fresh )?cart(\b|$)/i.test(txt) ||
        testId.includes('add-to-cart') ||
        (b.getAttribute('data-csa-c-action') || '').toLowerCase().includes('add')
      ) {
        return { btn: b, listOnlyMode: false };
      }
    }

    // 3. Costco Same-Day (sameday.costco.com): button with text "Add" and aria-label "Add 1 ct ..."
    if (storeId === 'Costco') {
      if (/^add\s+\d+/i.test(aria) || /^(\+\s*)?add(\s+to\s+cart)?(\b|$)/i.test(txt)) {
        return { btn: b, listOnlyMode: false };
      }
    }

    // 4. Giant #106 (giantfood.com — handles Add to Cart, sr-only product suffixes, Shadow DOM & In-Store "Add to List" guard)
    if (storeId === 'Giant') {
      if (/^(\+\s*)?add\s+to\s+list(\b|$)/i.test(txt) || /\badd\b.*\bto\s+list\b/i.test(aria)) {
        return { btn: b, listOnlyMode: true };
      }
      if (
        /^(\+\s*)?add(\s+to\s+(cart|bag|order))?(\b|$)/i.test(txt) ||
        /\badd\b.*\b(cart|bag|order)\b/i.test(aria) ||
        /^add\b/i.test(aria) ||
        testId.includes('add') ||
        /add[-_]?to[-_]?cart|add[-_]?btn|add[-_]?button|product.*add/i.test(cls)
      ) {
        return { btn: b, listOnlyMode: false };
      }
    }

    // 5. General resilient Add-to-Cart matcher (fallback across all 4 stores, tolerating sr-only text after "Add to Cart")
    if (
      /^(\+\s*)?add(\s+to\s+(fresh\s+)?(cart|bag|order))?(\b|$)/i.test(txt) ||
      /\badd\b.*\b(cart|bag|order)\b/i.test(aria) ||
      /^add\s+\d*\s*/i.test(aria) ||
      testId.includes('add-to-cart') ||
      testId === 'add-button' ||
      testId.includes('add_to_cart') ||
      testId.includes('atc') ||
      /add[-_]?to[-_]?cart/i.test(cls)
    ) {
      return { btn: b, listOnlyMode: false };
    }
    return null;
  }

  function findAddButtonInCard(card, storeId) {
    const buttons = queryAllDeep(card, 'button, input[type="submit"], input.a-button-input, a[role="button"], [role="button"], a[class*="add" i]');
    for (const b of buttons) {
      const hit = classifyAddButton(b, storeId);
      if (hit) return hit;
    }
    return null;
  }

  function extractTitleFromCard(el, storeId) {
    if (storeId === 'Amazon Fresh') {
      const t = (el.querySelector('h2 span')?.innerText || el.querySelector('h2')?.innerText || el.querySelector('[data-cy="title-recipe"]')?.innerText || '').replace(/\s+/g, ' ').trim();
      if (t) return t;
    }
    if (storeId === 'Wegmans') {
      const t = (el.querySelector('h3[data-testid="-baseHeading"], h3.global--card-title, h3, [class*="product-name"]')?.innerText || '').replace(/\s+/g, ' ').trim();
      if (t) return t;
    }
    const titleEls = queryAllDeep(
      el,
      'h2, h3, h4, [data-testid*="title"], [data-testid*="name"], [data-qa*="title"], [data-qa*="name"], [class*="product-name"], [class*="product-title"], [class*="product_name"], [class*="item-name"], [class*="card-title"], a[href*="/groceries/"], a[href*="/product"], a[href*="/products/"], a[href*="/dp/"]'
    );
    for (const te of titleEls) {
      const candidate = (te.innerText || getDeepText(te) || '').replace(/\s+/g, ' ').trim();
      if (candidate && candidate.length >= 3 && !/^\$[\d.]+/.test(candidate) && !/^(\+\s*)?add\b/i.test(candidate)) {
        return candidate;
      }
    }
    const rawLines = (el.innerText || getDeepText(el) || '')
      .split(/\n+/)
      .map(s => s.replace(/\s+/g, ' ').trim())
      .filter(s => s.length >= 4 && !/^\$[\d.]+/.test(s) && !/^(\+\s*)?add\b/i.test(s) && !/^(sponsored|sale|save|out of stock|pickup|delivery|in store|snap|ebt)$/i.test(s));
    return rawLines[0] || '';
  }

  function buildCandidateFromCard(el, storeId, index, preMatchedAdd = null) {
    if (!isVisible(el)) return null;
    const rect = el.getBoundingClientRect();
    if (rect.height > 780 || rect.width > 1350 || rect.width < 90 || rect.height < 55) return null;

    const addHit = preMatchedAdd || findAddButtonInCard(el, storeId);
    if (!addHit) return null;

    const title = extractTitleFromCard(el, storeId);
    if (!title || title.length < 3) return null;

    const cardText = (el.innerText || getDeepText(el) || '').replace(/\s+/g, ' ').trim();
    const priceMatch = cardText.match(/\$\d+(?:\.\d{2})?/);
    const isSponsored = (el.classList && el.classList.contains('AdHolder')) || /\bsponsored\b/i.test(cardText.slice(0, 140));

    return {
      el,
      addBtn: addHit.btn,
      listOnlyMode: Boolean(addHit.listOnlyMode),
      title,
      price: priceMatch ? priceMatch[0] : '',
      cardText,
      isSponsored,
      index
    };
  }

  function getParentCrossingShadow(el) {
    if (!el) return null;
    if (el.parentElement) return el.parentElement;
    const root = el.getRootNode && el.getRootNode();
    return root && root.host ? root.host : null;
  }

  function extractCardsForStore(storeId) {
    let nodes = [];
    if (storeId === 'Amazon Fresh') {
      nodes = Array.from(document.querySelectorAll('[data-component-type="s-search-result"], div[data-asin]:not([data-asin=""])'));
    } else if (storeId === 'Costco') {
      const allGroups = Array.from(document.querySelectorAll('div[role="group"], [data-testid="item-card"], [data-testid*="product-card"], li[class*="ItemCard"]'));
      // Prefer results below the "Results for ..." heading so top promo carousels don't crowd out search results
      const resultsHeading = Array.from(document.querySelectorAll('h1, h2, h3')).find(h => /results for/i.test(h.innerText || ''));
      if (resultsHeading) {
        const after = allGroups.filter(g => Boolean(resultsHeading.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING));
        const before = allGroups.filter(g => !after.includes(g));
        nodes = [...after, ...before];
      } else {
        nodes = allGroups;
      }
    } else if (storeId === 'Wegmans') {
      nodes = Array.from(document.querySelectorAll('div.component--product-tile, ul.product-grid > li, [data-testid*="product-card"], [data-test*="product"], .product-card, article'));
    } else if (storeId === 'Giant') {
      nodes = queryAllDeep(document, '[data-qa*="product-tile"], [data-testid*="product-tile"], [data-testid*="product-card"], [class*="product-tile"], [class*="product-card"], [class*="product-grid-cell"], [class*="product-cell"], li[class*="product"], article');
    }

    const seen = new Set();
    const candidates = [];

    for (const el of nodes) {
      if (seen.has(el)) continue;
      const cand = buildCandidateFromCard(el, storeId, candidates.length);
      if (!cand) continue;
      seen.add(el);
      candidates.push(cand);
      if (candidates.length >= 48) break;
    }

    // Universal Button-First Fallback: if store-specific card selectors miss (e.g. site redesign or Shadow DOM),
    // find all Add-to-Cart buttons and walk up to their enclosing product card container.
    if (candidates.length === 0) {
      const allBtns = queryAllDeep(document, 'button, input[type="submit"], input.a-button-input, [role="button"], a[class*="add" i], a[aria-label*="add" i]');
      for (const b of allBtns) {
        const hit = classifyAddButton(b, storeId);
        if (!hit) continue;
        let cur = getParentCrossingShadow(b);
        let chosenCard = null;
        for (let depth = 0; cur && depth < 11; depth++) {
          const rect = cur.getBoundingClientRect ? cur.getBoundingClientRect() : null;
          if (rect && rect.width >= 110 && rect.width <= 1350 && rect.height >= 60 && rect.height <= 780) {
            const title = extractTitleFromCard(cur, storeId);
            if (title && title.length >= 3) {
              chosenCard = cur;
              // Prefer the first container that looks like a full tile (>= 150px tall or has price)
              if (rect.height >= 150 || /\$\d/.test(cur.innerText || getDeepText(cur) || '')) break;
            }
          }
          cur = getParentCrossingShadow(cur);
        }
        if (chosenCard && !seen.has(chosenCard)) {
          const cand = buildCandidateFromCard(chosenCard, storeId, candidates.length, hit);
          if (cand) {
            seen.add(chosenCard);
            candidates.push(cand);
            if (candidates.length >= 48) break;
          }
        }
      }
    }

    return candidates;
  }

  async function waitForCards(storeId, timeoutMs = 12000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (isAuthOrGatePage(storeId)) return { authRequired: true, cards: [] };
      const cards = extractCardsForStore(storeId);
      if (cards.length > 0) return { authRequired: false, cards };
      await sleep(450);
    }
    if (isAuthOrGatePage(storeId)) return { authRequired: true, cards: [] };
    return { authRequired: false, cards: extractCardsForStore(storeId) };
  }

  function highlightCard(el, color) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.style.outline = `3px solid ${color}`;
    el.style.outlineOffset = '3px';
    el.style.borderRadius = '10px';
  }

  async function processItem(msg) {
    const { storeId, storeLabel, index, total, item, quantity, brandHint, mode, searchQuery = '', autoContinue = false, userPref = null, isCustomQuery = false } = msg;
    const activeQuery = searchQuery || window.BAATZ_STORES.cleanSearchQuery(item, brandHint, storeId, userPref);

    renderHud({
      storeLabel, index, total, item, quantity, brandHint, searchQuery: activeQuery,
      statusText: 'Scanning store results...',
      statusTone: 'info'
    });

    const { authRequired, cards } = await waitForCards(storeId, 12000);

    if (authRequired) {
      renderHud({
        storeLabel, index, total, item, quantity, brandHint, searchQuery: activeQuery,
        statusText: 'Sign-in, location, or verification required — complete in this tab, then click Resume in popup',
        statusTone: 'warn',
        showManualControls: true
      });
      return { status: 'auth_required', cardsCount: 0, reason: 'Store sign-in, location, or verification page detected' };
    }

    if (!cards.length) {
      renderHud({
        storeLabel, index, total, item, quantity, brandHint, searchQuery: activeQuery,
        statusText: autoContinue
          ? '0 addable products found — flagging for review & continuing...'
          : '0 addable products found — try simpler words below, or add manually & click ✓ Added — Next →',
        statusTone: 'warn',
        showManualControls: !autoContinue,
        showDebugButton: true
      });
      return { status: 'not_found', cardsCount: 0, reason: `No addable products found for "${activeQuery}"` };
    }

    // In-Store / List-only safety check (Wegmans & Giant show "Add to List" instead of "Add to Cart" when set to In-Store)
    if ((storeId === 'Wegmans' || storeId === 'Giant') && cards.every(c => c.listOnlyMode)) {
      const modeHint = storeId === 'Wegmans' ? 'Curbside Pickup' : 'Pickup or Delivery';
      renderHud({
        storeLabel, index, total, item, quantity, brandHint, searchQuery: activeQuery,
        statusText: `${storeId} is set to "In-Store" (adds to List, not Cart). Switch top bar to ${modeHint}, then click Resume!`,
        statusTone: 'warn',
        showManualControls: true
      });
      return { status: 'auth_required', cardsCount: cards.length, reason: `${storeId} is in "In-Store" mode — switch to ${modeHint} then click Resume` };
    }

    const scoreTarget = isCustomQuery ? activeQuery : item;
    const scored = cards.map(c => ({
      ...c,
      score: window.BAATZ_STORES.scoreProductCandidate(scoreTarget, brandHint, c, userPref)
    })).sort((a, b) => b.score - a.score);

    const best = scored[0];

    if (mode === 'guided') {
      if (best && best.score > 0) highlightCard(best.el, '#f59e0b');
      renderHud({
        storeLabel, index, total, item, quantity, brandHint, searchQuery: activeQuery,
        statusText: `Guided mode (${cards.length} results): click Add to Cart, then ✓ Added — Next →`,
        statusTone: 'warn',
        matchedTitle: best ? `${best.title}${best.price ? ' · ' + best.price : ''}` : '',
        showManualControls: true
      });
      return { status: 'needs_review', cardsCount: cards.length, score: best?.score || 0, matchedTitle: best?.title || '', matchedPrice: best?.price || '', reason: 'Guided mode — waiting for your pick' };
    }

    // Semi-auto mode: require a solid confidence score (>= 24) before clicking Add to Cart
    if (!best || best.score < 24) {
      if (best) highlightCard(best.el, '#f59e0b');
      renderHud({
        storeLabel, index, total, item, quantity, brandHint, searchQuery: activeQuery,
        statusText: autoContinue
          ? `Low match (${cards.length} scanned) — flagging for review & continuing...`
          : `Low match (${cards.length} scanned) — pick manually or try simpler search below`,
        statusTone: 'warn',
        matchedTitle: best ? `${best.title}${best.price ? ' · ' + best.price : ''}` : '',
        showManualControls: !autoContinue
      });
      return {
        status: 'needs_review',
        cardsCount: cards.length,
        score: best ? best.score : 0,
        matchedTitle: best?.title || '',
        matchedPrice: best?.price || '',
        reason: `Low confidence (${best ? best.score : 0}) across ${cards.length} results for "${activeQuery}"`
      };
    }

    // Confident match found -> highlight and click Add to Cart
    highlightCard(best.el, '#22c55e');
    await sleep(350);

    try {
      best.addBtn.click();
    } catch (e) {
      renderHud({
        storeLabel, index, total, item, quantity, brandHint, searchQuery: activeQuery,
        statusText: autoContinue
          ? 'Could not click Add button — flagging for review & continuing...'
          : 'Could not click Add button — click it manually then hit ✓ Added — Next →',
        statusTone: 'warn',
        matchedTitle: best.title,
        showManualControls: !autoContinue
      });
      return { status: 'needs_review', cardsCount: cards.length, score: best.score, matchedTitle: best.title, matchedPrice: best.price, reason: 'Click failed — manual confirmation needed' };
    }

    renderHud({
      storeLabel, index, total, item, quantity, brandHint, searchQuery: activeQuery,
      statusText: `✓ Added to cart! Moving to next item...`,
      statusTone: 'success',
      matchedTitle: `${best.title}${best.price ? ' · ' + best.price : ''}`
    });

    await sleep(1400);
    return {
      status: 'added',
      cardsCount: cards.length,
      matchedTitle: best.title,
      matchedPrice: best.price,
      score: best.score
    };
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg) return;
    if (msg.type === 'PROCESS_ITEM') {
      processItem(msg).then(sendResponse).catch(err => {
        sendResponse({ status: 'needs_review', reason: String(err?.message || err) });
      });
      return true;
    }
    if (msg.type === 'SHOW_COMPLETE_HUD') {
      const hud = ensureHud();
      const flagged = Number(msg.flaggedCount || 0);
      hud.innerHTML = `
        <div style="font-weight:700;color:#86efac;font-size:13px;margin-bottom:4px;">✓ Baatz Cart Fill Complete!</div>
        <div style="font-size:12px;color:#e7e5e4;margin-bottom:8px;">
          ${escapeHtml(msg.summary || 'Review your cart quantities and checkout whenever ready.')}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${flagged > 0 ? `<button id="baatz-hud-review" style="flex:1;background:#b45309;color:#fff;border:0;border-radius:7px;padding:7px 10px;font-weight:600;cursor:pointer;font-size:12px;">⚠ Review ${flagged} Flagged</button>` : ''}
          ${msg.cartUrl ? `<a href="${escapeHtml(msg.cartUrl)}" style="flex:1;text-align:center;background:#2c6e49;color:#fff;text-decoration:none;border-radius:7px;padding:7px 10px;font-weight:600;font-size:12px;">🛒 Open Cart</a>` : ''}
          <button id="baatz-hud-close" style="background:#292524;color:#d6d3d1;border:1px solid #44403c;border-radius:7px;padding:7px 10px;font-weight:600;cursor:pointer;font-size:12px;">Close</button>
        </div>
      `;
      const rBtn = hud.querySelector('#baatz-hud-review');
      if (rBtn) rBtn.onclick = () => chrome.runtime.sendMessage({ type: 'REVIEW_FLAGGED' });
      const cBtn = hud.querySelector('#baatz-hud-close');
      if (cBtn) cBtn.onclick = removeHud;
      sendResponse({ ok: true });
      return true;
    }
    if (msg.type === 'REMOVE_HUD') {
      removeHud();
      sendResponse({ ok: true });
      return true;
    }
  });
})();
