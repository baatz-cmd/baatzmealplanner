    // =========================================================================
    // MULTI-STORE FAST-SHOP & CART EXPORT (GIANT, FRESH/WF, COSTCO & MORE)
    // =========================================================================
    function openShopExportModal() {
      if (state.storeFilter === 'FRESH_WF') {
        state.exportStore = 'Amazon Fresh';
      } else if (state.storeFilter && state.storeFilter !== 'ALL' && STORE_MAP.has(state.storeFilter)) {
        state.exportStore = state.storeFilter;
      }
      renderShopExportModal();
      document.getElementById('modal-shop-export').classList.remove('hidden');
    }

    function setExportStore(storeId) {
      state.exportStore = storeId;
      saveState();
      renderShopExportModal();
    }

    function getShopExportItems() {
      const week = getCurrentWeekData();
      const checkedMap = week.checked || {};
      const { allItems } = buildShoppingList();
      const storeId = state.exportStore || 'Giant';
      const scopeStoreOnly = document.getElementById('se-scope-store')?.checked;
      const aisleIdx = a => { const i = AISLES.indexOf(a); return i === -1 ? 99 : i; };
      return allItems
        .filter(it => !scopeStoreOnly || it.store === storeId)
        .sort((a, b) => (checkedMap[a.key] ? 1 : 0) - (checkedMap[b.key] ? 1 : 0) || aisleIdx(a.aisle) - aisleIdx(b.aisle) || a.label.localeCompare(b.label));
    }

    function renderShopExportModal() {
      const storeId = state.exportStore || 'Giant';
      const sInfo = getStoreInfo(storeId);
      const week = getCurrentWeekData();
      const checkedMap = week.checked || {};
      const { storeCounts, tripWin } = buildShoppingList();
      const items = getShopExportItems();
      const remaining = items.filter(i => !checkedMap[i.key]);

      document.getElementById('se-store-pills').innerHTML = STORES.map(s => {
        const cnt = storeCounts[s.id] || 0;
        return `<button type="button" onclick="setExportStore('${escJs(s.id)}')" class="px-2.5 py-1 rounded-full font-medium cursor-pointer tabular-nums ${storeId === s.id ? 'pill-active' : 'pill-inactive'}">${escapeHtml(s.label)} (${cnt})</button>`;
      }).join('');

      document.getElementById('se-count-label').textContent = `${remaining.length} left (${items.length} total) · ${tripWin.label} · ${sInfo.label}`;

      const body = document.getElementById('se-queue-body');
      if (!items.length) {
        body.innerHTML = `<div class="text-center py-8 text-muted">No items assigned to ${escapeHtml(sInfo.label)} in ${escapeHtml(tripWin.label)}. Switch to "Send entire unchecked list here" above or run "&#9889; Optimize Stores"!</div>`;
        return;
      }

      body.innerHTML = items.map(it => {
        const isDone = !!checkedMap[it.key];
        const safeKey = encodeURIComponent(it.key);
        const safeLabel = encodeURIComponent(it.label);
        const url = getStoreSearchUrl(it.label, storeId);
        return `
          <div class="surface-content rounded-lg px-3 py-2 flex items-center justify-between gap-2 ${isDone ? 'opacity-50' : ''}">
            <label class="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
              <input type="checkbox" ${isDone ? 'checked' : ''} onchange="toggleCheckItem('${safeKey}'); renderShopExportModal()" class="rounded cursor-pointer" />
              <div class="min-w-0">
                <div class="font-medium truncate ${isDone ? 'line-through text-muted' : 'text-main'}">
                  ${it.qtyText ? `<span class="text-accent font-semibold">${escapeHtml(it.qtyText)}</span> ` : ''}${escapeHtml(it.label)}
                </div>
                <div class="text-xs text-muted truncate">${escapeHtml(it.aisle)}${it.brand ? ' · ' + escapeHtml(it.brand) : ''}</div>
              </div>
            </label>
            <button type="button" onclick="openStoreItemAndMark('${safeKey}', '${safeLabel}')"
                    class="${isDone ? 'btn-secondary' : 'btn-primary'} px-2.5 py-1 rounded-md font-medium cursor-pointer shrink-0">
              ${isDone ? 'Opened ✓' : 'Shop ' + sInfo.short + ' ↗'}
            </button>
          </div>
        `;
      }).join('');
    }

    function openStoreItemAndMark(encodedKey, encodedLabel) {
      const key = decodeURIComponent(encodedKey);
      const label = decodeURIComponent(encodedLabel);
      const storeId = state.exportStore || 'Giant';
      window.open(getStoreSearchUrl(label, storeId), '_blank', 'noopener,noreferrer');
      getCurrentWeekData().checked[key] = true;
      renderAll();
      renderShopExportModal();
    }

    function openNextStoreBatch(batchSize = 5) {
      const storeId = state.exportStore || 'Giant';
      const sInfo = getStoreInfo(storeId);
      const week = getCurrentWeekData();
      const checkedMap = week.checked || {};
      const nextItems = getShopExportItems().filter(i => !checkedMap[i.key]).slice(0, batchSize);
      if (!nextItems.length) return showToast('All items in this queue are already checked off!');
      nextItems.forEach(it => {
        window.open(getStoreSearchUrl(it.label, storeId), '_blank', 'noopener,noreferrer');
        week.checked[it.key] = true;
      });
      renderAll();
      renderShopExportModal();
      showToast(`Opened ${nextItems.length} item${nextItems.length === 1 ? '' : 's'} on ${sInfo.label} (allow popups if blocked)`);
    }

    function copyStoreExportList() {
      const storeId = state.exportStore || 'Giant';
      const sInfo = getStoreInfo(storeId);
      const checkedMap = getCurrentWeekData().checked || {};
      const items = getShopExportItems().filter(i => !checkedMap[i.key]);
      if (!items.length) return showToast('No unchecked items to copy!');
      const lines = [`${sInfo.label} Shopping List (20854) — Week of ${formatWeekRange(getCurrentWeekKey())}`, ''];
      let lastAisle = '';
      for (const it of items) {
        if (it.aisle !== lastAisle) { lines.push(it.aisle.toUpperCase()); lastAisle = it.aisle; }
        lines.push(`• ${it.qtyText ? it.qtyText + ' ' : ''}${it.label}${it.brand ? ' (' + it.brand + ')' : ''}`);
      }
      copyToClipboard(lines.join('\n'), `Copied ${items.length} items for ${sInfo.label}!`);
    }

    function downloadStoreCsv() {
      const storeId = state.exportStore || 'Giant';
      const sInfo = getStoreInfo(storeId);
      const checkedMap = getCurrentWeekData().checked || {};
      const items = getShopExportItems().filter(i => !checkedMap[i.key]);
      if (!items.length) return showToast('No unchecked items to export!');
      const rows = [['Store', 'Aisle', 'Quantity', 'Item', 'Brand Hint', 'Direct Store Link', 'Meal Sources']];
      for (const it of items) {
        rows.push([sInfo.label, it.aisle, it.qtyText || '1', it.label, it.brand || '', getStoreSearchUrl(it.label, storeId), it.sources.join('; ')]);
      }
      const csv = rows.map(r => r.map(v => '"' + String(v || '').replace(/"/g, '""') + '"').join(',')).join('\n');
      triggerDownload(csv, `baatz-${storeId.toLowerCase().replace(/\s+/g, '-')}-${getCurrentWeekKey()}.csv`, 'text/csv;charset=utf-8;');
      showToast(`Downloaded ${sInfo.label} CSV (${items.length} items)`);
    }

    function buildStoreCartJsonPayload() {
      const storeId = state.exportStore || 'Giant';
      const sInfo = getStoreInfo(storeId);
      const checkedMap = getCurrentWeekData().checked || {};
      const { tripWin } = buildShoppingList();
      const items = getShopExportItems().filter(i => !checkedMap[i.key]);
      if (!items.length) return null;
      return {
        storeId,
        store: sInfo.label,
        zip: '20854',
        weekOf: getCurrentWeekKey(),
        tripLabel: tripWin.label,
        itemCount: items.length,
        items: items.map(it => ({
          aisle: it.aisle,
          quantity: it.qtyText || '1',
          item: it.label,
          brandHint: it.brand || '',
          storeId,
          shopUrl: getStoreSearchUrl(it.label, storeId),
          sources: it.sources
        }))
      };
    }

    function downloadStoreJson() {
      const payload = buildStoreCartJsonPayload();
      if (!payload) return showToast('No unchecked items to export!');
      triggerDownload(JSON.stringify(payload, null, 2), `baatz-${payload.storeId.toLowerCase().replace(/\s+/g, '-')}-cart-${payload.weekOf}.json`, 'application/json');
      showToast(`Downloaded ${payload.store} Cart JSON (${payload.itemCount} items)`);
    }

    function copyStoreJson() {
      const payload = buildStoreCartJsonPayload();
      if (!payload) return showToast('No unchecked items to copy!');
      copyToClipboard(JSON.stringify(payload, null, 2), `Copied ${payload.store} Cart JSON (${payload.itemCount} items) — paste into Baatz Cart Filler extension!`);
    }

    function downloadStoreShopSheet() {
      const storeId = state.exportStore || 'Giant';
      const sInfo = getStoreInfo(storeId);
      const checkedMap = getCurrentWeekData().checked || {};
      const items = getShopExportItems().filter(i => !checkedMap[i.key]);
      if (!items.length) return showToast('No unchecked items to export!');
      const rowsHtml = items.map(it => {
        const u = getStoreSearchUrl(it.label, storeId);
        return `<label style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border-bottom:1px solid #e5e2d9;font-size:14px;">
          <span style="display:flex;align-items:center;gap:10px;">
            <input type="checkbox" onclick="this.parentElement.style.opacity=this.checked?0.45:1;this.parentElement.style.textDecoration=this.checked?'line-through':'none';" />
            <span><strong>${escapeHtml(it.qtyText || '')}</strong> ${escapeHtml(it.label)} <small style="color:#6b655c;">(${escapeHtml(it.aisle)})</small></span>
          </span>
          <a href="${u}" target="_blank" rel="noopener noreferrer" style="background:#2c6e49;color:#fff;padding:5px 10px;border-radius:6px;text-decoration:none;font-size:12px;white-space:nowrap;">Shop ${escapeHtml(sInfo.short)} &nearr;</a>
        </label>`;
      }).join('');
      const doc = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(sInfo.label)} Fast-Shop Sheet</title></head><body style="font-family:system-ui,sans-serif;max-width:680px;margin:0 auto;padding:16px;background:#f6f5f0;color:#1c1917;"><h2 style="margin:0 0 4px;">${escapeHtml(sInfo.label)} Fast-Shop Sheet</h2><p style="margin:0 0 14px;color:#6b655c;font-size:13px;">Baatz Family (20854) &middot; Week of ${escapeHtml(formatWeekRange(getCurrentWeekKey()))} &middot; ${items.length} items</p><div style="background:#fff;border:1px solid #e5e2d9;border-radius:10px;overflow:hidden;">${rowsHtml}</div></body></html>`;
      triggerDownload(doc, `baatz-${storeId.toLowerCase().replace(/\s+/g, '-')}-shopsheet-${getCurrentWeekKey()}.html`, 'text/html;charset=utf-8;');
      showToast(`Downloaded clickable ${sInfo.label} Shop Sheet!`);
    }

    function triggerDownload(content, filename, mime) {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename; a.click();
      URL.revokeObjectURL(url);
    }

    // =========================================================================
    // CREATE RECIPE FROM KITCHEN INVENTORY OR SHOPPING LIST
    // =========================================================================
    let builderState = { source: 'inventory', selected: new Map() };

    function openBuildFromItemsModal(source = 'inventory') {
      builderState.source = source;
      document.getElementById('bfi-search').value = '';
      renderBuildFromItemsModal();
      document.getElementById('modal-build-from-items').classList.remove('hidden');
    }

    function setBuilderSource(src) {
      builderState.source = src;
      renderBuildFromItemsModal();
    }

    function clearBuilderSelection() {
      builderState.selected.clear();
      renderBuildFromItemsModal();
    }

    function toggleBuilderItem(encodedKey, encodedName, encodedAisle) {
      const key = decodeURIComponent(encodedKey);
      const name = decodeURIComponent(encodedName);
      const aisle = decodeURIComponent(encodedAisle);
      if (builderState.selected.has(key)) {
        builderState.selected.delete(key);
      } else {
        const cat = lookupCatalogItem(name);
        builderState.selected.set(key, {
          qty: 1,
          unit: cat ? cat.unit : 'cup',
          item: cat ? cat.name : name,
          aisle: cat ? cat.aisle : (aisle || guessAisle(name))
        });
      }
      renderBuildFromItemsModal();
    }

    function renderBuildFromItemsModal() {
      const src = builderState.source || 'inventory';
      document.getElementById('bfi-tab-inventory').className = 'px-3 py-1 rounded-md cursor-pointer ' + (src === 'inventory' ? 'tab-active' : 'tab-inactive');
      document.getElementById('bfi-tab-shopping').className = 'px-3 py-1 rounded-md cursor-pointer ' + (src === 'shopping' ? 'tab-active' : 'tab-inactive');

      const q = (document.getElementById('bfi-search')?.value || '').trim().toLowerCase();
      const body = document.getElementById('bfi-items-body');

      if (src === 'inventory') {
        const onHand = (state.inventory || []).filter(i => i.onHand && (!q || (i.name + ' ' + (i.brand || '') + ' ' + i.zone).toLowerCase().includes(q)));
        const zones = ['Fridge', 'Freezer', 'Bread Box', 'Pantry'];
        let html = '';
        for (const z of zones) {
          const zItems = onHand.filter(i => i.zone === z);
          if (!zItems.length) continue;
          html += `
            <div class="space-y-1.5">
              <div class="text-xs font-semibold uppercase tracking-wide text-muted">${z} (${zItems.length})</div>
              <div class="flex flex-wrap gap-1.5">
                ${zItems.map(i => {
                  const key = 'inv:' + normalizeStapleKey(i.name);
                  const on = builderState.selected.has(key);
                  return `<button type="button" onclick="toggleBuilderItem('${encodeURIComponent(key)}', '${encodeURIComponent(i.name)}', '${encodeURIComponent(guessAisle(i.name))}')"
                    class="px-2.5 py-1 rounded-full cursor-pointer font-medium ${on ? 'pill-active' : 'pill-inactive'}" title="${escapeHtml(i.brand || '')}">
                    ${on ? '✓ ' : '+ '}${escapeHtml(i.name)}
                  </button>`;
                }).join('')}
              </div>
            </div>
          `;
        }
        body.innerHTML = html || `<div class="text-center py-8 text-muted">No on-hand kitchen items match "${escapeHtml(q)}".</div>`;
      } else {
        const { allItems } = buildShoppingList();
        const filtered = allItems.filter(it => !q || (it.label + ' ' + it.aisle).toLowerCase().includes(q));
        if (!filtered.length) {
          body.innerHTML = `<div class="text-center py-8 text-muted">No shopping list items available. Plan meals or uncheck "Hide on-hand" first!</div>`;
        } else {
          const byAisle = new Map();
          filtered.forEach(it => {
            if (!byAisle.has(it.aisle)) byAisle.set(it.aisle, []);
            byAisle.get(it.aisle).push(it);
          });
          let html = '';
          for (const [aisle, list] of byAisle.entries()) {
            html += `
              <div class="space-y-1.5">
                <div class="text-xs font-semibold uppercase tracking-wide text-muted">${escapeHtml(aisle)} (${list.length})</div>
                <div class="flex flex-wrap gap-1.5">
                  ${list.map(it => {
                    const key = 'sl:' + it.normKey;
                    const on = builderState.selected.has(key);
                    return `<button type="button" onclick="toggleBuilderItem('${encodeURIComponent(key)}', '${encodeURIComponent(it.label)}', '${encodeURIComponent(it.aisle)}')"
                      class="px-2.5 py-1 rounded-full cursor-pointer font-medium ${on ? 'pill-active' : 'pill-inactive'}">
                      ${on ? '✓ ' : '+ '}${escapeHtml(it.label)}
                    </button>`;
                  }).join('')}
                </div>
              </div>
            `;
          }
          body.innerHTML = html;
        }
      }

      const selArr = Array.from(builderState.selected.values());
      const sumEl = document.getElementById('bfi-summary');
      if (!selArr.length) {
        sumEl.textContent = 'Tap ingredients above to combine them into a new recipe';
      } else {
        const calc = calculateRecipeFromIngredients(selArr, 4);
        sumEl.innerHTML = `<span class="font-semibold text-main">${selArr.length} selected</span> &rarr; Est. (4 serv): <span class="text-accent font-semibold">${formatMoney(calc.costPerServing)}/serv</span> &middot; ${calc.nutrition.calories} cal · ${calc.nutrition.protein}g P`;
      }
    }

    function launchEditorFromBuilder() {
      const selArr = Array.from(builderState.selected.values());
      if (!selArr.length) return showToast('Select at least 1 ingredient first');
      closeModal('modal-build-from-items');
      openRecipeEditor(null, true, selArr);
      builderState.selected.clear();
      showToast(`Loaded ${selArr.length} ingredients into Recipe Editor with live 20854 auto-calc!`);
    }

    // =========================================================================
    // WEEKLY SALES MODAL, MULTI-STORE OPTIMIZER & ALEX'S GOOGLE DOC STORE-WALK LIST
    // =========================================================================
    let weeklySalesStoreFilter = 'ALL';

    function toggleOptimizerStore(storeId) {
      if (!STORE_MAP.has(storeId)) return;
      const current = new Set(getEnabledOptimizerStores());
      if (current.has(storeId)) {
        if (current.size <= 1) {
          showToast('Keep at least 1 store enabled for the optimizer.');
          return;
        }
        current.delete(storeId);
      } else {
        current.add(storeId);
      }
      state.enabledOptimizerStores = STORES.map(s => s.id).filter(id => current.has(id));
      state.includeCostco = current.has('Costco');
      saveState();
      renderAll();
      const wsModal = document.getElementById('modal-weekly-sales');
      if (wsModal && !wsModal.classList.contains('hidden')) renderWeeklySalesModal();
      const sInfo = getStoreInfo(storeId);
      showToast(`${current.has(storeId) ? 'Included' : 'Excluded'} ${sInfo.label} (${state.enabledOptimizerStores.length} active store${state.enabledOptimizerStores.length === 1 ? '' : 's'})`);
    }

    function toggleGiantOnlyIfNeeded(checked) {
      state.giantOnlyIfNeeded = !!checked;
      if (state.giantOnlyIfNeeded) state.keepFreshAtGiant = false;
      saveState();
      renderAll();
      const wsModal = document.getElementById('modal-weekly-sales');
      if (wsModal && !wsModal.classList.contains('hidden')) renderWeeklySalesModal();
      showToast(state.giantOnlyIfNeeded
        ? 'Giant set to "If Needed" — only pulls ≥20% ad deals'
        : 'Giant now competes equally with your other enabled stores');
    }

    function optimizeShoppingStores(closeAfter = false) {
      const { allItems } = buildShoppingList();
      if (!state.storeOverrides) state.storeOverrides = {};
      let moved = 0;
      for (const it of allItems) {
        const best = it.eval3?.bestStore;
        if (best) {
          if (it.store !== best) moved++;
          state.storeOverrides[it.normKey] = best;
        }
      }
      saveState();
      renderAll();
      if (closeAfter) closeModal('modal-weekly-sales');
      else if (!document.getElementById('modal-weekly-sales').classList.contains('hidden')) renderWeeklySalesModal();
      const { optimizerStats, storeCounts, tripWin } = buildShoppingList();
      const parts = STORES
        .filter(s => (storeCounts[s.id] || 0) > 0)
        .map(s => `${s.short}${s.modeTag ? ' ' + s.modeTag : ''} (${storeCounts[s.id]})`);
      showToast(`Optimized (${tripWin.label})! ${parts.join(' · ')} — est. ~${formatMoneyShort(optimizerStats.activeSavings)} saved!`);
    }

    function rollCostcoIntoOtherStores() {
      const remainingStores = getEnabledOptimizerStores().filter(id => id !== 'Costco');
      state.enabledOptimizerStores = remainingStores.length ? remainingStores : ['Wegmans'];
      state.includeCostco = false;
      const { allItems } = buildShoppingList();
      if (!state.storeOverrides) state.storeOverrides = {};
      let moved = 0;
      for (const it of allItems) {
        if (it.store === 'Costco') {
          state.storeOverrides[it.normKey] = it.eval3?.bestStore || state.enabledOptimizerStores[0] || 'Wegmans';
          moved++;
        }
      }
      saveState();
      renderAll();
      if (!document.getElementById('modal-weekly-sales').classList.contains('hidden')) renderWeeklySalesModal();
      showToast(`Skipped Costco Delivery this week — rolled ${moved} item${moved === 1 ? '' : 's'} into your other enabled stores`);
    }

    function rollGiantIntoOtherStores() {
      const remainingStores = getEnabledOptimizerStores().filter(id => id !== 'Giant');
      if (!remainingStores.length) {
        showToast('Enable at least one other store before skipping Giant.');
        return;
      }
      state.enabledOptimizerStores = remainingStores;
      const { allItems } = buildShoppingList();
      if (!state.storeOverrides) state.storeOverrides = {};
      let moved = 0;
      for (const it of allItems) {
        if (it.store === 'Giant') {
          state.storeOverrides[it.normKey] = it.eval3?.bestStore || remainingStores[0];
          moved++;
        }
      }
      saveState();
      renderAll();
      if (!document.getElementById('modal-weekly-sales').classList.contains('hidden')) renderWeeklySalesModal();
      showToast(`Skipped Giant this week — rolled ${moved} item${moved === 1 ? '' : 's'} into Amazon Grocery Delivery, Costco Delivery & Wegmans Pickup`);
    }

    function openWeeklySalesModal() {
      renderWeeklySalesModal();
      document.getElementById('modal-weekly-sales').classList.remove('hidden');
    }

    function setWeeklySalesTab(tab) {
      weeklySalesStoreFilter = tab;
      renderWeeklySalesModal();
    }

    function toggleOptimizerOption(key) {
      if (key === 'giantOnlyIfNeeded') {
        const el = document.getElementById('opt-giant-only-needed');
        if (el) {
          state.giantOnlyIfNeeded = el.checked;
          if (state.giantOnlyIfNeeded) state.keepFreshAtGiant = false;
        }
      }
      if (key === 'keepFreshAtGiant') {
        const el = document.getElementById('opt-keep-fresh-giant');
        if (el) {
          state.keepFreshAtGiant = el.checked;
          if (state.keepFreshAtGiant) state.giantOnlyIfNeeded = false;
        }
      }
      saveState();
      renderAll();
      renderWeeklySalesModal();
    }

    function toggleWeeklySale(id) {
      const s = (state.weeklySales || []).find(x => x.id === id);
      if (!s) return;
      s.active = !s.active;
      saveState();
      renderAll();
      renderWeeklySalesModal();
    }

    function deleteWeeklySale(id) {
      state.weeklySales = (state.weeklySales || []).filter(x => x.id !== id);
      saveState();
      renderAll();
      renderWeeklySalesModal();
    }

    function addWeeklySale(e) {
      e.preventDefault();
      const store = document.getElementById('ws-new-store').value;
      const item = document.getElementById('ws-new-item').value.trim();
      const salePrice = parseFloat(document.getElementById('ws-new-price').value);
      const unit = (document.getElementById('ws-new-unit').value || 'ea').trim();
      const note = (document.getElementById('ws-new-note').value || 'Weekly Sale').trim();
      if (!item || isNaN(salePrice) || salePrice <= 0) return;
      const cat = lookupCatalogItem(item);
      const reg = cat && cat.pricePerUnit > salePrice ? cat.pricePerUnit : Math.round(salePrice * 1.35 * 100) / 100;
      if (!Array.isArray(state.weeklySales)) state.weeklySales = [];
      state.weeklySales.unshift({
        id: 'ws-u-' + Date.now(),
        store,
        item: item.toLowerCase(),
        aliases: [],
        salePrice,
        regularPrice: reg,
        unit,
        validThru: 'This Week',
        note,
        active: true
      });
      document.getElementById('ws-new-item').value = '';
      document.getElementById('ws-new-price').value = '';
      document.getElementById('ws-new-note').value = '';
      saveState();
      renderAll();
      renderWeeklySalesModal();
      showToast(`Added ${getStoreInfo(store).label} deal: ${item} (${formatMoney(salePrice)}/${unit})`);
    }

    function toggleWeeklySalesImportBox() {
      document.getElementById('ws-import-box').classList.toggle('hidden');
    }

    function resetDefaultWeeklySales() {
      state.weeklySales = JSON.parse(JSON.stringify(DEFAULT_WEEKLY_SALES));
      saveState();
      renderAll();
      renderWeeklySalesModal();
      showToast('Restored all-store Potomac 20854 deals!');
    }

    function importWeeklySalesJson() {
      const raw = document.getElementById('ws-import-json').value.trim();
      if (!raw) return showToast('Paste a JSON array of deals first');
      try {
        const arr = JSON.parse(raw);
        if (!Array.isArray(arr) || !arr.length) throw new Error('Expected array');
        const normalized = arr.map((d, idx) => ({
          id: d.id || ('ws-imp-' + Date.now() + '-' + idx),
          store: STORE_MAP.has(d.store) ? d.store : 'Giant',
          item: String(d.item || '').trim().toLowerCase(),
          aliases: Array.isArray(d.aliases) ? d.aliases : [],
          salePrice: parseFloat(d.salePrice) || 1.99,
          regularPrice: parseFloat(d.regularPrice) || ((parseFloat(d.salePrice) || 1.99) * 1.35),
          unit: d.unit || 'ea',
          validThru: d.validThru || 'This Week',
          note: d.note || 'Imported Weekly Ad',
          active: d.active !== false
        })).filter(d => d.item);
        if (!normalized.length) throw new Error('No valid deals');
        state.weeklySales = normalized;
        document.getElementById('ws-import-json').value = '';
        document.getElementById('ws-import-box').classList.add('hidden');
        saveState();
        renderAll();
        renderWeeklySalesModal();
        showToast(`Loaded ${normalized.length} weekly deals!`);
      } catch (err) {
        showToast('Invalid deals JSON format');
      }
    }

    function renderWeeklySalesModal() {
      const giantOnlyEl = document.getElementById('opt-giant-only-needed');
      if (giantOnlyEl) giantOnlyEl.checked = state.giantOnlyIfNeeded !== false;
      const keepFreshEl = document.getElementById('opt-keep-fresh-giant');
      if (keepFreshEl) keepFreshEl.checked = state.keepFreshAtGiant === true;

      const enabledSet = new Set(getEnabledOptimizerStores());
      const wsStoresEl = document.getElementById('ws-enabled-stores');
      if (wsStoresEl) {
        wsStoresEl.innerHTML = `<span class="text-muted font-medium">Active stores:</span>` + STORES.map(s => {
          const on = enabledSet.has(s.id);
          const tag = s.modeTag ? ` · ${s.modeTag}` : '';
          return `<button type="button" onclick="toggleOptimizerStore('${escJs(s.id)}')" class="px-2 py-0.5 rounded-full font-medium cursor-pointer transition-opacity ${on ? s.badgeClass : 'pill-inactive opacity-50 line-through'}">${on ? '&#10003; ' : ''}${escapeHtml(s.short)}${on && s.modeTag ? `<span class="opacity-75 font-normal">${escapeHtml(tag)}</span>` : ''}</button>`;
        }).join('');
      }

      const { allItems, optimizerStats, tripWin } = buildShoppingList();
      // Build dynamic preview split across active stores
      const bestCounts = {};
      STORES.forEach(s => { bestCounts[s.id] = 0; });
      let previewCostcoSub = 0;
      const matchedSaleIds = new Set();
      for (const it of allItems) {
        const bs = it.eval3?.bestStore || 'Wegmans';
        bestCounts[bs] = (bestCounts[bs] || 0) + 1;
        if (bs === 'Costco') previewCostcoSub += it.eval3.bestCost;
        (it.eval3?.allSales || []).forEach(s => matchedSaleIds.add(s.id));
      }

      const previewBadges = STORES
        .filter(s => (bestCounts[s.id] || 0) > 0)
        .map(s => {
          const extra = s.id === 'Costco' && previewCostcoSub > 0 ? ` (~${formatMoneyShort(previewCostcoSub)})` : '';
          const modeTxt = s.modeTag ? ` ${s.modeTag}` : '';
          return `<span class="${s.badgeClass} px-2 py-0.5 rounded font-medium">${escapeHtml(s.short)}${escapeHtml(modeTxt)}: ${bestCounts[s.id]}${extra}</span>`;
        }).join('');

      document.getElementById('ws-preview-banner').innerHTML = `
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="font-semibold text-main">Optimal Split (${escapeHtml(tripWin.label)} · ${enabledSet.size} stores):</span>
          ${previewBadges || '<span class="text-muted">No items on list yet</span>'}
        </div>
        <div class="font-semibold text-accent tabular-nums">Est. Savings vs All-Giant: ~${formatMoneyShort(optimizerStats.potentialSavings)}</div>
      `;

      const sales = state.weeklySales || [];
      const tabs = [
        { id: 'ALL', label: `All Deals (${sales.length})` },
        { id: 'ON_LIST', label: `★ On Your List (${matchedSaleIds.size})` }
      ];
      STORES.forEach(s => {
        const cnt = sales.filter(x => x.store === s.id).length;
        tabs.push({ id: s.id, label: `${s.short} (${cnt})` });
      });
      document.getElementById('ws-store-tabs').innerHTML = tabs.map(t => `
        <button type="button" onclick="setWeeklySalesTab('${escJs(t.id)}')" class="px-2.5 py-1 rounded-full font-medium cursor-pointer ${weeklySalesStoreFilter === t.id ? 'pill-active' : 'pill-inactive'}">${escapeHtml(t.label)}</button>
      `).join('');

      const filtered = sales.filter(s => {
        if (weeklySalesStoreFilter === 'ALL') return true;
        if (weeklySalesStoreFilter === 'ON_LIST') return matchedSaleIds.has(s.id);
        if (weeklySalesStoreFilter === 'FRESH_WF') return s.store === 'Whole Foods' || s.store === 'Amazon Fresh';
        return s.store === weeklySalesStoreFilter;
      }).sort((a, b) => (matchedSaleIds.has(b.id) ? 1 : 0) - (matchedSaleIds.has(a.id) ? 1 : 0));

      const body = document.getElementById('ws-deals-body');
      if (!filtered.length) {
        body.innerHTML = `<div class="text-center py-8 text-muted">No deals in this filter. Add a deal below or paste a Weekly Deals JSON pack!</div>`;
        return;
      }

      body.innerHTML = filtered.map(s => {
        const sInfo = getStoreInfo(s.store);
        const onList = matchedSaleIds.has(s.id);
        const pctOff = s.regularPrice > s.salePrice ? Math.round(((s.regularPrice - s.salePrice) / s.regularPrice) * 100) : 0;
        return `
          <div class="surface-content rounded-lg px-3 py-2 flex items-center justify-between gap-2 ${s.active ? '' : 'opacity-45'}">
            <label class="flex items-start gap-2 cursor-pointer flex-1 min-w-0">
              <input type="checkbox" ${s.active ? 'checked' : ''} onchange="toggleWeeklySale('${s.id}')" class="mt-0.5 rounded cursor-pointer" />
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-1.5 py-0 rounded font-medium text-[11px] ${sInfo.badgeClass}">${escapeHtml(sInfo.short)}</span>
                  <span class="font-semibold text-main capitalize">${escapeHtml(s.item)}</span>
                  <span class="badge-sale px-1.5 py-0 rounded font-semibold tabular-nums">${formatMoney(s.salePrice)}/${escapeHtml(s.unit || 'ea')}</span>
                  ${pctOff >= 10 ? `<span class="text-accent font-medium tabular-nums">-${pctOff}%</span>` : ''}
                  ${onList ? `<span class="badge-accent px-1.5 py-0 rounded font-medium text-[10px]">★ On Your List</span>` : ''}
                </div>
                <div class="text-[11px] text-muted mt-0.5">${escapeHtml(s.note || '')}${s.validThru ? ' · Thru ' + escapeHtml(s.validThru) : ''}${s.regularPrice ? ' · Reg ~' + formatMoney(s.regularPrice) : ''}</div>
              </div>
            </label>
            <button type="button" onclick="deleteWeeklySale('${s.id}')" class="text-muted hover:text-error px-1 cursor-pointer" title="Remove deal">&times;</button>
          </div>
        `;
      }).join('');
    }

    function copyAlexGiantDocList(useModalStore = false) {
      const week = getCurrentWeekData();
      const checkedMap = week.checked || {};
      const { allItems, tripWin } = buildShoppingList();
      const targetStore = useModalStore ? (state.exportStore || 'Giant') : (state.storeFilter === 'ALL' ? 'Giant' : state.storeFilter);
      const items = allItems.filter(it => {
        if (checkedMap[it.key]) return false;
        if (targetStore === 'ALL') return true;
        if (targetStore === 'FRESH_WF') return it.store === 'Amazon Fresh' || it.store === 'Whole Foods';
        return it.store === targetStore;
      });
      const fallbackAll = items.length ? items : allItems.filter(it => !checkedMap[it.key]);
      if (!fallbackAll.length) return showToast('No unchecked items to copy!');

      const storeHeading = targetStore === 'FRESH_WF' ? 'Amazon Fresh / Whole Foods Delivery'
        : targetStore === 'ALL' ? 'All Stores'
        : getStoreInfo(targetStore).label + (targetStore === 'Giant' ? ' (Alex In-Person Walk Order)' : '');

      const byAisle = new Map();
      for (const a of AISLES) byAisle.set(a, []);
      for (const it of fallbackAll) {
        if (!byAisle.has(it.aisle)) byAisle.set(it.aisle, []);
        byAisle.get(it.aisle).push(it);
      }

      const lines = [
        `BAATZ FAMILY SHOPPING LIST — ${storeHeading}`,
        `${tripWin.label} · Week of ${formatWeekRange(getCurrentWeekKey())} · ${fallbackAll.length} items`,
        ''
      ];
      for (const [aisle, list] of byAisle.entries()) {
        if (!list.length) continue;
        list.sort((a, b) => a.label.localeCompare(b.label));
        lines.push(`=== ${aisle.toUpperCase()} ===`);
        for (const it of list) {
          const qty = it.qtyText ? `${it.qtyText} ` : '';
          const saleTxt = it.activeSale ? ` [SALE ${formatMoney(it.activeSale.salePrice)}/${it.activeSale.unit || 'ea'}]` : '';
          const mealHint = it.sources && it.sources.length ? ` — ${it.sources[0].split(':')[0]}` : '';
          lines.push(`☐ ${qty}${it.label}${saleTxt}${mealHint}`);
        }
        lines.push('');
      }
      copyToClipboard(lines.join('\n').trim(), `Copied ${fallbackAll.length} items (${tripWin.label}) in store-walk order for Google Docs!`);
    }

    // Share & Sync
    function openShareModal() { document.getElementById('import-code-input').value = ''; document.getElementById('modal-share').classList.remove('hidden'); }
    function copyShareCode() { copyToClipboard(encodeStateToCode(state), 'Copied sync code for Alexandra!'); }
    function copyShareLink() {
      const code = encodeStateToCode(state);
      const url = `${window.location.href.split('#')[0]}#plan=${code}`;
      try { history.replaceState(null, '', `#plan=${code}`); } catch (e) {}
      copyToClipboard(url, 'Copied shareable link!');
    }
    function importShareCode() {
      const raw = document.getElementById('import-code-input').value.trim();
      if (!raw) return showToast('Paste a sync code first');
      try { state = migrateState(decodeCodeToState(raw)); closeModal('modal-share'); renderAll(); showToast('Loaded shared plan!'); }
      catch (e) { showToast('Invalid sync code'); }
    }
    function exportJsonFile() {
      triggerDownload(JSON.stringify(state, null, 2), `baatz-meal-plan-${getCurrentWeekKey()}.json`, 'application/json');
      showToast('Downloaded .json plan');
    }
    function importJsonFile(e) {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try { state = migrateState(JSON.parse(r.result)); closeModal('modal-share'); renderAll(); showToast(`Loaded "${f.name}"`); }
        catch (err) { showToast('Could not read JSON file'); }
      };
      r.readAsText(f); e.target.value = '';
    }

