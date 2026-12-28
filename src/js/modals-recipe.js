    // =========================================================================
    // CLICKABLE RECIPE BREAKDOWN MODAL
    // =========================================================================
    function openRecipeView(id, opts = {}) {
      const rec = getRecipeById(id);
      if (!rec) return;
      const baseServings = rec.servings || 4;
      activeModalContext = {
        recipeId: id,
        scaledServings: opts.servings && opts.servings > 0 ? opts.servings : baseServings,
        day: opts.day || null,
        slot: opts.slot || null,
        checkedIngs: {}
      };
      const daySel = document.getElementById('rv-assign-day');
      daySel.innerHTML = DAYS.map(d => `<option value="${d}" ${(opts.day || 'Mon') === d ? 'selected' : ''}>${DAY_NAMES[d]}</option>`).join('');
      const slotSel = document.getElementById('rv-assign-slot');
      slotSel.value = opts.slot || (['Breakfast', 'Lunch', 'Dinner'].includes(rec.mealType) ? rec.mealType : 'Dinner');
      document.getElementById('rv-quick-assign').classList.toggle('hidden', ['Sauces & Basics'].includes(rec.mealType));

      renderRecipeViewModal();
      document.getElementById('modal-recipe-view').classList.remove('hidden');
    }

    function adjustModalServings(delta) {
      if (!activeModalContext) return;
      activeModalContext.scaledServings = Math.max(1, Math.min(48, activeModalContext.scaledServings + delta));
      renderRecipeViewModal();
    }

    function resetModalServings() {
      if (!activeModalContext) return;
      const rec = getRecipeById(activeModalContext.recipeId);
      if (!rec) return;
      activeModalContext.scaledServings = rec.servings || 4;
      renderRecipeViewModal();
    }

    function toggleModalIngCheck(idx) {
      if (!activeModalContext) return;
      activeModalContext.checkedIngs[idx] = !activeModalContext.checkedIngs[idx];
      renderRecipeViewModal();
    }

    function applyModalServingsToSlot() {
      if (!activeModalContext || !activeModalContext.day || !activeModalContext.slot) return;
      updateMeal(activeModalContext.day, activeModalContext.slot, 'servings', activeModalContext.scaledServings);
      showToast(`Updated ${DAY_NAMES[activeModalContext.day]} ${activeModalContext.slot} to ${activeModalContext.scaledServings} servings`);
      renderRecipeViewModal();
    }

    function assignModalRecipeToWeek(alsoAddToBench = false) {
      if (!activeModalContext) return;
      const day = document.getElementById('rv-assign-day').value;
      const slot = document.getElementById('rv-assign-slot').value;
      const rid = activeModalContext.recipeId;
      let benchNote = '';
      if (alsoAddToBench && !isOnPermanentBench(rid)) {
        promoteRecipeToPermanentBench(rid, false, true);
        benchNote = ' + Permanent Bench';
      }
      const week = getCurrentWeekData();
      if (!week.meals[day]) week.meals[day] = {};
      if (!week.meals[day][slot]) week.meals[day][slot] = { recipeId: '', customText: '', servings: 4, cook: 'Together' };
      week.meals[day][slot].recipeId = rid;
      week.meals[day][slot].customText = '';
      week.meals[day][slot].servings = activeModalContext.scaledServings;
      closeModal('modal-recipe-view');
      state.currentView = 'plan';
      renderAll();
      const rec = getRecipeById(rid);
      const scopeMsg = benchNote || (isOnPermanentBench(rid) ? '' : ' (just this week)');
      showToast(`Added "${rec?.name || 'Recipe'}" to ${DAY_NAMES[day]} ${slot}${scopeMsg}`);
    }

    function renderRecipeViewModal() {
      if (!activeModalContext) return;
      const rec = getRecipeById(activeModalContext.recipeId);
      if (!rec) return;
      const isPersonal = isOnPermanentBench(rec.id);
      const isWeekOnly = isWeekOnlyRecipe(rec.id);

      const baseServings = rec.servings || 4;
      const scaled = activeModalContext.scaledServings;
      const mult = scaled / baseServings;
      const unitCost = getRecipeCostPerServing(rec);
      const totalMealCost = unitCost * scaled;
      const n = getRecipeNutrition(rec);
      const split = macroSplitPcts(n.protein, n.carbs, n.fat);
      const onHandSet = getOnHandSet();

      document.getElementById('rv-title').textContent = rec.name;
      const scopeBadge = document.getElementById('rv-scope-badge');
      if (scopeBadge) {
        scopeBadge.classList.remove('hidden', 'badge-accent', 'badge-warning', 'badge-pill');
        if (isPersonal) {
          scopeBadge.textContent = '📚 Permanent Bench';
          scopeBadge.classList.add('badge-accent');
        } else if (isWeekOnly) {
          scopeBadge.textContent = '📅 Just This Week';
          scopeBadge.classList.add('badge-warning');
        } else {
          scopeBadge.textContent = '🌐 Discover · Not on Bench';
          scopeBadge.classList.add('badge-pill');
        }
      }
      const ctxBadge = document.getElementById('rv-context-badge');
      if (activeModalContext.day && activeModalContext.slot) {
        ctxBadge.textContent = `${DAY_NAMES[activeModalContext.day]} ${activeModalContext.slot}`;
        ctxBadge.classList.remove('hidden');
      } else {
        ctxBadge.classList.add('hidden');
      }

      const timeMeta = [];
      if (rec.prepTime > 0) timeMeta.push(`Prep ${formatTime(rec.prepTime)}`);
      if (rec.cookTime > 0) timeMeta.push(`Cook ${formatTime(rec.cookTime)}`);
      timeMeta.push(`Total ${formatTime(rec.time)}`);
      const ratingMeta = rec.rating ? ` · ★ ${rec.rating.toFixed(1)}${rec.ratingCount ? ` (${rec.ratingCount.toLocaleString()})` : ''}` : '';
      const skLabel = getRecipeSkill(rec);
      document.getElementById('rv-meta').textContent = `${rec.mealType} · ${skLabel}${rec.cuisine ? ' · ' + rec.cuisine : ''} · ${timeMeta.join(' · ')} · Base ${baseServings} serv${rec.source ? ' · ' + rec.source : ''}${ratingMeta}`;

      const slotNeedsSync = activeModalContext.day && activeModalContext.slot &&
        (getCurrentWeekData().meals?.[activeModalContext.day]?.[activeModalContext.slot]?.servings !== scaled);

      document.getElementById('rv-scaler-bar').innerHTML = `
        <div class="flex items-center gap-2">
          <span class="font-medium text-muted">Scale recipe:</span>
          <div class="inline-flex items-center rounded-lg overflow-hidden border border-theme surface-card">
            <button type="button" onclick="adjustModalServings(-1)" class="px-2.5 py-1 hover:opacity-75 cursor-pointer font-semibold">&minus;</button>
            <span class="px-3 py-1 font-semibold tabular-nums border-x border-theme">${scaled} ${scaled === 1 ? 'serving' : 'servings'}</span>
            <button type="button" onclick="adjustModalServings(1)" class="px-2.5 py-1 hover:opacity-75 cursor-pointer font-semibold">+</button>
          </div>
          ${scaled !== baseServings ? `<span class="text-muted tabular-nums">(${Math.round(mult * 100) / 100}&times; base)</span>` : ''}
        </div>
        <div class="flex items-center gap-2">
          ${slotNeedsSync ? `<button type="button" onclick="applyModalServingsToSlot()" class="btn-primary px-2.5 py-1 rounded-md font-medium cursor-pointer">Update ${activeModalContext.day} ${activeModalContext.slot} &rarr; ${scaled}</button>` : ''}
          ${scaled !== baseServings ? `<button type="button" onclick="resetModalServings()" class="text-accent hover:underline cursor-pointer">Reset (${baseServings})</button>` : ''}
        </div>
      `;

      const rawSteps = (rec.notes || '').trim();
      let stepsHtml = '';
      if (rawSteps) {
        const lines = rawSteps.split(/\n+/).map(s => s.trim()).filter(Boolean);
        if (lines.length > 1) {
          stepsHtml = `<ol class="space-y-2 list-decimal pl-5 text-main">${lines.map(l => `<li>${escapeHtml(l.replace(/^\d+[.)]\s*/, ''))}</li>`).join('')}</ol>`;
        } else {
          const sentences = rawSteps.split(/(?<=[.!?])\s+(?=[A-Z])/).filter(Boolean);
          stepsHtml = sentences.length > 1
            ? `<ol class="space-y-1.5 list-decimal pl-5 text-main">${sentences.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ol>`
            : `<p class="whitespace-pre-line text-main">${escapeHtml(rawSteps)}</p>`;
        }
      }

      const sourceBannerHtml = (rec.sourceUrl || rec.image) ? `
        <div class="surface-content rounded-xl p-3 flex flex-wrap sm:flex-nowrap items-center gap-3">
          ${rec.image ? `<img src="${escapeHtml(rec.image)}" alt="${escapeHtml(rec.name)}" referrerpolicy="no-referrer" onerror="this.remove()" class="w-20 h-20 rounded-lg object-cover shrink-0 surface-subtle" />` : ''}
          <div class="flex-1 min-w-0 space-y-1.5">
            ${rec.description ? `<p class="text-xs text-muted line-clamp-2">${escapeHtml(rec.description)}</p>` : ''}
            <div class="flex flex-wrap items-center gap-2">
              ${skillBadgeHtml(skLabel)}
              ${rec.sourceUrl ? `
                <a href="${escapeHtml(rec.sourceUrl)}" target="_blank" rel="noopener noreferrer"
                   class="btn-primary px-3 py-1.5 rounded-lg text-xs font-medium no-underline inline-flex items-center gap-1">
                  <span>${rec.sourceUrl.includes('docs.google.com') ? `Open ${escapeHtml(rec.source || 'Google Doc')}` : `View Full Instructions &amp; Photos on ${escapeHtml(rec.source || 'Original Blog')}`} &nearr;</span>
                </a>
              ` : ''}
              ${!isPersonal ? `
                <button type="button" onclick="promoteRecipeToPermanentBench('${rec.id}', false); renderRecipeViewModal();"
                        class="btn-secondary px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer">
                  &#128218; + Permanent Bench
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      ` : '';

      document.getElementById('rv-body').innerHTML = `
        ${sourceBannerHtml}
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums">
          <div class="surface-content rounded-lg p-2.5">
            <div class="text-xs text-muted">20854 Cost / Serv</div>
            <div class="text-base font-semibold text-accent mt-0.5">${unitCost > 0 ? formatMoney(unitCost) : '$0.00'}</div>
            <div class="text-xs text-muted">${unitCost === 0 ? 'Reheated dinner' : 'Giant #106 / WF'}</div>
          </div>
          <div class="surface-content rounded-lg p-2.5">
            <div class="text-xs text-muted">Total Meal Cost</div>
            <div class="text-base font-semibold text-main mt-0.5">${formatMoney(totalMealCost)}</div>
            <div class="text-xs text-muted">For ${scaled} ${scaled === 1 ? 'serving' : 'servings'}</div>
          </div>
          <div class="surface-content rounded-lg p-2.5">
            <div class="text-xs text-muted">Calories / Serv</div>
            <div class="text-base font-semibold text-main mt-0.5">${n.calories || '—'} <span class="text-xs font-normal text-muted">${n.calories ? 'kcal' : ''}</span></div>
            <div class="text-xs text-muted">${n.calories ? (n.calories * scaled).toLocaleString() + ' total' : 'See original blog'}</div>
          </div>
          <div class="surface-content rounded-lg p-2.5">
            <div class="text-xs text-muted">Protein &amp; Fiber</div>
            <div class="text-base font-semibold text-main mt-0.5">${n.protein || '—'}${n.protein ? 'g <span class="text-xs font-normal text-muted">P</span>' : ''}</div>
            <div class="text-xs text-muted">${n.fiber ? `${n.fiber}g fiber / serv` : (rec.prepTime ? `Prep ${formatTime(rec.prepTime)}` : formatTime(rec.time))}</div>
          </div>
        </div>

        ${n.calories > 0 ? `
          <div class="surface-content rounded-lg p-3 space-y-2 tabular-nums">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-semibold text-main">Nutrition per Serving</span>
              <span class="text-muted">Calorie split: ${split.p}% P · ${split.c}% C · ${split.f}% F</span>
            </div>
            <div class="h-2 w-full rounded-full overflow-hidden flex gap-0.5">
              <div class="macro-protein h-full" style="width:${split.p}%"></div>
              <div class="macro-carbs h-full" style="width:${split.c}%"></div>
              <div class="macro-fat h-full" style="width:${split.f}%"></div>
            </div>
            <div class="grid grid-cols-4 gap-2 pt-0.5 text-xs">
              <div><span class="dot-protein">&#9679;</span> Protein: <span class="font-semibold text-main">${n.protein}g</span></div>
              <div><span class="dot-carbs">&#9679;</span> Carbs: <span class="font-semibold text-main">${n.carbs}g</span></div>
              <div><span class="dot-fat">&#9679;</span> Fat: <span class="font-semibold text-main">${n.fat}g</span></div>
              <div>Fiber: <span class="font-semibold text-main">${n.fiber}g</span></div>
            </div>
          </div>
        ` : ''}

        ${rec.kidNote ? `<div class="badge-accent rounded-lg p-3 text-xs"><span class="font-semibold">Zoe &amp; Clara / Family Note:</span> ${escapeHtml(rec.kidNote)}</div>` : ''}

        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <h4 class="font-semibold text-sm">Scaled Ingredients <span class="font-normal text-muted text-xs">(for ${scaled} ${scaled === 1 ? 'serving' : 'servings'})</span></h4>
            <span class="text-xs text-muted">Tap to check off while cooking</span>
          </div>
          ${(rec.ingredients || []).length
            ? `<ul class="space-y-1.5">${rec.ingredients.map((i, idx) => {
                const scaledQty = (parseFloat(i.qty) || 0) * mult;
                const u = normalizeUnit(i.unit);
                const uLabel = pluralizeUnit(scaledQty, u);
                const qtyStr = scaledQty > 0 ? (uLabel ? `${formatQty(scaledQty)} ${uLabel}` : formatQty(scaledQty)) : '';
                const isOnHand = isIngredientOnHand(i.item, onHandSet);
                const ev = evaluateIngredientRow(scaledQty, i.unit, i.item);
                const done = !!activeModalContext.checkedIngs[idx];
                return `
                  <li class="surface-content rounded-lg px-3 py-1.5 flex items-center justify-between gap-2 ${done ? 'opacity-50' : ''}">
                    <label class="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                      <input type="checkbox" ${done ? 'checked' : ''} onchange="toggleModalIngCheck(${idx})" class="rounded cursor-pointer" />
                      <span class="${done ? 'line-through text-muted' : ''}">
                        ${qtyStr ? `<span class="font-semibold text-accent">${escapeHtml(qtyStr)}</span> ` : ''}
                        <span class="text-main">${escapeHtml(i.item)}</span>
                      </span>
                    </label>
                    <div class="flex items-center gap-1.5 shrink-0 tabular-nums">
                      ${ev && ev.cost > 0 ? `<span class="text-xs text-muted">~${formatMoney(ev.cost)}</span>` : ''}
                      ${isOnHand ? `<span class="badge-accent text-xs px-1.5 py-0 rounded">&#10003; have it</span>` : `<span class="badge-warning text-xs px-1.5 py-0 rounded">+ need</span>`}
                    </div>
                  </li>
                `;
              }).join('')}</ul>`
            : `<p class="text-muted italic">No ingredients added yet — click Edit Recipe to add them.</p>`}
        </div>

        ${stepsHtml ? `<div class="space-y-2"><div class="flex items-center justify-between gap-2"><h4 class="font-semibold text-sm">Cooking Instructions</h4>${rec.isBlogDb && rec.hasArchivedSteps ? `<span class="badge-accent px-2 py-0.5 rounded-full text-[10px] font-medium">&#10003; Archived Offline</span>` : ''}</div><div class="surface-content rounded-lg p-3.5">${stepsHtml}</div></div>` : ''}
      `;

      const assignBenchBtn = document.getElementById('rv-assign-bench-btn');
      if (assignBenchBtn) assignBenchBtn.classList.toggle('hidden', isPersonal);

      const benchBtn = document.getElementById('rv-bench-btn');
      if (benchBtn) {
        benchBtn.classList.toggle('hidden', isPersonal);
        benchBtn.onclick = () => { promoteRecipeToPermanentBench(rec.id, false); renderRecipeViewModal(); };
      }

      const msBtn = document.getElementById('rv-mainstay-btn');
      msBtn.textContent = rec.mainstay ? '★ Starred Mainstay' : (isPersonal ? '☆ Mark as Mainstay' : '☆ Bench + Mainstay');
      msBtn.onclick = () => { toggleMainstay(rec.id); renderRecipeViewModal(); };

      const editBtn = document.getElementById('rv-edit-btn');
      editBtn.textContent = (isPersonal || isWeekOnly) ? 'Edit Recipe' : 'Customize Copy';
      editBtn.onclick = () => {
        closeModal('modal-recipe-view');
        if (isPersonal || isWeekOnly) {
          openRecipeEditor(rec.id);
        } else {
          openRecipeEditor(null, false, rec.ingredients.map(i => ({ ...i })), {
            name: rec.name,
            mealType: rec.mealType,
            servings: rec.servings || 4,
            time: rec.time || 30,
            skill: getRecipeSkill(rec),
            image: rec.image || '',
            source: rec.source || '',
            sourceUrl: rec.sourceUrl || '',
            notes: rec.notes || rec.description || '',
            day: activeModalContext?.day || 'Mon',
            slot: activeModalContext?.slot || (['Breakfast', 'Lunch', 'Dinner'].includes(rec.mealType) ? rec.mealType : 'Dinner'),
            scope: 'week'
          });
        }
      };
    }

    // =========================================================================
    // RECIPE EDITOR WITH LIVE 20854 CATALOG AUTO-CALCULATION
    // =========================================================================
    function collectEditorIngredients() {
      const list = [];
      document.querySelectorAll('#re-ingredients-rows .ing-row').forEach(row => {
        const item = row.querySelector('.ing-item').value.trim();
        if (!item) return;
        list.push({
          qty: parseFloat(row.querySelector('.ing-qty').value) || 0,
          unit: row.querySelector('.ing-unit').value.trim(),
          item,
          aisle: row.querySelector('.ing-aisle').value
        });
      });
      return list;
    }

    function updateEditorCostPreview() {
      const serv = parseInt(document.getElementById('re-servings').value, 10) || 4;
      const cost = parseFloat(document.getElementById('re-cost').value) || 0;
      const el = document.getElementById('re-total-cost-preview');
      if (el) el.textContent = `Total batch: ${formatMoney(serv * cost)}`;
    }

    function onEditorIngredientsChanged() {
      // Update each row's inline catalog pill + auto-fill aisle if matched
      document.querySelectorAll('#re-ingredients-rows .ing-row').forEach(row => {
        const qty = parseFloat(row.querySelector('.ing-qty').value) || 0;
        const unit = row.querySelector('.ing-unit').value.trim();
        const item = row.querySelector('.ing-item').value.trim();
        const badge = row.querySelector('.ing-calc-pill');
        const ev = item ? evaluateIngredientRow(qty, unit, item) : null;
        if (ev) {
          if (!row.dataset.aisleTouched) row.querySelector('.ing-aisle').value = ev.catalog.aisle;
          badge.innerHTML = `<span class="text-accent font-medium">~${formatMoney(ev.cost)}</span> &middot; ${Math.round(ev.cal)} cal · ${Math.round(ev.pro)}g P &middot; <span class="opacity-75">${ev.catalog.store === 'Whole Foods' ? 'WF' : 'Giant'}</span>`;
        } else if (item) {
          badge.innerHTML = `<span class="text-muted">Custom item (not in 20854 catalog)</span>`;
        } else {
          badge.innerHTML = '';
        }
      });

      const serv = parseInt(document.getElementById('re-servings').value, 10) || 4;
      const ings = collectEditorIngredients();
      const calc = calculateRecipeFromIngredients(ings, serv);
      const banner = document.getElementById('re-autocalc-banner');
      if (calc.matched > 0) {
        banner.innerHTML = `20854 Catalog matched <span class="font-semibold text-main">${calc.matched}/${calc.total}</span> ingredients &rarr; Est. <span class="font-semibold text-accent">${formatMoney(calc.costPerServing)}/serv</span> (${formatMoney(calc.totalCost)} total) &middot; ${calc.nutrition.calories} cal · ${calc.nutrition.protein}g P · ${calc.nutrition.carbs}g C · ${calc.nutrition.fat}g F · ${calc.nutrition.fiber}g Fb`;
      } else {
        banner.textContent = 'Start typing ingredients above (autocomplete enabled) to auto-estimate 20854 cost & USDA nutrition.';
      }

      if (document.getElementById('re-autocalc-live')?.checked && calc.matched > 0) {
        applyAutoCalcToEditor(true);
      } else {
        updateEditorCostPreview();
      }
    }

    function applyAutoCalcToEditor(silent = false) {
      const serv = parseInt(document.getElementById('re-servings').value, 10) || 4;
      const calc = calculateRecipeFromIngredients(collectEditorIngredients(), serv);
      if (calc.matched === 0) {
        if (!silent) showToast('Add catalog ingredients first to auto-calculate');
        return;
      }
      document.getElementById('re-cost').value = calc.costPerServing.toFixed(2);
      document.getElementById('re-cal').value = calc.nutrition.calories;
      document.getElementById('re-pro').value = calc.nutrition.protein;
      document.getElementById('re-carb').value = calc.nutrition.carbs;
      document.getElementById('re-fat').value = calc.nutrition.fat;
      document.getElementById('re-fib').value = calc.nutrition.fiber;
      updateEditorCostPreview();
      if (!silent) showToast(`Calculated ${formatMoney(calc.costPerServing)}/serv &amp; ${calc.nutrition.calories} cal from ${calc.matched} catalog ingredients!`);
    }

    let pendingEditorSourceMeta = null;
    let editorIsPermanentBench = false;

    function findScheduledSlotForRecipe(id) {
      if (!id) return null;
      const week = getCurrentWeekData();
      for (const d of DAYS) {
        for (const s of MEAL_SLOTS) {
          if (week.meals?.[d]?.[s]?.recipeId === id) return { day: d, slot: s };
        }
      }
      return null;
    }

    function setEditorScope(scope) {
      if (scope === 'week' && editorIsPermanentBench) {
        showToast('Already on your Permanent Bench — Permanent Bench recipes are kept across weeks.');
        scope = 'bench';
      }
      const hidden = document.getElementById('re-scope');
      if (hidden) hidden.value = scope;
      if (scope === 'week') {
        const chk = document.getElementById('re-assign-check');
        if (chk) chk.checked = true;
      }
      updateEditorScopeUI();
    }

    function updateEditorScopeUI() {
      const scope = document.getElementById('re-scope')?.value || 'bench';
      const isWeek = scope === 'week';
      const weekBtn = document.getElementById('re-scope-week-btn');
      const benchBtn = document.getElementById('re-scope-bench-btn');
      const helpEl = document.getElementById('re-scope-help');
      const mainstayWrap = document.getElementById('re-mainstay-wrap');
      const assignChk = document.getElementById('re-assign-check');
      const assignLabel = document.getElementById('re-assign-label');
      const assignDay = document.getElementById('re-assign-day');
      const assignSlot = document.getElementById('re-assign-slot');
      const saveBtn = document.querySelector('#recipe-editor-form button[type="submit"]');

      if (weekBtn) {
        weekBtn.className = `px-2.5 py-1 rounded-md font-medium ${editorIsPermanentBench ? 'opacity-40 cursor-not-allowed tab-inactive' : (isWeek ? 'cursor-pointer tab-active' : 'cursor-pointer tab-inactive')}`;
        weekBtn.disabled = editorIsPermanentBench;
        weekBtn.title = editorIsPermanentBench ? 'Existing Permanent Bench recipes stay on your bench' : 'Save only for this week (does not add to your Permanent Bench)';
      }
      if (benchBtn) {
        benchBtn.className = `px-2.5 py-1 rounded-md font-medium cursor-pointer ${!isWeek ? 'tab-active' : 'tab-inactive'}`;
      }
      if (helpEl) {
        if (isWeek) {
          helpEl.innerHTML = `Stays <strong>only in this week&rsquo;s plan</strong> (marked <span class="badge-pill px-1 py-0 rounded text-[10px]">Wk</span> &amp; flows into Shopping List). Your Permanent Bench stays at <strong>${state.recipes.length}</strong> recipes &mdash; promote it anytime.`;
        } else if (editorIsPermanentBench) {
          helpEl.innerHTML = `Lives on your <strong>Permanent Bench</strong> (${state.recipes.length} curated family recipes). Edits update across all weeks.`;
        } else {
          helpEl.innerHTML = `Saves permanently to <strong>My Bench</strong> (${state.recipes.length} &rarr; ${state.recipes.length + 1}) so it&rsquo;s always ready to pick in future weeks.`;
        }
      }
      if (mainstayWrap) mainstayWrap.classList.toggle('hidden', isWeek);
      if (assignLabel) assignLabel.textContent = isWeek ? "Put on this week's menu:" : "Also put on this week's menu:";

      const checked = !!assignChk?.checked;
      if (assignDay) {
        assignDay.disabled = !checked;
        assignDay.classList.toggle('opacity-50', !checked);
      }
      if (assignSlot) {
        assignSlot.disabled = !checked;
        assignSlot.classList.toggle('opacity-50', !checked);
      }
      if (saveBtn) {
        saveBtn.textContent = isWeek
          ? 'Save for This Week'
          : (editorIsPermanentBench ? 'Save Bench Recipe' : 'Save to Permanent Bench');
      }
    }

    function openRecipeEditor(id, defaultMainstay = false, prefillIngredients = null, prefillMeta = null) {
      if (!prefillMeta) pendingRecipeSlotLink = null;
      const rec = id ? getRecipeById(id) : null;
      editorIsPermanentBench = Boolean(rec && isOnPermanentBench(rec.id));
      const isEditingWeekOnly = Boolean(rec && isWeekOnlyRecipe(rec.id));
      pendingEditorSourceMeta = rec
        ? { source: rec.source || '', sourceUrl: rec.sourceUrl || '' }
        : (prefillMeta && (prefillMeta.source || prefillMeta.sourceUrl)
            ? { source: prefillMeta.source || '', sourceUrl: prefillMeta.sourceUrl || '' }
            : null);

      const n = rec ? getRecipeNutrition(rec) : { calories: 400, protein: 22, carbs: 38, fat: 15, fiber: 4 };
      const mealType = rec ? (rec.mealType || 'Dinner') : (prefillMeta?.mealType || 'Dinner');
      document.getElementById('re-heading').textContent = rec
        ? (isEditingWeekOnly ? 'Edit Week-Only Recipe' : 'Edit Bench Recipe')
        : (prefillIngredients ? 'Build Recipe from Selected Ingredients' : (prefillMeta?.name ? `Save "${prefillMeta.name}" as Recipe` : 'Build New Recipe'));
      document.getElementById('re-id').value = rec ? rec.id : '';
      document.getElementById('re-name').value = rec ? rec.name : (prefillMeta?.name || '');
      document.getElementById('re-mainstay').checked = rec ? !!rec.mainstay : !!defaultMainstay;
      document.getElementById('re-mealtype').value = mealType;
      document.getElementById('re-servings').value = rec ? (rec.servings || 4) : (prefillMeta?.servings || 4);
      document.getElementById('re-time').value = rec ? (rec.time || 30) : (prefillMeta?.time || 30);
      document.getElementById('re-cost').value = rec ? getRecipeCostPerServing(rec).toFixed(2) : '3.00';
      document.getElementById('re-skill').value = rec ? getRecipeSkill(rec) : (prefillMeta?.skill || 'Easy');
      document.getElementById('re-image').value = rec ? (rec.image || '') : (prefillMeta?.image || '');
      document.getElementById('re-cal').value = n.calories;
      document.getElementById('re-pro').value = n.protein;
      document.getElementById('re-carb').value = n.carbs;
      document.getElementById('re-fat').value = n.fat;
      document.getElementById('re-fib').value = n.fiber;
      document.getElementById('re-kidnote').value = rec ? (rec.kidNote || '') : '';
      document.getElementById('re-tags').value = rec ? (rec.tags || []).join(', ') : '';
      document.getElementById('re-notes').value = rec ? (rec.notes || '') : (prefillMeta?.notes || '');
      document.getElementById('re-delete-btn').classList.toggle('hidden', !rec);
      document.getElementById('re-delete-btn').textContent = isEditingWeekOnly ? 'Remove Week Recipe' : 'Delete Recipe';
      document.getElementById('re-autocalc-live').checked = !rec;

      // Populate inline day/slot assignment selector
      const daySel = document.getElementById('re-assign-day');
      const slotSel = document.getElementById('re-assign-slot');
      if (daySel) {
        daySel.innerHTML = DAYS.map(d => `<option value="${d}">${DAY_NAMES[d]}</option>`).join('');
      }
      const existingSlot = rec ? findScheduledSlotForRecipe(rec.id) : null;
      const targetDay = pendingRecipeSlotLink?.day || prefillMeta?.day || existingSlot?.day || 'Mon';
      const defaultSlot = ['Breakfast', 'Lunch', 'Dinner'].includes(mealType) ? mealType : 'Dinner';
      const targetSlot = pendingRecipeSlotLink?.slot || prefillMeta?.slot || existingSlot?.slot || defaultSlot;
      if (daySel) daySel.value = DAYS.includes(targetDay) ? targetDay : 'Mon';
      if (slotSel) slotSel.value = MEAL_SLOTS.includes(targetSlot) ? targetSlot : 'Dinner';

      const initialScope = editorIsPermanentBench
        ? 'bench'
        : (isEditingWeekOnly ? 'week' : (prefillMeta?.scope === 'week' ? 'week' : 'bench'));
      const assignChk = document.getElementById('re-assign-check');
      if (assignChk) {
        assignChk.checked = initialScope === 'week'
          ? true
          : Boolean(pendingRecipeSlotLink || prefillMeta?.day);
      }
      setEditorScope(initialScope);

      const rowsEl = document.getElementById('re-ingredients-rows');
      rowsEl.innerHTML = '';
      const initialIngs = (prefillIngredients && prefillIngredients.length)
        ? prefillIngredients
        : (rec && rec.ingredients.length ? rec.ingredients : [{ qty: 1, unit: 'lb', item: '', aisle: 'Meat & Protein' }]);
      initialIngs.forEach(addIngredientRow);
      onEditorIngredientsChanged();
      document.getElementById('modal-recipe-editor').classList.remove('hidden');
    }

    function addIngredientRow(ing = { qty: 1, unit: '', item: '', aisle: 'Produce' }) {
      const div = document.createElement('div');
      div.className = 'ing-row surface-content rounded-lg p-1.5 space-y-1';
      div.innerHTML = `
        <div class="grid grid-cols-12 gap-1.5 items-center">
          <input type="number" step="any" min="0" value="${ing.qty ?? ''}" oninput="onEditorIngredientsChanged()" placeholder="Qty" class="ing-qty input-field rounded px-2 py-1 col-span-2" />
          <input type="text" value="${escapeHtml(ing.unit || '')}" oninput="onEditorIngredientsChanged()" placeholder="Unit" class="ing-unit input-field rounded px-2 py-1 col-span-2" />
          <input type="text" list="dl-ingredients" value="${escapeHtml(ing.item || '')}" oninput="onEditorIngredientsChanged()" placeholder="Pick or type ingredient..." class="ing-item input-field rounded px-2 py-1 col-span-4" />
          <select onchange="this.closest('.ing-row').dataset.aisleTouched='1'" class="ing-aisle input-field rounded px-1.5 py-1 col-span-3">${AISLES.map(a => `<option value="${a}" ${a === ing.aisle ? 'selected' : ''}>${a}</option>`).join('')}</select>
          <button type="button" onclick="this.closest('.ing-row').remove(); onEditorIngredientsChanged()" class="text-muted hover:text-error text-center cursor-pointer col-span-1">&times;</button>
        </div>
        <div class="ing-calc-pill text-xs px-1 tabular-nums"></div>
      `;
      document.getElementById('re-ingredients-rows').appendChild(div);
      onEditorIngredientsChanged();
    }

    function saveRecipeForm(e) {
      e.preventDefault();
      const rawScope = document.getElementById('re-scope')?.value || 'bench';
      const existingId = document.getElementById('re-id').value;
      const scope = (rawScope === 'week' && !isOnPermanentBench(existingId)) ? 'week' : 'bench';
      const id = existingId || ((scope === 'week' ? 'wk-' : 'r-') + Date.now());
      const ingredients = collectEditorIngredients();
      const costVal = parseFloat(document.getElementById('re-cost').value);
      const obj = {
        id,
        name: document.getElementById('re-name').value.trim(),
        mainstay: scope === 'bench' ? document.getElementById('re-mainstay').checked : false,
        mealType: document.getElementById('re-mealtype').value,
        skill: document.getElementById('re-skill').value || 'Easy',
        image: (document.getElementById('re-image').value || '').trim(),
        servings: parseInt(document.getElementById('re-servings').value, 10) || 4,
        time: parseInt(document.getElementById('re-time').value, 10) || 30,
        costPerServing: !isNaN(costVal) && costVal >= 0 ? Math.round(costVal * 100) / 100 : 3.00,
        nutrition: {
          calories: parseInt(document.getElementById('re-cal').value, 10) || 0,
          protein: parseInt(document.getElementById('re-pro').value, 10) || 0,
          carbs: parseInt(document.getElementById('re-carb').value, 10) || 0,
          fat: parseInt(document.getElementById('re-fat').value, 10) || 0,
          fiber: parseInt(document.getElementById('re-fib').value, 10) || 0
        },
        kidNote: document.getElementById('re-kidnote').value.trim(),
        tags: document.getElementById('re-tags').value.split(',').map(s => s.trim()).filter(Boolean),
        ingredients,
        notes: document.getElementById('re-notes').value.trim()
      };
      if (pendingEditorSourceMeta?.source) obj.source = pendingEditorSourceMeta.source;
      if (pendingEditorSourceMeta?.sourceUrl) obj.sourceUrl = pendingEditorSourceMeta.sourceUrl;

      const week = getCurrentWeekData();
      let destMsg = '';

      if (scope === 'week') {
        obj.weekOnly = true;
        if (!week.weekRecipes) week.weekRecipes = {};
        week.weekRecipes[id] = obj;
        destMsg = ' (just for this week)';
      } else {
        const idx = state.recipes.findIndex(r => r.id === id);
        if (idx >= 0) {
          if (!obj.source && state.recipes[idx].source) obj.source = state.recipes[idx].source;
          if (!obj.sourceUrl && state.recipes[idx].sourceUrl) obj.sourceUrl = state.recipes[idx].sourceUrl;
          state.recipes[idx] = obj;
          destMsg = ' on Permanent Bench';
        } else {
          state.recipes.unshift(obj);
          destMsg = ` to Permanent Bench (${state.recipes.length})`;
        }
        // If promoting a week-only recipe to Permanent Bench, clean up its temporary week-only entry
        for (const wk of Object.values(state.weeks || {})) {
          if (wk?.weekRecipes?.[id]) delete wk.weekRecipes[id];
        }
      }

      let linkedMsg = '';
      const assignChecked = !!document.getElementById('re-assign-check')?.checked;
      const targetDay = pendingRecipeSlotLink?.day || (assignChecked ? document.getElementById('re-assign-day')?.value : null);
      const targetSlot = pendingRecipeSlotLink?.slot || (assignChecked ? document.getElementById('re-assign-slot')?.value : null);
      if (targetDay && targetSlot && week.meals?.[targetDay]?.[targetSlot]) {
        const slotEntry = week.meals[targetDay][targetSlot];
        slotEntry.recipeId = obj.id;
        slotEntry.customText = '';
        if (!slotEntry.servings || slotEntry.servings === 0) slotEntry.servings = obj.servings || 4;
        linkedMsg = ` & scheduled for ${DAY_NAMES[targetDay]} ${targetSlot}`;
      }

      pendingRecipeSlotLink = null;
      pendingEditorSourceMeta = null;
      editorIsPermanentBench = false;

      closeModal('modal-recipe-editor');
      renderAll();
      showToast(`Saved "${obj.name}"${destMsg}${linkedMsg}`);
    }

    function deleteCurrentRecipe() {
      const id = document.getElementById('re-id').value;
      if (!id) return;
      if (isWeekOnlyRecipe(id)) {
        if (!confirm('Remove this week-only recipe from this week?')) return;
        for (const wk of Object.values(state.weeks || {})) {
          if (wk?.weekRecipes?.[id]) delete wk.weekRecipes[id];
          for (const d of DAYS) {
            for (const s of MEAL_SLOTS) {
              if (wk?.meals?.[d]?.[s]?.recipeId === id) {
                wk.meals[d][s].recipeId = '';
                wk.meals[d][s].customText = '';
              }
            }
          }
        }
        closeModal('modal-recipe-editor');
        renderAll();
        showToast('Removed week-only recipe');
        return;
      }
      if (!confirm('Delete this recipe from your Permanent Bench?')) return;
      state.recipes = state.recipes.filter(r => r.id !== id);
      closeModal('modal-recipe-editor');
      renderAll();
    }

