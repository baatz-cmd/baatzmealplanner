    // =========================================================================
    // RENDERING
    // =========================================================================
    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function escJs(str) {
      return String(str || '')
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/"/g, '&quot;');
    }

    function macroSplitPcts(pro, carb, fat) {
      const pCal = (pro || 0) * 4, cCal = (carb || 0) * 4, fCal = (fat || 0) * 9;
      const tot = pCal + cCal + fCal;
      if (tot <= 0) return { p: 33, c: 34, f: 33 };
      const p = Math.round((pCal / tot) * 100);
      const c = Math.round((cCal / tot) * 100);
      return { p, c, f: Math.max(0, 100 - p - c) };
    }

    function populateDatalists() {
      document.getElementById('dl-lunch-mains').innerHTML =
        (state.schoolLunchIdeas || []).map(i => `<option value="${escapeHtml(i.name)}"></option>`).join('');
      document.getElementById('dl-lunch-fruits').innerHTML =
        SCHOOL_FRUIT_PRESETS.map(f => `<option value="${escapeHtml(f)}"></option>`).join('');
      document.getElementById('dl-lunch-crunch').innerHTML =
        SCHOOL_CRUNCH_PRESETS.map(c => `<option value="${escapeHtml(c)}"></option>`).join('');
      document.getElementById('dl-lunch-extras').innerHTML =
        SCHOOL_EXTRA_PRESETS.map(e => `<option value="${escapeHtml(e)}"></option>`).join('');
      document.getElementById('dl-ingredients').innerHTML =
        (state.ingredientCatalog || []).map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.brand || c.aisle)}</option>`).join('');

      const aisleFilter = document.getElementById('cat-aisle-filter');
      if (aisleFilter && aisleFilter.options.length <= 1) {
        AISLES.forEach(a => { const o = document.createElement('option'); o.value = a; o.textContent = a; aisleFilter.appendChild(o); });
      }
      const newAisle = document.getElementById('cat-new-aisle');
      if (newAisle && newAisle.options.length === 0) {
        AISLES.forEach(a => { const o = document.createElement('option'); o.value = a; o.textContent = a; newAisle.appendChild(o); });
      }
    }

    function renderAll() {
      if (typeof closeMealCombo === 'function') closeMealCombo();
      ['plan', 'shopping', 'mainstays', 'recipes', 'discover', 'inventory'].forEach(v => {
        const el = document.getElementById(`view-${v}`);
        const tab = document.getElementById(`tab-${v}`);
        if (!el || !tab) return;
        if (v === state.currentView) {
          el.classList.remove('hidden');
          tab.className = 'px-3 py-1.5 rounded-md cursor-pointer tab-active';
        } else {
          el.classList.add('hidden');
          tab.className = 'px-3 py-1.5 rounded-md cursor-pointer tab-inactive';
        }
      });

      const fab = document.getElementById('mobile-shop-fab');
      if (fab) fab.classList.toggle('hidden', state.currentView !== 'plan');
      if (typeof updateUndoMealsButton === 'function') updateUndoMealsButton();

      populateDatalists();
      const mainstayCount = state.recipes.filter(r => r.mainstay).length;
      const onHandCount = (state.inventory || []).filter(i => i.onHand).length;
      document.getElementById('mainstay-count-badge').textContent = `(${mainstayCount})`;
      document.getElementById('recipe-count-badge').textContent = `(${state.recipes.length})`;
      const discBadge = document.getElementById('discover-count-badge');
      if (discBadge) discBadge.textContent = BLOG_RECIPES.length ? `(${BLOG_RECIPES.length.toLocaleString()})` : '';
      document.getElementById('inventory-count-badge').textContent = `(${onHandCount})`;
      document.getElementById('toggle-hide-onhand').checked = !!state.hideOnHand;
      document.getElementById('toggle-show-sources').checked = !!state.showSources;
      document.getElementById('toggle-include-lunches').checked = state.includeSchoolLunches !== false;

      const slBody = document.getElementById('school-lunches-body');
      const slChev = document.getElementById('sl-chevron');
      if (state.schoolLunchesOpen === false) {
        slBody.classList.add('hidden');
        slChev.style.transform = 'rotate(-90deg)';
      } else {
        slBody.classList.remove('hidden');
        slChev.style.transform = 'rotate(0deg)';
      }

      const summary = computeWeeklySummary();
      renderWeeklySummary(summary);
      renderWeekRows(summary);
      renderSchoolLunchMatrix(summary);
      renderWeeklyBaking(summary);
      renderKidsStaples(summary);
      renderShoppingList(summary);
      renderMainstays();
      renderRecipes();
      if (state.currentView === 'discover' && typeof renderDiscover === 'function') renderDiscover();
      renderInventorySection();
      saveState();
    }

    function renderWeeklySummary(summary) {
      const weekKey = getCurrentWeekKey();
      document.getElementById('week-label').textContent = `Week of ${formatWeekRange(weekKey)}`;
      document.getElementById('btn-this-week').classList.toggle('hidden', (state.weekOffset || 0) === 0);
      document.getElementById('week-stats').textContent = `${summary.plannedMealSlots}/21 family slots · ${summary.schoolBoxCount} school boxes · 20854 calibrated`;

      const budget = state.weeklyBudget || 300;
      const pct = Math.min(100, Math.round((summary.totalEstimatedCost / budget) * 100));
      const over = summary.totalEstimatedCost > budget;
      const near = !over && pct >= 85;
      const barColor = over ? 'var(--error, #b91c1c)' : near ? 'var(--warning, #b45309)' : 'var(--primary, #2c6e49)';
      const pctClass = over ? 'text-error' : near ? 'text-warning' : 'text-accent';
      const avg = summary.avgDaily;
      const split = macroSplitPcts(avg.protein, avg.carbs, avg.fat);

      document.getElementById('weekly-kpi-strip').innerHTML = `
        <div class="surface-content rounded-lg p-2.5 space-y-1.5">
          <div class="flex items-center justify-between gap-1 text-xs">
            <span class="text-muted font-medium">Est. 20854 Total</span>
            <button type="button" onclick="editWeeklyBudget()" class="no-print text-xs text-accent hover:underline cursor-pointer tabular-nums" title="Click to change weekly budget target">/$${budget}</button>
          </div>
          <div class="flex items-baseline justify-between gap-1">
            <span class="text-base sm:text-lg font-semibold tabular-nums">${formatMoney(summary.totalEstimatedCost)}</span>
            <span class="text-xs font-medium tabular-nums ${pctClass}">${pct}%</span>
          </div>
          <div class="h-1.5 w-full rounded-full surface-subtle border-0 overflow-hidden">
            <div class="h-full rounded-full transition-all duration-300" style="width:${pct}%; background:${barColor};"></div>
          </div>
          <button type="button" onclick="toggleAnalyticsDrawer()" class="no-print text-xs text-muted hover:text-main cursor-pointer flex items-center gap-1 pt-0.5">
            <span>${state.analyticsOpen ? 'Hide' : 'Show'} cost &amp; daily breakdown</span>
            <span>${state.analyticsOpen ? '▴' : '▾'}</span>
          </button>
        </div>

        <div class="surface-content rounded-lg p-2.5 space-y-1.5">
          <div class="flex items-center justify-between text-xs">
            <span class="text-muted font-medium">Avg Daily / Person</span>
            <span class="text-xs text-muted tabular-nums">${avg.fiber}g fiber</span>
          </div>
          <div class="flex items-baseline gap-1.5">
            <span class="text-base sm:text-lg font-semibold tabular-nums">${avg.calories.toLocaleString()}</span>
            <span class="text-xs text-muted">kcal</span>
          </div>
          <div class="h-1.5 w-full rounded-full overflow-hidden flex gap-px">
            <div class="macro-protein h-full" style="width:${split.p}%" title="Protein ${split.p}%"></div>
            <div class="macro-carbs h-full" style="width:${split.c}%" title="Carbs ${split.c}%"></div>
            <div class="macro-fat h-full" style="width:${split.f}%" title="Fat ${split.f}%"></div>
          </div>
          <div class="text-xs text-muted tabular-nums">
            <span class="font-medium text-main">${avg.protein}g P</span> &middot; ${avg.carbs}g C &middot; ${avg.fat}g F
          </div>
        </div>

        <div class="surface-content rounded-lg p-2.5 space-y-1">
          <div class="text-xs text-muted font-medium">Avg Meal Cost</div>
          <div class="flex items-baseline gap-1">
            <span class="text-base sm:text-lg font-semibold tabular-nums">${formatMoney(summary.avgCostPerServing)}</span>
            <span class="text-xs text-muted">/ serv</span>
          </div>
          <div class="text-xs text-muted tabular-nums pt-0.5">Family meals: <span class="font-medium text-main">${formatMoney(summary.familyMealsCost)}</span></div>
          <div class="text-xs text-muted tabular-nums">Staples &amp; baking: <span class="font-medium text-main">${formatMoney(summary.staplesCost + summary.bakingCost)}</span></div>
        </div>

        <div class="surface-content rounded-lg p-2.5 space-y-1">
          <div class="text-xs text-muted font-medium">School Lunchboxes</div>
          <div class="flex items-baseline gap-1">
            <span class="text-base sm:text-lg font-semibold tabular-nums">${summary.schoolBoxCount}</span>
            <span class="text-xs text-muted">boxes · ${formatMoney(summary.schoolAvgCost)}/ea</span>
          </div>
          <div class="text-xs text-muted tabular-nums pt-0.5">Avg box: <span class="font-medium text-main">${summary.schoolAvgCal} cal</span> · ${summary.schoolAvgPro}g P</div>
          <div class="text-xs text-muted tabular-nums">Zoe (7) &amp; Clara (4) Mon&ndash;Fri</div>
        </div>
      `;

      const drawer = document.getElementById('weekly-analytics-drawer');
      if (!state.analyticsOpen) { drawer.classList.add('hidden'); return; }
      drawer.classList.remove('hidden');

      const cats = [
        { label: 'Family Meals (B/L/D — Giant #106 / WF)', val: summary.familyMealsCost, color: 'var(--chart-1, #2c6e49)' },
        { label: 'Fruit & Snack Staples', val: summary.staplesCost, color: 'var(--chart-2, #d97706)' },
        { label: 'School Box Mains & Sides (net of staples)', val: summary.schoolNetGroceryCost, color: 'var(--chart-3, #6366f1)' },
        { label: 'Snacks & Baking Prep', val: summary.bakingCost, color: 'var(--chart-4, #0ea5e9)' },
        { label: 'Manual Extra Items', val: summary.extrasCost, color: 'var(--muted-foreground, #6b655c)' }
      ].filter(c => c.val > 0);
      const maxCat = Math.max(1, ...cats.map(c => c.val));
      const diff = budget - summary.totalEstimatedCost;

      drawer.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-main">Weekly 20854 Budget Breakdown</span>
              <span class="tabular-nums font-medium ${diff >= 0 ? 'text-accent' : 'text-error'}">
                ${diff >= 0 ? formatMoney(diff) + ' under budget' : formatMoney(Math.abs(diff)) + ' over budget'}
              </span>
            </div>
            <div class="space-y-2">
              ${cats.map(c => {
                const w = Math.max(4, Math.round((c.val / maxCat) * 100));
                return `
                  <div class="space-y-0.5">
                    <div class="flex justify-between gap-2">
                      <span class="text-muted truncate">${c.label}</span>
                      <span class="font-medium tabular-nums">${formatMoney(c.val)}</span>
                    </div>
                    <div class="h-1.5 rounded-full surface-subtle border-0 overflow-hidden">
                      <div class="h-full rounded-full" style="width:${w}%; background:${c.color};"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
            <p class="text-xs text-muted pt-1">Note: Items already stocked in your Kitchen Inventory are automatically filtered out of your Shopping List when "Hide on-hand" is checked.</p>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-main">7-Day Cost &amp; Nutrition Snapshot (per serving)</span>
              <span class="text-muted">B + L + D</span>
            </div>
            <div class="space-y-1">
              ${DAYS.map(d => {
                const row = summary.daily[d];
                return `
                  <div class="surface-card rounded-md px-2.5 py-1.5 flex items-center justify-between gap-2 tabular-nums">
                    <span class="font-semibold w-9">${d}</span>
                    <span class="text-accent font-medium w-16">${formatMoney(row.cost)}</span>
                    <span class="text-main flex-1 text-right">${row.calories ? row.calories.toLocaleString() + ' cal' : '—'}</span>
                    <span class="text-muted w-24 text-right">${row.calories ? row.protein + 'g P · ' + row.fiber + 'g Fb' : ''}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
    }

