    function renderShoppingList(summary) {
      const sum = summary || computeWeeklySummary();
      const week = getCurrentWeekData();
      const { grouped, allItems, totalItems, totalAllStores, storeCounts, freshWfCount, hiddenOnHandCount, optimizerStats, tripWin } = buildShoppingList();
      const checkedMap = week.checked || {};
      const searchQ = (document.getElementById('shopping-search')?.value || '').trim().toLowerCase();

      // Keep Chrome Extension live bridge updated with unchecked items for active shopping days
      const bridgeEl = document.getElementById('baatz-cart-bridge');
      if (bridgeEl) {
        const storesPayload = { 'Amazon Fresh': [], 'Costco': [], 'Wegmans': [], 'Giant': [] };
        for (const it of allItems) {
          if (checkedMap[it.key]) continue;
          if (!storesPayload[it.store]) continue;
          storesPayload[it.store].push({
            aisle: it.aisle,
            quantity: it.qtyText || '1',
            item: it.label,
            brandHint: it.brand || '',
            storeId: it.store
          });
        }
        bridgeEl.textContent = JSON.stringify({
          weekOf: getCurrentWeekKey(),
          tripLabel: tripWin.label,
          zip: '20854',
          stores: storesPayload
        });
      }

      // Header sales badge + Optimizer status pill
      const salesBadge = document.getElementById('header-sales-badge');
      if (salesBadge) salesBadge.textContent = optimizerStats.saleMatchCount > 0 ? `${optimizerStats.saleMatchCount} on list` : String((state.weeklySales || []).filter(s => s.active).length);

      const enabledStores = getEnabledOptimizerStores();
      const enabledSet = new Set(enabledStores);
      const optPill = document.getElementById('optimizer-status-pill');
      if (optPill) {
        if (optimizerStats.activeSavings >= 2) {
          optPill.innerHTML = `<span class="text-accent font-semibold">Saving ~${formatMoneyShort(optimizerStats.activeSavings)}</span>${optimizerStats.potentialSavings - optimizerStats.activeSavings >= 3 ? ` · +${formatMoneyShort(optimizerStats.potentialSavings - optimizerStats.activeSavings)} more avail` : ' (optimized)'}`;
        } else if (optimizerStats.potentialSavings >= 2) {
          optPill.innerHTML = `<span>Can save <strong class="text-accent">~${formatMoneyShort(optimizerStats.potentialSavings)}</strong> across ${enabledStores.length} store${enabledStores.length === 1 ? '' : 's'}</span>`;
        } else {
          optPill.textContent = `${optimizerStats.saleMatchCount} weekly deal${optimizerStats.saleMatchCount === 1 ? '' : 's'} matched`;
        }
      }

      // Per-Store Optimizer Toggle Pills with Delivery / Pickup / If Needed tags
      const optStoresEl = document.getElementById('shop-optimizer-stores');
      if (optStoresEl) {
        const giantOnlyOn = state.giantOnlyIfNeeded !== false;
        optStoresEl.innerHTML = `<span class="text-[11px] text-muted font-medium mr-0.5">Optimize using:</span>` + STORES.map(s => {
          const on = enabledSet.has(s.id);
          const tag = s.modeTag ? ` · ${s.modeTag}` : '';
          return `<button type="button" onclick="toggleOptimizerStore('${escJs(s.id)}')" class="text-[11px] px-2 py-0.5 rounded-full font-medium cursor-pointer transition-opacity ${on ? s.badgeClass : 'pill-inactive opacity-50 line-through'}" title="${escapeHtml(s.label)} — ${on ? 'included in optimizer (click to exclude)' : 'excluded (click to include)'}">${on ? '&#10003; ' : ''}${escapeHtml(s.short)}${on && s.modeTag ? `<span class="opacity-75 font-normal">${escapeHtml(tag)}</span>` : ''}</button>`;
        }).join('') + `
          <label class="ml-auto inline-flex items-center gap-1.5 text-[11px] text-muted cursor-pointer select-none pl-1" title="Only sends an item to Giant #106 when a Giant ad deal beats Amazon Grocery Delivery, Costco Delivery &amp; Wegmans Pickup by 20%+">
            <input type="checkbox" ${giantOnlyOn ? 'checked' : ''} onchange="toggleGiantOnlyIfNeeded(this.checked)" class="rounded cursor-pointer" />
            <span>Giant only if needed (&ge;20% deal)</span>
          </label>
        `;
      }

      // Partial-Week Day Toggles (Mon..Sun) + Include Staples Checkbox
      const activeDaySet = new Set(tripWin.days);
      const weekKey = getCurrentWeekKey();
      const todayISO = getTodayISO();
      const todayIdx = DAYS.findIndex((_, idx) => getDayISO(weekKey, idx) === todayISO);
      const daysBar = document.getElementById('shop-days-bar');
      if (daysBar) {
        daysBar.innerHTML = `<span class="text-[11px] text-muted font-medium mr-0.5">Shop days:</span>` + DAYS.map((d, idx) => {
          const on = activeDaySet.has(d);
          const isToday = idx === todayIdx;
          return `<button type="button" onclick="toggleShopDay('${d}')" class="px-2 py-0.5 rounded-md font-medium cursor-pointer text-[11px] transition-opacity ${on ? 'tab-active' : 'pill-inactive opacity-45 line-through'}" title="${DAY_NAMES[d]} (${getDateForDay(weekKey, idx)})${isToday ? ' · Today' : ''} — click to ${on ? 'exclude from' : 'include in'} shopping list">${d}${isToday ? '&#8226;' : ''}</button>`;
        }).join('') + `
          <label class="inline-flex items-center gap-1 text-[11px] text-muted cursor-pointer select-none ml-1.5 pl-1.5 border-l border-theme" title="Include Weekly Household Fruit &amp; Snack Staples, Baking Prep, and Manual Extras in this shopping trip">
            <input type="checkbox" ${tripWin.includeStaples ? 'checked' : ''} onchange="toggleShopIncludeStaples(this.checked)" class="rounded cursor-pointer" />
            <span>Staples &amp; baking</span>
          </label>
        `;
      }

      // Quick Partial-Week Presets (Full Week / From Today / From Tomorrow / Mon-Wed / Thu-Sun)
      const twBar = document.getElementById('trip-window-bar');
      if (twBar) {
        const curKey = tripWin.days.join(',');
        const fromTodayDays = DAYS.slice(todayIdx >= 0 ? todayIdx : 0).join(',');
        const fromTmrwDays = (todayIdx >= 0 && todayIdx < DAYS.length - 1 ? DAYS.slice(todayIdx + 1) : todayIdx === DAYS.length - 1 ? ['Sun'] : DAYS.slice(1)).join(',');
        const presets = [
          { id: 'ALL', label: 'All 7d', match: tripWin.days.length === 7 },
          ...(todayIdx > 0 ? [{ id: 'FROM_TODAY', label: `From ${DAYS[todayIdx]}`, match: curKey === fromTodayDays }] : []),
          ...(todayIdx >= 0 && todayIdx < DAYS.length - 1 ? [{ id: 'FROM_TOMORROW', label: `From ${DAYS[todayIdx + 1]}`, match: curKey === fromTmrwDays }] : []),
          { id: 'TRIP1', label: 'Mon–Wed', match: curKey === 'Mon,Tue,Wed' },
          { id: 'TRIP2', label: 'Thu–Sun', match: curKey === 'Thu,Fri,Sat,Sun' }
        ];
        twBar.innerHTML = `<span class="text-[11px] text-muted mr-0.5">Quick:</span>` + presets.map(p => `
          <button type="button" onclick="setShopDaysPreset('${p.id}')" class="px-2 py-0.5 rounded-md font-medium cursor-pointer shrink-0 text-[11px] ${p.match ? 'pill-active' : 'pill-inactive'}">${escapeHtml(p.label)}</button>
        `).join('');
      }

      // All-Store Filter Pills (All + all 7 Potomac 20854 stores with fulfillment tooltips)
      const sf = state.storeFilter || 'ALL';
      const pills = [{ id: 'ALL', label: `All (${totalAllStores})`, title: 'All stores' }];
      STORES.forEach(s => {
        pills.push({ id: s.id, label: `${s.short} (${storeCounts[s.id] || 0})`, title: s.label });
      });
      if (sf === 'FRESH_WF') {
        pills.push({ id: 'FRESH_WF', label: `Amazon/WF (${freshWfCount})`, title: 'Amazon Grocery & Whole Foods' });
      }
      document.getElementById('store-filter-bar').innerHTML = pills.map(b => `
        <button type="button" onclick="setStoreFilter('${escJs(b.id)}')" title="${escapeHtml(b.title)}" class="px-2.5 py-1 rounded-full font-medium cursor-pointer tabular-nums shrink-0 ${sf === b.id ? 'pill-active' : 'pill-inactive'}">${escapeHtml(b.label)}</button>
      `).join('');

      // Costco Delivery Efficiency Hint Bar
      const cBar = document.getElementById('costco-hint-bar');
      if (cBar) {
        if (optimizerStats.costcoCount > 0) {
          cBar.classList.remove('hidden');
          const hitsMin = optimizerStats.costcoSubtotal >= 35;
          cBar.className = 'no-print px-3.5 py-1.5 border-b border-card text-[11px] flex flex-wrap items-center justify-between gap-1.5 ' + (hitsMin ? 'badge-costco' : 'badge-warning');
          cBar.innerHTML = hitsMin
            ? `<span>&#10003; <strong>Costco Delivery:</strong> ${optimizerStats.costcoCount} items (~${formatMoneyShort(optimizerStats.costcoSubtotal)}) hits $35 min &middot; saves ~${formatMoneyShort(optimizerStats.costcoSavings)}</span>`
            : `<span><strong>Costco Delivery only ~${formatMoneyShort(optimizerStats.costcoSubtotal)}</strong> (&lt;$35 min for Same-Day)</span><button type="button" onclick="rollCostcoIntoOtherStores()" class="underline font-semibold cursor-pointer">Skip Costco this week &rarr;</button>`;
        } else {
          cBar.classList.add('hidden');
        }
      }

      // Giant (If Needed) Hint Bar
      const gBar = document.getElementById('giant-hint-bar');
      if (gBar) {
        const hasOtherEnabled = enabledStores.some(id => id !== 'Giant');
        if (optimizerStats.giantCount > 0 && state.giantOnlyIfNeeded !== false && hasOtherEnabled) {
          gBar.classList.remove('hidden');
          gBar.className = 'no-print px-3.5 py-1.5 border-b border-card text-[11px] flex flex-wrap items-center justify-between gap-1.5 badge-giant';
          gBar.innerHTML = `<span>&#128722; <strong>Giant #106 (If Needed):</strong> ${optimizerStats.giantCount} item${optimizerStats.giantCount === 1 ? '' : 's'} (~${formatMoneyShort(optimizerStats.giantSubtotal)})${optimizerStats.giantDealSavings >= 1 ? ' · saves ~' + formatMoneyShort(optimizerStats.giantDealSavings) + ' on Giant ad deals' : ''}</span><button type="button" onclick="rollGiantIntoOtherStores()" class="underline font-semibold cursor-pointer">Skip Giant this week &rarr;</button>`;
        } else {
          gBar.classList.add('hidden');
        }
      }

      let checkedCount = 0;
      for (const list of grouped.values()) {
        for (const it of list) if (checkedMap[it.key]) checkedCount++;
      }
      const remainingTotal = totalItems - checkedCount;

      document.getElementById('list-progress-badge').textContent = `${checkedCount}/${totalItems}`;
      const displayEst = tripWin.isPartial
        ? optimizerStats.currentAssignedCost
        : Math.max(0, sum.totalEstimatedCost - optimizerStats.activeSavings);
      document.getElementById('list-cost-badge').textContent = tripWin.isPartial
        ? `Cart ~${formatMoneyShort(displayEst)} (${tripWin.label})`
        : `Est. ~${formatMoneyShort(displayEst)}`;
      document.getElementById('list-progress-bar').style.width = `${totalItems ? Math.round((checkedCount / totalItems) * 100) : 0}%`;
      document.getElementById('onhand-hidden-count').textContent = hiddenOnHandCount > 0 ? `(${hiddenOnHandCount})` : '';

      const shopTabBadge = document.getElementById('shopping-count-badge');
      if (shopTabBadge) shopTabBadge.textContent = `(${remainingTotal})`;
      const shopWeekEl = document.getElementById('shop-week-label');
      if (shopWeekEl) {
        shopWeekEl.textContent = tripWin.isPartial
          ? `Week of ${formatWeekRange(weekKey)} · Shopping: ${tripWin.label}`
          : `Week of ${formatWeekRange(weekKey)} · Full Week`;
      }

      const fabTxt = document.getElementById('mobile-shop-fab-text');
      if (fabTxt) fabTxt.textContent = `Shopping List (${remainingTotal} left · ~${formatMoneyShort(displayEst)})`;

      const body = document.getElementById('shopping-list-body');
      if (totalItems === 0) {
        body.innerHTML = `<div class="lg:col-span-2 text-center py-10 text-muted text-xs">${hiddenOnHandCount > 0 ? 'All needed items for the selected days/store are already on hand! Uncheck "Hide on-hand" or switch filter.' : 'No items for the selected days/store yet — toggle days on above or add meals.'}</div>`;
        return;
      }

      let html = '';
      let visibleCount = 0;
      for (const [aisle, items] of grouped.entries()) {
        const filtered = searchQ
          ? items.filter(it => it.label.toLowerCase().includes(searchQ) || (it.brand || '').toLowerCase().includes(searchQ) || it.sources.some(s => s.toLowerCase().includes(searchQ)))
          : items;
        if (!filtered.length) continue;
        visibleCount += filtered.length;
        const sorted = [...filtered].sort((a, b) => (checkedMap[a.key] ? 1 : 0) - (checkedMap[b.key] ? 1 : 0) || a.label.localeCompare(b.label));
        const remaining = sorted.filter(i => !checkedMap[i.key]).length;
        html += `
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted pb-1 border-b border-theme">
              <span>${escapeHtml(aisle)}</span>
              <span class="font-normal tabular-nums">${remaining} left</span>
            </div>
            <ul class="space-y-1">
              ${sorted.map(it => {
                const isChecked = !!checkedMap[it.key];
                const safeKey = encodeURIComponent(it.key);
                const safeNorm = encodeURIComponent(it.normKey);
                const srcPreview = it.sources.length > 2 ? `${it.sources.slice(0, 2).join(' · ')} +${it.sources.length - 2} more` : it.sources.join(' · ');
                const sInfo = getStoreInfo(it.store);
                const shopUrl = getStoreSearchUrl(it.label, it.store);
                const sale = it.activeSale;
                const altBest = !sale && it.eval3?.winningSale && it.eval3.bestStore !== it.store ? it.eval3.winningSale : null;
                return `
                  <li class="flex items-start justify-between gap-1.5 py-1 px-1.5 rounded-md ${isChecked ? 'opacity-50' : ''}">
                    <label class="flex items-start gap-2 cursor-pointer flex-1 min-w-0">
                      <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleCheckItem('${safeKey}')" class="mt-0.5 rounded cursor-pointer" />
                      <div class="min-w-0">
                        <div class="text-xs sm:text-sm leading-snug ${isChecked ? 'line-through text-muted' : ''}">
                          ${it.qtyText ? `<span class="font-semibold text-accent">${escapeHtml(it.qtyText)}</span> ` : ''}
                          <span>${escapeHtml(it.label)}</span>
                          ${sale ? `<span class="ml-1 text-[10px] px-1.5 py-0 rounded font-semibold badge-sale" title="${escapeHtml(sale.note || '')} (valid thru ${escapeHtml(sale.validThru || '')})">&#128293; ${formatMoney(sale.salePrice)}/${escapeHtml(sale.unit || 'ea')}</span>` : ''}
                          ${altBest ? `<span class="ml-1 text-[10px] px-1 py-0 rounded badge-pill" title="Cheaper on sale at ${escapeHtml(altBest.store)}: ${formatMoney(altBest.salePrice)}/${escapeHtml(altBest.unit || 'ea')} (${escapeHtml(altBest.note || '')})">Sale @ ${escapeHtml(getStoreInfo(altBest.store).short)}</span>` : ''}
                          ${it.isOnHand ? `<span class="ml-1 text-xs px-1.5 rounded badge-pill">on hand</span>` : ''}
                        </div>
                        ${state.showSources && srcPreview ? `<div class="text-xs text-muted truncate" title="${escapeHtml(it.sources.join(' | '))}">${escapeHtml(srcPreview)}</div>` : ''}
                      </div>
                    </label>
                    <div class="no-print flex items-center gap-1 shrink-0 pt-0.5">
                      <button type="button" onclick="toggleItemStore('${safeNorm}', '${escJs(it.store)}')"
                              class="text-xs px-1.5 py-0 rounded cursor-pointer font-medium ${sInfo.badgeClass}"
                              title="Click to cycle across all 7 stores">
                        ${escapeHtml(sInfo.short)}
                      </button>
                      <a href="${shopUrl}" target="_blank" rel="noopener noreferrer"
                         class="text-muted hover:text-accent px-0.5 no-underline text-xs"
                         title="Search '${escapeHtml(it.label)}' on ${sInfo.label}">&#128722;</a>
                      ${it.isExtra ? `<button onclick="removeExtraItem('${it.extraId}')" class="text-muted hover:text-error text-xs px-0.5 cursor-pointer">&times;</button>` : ''}
                    </div>
                  </li>
                `;
              }).join('')}
            </ul>
          </div>
        `;
      }
      body.innerHTML = visibleCount ? html : `<div class="lg:col-span-2 text-center py-8 text-muted text-xs">No grocery items match "${escapeHtml(searchQ)}".</div>`;
    }

    function recipeCardHtml(r, onHandSet) {
      const unitCost = getRecipeCostPerServing(r);
      const totalCost = unitCost * (r.servings || 4);
      const n = getRecipeNutrition(r);
      const oh = getRecipeOnHandStats(r, onHandSet);
      const sk = getRecipeSkill(r);
      let ohBadge = '';
      if (oh.total > 0) {
        if (oh.have === oh.total) {
          ohBadge = `<span class="badge-accent px-2 py-0.5 rounded-md font-medium" title="All ${oh.total} ingredients are currently in your Kitchen Inventory!">&#10003; Ready to Cook</span>`;
        } else if (oh.pct >= 65) {
          ohBadge = `<span class="badge-warning px-2 py-0.5 rounded-md font-medium" title="Missing: ${escapeHtml(oh.missing.join(', '))}">Have ${oh.have}/${oh.total}</span>`;
        } else {
          ohBadge = `<span class="badge-pill px-2 py-0.5 rounded-md" title="Missing: ${escapeHtml(oh.missing.slice(0, 5).join(', '))}">Have ${oh.have}/${oh.total}</span>`;
        }
      }
      return `
        <article class="surface-card rounded-xl overflow-hidden flex flex-col justify-between">
          <div>
            ${r.image ? `
              <div class="relative h-32 surface-subtle overflow-hidden cursor-pointer" onclick="openRecipeView('${r.id}')">
                <img src="${escapeHtml(r.image)}" alt="${escapeHtml(r.name)}" loading="lazy" referrerpolicy="no-referrer"
                     onerror="this.parentElement.remove()"
                     class="w-full h-full object-cover" />
                ${r.source ? `<span class="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[11px] font-medium bg-black/70 text-white">${escapeHtml(r.source)}</span>` : ''}
              </div>
            ` : ''}
            <div class="p-4 space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-start gap-1.5 min-w-0">
                  <button onclick="toggleMainstay('${r.id}')" class="text-base leading-none mt-0.5 cursor-pointer ${r.mainstay ? 'star-on' : 'star-off'}" title="Toggle Mainstay">&#9733;</button>
                  <button onclick="openRecipeView('${r.id}')" class="text-left font-semibold text-sm leading-snug hover:text-accent hover:underline cursor-pointer">
                    ${escapeHtml(r.name)}
                  </button>
                </div>
                <span class="badge-pill text-xs px-2 py-0.5 rounded-full shrink-0">${escapeHtml(r.mealType || 'Dinner')}</span>
              </div>

              <div class="flex flex-wrap items-center gap-1.5 text-xs tabular-nums">
                ${skillBadgeHtml(sk)}
                <span class="badge-accent px-2 py-0.5 rounded-md font-medium">${unitCost > 0 ? formatMoney(unitCost) + '/serv' : '$0 (leftovers)'}</span>
                ${unitCost > 0 ? `<span class="text-muted">(${formatMoney(totalCost)} total)</span>` : ''}
                <span class="badge-pill px-2 py-0.5 rounded-md">${n.calories} cal</span>
                <span class="badge-pill px-2 py-0.5 rounded-md">${n.protein}g P</span>
                ${ohBadge}
              </div>

              <div class="text-xs text-muted">${formatTime(r.time)} &middot; ${r.servings || 4} serv &middot; ${(r.ingredients || []).length} ingr.</div>
              ${r.kidNote ? `<div class="text-xs surface-content rounded-md px-2.5 py-1.5 text-muted">${escapeHtml(r.kidNote)}</div>` : ''}
            </div>
          </div>
          <div class="px-4 py-2.5 border-t border-card flex items-center justify-between gap-2 text-xs">
            <button onclick="openRecipeView('${r.id}')" class="btn-primary px-2.5 py-1 rounded-md font-medium cursor-pointer">View Breakdown</button>
            <div class="flex items-center gap-1.5">
              ${r.sourceUrl ? `<a href="${escapeHtml(r.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="btn-secondary px-2 py-1 rounded-md no-underline">Blog &nearr;</a>` : ''}
              <button onclick="openRecipeEditor('${r.id}')" class="btn-secondary px-2.5 py-1 rounded-md cursor-pointer">${(r.ingredients || []).length ? 'Edit' : '+ Ingredients'}</button>
            </div>
          </div>
        </article>
      `;
    }

    function renderMainstays() {
      const onHandSet = getOnHandSet();
      const mainstays = state.recipes.filter(r => r.mainstay);
      document.getElementById('mainstays-grid').innerHTML = mainstays.length
        ? mainstays.map(r => recipeCardHtml(r, onHandSet)).join('')
        : `<div class="col-span-full surface-card rounded-xl p-8 text-center text-muted text-xs">No mainstays starred yet.</div>`;
    }

    function renderRecipes() {
      const onHandSet = getOnHandSet();
      document.getElementById('recipe-category-pills').innerHTML = RECIPE_CATEGORIES.map(cat => {
        const count = cat === 'ALL' ? state.recipes.length
          : cat === 'Mainstays' ? state.recipes.filter(r => r.mainstay).length
          : state.recipes.filter(r => r.mealType === cat).length;
        const active = (state.recipeCategoryFilter || 'ALL') === cat;
        return `<button onclick="setRecipeCategory('${cat}')" class="px-2.5 py-1 rounded-full cursor-pointer font-medium ${active ? 'pill-active' : 'pill-inactive'}">${cat === 'ALL' ? 'All' : cat === 'Mainstays' ? '★ Mainstays' : cat} (${count})</button>`;
      }).join('');

      const q = (document.getElementById('recipe-search')?.value || '').trim().toLowerCase();
      const skillFilter = document.getElementById('recipe-skill')?.value || 'ALL';
      const timeFilter = document.getElementById('recipe-time')?.value || 'ALL';
      const sortBy = document.getElementById('recipe-sort')?.value || 'mainstay';
      const cat = state.recipeCategoryFilter || 'ALL';
      const filtered = state.recipes.filter(r => {
        if (cat === 'Mainstays' && !r.mainstay) return false;
        if (cat !== 'ALL' && cat !== 'Mainstays' && r.mealType !== cat) return false;
        if (!matchesSkillFilter(r, skillFilter)) return false;
        if (!matchesTimeFilter(r, timeFilter)) return false;
        if (q && ![r.name, r.kidNote || '', getRecipeSkill(r), ...(r.tags || []), ...(r.ingredients || []).map(i => i.item)].join(' ').toLowerCase().includes(q)) return false;
        return true;
      });

      filtered.sort((a, b) => {
        if (sortBy === 'onhand-desc') {
          const sa = getRecipeOnHandStats(a, onHandSet);
          const sb = getRecipeOnHandStats(b, onHandSet);
          return (sb.pct - sa.pct) || (sb.have - sa.have) || a.name.localeCompare(b.name);
        }
        if (sortBy === 'cost-asc') return getRecipeCostPerServing(a) - getRecipeCostPerServing(b);
        if (sortBy === 'protein-desc') return getRecipeNutrition(b).protein - getRecipeNutrition(a).protein;
        if (sortBy === 'cal-asc') return getRecipeNutrition(a).calories - getRecipeNutrition(b).calories;
        if (sortBy === 'time-asc') return (a.time || 30) - (b.time || 30);
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return ((b.mainstay ? 1 : 0) - (a.mainstay ? 1 : 0)) || a.name.localeCompare(b.name);
      });

      // Show any "Just This Week" custom or Discover trial meals separately above Permanent Bench
      const wkBanner = document.getElementById('week-only-recipes-banner');
      if (wkBanner) {
        const week = getCurrentWeekData();
        const trialList = [];
        const seenIds = new Set();
        for (const d of DAYS) {
          for (const sl of ['Breakfast', 'Lunch', 'Dinner']) {
            const rid = week.meals?.[d]?.[sl]?.recipeId;
            if (!rid || rid === '__CUSTOM__' || isOnPermanentBench(rid) || seenIds.has(rid)) continue;
            const rec = getRecipeById(rid);
            if (rec) {
              seenIds.add(rid);
              trialList.push({ rec, slotLabel: `${d} ${sl}` });
            }
          }
        }
        // Also include any unscheduled weekRecipes created for this week
        for (const [rid, rec] of Object.entries(week.weekRecipes || {})) {
          if (!isOnPermanentBench(rid) && !seenIds.has(rid)) {
            seenIds.add(rid);
            trialList.push({ rec, slotLabel: 'This week' });
          }
        }
        if (trialList.length) {
          wkBanner.classList.remove('hidden');
          wkBanner.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="text-xs font-semibold text-main">&#128197; Just for This Week (${trialList.length}) <span class="font-normal text-muted">&mdash; not on your Permanent Bench yet</span></div>
            </div>
            <div class="flex flex-wrap gap-2 text-xs">
              ${trialList.map(({ rec, slotLabel }) => `
                <div class="surface-content rounded-lg px-2.5 py-1.5 flex items-center gap-2">
                  <button type="button" onclick="openRecipeView('${rec.id}')" class="font-medium hover:underline cursor-pointer">${escapeHtml(rec.name)}</button>
                  <span class="badge-pill px-1.5 py-0 rounded text-[10px]">${escapeHtml(slotLabel)}</span>
                  <button type="button" onclick="promoteRecipeToPermanentBench('${rec.id}', false)" class="text-accent font-medium hover:underline cursor-pointer" title="Move onto your Permanent Bench">+ Add to Bench</button>
                </div>
              `).join('')}
            </div>
          `;
        } else {
          wkBanner.classList.add('hidden');
          wkBanner.innerHTML = '';
        }
      }

      document.getElementById('recipe-grid').innerHTML = filtered.length
        ? filtered.map(r => recipeCardHtml(r, onHandSet)).join('')
        : `<div class="col-span-full surface-card rounded-xl p-8 text-center text-muted text-xs">No permanent bench recipes match that filter.</div>`;
    }

