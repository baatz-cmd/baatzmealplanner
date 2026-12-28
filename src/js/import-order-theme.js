    // =========================================================================
    // IMPORT WHOLE FOODS / GROCERY ORDER TO ON-HAND KITCHEN
    // =========================================================================
    let importOrderState = { items: [] };

    function openImportOrderModal(defaultStore = 'Whole Foods') {
      const storeSel = document.getElementById('io-store');
      if (storeSel && defaultStore) storeSel.value = defaultStore;
      const txt = document.getElementById('io-text');
      if (txt && !txt.value.trim()) {
        importOrderState.items = [];
      }
      renderImportOrderPreview();
      document.getElementById('modal-import-order').classList.remove('hidden');
      setTimeout(() => txt?.focus(), 40);
    }

    function handleOrderFileUpload(e) {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        let content = String(reader.result || '');
        const lowerName = (file.name || '').toLowerCase();
        if (lowerName.endsWith('.json')) {
          try {
            const parsed = JSON.parse(content);
            const arr = Array.isArray(parsed) ? parsed : (parsed.items || parsed.order || parsed.shoppingList || []);
            content = arr.map(x => typeof x === 'string' ? x : (x.name || x.item || x.label || x.title || '')).filter(Boolean).join('\n');
          } catch (err) {}
        } else if (lowerName.endsWith('.html') || lowerName.endsWith('.htm')) {
          const doc = new DOMParser().parseFromString(content, 'text/html');
          doc.querySelectorAll('script, style, noscript').forEach(n => n.remove());
          content = (doc.body?.innerText || doc.body?.textContent || '');
        }
        const ta = document.getElementById('io-text');
        if (ta) ta.value = content.trim();
        parseAndPreviewOrderInput();
        showToast(`Loaded "${file.name}" — review matched items below`);
      };
      reader.readAsText(file);
      e.target.value = '';
    }

    function guessInventoryZone(itemName) {
      const s = (itemName || '').toLowerCase();
      if (/\b(frozen|ice cream|waffle|edamame|tater tot|sorbet)\b/.test(s)) return 'Freezer';
      if (/\b(bread|bagel|bun|buns|roll|rolls|tortilla|pita|naan|baguette|challah|croissant|english muffin|brioche)\b/.test(s) && !/crumb/.test(s)) return 'Bread Box';
      const aisle = guessAisle(itemName);
      if (['Produce', 'Meat & Protein', 'Dairy & Eggs'].includes(aisle)) return 'Fridge';
      return 'Pantry';
    }

    function matchOrderItemToCanonical(cleanName) {
      const low = cleanName.toLowerCase().trim();
      const norm = normalizeStapleKey(low);
      const core = cleanIngredientCore(low);

      // 1) Check existing Kitchen Inventory first
      for (const inv of state.inventory || []) {
        const invLow = (inv.name || '').toLowerCase().trim();
        const invNorm = normalizeStapleKey(invLow);
        const invCore = cleanIngredientCore(invLow);
        if (invLow === low || (norm && invNorm === norm) || (core && invCore === core)) {
          return { canonicalName: inv.name, zone: inv.zone, matchedKind: 'inventory', existingInvId: inv.id };
        }
      }
      // 2) Check 20854 Ingredient Catalog
      const cat = lookupCatalogItem(cleanName);
      if (cat && (cat.name || cat.item)) {
        const catName = cat.name || cat.item;
        const invMatch = (state.inventory || []).find(x => normalizeStapleKey(x.name) === normalizeStapleKey(catName));
        return {
          canonicalName: catName,
          zone: invMatch ? invMatch.zone : guessInventoryZone(catName),
          matchedKind: invMatch ? 'inventory' : 'catalog',
          existingInvId: invMatch ? invMatch.id : null
        };
      }
      // 3) Fuzzy core match against Kitchen Inventory & Catalog
      if (core && core.length >= 4) {
        const coreSing = core.replace(/ies$/, 'y').replace(/es$/, '').replace(/s$/, '');
        for (const inv of state.inventory || []) {
          const ic = cleanIngredientCore(inv.name);
          const iSing = ic.replace(/ies$/, 'y').replace(/es$/, '').replace(/s$/, '');
          if (iSing.length >= 4 && (ic === core || iSing === coreSing || (core.includes(iSing) && !/(peanut|almond|apple)\s+butter/.test(core)))) {
            return { canonicalName: inv.name, zone: inv.zone, matchedKind: 'inventory', existingInvId: inv.id };
          }
        }
        for (const c of state.ingredientCatalog || []) {
          const cName = c.name || c.item || '';
          const cc = cleanIngredientCore(cName);
          const cSing = cc.replace(/ies$/, 'y').replace(/es$/, '').replace(/s$/, '');
          if (cSing.length >= 4 && (cc === core || cSing === coreSing || core.includes(cSing) || cc.includes(coreSing))) {
            if ((cSing === 'butter' || coreSing === 'butter') && /(peanut|almond|apple)\s+butter/.test(core + ' ' + cc)) continue;
            if ((cSing === 'milk' || coreSing === 'milk') && /(coconut|almond|oat|soy)\s+milk/.test(core + ' ' + cc)) continue;
            return { canonicalName: cName, zone: guessInventoryZone(cName), matchedKind: 'catalog', existingInvId: null };
          }
        }
      }
      return { canonicalName: cleanName, zone: guessInventoryZone(cleanName), matchedKind: 'new', existingInvId: null };
    }

    function parseGroceryOrderText(rawText) {
      if (!rawText || !rawText.trim()) return [];
      const SKIP_LINE_RE = /^(?:order\s*#|order\s+placed|delivered\b|arriving\b|shipped\b|delivery\b|subtotal\b|estimated\s+tax\b|tax\b|tip\b|driver\s+tip\b|grand\s+total\b|order\s+total\b|total\b|savings\b|prime\s+savings\b|buy\s+it\s+again|view\s+item|view\s+order|track\s+package|sold\s+by\b|whole\s+foods\s+market$|amazon\s+fresh$|giant\s+food$|costco$|qty\s*:?\s*\d*$|quantity\s*:?\s*\d*$|item$|items$|price$|status$|replaced\s+with\b|out\s+of\s+stock|refunded\b|write\s+a\s+product\s+review|get\s+help|return\s+or\s+replace|\$?\d+\.\d{2}$|\d+\s*(?:items?|oz|lb|lbs|ct|pk|pack)$)/i;

      let rawLines = rawText.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      // Support single-line comma-separated lists
      if (rawLines.length === 1 && rawLines[0].includes(',') && rawLines[0].split(',').length >= 2) {
        rawLines = rawLines[0].split(',').map(s => s.trim()).filter(Boolean);
      }

      const parsed = [];
      const seenKeys = new Set();

      for (let line of rawLines) {
        // Handle CSV/TSV rows (take first non-numeric text column)
        if (line.includes('\t')) {
          const cols = line.split('\t').map(c => c.trim()).filter(Boolean);
          line = cols.find(c => /[a-zA-Z]{3,}/.test(c) && !/^(item|name|product|store|aisle)$/i.test(c)) || '';
        } else if (/^"[^"]+",/.test(line)) {
          line = line.split(',')[0].replace(/^"|"$/g, '').trim();
        }
        if (!line || SKIP_LINE_RE.test(line)) continue;
        if (/^https?:\/\//i.test(line)) continue;
        if (/^(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+\d{1,2}/i.test(line)) continue;

        const original = line;
        // Strip leading bullets, checkboxes, qty markers
        let clean = line
          .replace(/^[\[\(]\s*[xX✓✔ ]?\s*[\]\)]\s*/, '')
          .replace(/^[-*•·✓✔☐☑]+\s*/, '')
          .replace(/^(?:qty\.?\s*:?\s*\d+\s*[-x×]?\s*|\d+\s*[x×]\s+)/i, '')
          .replace(/\s*[-–—|]\s*\$\d+(?:\.\d{1,2})?.*$/g, '')
          .replace(/\s*\$\d+(?:\.\d{1,2})?(?:\s*\/\s*[a-z]+)?\s*/gi, ' ')
          .replace(/\b(?:365\s+by\s+whole\s+foods\s+market|whole\s+foods\s+market|365\s+everyday\s+value|kirkland\s+signature|nature'?s\s+promise|vital\s+farms|bell\s*&\s*evans|applegate\s+naturals?|earthbound\s+farm|driscoll'?s|trader\s+joe'?s|simple\s+truth|organic\s+valley|kodiak\s+cakes|fage\s+total)\b/gi, ' ')
          .replace(/,\s*\d+(?:\.\d+)?\s*(?:fl\.?\s*oz|oz|ounce|ounces|lb|lbs|pound|pounds|g|kg|ml|l|ct|count|pk|pack|gal|gallon|qt|quart|pt|pint|each|ea|bunch|bag|box|jar|can|bottle|dozen|doz)\b.*$/i, '')
          .replace(/\b\d+(?:\.\d+)?\s*(?:fl\.?\s*oz|oz|lb|lbs|ct|count|pk|pack|gal|qt|pt)\b/gi, ' ')
          .replace(/\(\s*\)/g, ' ')
          .replace(/\s+,/g, ',')
          .replace(/^[,;:\-–—\s]+|[,;:\-–—\s]+$/g, '')
          .replace(/\s+/g, ' ')
          .trim();

        if (!clean || clean.length < 2 || !/[a-zA-Z]{2,}/.test(clean) || SKIP_LINE_RE.test(clean)) continue;
        // Trim leading "Organic " for cleaner matching while keeping original note
        const displayClean = clean.replace(/^(?:organic|fresh|local|natural)\s+/i, '').trim() || clean;
        const match = matchOrderItemToCanonical(displayClean);
        const dedupeKey = normalizeStapleKey(match.canonicalName) || match.canonicalName.toLowerCase();
        if (seenKeys.has(dedupeKey)) continue;
        seenKeys.add(dedupeKey);

        parsed.push({
          checked: true,
          original,
          name: match.canonicalName,
          zone: match.zone,
          matchedKind: match.matchedKind,
          existingInvId: match.existingInvId
        });
      }
      return parsed;
    }

    function parseAndPreviewOrderInput() {
      const raw = document.getElementById('io-text')?.value || '';
      importOrderState.items = parseGroceryOrderText(raw);
      renderImportOrderPreview();
    }

    function toggleImportOrderItem(idx) {
      if (!importOrderState.items[idx]) return;
      importOrderState.items[idx].checked = !importOrderState.items[idx].checked;
      renderImportOrderPreview();
    }

    function updateImportOrderItemName(idx, val) {
      if (!importOrderState.items[idx]) return;
      const trimmed = (val || '').trim();
      if (!trimmed) return;
      const m = matchOrderItemToCanonical(trimmed);
      importOrderState.items[idx].name = trimmed;
      importOrderState.items[idx].zone = m.zone;
      importOrderState.items[idx].matchedKind = m.matchedKind;
      importOrderState.items[idx].existingInvId = m.existingInvId;
      renderImportOrderPreview();
    }

    function buildSimulatedOnHandSet() {
      const replacePerish = !!document.getElementById('io-replace-perishables')?.checked;
      const simSet = new Set();
      for (const inv of state.inventory || []) {
        if (!inv.onHand) continue;
        if (replacePerish && (inv.zone === 'Fridge' || inv.zone === 'Bread Box')) continue;
        const low = (inv.name || '').trim().toLowerCase();
        if (!low) continue;
        simSet.add(low);
        const norm = normalizeStapleKey(low);
        if (norm) simSet.add(norm);
        const base = low.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
        if (base) simSet.add(base);
      }
      for (const it of importOrderState.items) {
        if (!it.checked || !it.name) continue;
        const low = it.name.trim().toLowerCase();
        simSet.add(low);
        const norm = normalizeStapleKey(low);
        if (norm) simSet.add(norm);
        const base = low.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
        if (base) simSet.add(base);
      }
      return simSet;
    }

    function renderImportOrderPreview() {
      const wrap = document.getElementById('io-preview-wrap');
      const footer = document.getElementById('io-footer-status');
      const saveBtn = document.getElementById('io-save-btn');
      const fillBtn = document.getElementById('io-save-fill-btn');
      if (!wrap) return;

      const items = importOrderState.items || [];
      const selected = items.filter(x => x.checked);
      if (saveBtn) saveBtn.disabled = selected.length === 0;
      if (fillBtn) fillBtn.disabled = selected.length === 0;
      if (saveBtn) saveBtn.classList.toggle('opacity-50', selected.length === 0);
      if (fillBtn) fillBtn.classList.toggle('opacity-50', selected.length === 0);

      if (!items.length) {
        wrap.innerHTML = `<div class="surface-content rounded-lg p-3 text-muted">Tip: Copy &amp; paste your Whole Foods / Amazon order confirmation right into the box above (prices, weights, and &ldquo;365 by Whole Foods Market&rdquo; prefixes are stripped automatically!).</div>`;
        if (footer) footer.textContent = 'Paste or upload your grocery list above to preview matches';
        return;
      }

      // Compute simulated recipe matches with these items on hand
      const simSet = buildSimulatedOnHandSet();
      const mealRecs = state.recipes.filter(r => ['Breakfast', 'Lunch', 'Dinner'].includes(r.mealType));
      const readyRecs = [];
      const closeRecs = [];
      for (const r of mealRecs) {
        const st = getRecipeOnHandStats(r, simSet);
        if (st.missingCount === 0) readyRecs.push(r);
        else if (st.missingCount <= 2) closeRecs.push({ r, st });
      }

      const previewNames = readyRecs.slice(0, 5).map(r => escapeHtml(r.name)).join(' &middot; ');
      const rowsHtml = items.map((it, idx) => {
        const badge = it.matchedKind === 'inventory'
          ? `<span class="badge-accent px-1.5 py-0 rounded text-[10px] shrink-0">&#10003; Kitchen match</span>`
          : (it.matchedKind === 'catalog'
              ? `<span class="badge-wf px-1.5 py-0 rounded text-[10px] shrink-0">&#10003; 20854 catalog</span>`
              : `<span class="badge-pill px-1.5 py-0 rounded text-[10px] shrink-0">+ New (${escapeHtml(it.zone)})</span>`);
        return `
          <div class="surface-content rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2 ${it.checked ? '' : 'opacity-45'}">
            <label class="flex items-center gap-2 cursor-pointer shrink-0">
              <input type="checkbox" ${it.checked ? 'checked' : ''} onchange="toggleImportOrderItem(${idx})" class="rounded cursor-pointer" />
            </label>
            <input type="text" value="${escapeHtml(it.name)}" list="dl-ingredients" onchange="updateImportOrderItemName(${idx}, this.value)" class="input-field rounded px-2 py-0.5 text-xs flex-1 min-w-0 font-medium" title="Original line: ${escapeHtml(it.original)}" />
            ${badge}
          </div>
        `;
      }).join('');

      wrap.innerHTML = `
        <div class="badge-accent rounded-xl p-3 space-y-1">
          <div class="font-semibold text-main">
            &#10003; ${selected.length} item${selected.length === 1 ? '' : 's'} ready to mark On Hand &rarr;
            <span class="text-accent">${readyRecs.length} Bench meals 100% ready</span>
            &amp; <strong>${closeRecs.length}</strong> more needing just 1&ndash;2 items
          </div>
          ${previewNames ? `<div class="text-[11px] text-muted truncate">Ready to cook now: ${previewNames}${readyRecs.length > 5 ? ` +${readyRecs.length - 5} more` : ''}</div>` : ''}
        </div>
        <div class="space-y-1 max-h-56 overflow-y-auto pr-0.5">${rowsHtml}</div>
      `;
      if (footer) footer.textContent = `${selected.length} of ${items.length} parsed items selected`;
    }

    function applyImportedOrder(andAutoFill = false) {
      const selected = (importOrderState.items || []).filter(x => x.checked && (x.name || '').trim());
      if (!selected.length) return showToast('Paste or upload at least 1 grocery item first');

      const store = document.getElementById('io-store')?.value || 'Whole Foods';
      const replacePerish = !!document.getElementById('io-replace-perishables')?.checked;

      if (replacePerish) {
        (state.inventory || []).forEach(inv => {
          if (inv.zone === 'Fridge' || inv.zone === 'Bread Box') inv.onHand = false;
        });
      }

      let updatedCount = 0;
      let addedCount = 0;
      for (const it of selected) {
        const cleanName = it.name.trim();
        const key = normalizeStapleKey(cleanName);
        let existing = it.existingInvId
          ? (state.inventory || []).find(x => x.id === it.existingInvId)
          : (state.inventory || []).find(x => normalizeStapleKey(x.name) === key || x.name.toLowerCase() === cleanName.toLowerCase());
        if (existing) {
          existing.onHand = true;
          if (!existing.brand) existing.brand = `${store} order`;
          updatedCount++;
        } else {
          state.inventory.unshift({
            id: 'inv-ord-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
            name: cleanName,
            zone: it.zone || guessInventoryZone(cleanName),
            brand: `${store} order (${it.original.slice(0, 42)})`,
            store,
            onHand: true
          });
          addedCount++;
        }
      }

      const ta = document.getElementById('io-text');
      if (ta) ta.value = '';
      importOrderState.items = [];
      closeModal('modal-import-order');

      if (andAutoFill) {
        const res = autoFillFromOnHand(true);
        setView('plan');
        const fillMsg = res.total
          ? ` & filled ${res.filledB}B / ${res.filledL}L / ${res.filledD}D from On-Hand${res.missingCount ? ` (⚠ ${res.missingCount} new item${res.missingCount === 1 ? '' : 's'} flagged)` : ' (✓ 0 new items needed!)'}`
          : ' (all meal slots were already filled — clear any slot to auto-fill)';
        showToast(`Loaded ${updatedCount + addedCount} ${store} items${fillMsg}`);
      } else {
        renderAll();
        showToast(`Marked ${updatedCount + addedCount} ${store} items On Hand (${updatedCount} matched, ${addedCount} added)!`);
      }
    }

    // Helpers
    function closeModal(id) {
      if (id === 'modal-recipe-editor') {
        pendingRecipeSlotLink = null;
        pendingEditorSourceMeta = null;
        editorIsPermanentBench = false;
      }
      document.getElementById(id).classList.add('hidden');
    }
    function copyToClipboard(text, msg) {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => showToast(msg)).catch(() => fallbackCopy(text, msg));
      else fallbackCopy(text, msg);
    }
    function fallbackCopy(text, msg) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); showToast(msg); } catch (e) {}
      document.body.removeChild(ta);
    }
    function showToast(message) {
      const c = document.getElementById('toast-container');
      const t = document.createElement('div');
      t.className = 'toast-enter btn-primary px-3.5 py-2 rounded-lg text-xs font-medium shadow-lg pointer-events-auto';
      t.textContent = message;
      c.appendChild(t);
      setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity 0.2s'; setTimeout(() => t.remove(), 220); }, 3200);
    }

    window.addEventListener('resize', () => {
      if (mealCombo.open) positionMealComboPopover();
    });
    window.addEventListener('scroll', e => {
      if (!mealCombo.open) return;
      if (e.target && e.target.closest && e.target.closest('#meal-combo-popover')) return;
      positionMealComboPopover();
    }, true);
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (mealCombo.open) closeMealCombo();
        ['modal-recipe-view', 'modal-recipe-editor', 'modal-share', 'modal-shop-export', 'modal-build-from-items', 'modal-import-order', 'modal-weekly-sales'].forEach(closeModal);
      }
    });

    const THEME_STORAGE_KEY = 'baatz_meal_theme';
    function getActiveTheme() {
      return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    }
    function updateThemeToggleUI() {
      const isDark = getActiveTheme() === 'dark';
      const btn = document.getElementById('btn-theme-toggle');
      const icon = document.getElementById('theme-toggle-icon');
      const label = document.getElementById('theme-toggle-label');
      if (icon) icon.textContent = isDark ? '☀️' : '🌙';
      if (label) label.textContent = isDark ? 'Light' : 'Dark';
      if (btn) {
        btn.title = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';
        btn.setAttribute('aria-label', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
        btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      }
    }
    function applyTheme(theme, persist = true) {
      const next = theme === 'dark' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      if (persist) {
        try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch (e) {}
      }
      updateThemeToggleUI();
    }
    function toggleTheme() {
      const next = getActiveTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      showToast(next === 'dark' ? 'Switched to Dark Mode' : 'Switched to Light Mode');
    }

    updateThemeToggleUI();
    renderAll();
