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

  function renderHud({ storeLabel, index, total, item, quantity, brandHint, statusText, statusTone = 'info', matchedTitle = '', showManualControls = false }) {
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
      ${brandHint ? `<div style="font-size:11px;color:#a8a29e;margin-bottom:4px;">Hint: ${escapeHtml(brandHint)}</div>` : ''}
      <div style="font-size:11.5px;color:${accent};font-weight:600;margin-top:4px;">${escapeHtml(statusText)}</div>
      ${matchedTitle ? `<div style="font-size:11px;color:#d6d3d1;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${escapeHtml(matchedTitle)}">Match: ${escapeHtml(matchedTitle)}</div>` : ''}
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
        ${showManualControls ? `<button data-baatz-act="done" style="flex:1;background:#2c6e49;color:#fff;border:0;border-radius:7px;padding:6px 10px;font-weight:600;cursor:pointer;font-size:11.5px;">✓ Added — Next →</button>` : ''}
        <button data-baatz-act="skip" style="background:#292524;color:#e7e5e4;border:1px solid #44403c;border-radius:7px;padding:6px 10px;font-weight:600;cursor:pointer;font-size:11.5px;">⏭ Skip</button>
        <button data-baatz-act="pause" style="background:#292524;color:#fbbf24;border:1px solid #44403c;border-radius:7px;padding:6px 9px;font-weight:600;cursor:pointer;font-size:11.5px;">⏸ Pause</button>
        <button data-baatz-act="stop" style="background:#292524;color:#f87171;border:1px solid #44403c;border-radius:7px;padding:6px 9px;font-weight:600;cursor:pointer;font-size:11.5px;">✕ Stop</button>
      </div>
    `;

    hud.querySelectorAll('[data-baatz-act]').forEach(btn => {
      btn.onclick = () => {
        const act = btn.getAttribute('data-baatz-act');
        if (act === 'done') chrome.runtime.sendMessage({ type: 'MARK_CURRENT_ADDED_AND_NEXT' });
        else if (act === 'skip') chrome.runtime.sendMessage({ type: 'SKIP_CURRENT' });
        else if (act === 'pause') chrome.runtime.sendMessage({ type: 'PAUSE_RUN' });
        else if (act === 'stop') { removeHud(); chrome.runtime.sendMessage({ type: 'STOP_RUN' }); }
      };
    });
  }

  function isVisible(el) {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 8 && rect.height > 8;
  }

  function isAuthOrGatePage(storeId) {
    const url = location.href.toLowerCase();
    const text = (document.body?.innerText || '').slice(0, 3500);
    if (/\/(ap\/signin|signin|login|auth|captcha|errors\/validatecaptcha)/i.test(url)) return true;
    if (/enter the characters you see below|type the characters you see in this image|verify you are human|are you a robot/i.test(text)) return true;
    const cfg = window.BAATZ_STORES?.SUPPORTED_STORES?.[storeId];
    if (cfg && cfg.loginHints && cfg.loginHints.some(h => url.includes(h.toLowerCase()))) return true;
    return false;
  }

  function findAddButtonInCard(card, storeId) {
    const buttons = Array.from(card.querySelectorAll('button, input[type="submit"], a[role="button"]')).filter(isVisible);
    const forbidden = /\b(checkout|place order|buy now|subscribe|save for later|remove|delete|list|registry|wishlist)\b/i;

    // 1. Store-specific strong selectors first
    if (storeId === 'Amazon Fresh') {
      const amzBtn = buttons.find(b =>
        !b.disabled &&
        (/add to cart|add to fresh/i.test(b.getAttribute('aria-label') || '') ||
         /submit\.addToCart/i.test(b.getAttribute('name') || '') ||
         /^add to (fresh )?cart$/i.test((b.innerText || b.value || '').trim()))
      );
      if (amzBtn) return amzBtn;
    }

    // 2. General resilient Add-to-Cart matcher across Costco Same-Day, Wegmans Pickup, Giant, Amazon
    for (const b of buttons) {
      if (b.disabled || b.getAttribute('aria-disabled') === 'true') continue;
      const txt = (b.innerText || b.value || '').replace(/\s+/g, ' ').trim();
      const aria = (b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
      const testId = (b.getAttribute('data-testid') || b.getAttribute('data-test') || '').toLowerCase();
      const combined = `${txt} ${aria}`;
      if (forbidden.test(combined)) continue;

      if (/^(\+\s*)?add(\s+to\s+(fresh\s+)?cart)?$/i.test(txt)) return b;
      if (/\badd\b.*\bcart\b/i.test(aria) || /^add\s+\d*\s*/i.test(aria)) return b;
      if (testId.includes('add-to-cart') || testId === 'add-button' || testId.includes('atc')) return b;
    }
    return null;
  }

  function extractCardsForStore(storeId) {
    let nodes = [];
    if (storeId === 'Amazon Fresh') {
      nodes = Array.from(document.querySelectorAll('[data-component-type="s-search-result"]'));
    } else if (storeId === 'Costco') {
      nodes = Array.from(document.querySelectorAll('[data-testid="item-card"], [data-testid*="product-card"], li[class*="ItemCard"], div[role="group"]'));
    } else if (storeId === 'Wegmans') {
      nodes = Array.from(document.querySelectorAll('[data-testid*="product-card"], [data-test*="product"], .product-card, article, li'));
    } else if (storeId === 'Giant') {
      nodes = Array.from(document.querySelectorAll('[data-testid*="product-tile"], [data-testid*="product-card"], [class*="product-tile"], [class*="product-card"], .product-grid-cell, article'));
    }

    // Filter down to real visible product cards that have an Add button & a title
    const seen = new Set();
    const candidates = [];

    for (const el of nodes) {
      if (!isVisible(el) || seen.has(el)) continue;
      // Avoid giant outer containers that hold multiple product cards
      const rect = el.getBoundingClientRect();
      if (rect.height > 760 || rect.width > 980) continue;

      const addBtn = findAddButtonInCard(el, storeId);
      if (!addBtn) continue;

      let title = '';
      if (storeId === 'Amazon Fresh') {
        title = (el.querySelector('h2 span')?.innerText || el.querySelector('h2')?.innerText || '').trim();
      } else {
        const titleEl = el.querySelector(
          'h2, h3, h4, [data-testid*="title"], [data-testid*="name"], [class*="product-name"], [class*="product-title"], [class*="item-name"], a[href*="/product"], a[href*="/products/"]'
        );
        title = (titleEl?.innerText || '').replace(/\s+/g, ' ').trim();
        if (!title) {
          // Fallback: first non-price text line inside card
          const lines = (el.innerText || '').split('\n').map(s => s.trim()).filter(s => s.length >= 4 && !/^\$[\d.]+/.test(s) && !/^add/i.test(s));
          title = lines[0] || '';
        }
      }
      if (!title || title.length < 3) continue;

      const cardText = (el.innerText || '').replace(/\s+/g, ' ').trim();
      const priceMatch = cardText.match(/\$\d+(?:\.\d{2})?/);
      const isSponsored = el.classList.contains('AdHolder') || /\bsponsored\b/i.test(cardText.slice(0, 120));

      seen.add(el);
      candidates.push({
        el,
        addBtn,
        title,
        price: priceMatch ? priceMatch[0] : '',
        cardText,
        isSponsored,
        index: candidates.length
      });
      if (candidates.length >= 24) break;
    }
    return candidates;
  }

  async function waitForCards(storeId, timeoutMs = 9000) {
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
    const { storeId, storeLabel, index, total, item, quantity, brandHint, mode } = msg;

    renderHud({
      storeLabel, index, total, item, quantity, brandHint,
      statusText: 'Scanning store results...',
      statusTone: 'info'
    });

    const { authRequired, cards } = await waitForCards(storeId, 9000);

    if (authRequired) {
      renderHud({
        storeLabel, index, total, item, quantity, brandHint,
        statusText: 'Sign-in or verification required — complete in this tab, then click Resume in popup',
        statusTone: 'warn',
        showManualControls: true
      });
      return { status: 'auth_required', reason: 'Store sign-in or verification page detected' };
    }

    if (!cards.length) {
      renderHud({
        storeLabel, index, total, item, quantity, brandHint,
        statusText: 'No addable products found — search manually & click ✓ Added — Next → (or Skip)',
        statusTone: 'warn',
        showManualControls: true
      });
      return { status: 'not_found', reason: 'No matching in-stock product cards found on search page' };
    }

    const scored = cards.map(c => ({
      ...c,
      score: window.BAATZ_STORES.scoreProductCandidate(item, brandHint, c)
    })).sort((a, b) => b.score - a.score);

    const best = scored[0];

    if (mode === 'guided') {
      if (best && best.score > 0) highlightCard(best.el, '#f59e0b');
      renderHud({
        storeLabel, index, total, item, quantity, brandHint,
        statusText: 'Guided mode: click Add to Cart on your preferred product, then click ✓ Added — Next →',
        statusTone: 'warn',
        matchedTitle: best ? `${best.title}${best.price ? ' · ' + best.price : ''}` : '',
        showManualControls: true
      });
      return { status: 'needs_review', matchedTitle: best?.title || '', matchedPrice: best?.price || '', reason: 'Guided mode — waiting for your pick' };
    }

    // Semi-auto mode: require a solid confidence score (>= 24) before clicking Add to Cart
    if (!best || best.score < 24) {
      if (best) highlightCard(best.el, '#f59e0b');
      renderHud({
        storeLabel, index, total, item, quantity, brandHint,
        statusText: 'Low match confidence — pick manually & click ✓ Added — Next → (or Skip)',
        statusTone: 'warn',
        matchedTitle: best ? `${best.title}${best.price ? ' · ' + best.price : ''}` : '',
        showManualControls: true
      });
      return {
        status: 'needs_review',
        matchedTitle: best?.title || '',
        matchedPrice: best?.price || '',
        reason: `Low confidence (${best ? best.score : 0}) — paused for your review`
      };
    }

    // Confident match found -> highlight and click Add to Cart
    highlightCard(best.el, '#22c55e');
    await sleep(350);

    try {
      best.addBtn.click();
    } catch (e) {
      renderHud({
        storeLabel, index, total, item, quantity, brandHint,
        statusText: 'Could not click Add button — click it manually then hit ✓ Added — Next →',
        statusTone: 'warn',
        matchedTitle: best.title,
        showManualControls: true
      });
      return { status: 'needs_review', matchedTitle: best.title, matchedPrice: best.price, reason: 'Click failed — manual confirmation needed' };
    }

    renderHud({
      storeLabel, index, total, item, quantity, brandHint,
      statusText: `✓ Added to cart! Moving to next item...`,
      statusTone: 'success',
      matchedTitle: `${best.title}${best.price ? ' · ' + best.price : ''}`
    });

    await sleep(1400);
    return {
      status: 'added',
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
      hud.innerHTML = `
        <div style="font-weight:700;color:#86efac;font-size:13px;margin-bottom:4px;">✓ Baatz Cart Fill Complete!</div>
        <div style="font-size:12px;color:#e7e5e4;margin-bottom:8px;">
          ${escapeHtml(msg.summary || 'Review your cart quantities and checkout whenever ready.')}
        </div>
        <div style="display:flex;gap:6px;">
          ${msg.cartUrl ? `<a href="${escapeHtml(msg.cartUrl)}" style="flex:1;text-align:center;background:#2c6e49;color:#fff;text-decoration:none;border-radius:7px;padding:7px 10px;font-weight:600;font-size:12px;">🛒 Open Cart to Review</a>` : ''}
          <button id="baatz-hud-close" style="background:#292524;color:#d6d3d1;border:1px solid #44403c;border-radius:7px;padding:7px 10px;font-weight:600;cursor:pointer;font-size:12px;">Close</button>
        </div>
      `;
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
