    // =========================================================================
    // SEARCHABLE MEAL COMBOBOX (MAIN + UP TO 3 SIDE / FOOD ITEM SPOTS PER MEAL)
    // =========================================================================
    const MAX_MEAL_SIDES = 3; // Main + 3 Sides = 4 total spots per meal
    let mealCombo = {
      open: false,
      day: null,
      slot: null,
      sideIdx: null, // null = main dish (spot 1), 0..2 = side/food spots 2..4
      inputEl: null,
      filterActive: false,
      mode: 'slot',
      skillFilter: 'ALL',
      timeFilter: 'ALL',
      activeIdx: -1,
      options: [],
      committed: false
    };
    let pendingRecipeSlotLink = null;
    const expandedSideSlots = new Map(); // tracks `${day}-${slot}` -> visible side count (2 or 3)

    function getMealEntryDisplayText(entry, recipeMap) {
      if (!entry) return '';
      if (entry.recipeId === '__CUSTOM__' || entry.recipeId === '__FOOD__') return (entry.customText || entry.foodLabel || '').trim();
      if (entry.recipeId) {
        const rec = recipeMap ? recipeMap.get(entry.recipeId) : getRecipeById(entry.recipeId);
        return rec ? rec.name : '';
      }
      return (entry.customText || '').trim();
    }

    function getSideDisplayText(side, recipeMap) {
      if (!side) return '';
      if (side.type === 'recipe' && side.recipeId) {
        const rec = recipeMap ? recipeMap.get(side.recipeId) : getRecipeById(side.recipeId);
        return rec ? rec.name : (side.label || '');
      }
      return (side.label || side.item || side.customText || '').trim();
    }

    function getAllIndividualFoodOptions() {
      const seen = new Set();
      const list = [];
      for (const q of (QUICK_SIDE_FOODS || [])) {
        const k = q.name.toLowerCase();
        if (seen.has(k)) continue;
        seen.add(k);
        list.push({ ...q, isQuickSide: true });
      }
      for (const c of (state.ingredientCatalog || [])) {
        const k = (c.name || '').trim().toLowerCase();
        if (!k || seen.has(k)) continue;
        seen.add(k);
        const cap = c.name.charAt(0).toUpperCase() + c.name.slice(1);
        list.push({
          name: cap,
          item: c.name,
          qty: 1,
          unit: c.unit || 'serving',
          aisle: c.aisle || guessAisle(c.name),
          cost: typeof c.unitPrice === 'number' ? Math.min(3.5, Math.max(0.25, c.unitPrice)) : 0.75,
          cal: c.cal || 0,
          pro: c.pro || 0,
          carb: c.carb || 0,
          fat: c.fat || 0,
          fib: c.fib || 0,
          group: c.aisle || 'Catalog Food',
          isQuickSide: false
        });
      }
      return list;
    }

    function escapeRegExp(str) {
      return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function highlightComboMatch(text, tokens) {
      const raw = String(text || '');
      const clean = (tokens || []).map(t => t.trim()).filter(Boolean);
      if (!clean.length) return escapeHtml(raw);
      const unique = [...new Set(clean)].sort((a, b) => b.length - a.length);
      const re = new RegExp(`(${unique.map(escapeRegExp).join('|')})`, 'gi');
      let out = '';
      let lastIdx = 0;
      raw.replace(re, (match, _g, offset) => {
        if (offset > lastIdx) out += escapeHtml(raw.slice(lastIdx, offset));
        out += `<mark class="meal-combo-match">${escapeHtml(match)}</mark>`;
        lastIdx = offset + match.length;
        return match;
      });
      if (lastIdx < raw.length) out += escapeHtml(raw.slice(lastIdx));
      return out;
    }

    function scoreRecipeComboMatch(rec, queryLower, tokens) {
      const nameLower = (rec.name || '').toLowerCase();
      const ingItems = (rec.ingredients || []).map(i => (i.item || '').trim()).filter(Boolean);
      const ingLower = ingItems.join(' ').toLowerCase();
      const tagsLower = (rec.tags || []).join(' ').toLowerCase();
      const metaLower = `${rec.mealType || ''} ${rec.kidNote || ''}`.toLowerCase();
      const haystack = `${nameLower} ${tagsLower} ${metaLower} ${ingLower}`;
      if (!tokens.every(t => haystack.includes(t))) return null;

      let score = 140;
      if (nameLower === queryLower) score = 1000;
      else if (nameLower.startsWith(queryLower)) score = 600;
      else if (nameLower.includes(queryLower)) score = 420;
      else if (tokens.every(t => nameLower.includes(t))) score = 300;
      else if (tokens.every(t => (nameLower + ' ' + tagsLower).includes(t))) score = 220;

      let matchedIng = '';
      if (!tokens.every(t => nameLower.includes(t))) {
        const hit = ingItems.find(it => tokens.some(t => !nameLower.includes(t) && it.toLowerCase().includes(t)));
        if (hit) matchedIng = hit;
      }
      return { score, matchedIng };
    }

    function getScheduledRecipeIdsThisWeek() {
      const week = getCurrentWeekData();
      const ids = new Set();
      for (const d of DAYS) {
        const dm = week.meals?.[d];
        if (!dm) continue;
        for (const s of ['Breakfast', 'Lunch', 'Dinner']) {
          const rid = dm[s]?.recipeId;
          if (rid && rid !== '__CUSTOM__' && rid !== '__FOOD__') ids.add(rid);
          for (const sd of (dm[s]?.sides || [])) {
            if (sd && sd.type === 'recipe' && sd.recipeId) ids.add(sd.recipeId);
          }
        }
      }
      return ids;
    }

    function closeMealCombo() {
      const pop = document.getElementById('meal-combo-popover');
      if (pop) pop.classList.add('hidden');
      if (mealCombo.inputEl) mealCombo.inputEl.setAttribute('aria-expanded', 'false');
      mealCombo.open = false;
      mealCombo.day = null;
      mealCombo.slot = null;
      mealCombo.sideIdx = null;
      mealCombo.inputEl = null;
      mealCombo.filterActive = false;
      mealCombo.activeIdx = -1;
      mealCombo.options = [];
    }

    function openMealCombo(day, slot, inputEl, forceBrowse = false, sideIdx = null) {
      if (!inputEl) return;
      const sIdx = (typeof sideIdx === 'number' && !Number.isNaN(sideIdx)) ? sideIdx : null;
      const alreadySame = mealCombo.open && mealCombo.day === day && mealCombo.slot === slot && mealCombo.sideIdx === sIdx;
      if (mealCombo.inputEl && mealCombo.inputEl !== inputEl) {
        mealCombo.inputEl.setAttribute('aria-expanded', 'false');
      }
      mealCombo.open = true;
      mealCombo.day = day;
      mealCombo.slot = slot;
      mealCombo.sideIdx = sIdx;
      mealCombo.inputEl = inputEl;
      mealCombo.filterActive = false;
      if (!alreadySame) {
        mealCombo.mode = sIdx !== null ? 'foods' : 'slot';
        mealCombo.skillFilter = 'ALL';
        mealCombo.timeFilter = 'ALL';
      }
      mealCombo.activeIdx = -1;
      mealCombo.committed = false;
      inputEl.setAttribute('aria-expanded', 'true');

      if (!forceBrowse && inputEl.value && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
        setTimeout(() => {
          if (document.activeElement === inputEl && !mealCombo.filterActive) {
            try { inputEl.select(); } catch (e) {}
          }
        }, 0);
      }
      renderMealComboPopover();
      positionMealComboPopover();
    }

    function toggleMealCombo(day, slot, sideIdx = null) {
      const sIdx = (typeof sideIdx === 'number' && !Number.isNaN(sideIdx)) ? sideIdx : null;
      const inputId = sIdx !== null ? `meal-side-${day}-${slot}-${sIdx}` : `meal-input-${day}-${slot}`;
      const inputEl = document.getElementById(inputId);
      if (!inputEl) return;
      if (mealCombo.open && mealCombo.day === day && mealCombo.slot === slot && mealCombo.sideIdx === sIdx) {
        mealCombo.committed = true;
        closeMealCombo();
        inputEl.blur();
        return;
      }
      inputEl.focus();
      openMealCombo(day, slot, inputEl, true, sIdx);
    }

    function onMealComboInput(day, slot, inputEl, sideIdx = null) {
      const sIdx = (typeof sideIdx === 'number' && !Number.isNaN(sideIdx)) ? sideIdx : null;
      if (!mealCombo.open || mealCombo.day !== day || mealCombo.slot !== slot || mealCombo.sideIdx !== sIdx) {
        mealCombo.open = true;
        mealCombo.day = day;
        mealCombo.slot = slot;
        mealCombo.sideIdx = sIdx;
        mealCombo.inputEl = inputEl;
        mealCombo.mode = sIdx !== null ? 'foods' : 'slot';
        mealCombo.skillFilter = 'ALL';
        mealCombo.timeFilter = 'ALL';
        inputEl.setAttribute('aria-expanded', 'true');
      }
      mealCombo.committed = false;
      mealCombo.filterActive = true;
      const hasQuery = inputEl.value.trim().length > 0;
      mealCombo.activeIdx = hasQuery ? 0 : -1;
      renderMealComboPopover();
      positionMealComboPopover();
    }

    function setMealComboMode(mode) {
      if (!mealCombo.open) return;
      mealCombo.mode = mode;
      mealCombo.filterActive = false;
      mealCombo.activeIdx = -1;
      renderMealComboPopover();
      positionMealComboPopover();
    }

    function toggleMealComboSkill(sk) {
      if (!mealCombo.open) return;
      mealCombo.skillFilter = mealCombo.skillFilter === sk ? 'ALL' : sk;
      mealCombo.activeIdx = -1;
      renderMealComboPopover();
      positionMealComboPopover();
    }

    function toggleMealComboTime(tf) {
      if (!mealCombo.open) return;
      mealCombo.timeFilter = mealCombo.timeFilter === tf ? 'ALL' : tf;
      mealCombo.activeIdx = -1;
      renderMealComboPopover();
      positionMealComboPopover();
    }

    function toggleMealComboDayPreset(kind) {
      if (!mealCombo.open) return;
      if (kind === 'weekday') {
        const already = mealCombo.skillFilter === 'EasyMed' && mealCombo.timeFilter === '45';
        mealCombo.skillFilter = already ? 'ALL' : 'EasyMed';
        mealCombo.timeFilter = already ? 'ALL' : '45';
      } else {
        const already = mealCombo.skillFilter === 'Project';
        mealCombo.skillFilter = already ? 'ALL' : 'Project';
        mealCombo.timeFilter = 'ALL';
      }
      mealCombo.activeIdx = -1;
      renderMealComboPopover();
      positionMealComboPopover();
    }

    function positionMealComboPopover() {
      const pop = document.getElementById('meal-combo-popover');
      if (!pop || !mealCombo.open || !mealCombo.inputEl || !document.body.contains(mealCombo.inputEl)) return;
      const rect = mealCombo.inputEl.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        pop.classList.add('hidden');
        return;
      }
      pop.classList.remove('hidden');

      const width = Math.min(window.innerWidth - 20, Math.max(rect.width, 388));
      const left = Math.max(10, Math.min(rect.left, window.innerWidth - width - 10));
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;

      pop.style.width = `${Math.round(width)}px`;
      pop.style.left = `${Math.round(left)}px`;

      if (spaceBelow >= 230 || spaceBelow >= spaceAbove) {
        pop.style.top = `${Math.round(rect.bottom + 4)}px`;
        pop.style.bottom = 'auto';
        pop.style.maxHeight = `${Math.min(360, Math.max(180, Math.floor(spaceBelow)))}px`;
      } else {
        pop.style.top = 'auto';
        pop.style.bottom = `${Math.round(window.innerHeight - rect.top + 4)}px`;
        pop.style.maxHeight = `${Math.min(360, Math.max(180, Math.floor(spaceAbove)))}px`;
      }
    }

    function renderMealComboPopover() {
      const pop = document.getElementById('meal-combo-popover');
      if (!pop || !mealCombo.open) return;

      const { day, slot, sideIdx, inputEl, filterActive, mode, skillFilter, timeFilter } = mealCombo;
      const isSideSpot = sideIdx !== null;
      const week = getCurrentWeekData();
      const entry = week.meals?.[day]?.[slot] || { recipeId: '', customText: '', servings: 4, cook: 'Together', sides: [] };
      const currentSide = isSideSpot ? (entry.sides?.[sideIdx] || null) : null;
      const rawQuery = (inputEl?.value || '').trim();
      const queryLower = rawQuery.toLowerCase();
      const tokens = queryLower ? queryLower.split(/\s+/).filter(Boolean) : [];
      const isSearching = filterActive && tokens.length > 0;
      const isWeekendOrHol = day === 'Sat' || day === 'Sun' || !!week.holidays?.[day];

      const onHandSet = getOnHandSet();
      const usedIds = getScheduledRecipeIdsThisWeek();
      const weekOnlyRecipes = Object.values(week.weekRecipes || {}).filter(r => r && !state.recipes.some(p => p.id === r.id));
      const personalAndWeek = [...state.recipes, ...weekOnlyRecipes];
      const statsMap = new Map(personalAndWeek.map(r => [r.id, getRecipeOnHandStats(r, onHandSet)]));
      const personalIdSet = new Set(personalAndWeek.map(r => r.id));
      const allFoods = getAllIndividualFoodOptions();

      const passesSkillAndTime = r => matchesSkillFilter(r, skillFilter) && matchesTimeFilter(r, timeFilter);

      const options = [];
      const renderFoodRow = f => {
        const idx = options.length;
        options.push({ type: 'food', food: f });
        const curLabel = isSideSpot ? getSideDisplayText(currentSide) : getMealEntryDisplayText(entry);
        const isSelected = curLabel.toLowerCase() === f.name.toLowerCase();
        const isActive = idx === mealCombo.activeIdx;
        const onHand = isIngredientOnHand(f.item || f.name, onHandSet);
        return `
          <button type="button"
                  data-combo-idx="${idx}"
                  onclick="selectMealComboOption(${idx})"
                  class="meal-combo-option w-full text-left px-2 py-1.5 rounded-lg cursor-pointer flex items-center justify-between gap-2 ${isSelected ? 'is-selected' : ''} ${isActive ? 'is-active' : ''}">
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="text-xs shrink-0">&#127822;</span>
                <span class="font-medium text-main truncate">${highlightComboMatch(f.name, isSearching ? tokens : [])}</span>
                ${isSelected ? '<span class="text-accent font-semibold text-[11px]">&#10003;</span>' : ''}
              </div>
              <div class="text-[11px] text-muted truncate tabular-nums">
                ${escapeHtml(f.aisle || 'Grocery')}${f.cal ? ` &middot; ${f.cal} cal` : ''}${f.cost ? ` &middot; ~${formatMoney(f.cost)}/srv` : ''}
              </div>
            </div>
            <span class="flex items-center gap-1 shrink-0">
              ${onHand
                ? `<span class="badge-accent px-1.5 py-0 rounded-full text-[10px] font-medium">&#10003; On hand</span>`
                : `<span class="badge-pill px-1.5 py-0 rounded-full text-[10px] font-medium">+ Shop list</span>`}
              ${isActive ? '<span class="text-[10px] text-accent font-medium">&crarr;</span>' : ''}
            </span>
          </button>
        `;
      };

      const renderRecipeRow = (r, matchedIng = '') => {
        const idx = options.length;
        options.push({ type: 'recipe', recipeId: r.id });
        const isSelected = isSideSpot
          ? (currentSide?.type === 'recipe' && currentSide.recipeId === r.id)
          : (entry.recipeId === r.id);
        const isActive = idx === mealCombo.activeIdx;
        let st = statsMap.get(r.id);
        if (!st) { st = getRecipeOnHandStats(r, onHandSet); statsMap.set(r.id, st); }
        const unitCost = getRecipeCostPerServing(r);
        const n = getRecipeNutrition(r);
        const inWeek = usedIds.has(r.id) && !isSelected;
        const sk = getRecipeSkill(r);

        const missingList = st.missing || [];
        const missingPreview = missingList.slice(0, 3).map(s => s.replace(/\([^)]*\)/g, '').trim()).join(', ')
          + (missingList.length > 3 ? ` +${missingList.length - 3} more` : '');
        const missingTitle = missingList.length ? `New items needed: ${missingList.join(', ')}` : 'All ingredients already on hand!';
        const readyBadge = st.total > 0
          ? (st.ready
              ? `<span class="badge-accent px-1.5 py-0 rounded-full text-[10px] font-medium shrink-0" title="All ${st.total} ingredients already on hand">&#10003; Have all</span>`
              : `<span class="badge-warning px-1.5 py-0 rounded-full text-[10px] font-medium tabular-nums shrink-0" title="${escapeHtml(missingTitle)}">&#9888; +${missingList.length} new</span>`)
          : '';

        return `
          <button type="button"
                  data-combo-idx="${idx}"
                  onclick="selectMealComboOption(${idx})"
                  title="${escapeHtml(missingTitle)}"
                  class="meal-combo-option w-full text-left px-2 py-1.5 rounded-lg cursor-pointer flex items-center gap-2 ${isSelected ? 'is-selected' : ''} ${isActive ? 'is-active' : ''}">
            ${r.image ? `<img src="${escapeHtml(r.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()" class="w-9 h-9 rounded-md object-cover shrink-0 surface-subtle" />` : ''}
            <div class="flex-1 min-w-0 flex flex-col gap-0.5">
              <div class="flex items-center justify-between gap-1.5 min-w-0">
                <span class="font-medium text-main truncate">
                  ${r.mainstay ? '<span class="star-on mr-0.5">&#9733;</span>' : ''}${highlightComboMatch(r.name, isSearching ? tokens : [])}
                </span>
                <span class="flex items-center gap-1 shrink-0">
                  ${isSelected ? '<span class="text-accent font-semibold text-[11px]">&#10003;</span>' : ''}
                  ${r.weekOnly ? '<span class="badge-pill px-1 py-0 rounded text-[10px]">Wk</span>' : ''}
                  ${inWeek ? '<span class="badge-pill px-1 py-0 rounded text-[10px] opacity-80">In week</span>' : ''}
                  ${skillBadgeHtml(sk, true)}
                  ${readyBadge}
                  ${isActive ? '<span class="text-[10px] text-accent font-medium">&crarr;</span>' : ''}
                </span>
              </div>
              <div class="flex items-center justify-between gap-2 text-[11px] text-muted tabular-nums">
                <span class="truncate">
                  ${r.isBlogDb ? `<span class="font-medium text-main">${escapeHtml(r.source)}</span>${r.rating ? ` &middot; &#9733;${r.rating.toFixed(1)}` : ''} &middot; ` : ''}
                  ${unitCost > 0 ? `${formatMoney(unitCost)}/ea` : '$0'}
                  ${n.calories ? ` &middot; ${n.calories} cal${n.protein ? ` &middot; ${n.protein}g P` : ''}` : ''}
                  ${r.time ? ` &middot; ${formatTime(r.time)}` : ''}
                  ${r.mealType !== slot ? ` &middot; ${escapeHtml(r.mealType)}` : ''}
                </span>
                ${matchedIng ? `<span class="text-accent shrink-0 truncate max-w-[100px]">Has: ${escapeHtml(matchedIng)}</span>` : ''}
              </div>
              ${missingList.length > 0 ? `<div class="text-[10px] text-warning truncate">&#9888; Need: ${escapeHtml(missingPreview)}</div>` : ''}
            </div>
          </button>
        `;
      };

      const renderCustomRow = (text, pinned = false) => {
        const idx = options.length;
        options.push({ type: 'custom', text });
        const isActive = idx === mealCombo.activeIdx;
        const kindLabel = isSideSpot ? 'side / food item' : 'custom meal';
        const subLabel = isSideSpot
          ? `Adds "${text}" to ${DAY_NAMES[day]} ${slot} & shopping list`
          : `Save typed meal to ${DAY_NAMES[day]} ${slot}`;
        return `
          <button type="button"
                  data-combo-idx="${idx}"
                  onclick="selectMealComboOption(${idx})"
                  class="meal-combo-option w-full text-left px-2.5 py-2 ${pinned ? 'border-t border-card surface-content' : 'rounded-lg'} cursor-pointer flex items-center justify-between gap-2 ${isActive ? 'is-active' : ''}">
            <div class="min-w-0">
              <div class="font-medium text-main truncate">&#9998; Use &ldquo;${escapeHtml(text)}&rdquo; as ${kindLabel}</div>
              <div class="text-[11px] text-muted truncate">${escapeHtml(subLabel)}</div>
            </div>
            <span class="badge-accent px-1.5 py-0.5 rounded text-[10px] font-medium shrink-0">Enter &crarr;</span>
          </button>
        `;
      };

      let listHtml = '';
      let pinnedCustomHtml = '';

      if (isSearching) {
        const foodMatches = [];
        let hasExactMatch = false;
        for (const f of allFoods) {
          const hay = `${f.name} ${f.item || ''} ${f.group || ''} ${f.aisle || ''}`.toLowerCase();
          if (!tokens.every(t => hay.includes(t))) continue;
          const nLow = f.name.toLowerCase();
          if (nLow === queryLower || (f.item || '').toLowerCase() === queryLower) hasExactMatch = true;
          let sc = f.isQuickSide ? 260 : 160;
          if (nLow === queryLower) sc += 500;
          else if (nLow.startsWith(queryLower)) sc += 260;
          else if (nLow.includes(queryLower)) sc += 140;
          foodMatches.push({ f, score: sc });
        }
        foodMatches.sort((a, b) => (b.score - a.score) || a.f.name.localeCompare(b.f.name));

        const scored = [];
        const weekScored = [];
        for (const r of state.recipes) {
          if (!passesSkillAndTime(r)) continue;
          const hit = scoreRecipeComboMatch(r, queryLower, tokens);
          if (!hit) continue;
          if (r.name.trim().toLowerCase() === queryLower) hasExactMatch = true;
          scored.push({ r, score: hit.score, matchedIng: hit.matchedIng });
        }
        scored.sort((a, b) =>
          (b.score - a.score) ||
          ((b.r.mealType === (isSideSpot ? 'Side' : slot) ? 1 : 0) - (a.r.mealType === (isSideSpot ? 'Side' : slot) ? 1 : 0)) ||
          ((b.r.mainstay ? 1 : 0) - (a.r.mainstay ? 1 : 0)) ||
          a.r.name.localeCompare(b.r.name)
        );
        for (const r of weekOnlyRecipes) {
          if (!passesSkillAndTime(r)) continue;
          const hit = scoreRecipeComboMatch(r, queryLower, tokens);
          if (!hit) continue;
          if (r.name.trim().toLowerCase() === queryLower) hasExactMatch = true;
          weekScored.push({ r, score: hit.score, matchedIng: hit.matchedIng });
        }

        const blogScored = [];
        if (BLOG_RECIPES.length) {
          for (const r of BLOG_RECIPES) {
            if (personalIdSet.has(r.id)) continue;
            if (!passesSkillAndTime(r)) continue;
            let ok = true;
            for (let ti = 0; ti < tokens.length; ti++) {
              if (!r._searchText.includes(tokens[ti])) { ok = false; break; }
            }
            if (!ok) continue;
            if (r._nameLower === queryLower) hasExactMatch = true;
            let sc = 140;
            if (r._nameLower === queryLower) sc = 1000;
            else if (r._nameLower.startsWith(queryLower)) sc = 600;
            else if (r._nameLower.includes(queryLower)) sc = 420;
            else if (tokens.every(t => r._nameLower.includes(t))) sc = 300;
            if (r.mealType === (isSideSpot ? 'Side' : slot)) sc += 55;
            if (r.rating >= 4.8) sc += 20;
            blogScored.push({ r, score: sc });
          }
          blogScored.sort((a, b) => (b.score - a.score) || ((b.r.ratingCount || 0) - (a.r.ratingCount || 0)));
        }

        const totalFound = foodMatches.length + scored.length + weekScored.length + blogScored.length;
        if (totalFound > 0) {
          // For side spots, surface Individual Foods & Quick Sides right at the top!
          if (isSideSpot && foodMatches.length) {
            const topFoods = foodMatches.slice(0, 12);
            listHtml += `<div class="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted">&#129367; Quick Sides &amp; Individual Foods (${topFoods.length})</div>`;
            listHtml += topFoods.map(x => renderFoodRow(x.f)).join('');
          }
          if (weekScored.length) {
            listHtml += `<div class="px-2 ${listHtml ? 'pt-2 border-t border-theme mt-1' : 'pt-1'} pb-1 text-[10px] font-semibold uppercase tracking-wide text-muted">&#128197; Just This Week (${weekScored.length})</div>`;
            listHtml += weekScored.map(item => renderRecipeRow(item.r, item.matchedIng)).join('');
          }
          if (scored.length) {
            listHtml += `<div class="px-2 ${listHtml ? 'pt-2 border-t border-theme mt-1' : 'pt-1'} pb-1 text-[10px] font-semibold uppercase tracking-wide text-muted">&#128218; My Permanent Bench (${scored.length})</div>`;
            listHtml += scored.map(item => renderRecipeRow(item.r, item.matchedIng)).join('');
          }
          if (!isSideSpot && foodMatches.length) {
            const topFoods = foodMatches.slice(0, 8);
            listHtml += `<div class="px-2 ${listHtml ? 'pt-2 border-t border-theme mt-1' : 'pt-1'} pb-1 text-[10px] font-semibold uppercase tracking-wide text-muted">&#129367; Individual Food Items (${topFoods.length})</div>`;
            listHtml += topFoods.map(x => renderFoodRow(x.f)).join('');
          }
          if (blogScored.length) {
            const topBlogs = blogScored.slice(0, 14);
            listHtml += `
              <div class="px-2 ${listHtml ? 'pt-2 border-t border-theme mt-1' : 'pt-1'} pb-1 flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wide text-muted">
                <span>&#127760; Food Blog Ideas (${topBlogs.length}${blogScored.length > topBlogs.length ? ' of ' + blogScored.length.toLocaleString() : ''}) &middot; Just This Week</span>
                <button type="button" onclick="openDiscoverWithQuery('${encodeURIComponent(rawQuery)}', '${isSideSpot ? 'Side' : slot}')" class="text-accent hover:underline normal-case font-medium cursor-pointer">See all in Discover &rarr;</button>
              </div>
            `;
            listHtml += topBlogs.map(item => {
              let matchedIng = '';
              if (!tokens.every(t => item.r._nameLower.includes(t))) {
                const hit = (item.r.ingredients || []).find(i => tokens.some(t => !item.r._nameLower.includes(t) && i.item.toLowerCase().includes(t)));
                if (hit) matchedIng = hit.item;
              }
              return renderRecipeRow(item.r, matchedIng);
            }).join('');
          }
          if (!hasExactMatch) {
            pinnedCustomHtml = renderCustomRow(rawQuery, true);
          }
        } else {
          listHtml += renderCustomRow(rawQuery, false);
          listHtml += `<div class="px-2.5 py-2 text-[11px] text-muted">No exact match for &ldquo;${escapeHtml(rawQuery)}&rdquo; &mdash; press Enter or click above to add it directly${isSideSpot ? ' (flows into your shopping list)' : ''}.</div>`;
        }
      } else if (mode === 'foods') {
        const groups = slot === 'Dinner'
          ? (sideIdx === 1
              ? ['Veggies & Salad', 'Starches & Grains', 'Breads & Extras', 'Fruit', 'Sandwich & Crunch']
              : ['Starches & Grains', 'Veggies & Salad', 'Breads & Extras', 'Fruit', 'Sandwich & Crunch'])
          : (slot === 'Breakfast'
              ? ['Fruit', 'Breads & Extras', 'Veggies & Salad', 'Starches & Grains', 'Sandwich & Crunch']
              : ['Sandwich & Crunch', 'Fruit', 'Veggies & Salad', 'Breads & Extras', 'Starches & Grains']);
        for (const g of groups) {
          const items = (QUICK_SIDE_FOODS || []).filter(f => f.group === g);
          if (!items.length) continue;
          listHtml += `<div class="px-2 ${listHtml ? 'pt-2 border-t border-theme mt-1' : 'pt-1'} pb-1 text-[10px] font-semibold uppercase tracking-wide text-muted">${escapeHtml(g)} (${items.length})</div>`;
          listHtml += items.map(renderFoodRow).join('');
        }
        const sideRecipes = personalAndWeek.filter(r => r.mealType === 'Side' || r.mealType === 'Snack').sort((a, b) => a.name.localeCompare(b.name));
        if (sideRecipes.length) {
          listHtml += `<div class="px-2 pt-2 border-t border-theme mt-1 pb-1 text-[10px] font-semibold uppercase tracking-wide text-muted">&#128218; Bench Side &amp; Snack Recipes (${sideRecipes.length})</div>`;
          listHtml += sideRecipes.map(r => renderRecipeRow(r)).join('');
        }
        const extraCatalog = allFoods.filter(f => !f.isQuickSide).slice(0, 40);
        if (extraCatalog.length) {
          listHtml += `<div class="px-2 pt-2 border-t border-theme mt-1 pb-1 text-[10px] font-semibold uppercase tracking-wide text-muted">&#128722; More Individual Foods (type to search all ${allFoods.length})</div>`;
          listHtml += extraCatalog.map(renderFoodRow).join('');
        }
      } else {
        const mealPool = (mode === 'all'
          ? [...personalAndWeek]
          : personalAndWeek.filter(r => !['Baking & Dessert', 'Sauces & Basics'].includes(r.mealType))
        ).filter(passesSkillAndTime);

        const browseSort = (a, b) => {
          const sa = statsMap.get(a.id) || { ready: false, missingCount: 99, pct: 0 };
          const sb = statsMap.get(b.id) || { ready: false, missingCount: 99, pct: 0 };
          return ((b.mainstay ? 1 : 0) - (a.mainstay ? 1 : 0)) ||
                 ((sb.ready ? 1 : 0) - (sa.ready ? 1 : 0)) ||
                 (sa.missingCount - sb.missingCount) ||
                 a.name.localeCompare(b.name);
        };

        if (mode === 'slot') {
          const targetMealType = isSideSpot ? 'Side' : slot;
          const wkMatches = weekOnlyRecipes.filter(passesSkillAndTime);
          const benchPool = mealPool.filter(r => !r.weekOnly);
          const relevant = benchPool.filter(r => r.mealType === targetMealType || (isSideSpot && r.mealType === 'Snack')).sort(browseSort);
          const others = benchPool.filter(r => !relevant.includes(r)).sort(browseSort);
          if (wkMatches.length) {
            listHtml += `<div class="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted">&#128197; Added Just for This Week (${wkMatches.length})</div>`;
            listHtml += wkMatches.map(r => renderRecipeRow(r)).join('');
          }
          if (relevant.length) {
            listHtml += `<div class="px-2 ${wkMatches.length ? 'pt-2 border-t border-theme mt-1' : 'pt-1'} pb-1 text-[10px] font-semibold uppercase tracking-wide text-muted">&#128218; Bench ${isSideSpot ? 'Sides & Snacks' : slot} Ideas (${relevant.length})</div>`;
            listHtml += relevant.map(r => renderRecipeRow(r)).join('');
          }
          if (others.length) {
            listHtml += `<div class="px-2 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-muted border-t border-theme mt-1">Other Bench Recipes (${others.length})</div>`;
            listHtml += others.map(r => renderRecipeRow(r)).join('');
          }
          if (!wkMatches.length && !relevant.length && !others.length) {
            listHtml += `<div class="px-2.5 py-3 text-muted text-center">No Permanent Bench recipes match this skill/time filter &mdash; try the <strong>&#127760; Blogs</strong> tab!</div>`;
          }
        } else if (mode === 'mainstays') {
          const list = mealPool.filter(r => r.mainstay).sort((a, b) =>
            ((b.mealType === slot ? 1 : 0) - (a.mealType === slot ? 1 : 0)) || a.name.localeCompare(b.name)
          );
          listHtml += `<div class="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted">&#9733; Bench Mainstays (${list.length})</div>`;
          listHtml += list.length
            ? list.map(r => renderRecipeRow(r)).join('')
            : `<div class="px-2.5 py-3 text-muted text-center">No mainstays match this filter.</div>`;
        } else if (mode === 'ready') {
          const list = mealPool
            .filter(r => {
              const st = statsMap.get(r.id);
              return st && (st.ready || st.total === 0 || st.pct >= 50 || st.missingCount <= 2);
            })
            .sort((a, b) => {
              const sa = statsMap.get(a.id) || { missingCount: 99, pct: 0 };
              const sb = statsMap.get(b.id) || { missingCount: 99, pct: 0 };
              return (sa.missingCount - sb.missingCount) ||
                     (sb.pct - sa.pct) ||
                     ((b.mealType === slot ? 1 : 0) - (a.mealType === slot ? 1 : 0)) ||
                     ((b.mainstay ? 1 : 0) - (a.mainstay ? 1 : 0)) ||
                     a.name.localeCompare(b.name);
            });
          listHtml += `<div class="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted">&#10003; Ready / Fewest New Items Needed (${list.length})</div>`;
          listHtml += list.length
            ? list.map(r => renderRecipeRow(r)).join('')
            : `<div class="px-2.5 py-3 text-muted text-center">No Bench recipes match mostly on hand yet &mdash; click <strong>&#128722; Import Order</strong> to load what you bought!</div>`;
        } else if (mode === 'blogs') {
          const targetBlogType = isSideSpot ? 'Side' : slot;
          const slotBlogs = BLOG_RECIPES.filter(r => r.mealType === targetBlogType && passesSkillAndTime(r));
          const fallbackBlogs = slotBlogs.length ? slotBlogs : BLOG_RECIPES.filter(passesSkillAndTime);
          const showBlogs = fallbackBlogs.slice(0, 30);
          listHtml += `
            <div class="px-2 py-1 flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wide text-muted">
              <span>&#127760; Top ${targetBlogType} Blog Recipes (${slotBlogs.length.toLocaleString()})</span>
              <button type="button" onclick="openDiscoverWithQuery('', '${targetBlogType}')" class="text-accent hover:underline normal-case font-medium cursor-pointer">Full Filter &rarr;</button>
            </div>
          `;
          listHtml += showBlogs.length
            ? showBlogs.map(r => renderRecipeRow(r)).join('')
            : `<div class="px-2.5 py-3 text-muted text-center">No blog recipes match that skill/time combination.</div>`;
        } else {
          const list = mealPool.sort((a, b) =>
            ((b.mealType === slot ? 1 : 0) - (a.mealType === slot ? 1 : 0)) || browseSort(a, b)
          );
          listHtml += `<div class="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted">All My Recipes (${list.length})</div>`;
          listHtml += list.length
            ? list.map(r => renderRecipeRow(r)).join('')
            : `<div class="px-2.5 py-3 text-muted text-center">No recipes match this skill/time filter.</div>`;
        }
      }

      mealCombo.options = options;
      if (mealCombo.activeIdx >= options.length) {
        mealCombo.activeIdx = options.length ? 0 : -1;
      }

      const pillBtn = (id, label) => {
        const active = !isSearching && mode === id;
        return `<button type="button" onclick="setMealComboMode('${id}')" class="px-1.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap cursor-pointer ${active ? 'pill-active' : 'pill-inactive'}">${label}</button>`;
      };
      const skBtn = (val, label) => `<button type="button" onclick="toggleMealComboSkill('${val}')" class="px-1.5 py-0 rounded-full text-[10px] font-medium whitespace-nowrap cursor-pointer ${skillFilter === val ? 'pill-active' : 'badge-pill hover:opacity-80'}">${label}</button>`;
      const tmBtn = (val, label) => `<button type="button" onclick="toggleMealComboTime('${val}')" class="px-1.5 py-0 rounded-full text-[10px] font-medium whitespace-nowrap cursor-pointer ${timeFilter === val ? 'pill-active' : 'badge-pill hover:opacity-80'}">${label}</button>`;
      const weekdayPresetOn = skillFilter === 'EasyMed' && timeFilter === '45';
      const weekendPresetOn = skillFilter === 'Project';
      const hasCurrentValue = isSideSpot
        ? Boolean(getSideDisplayText(currentSide))
        : Boolean(entry.recipeId || (entry.customText || '').trim());

      pop.innerHTML = `
        <div class="px-2 py-1.5 border-b border-card surface-subtle flex items-center justify-between gap-1 flex-nowrap shrink-0 overflow-x-auto">
          <div class="flex items-center gap-1 flex-nowrap">
            ${isSideSpot ? pillBtn('foods', '&#129367; Sides &amp; Foods') : pillBtn('slot', slot)}
            ${isSideSpot ? pillBtn('slot', '&#128218; Recipes') : pillBtn('foods', '&#129367; Foods')}
            ${!isSideSpot ? pillBtn('mainstays', '&#9733; Favs') : ''}
            ${!isSideSpot ? pillBtn('ready', '&#10003; Ready') : ''}
            ${BLOG_RECIPES.length ? pillBtn('blogs', '&#127760; Blogs') : ''}
            ${pillBtn('all', 'All')}
          </div>
          ${!isSideSpot ? `
            <button type="button"
                    onclick="suggestRandomMealForSlot('${day}', '${slot}')"
                    class="btn-secondary px-1.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap cursor-pointer shrink-0"
                    title="Pick an unscheduled ${slot.toLowerCase()} idea matching your skill/time toggles">
              &#127922; Idea
            </button>
          ` : ''}
        </div>
        ${mode !== 'foods' ? `
          <div class="px-2 py-1 border-b border-card surface-content flex items-center gap-1 flex-wrap shrink-0">
            ${isWeekendOrHol
              ? `<button type="button" onclick="toggleMealComboDayPreset('weekend')" class="px-1.5 py-0 rounded-full text-[10px] font-medium whitespace-nowrap cursor-pointer ${weekendPresetOn ? 'pill-active' : 'badge-warning hover:opacity-85'}" title="Longer-prep / weekend project dishes">&#127863; Weekend</button>`
              : `<button type="button" onclick="toggleMealComboDayPreset('weekday')" class="px-1.5 py-0 rounded-full text-[10px] font-medium whitespace-nowrap cursor-pointer ${weekdayPresetOn ? 'pill-active' : 'badge-accent hover:opacity-85'}" title="Easy &amp; Medium recipes in 45 min or less">&#9889; Weekday &le;45m</button>`}
            ${skBtn('Easy', 'Easy')}
            ${skBtn('Project', 'Project')}
            <span class="text-muted text-[10px]">|</span>
            ${tmBtn('30', '&le;30m')}
            ${tmBtn('45', '&le;45m')}
            ${tmBtn('46', '45m+')}
          </div>
        ` : ''}
        <div id="meal-combo-list" class="overflow-y-auto flex-1 p-1.5 space-y-0.5">
          ${listHtml}
        </div>
        ${pinnedCustomHtml}
        <div class="px-2.5 py-1.5 border-t border-card surface-subtle flex items-center justify-between gap-2 text-[11px] text-muted shrink-0">
          <span class="truncate">${isSideSpot ? 'Pick a side/food, recipe, or type anything' : `Search ${BLOG_RECIPES.length ? (state.recipes.length + BLOG_RECIPES.length).toLocaleString() + ' recipes' : 'recipes'} or individual foods`}</span>
          ${hasCurrentValue
            ? (isSideSpot
                ? `<button type="button" onclick="clearMealSide('${day}', '${slot}', ${sideIdx})" class="text-error hover:underline font-medium cursor-pointer shrink-0">Clear side</button>`
                : `<button type="button" onclick="clearMealSlot('${day}', '${slot}')" class="text-error hover:underline font-medium cursor-pointer shrink-0">Clear slot</button>`)
            : ''}
        </div>
      `;
    }

    function updateMealComboActiveHighlight() {
      const pop = document.getElementById('meal-combo-popover');
      if (!pop) return;
      pop.querySelectorAll('[data-combo-idx]').forEach(el => {
        const idx = Number(el.dataset.comboIdx);
        const active = idx === mealCombo.activeIdx;
        el.classList.toggle('is-active', active);
        if (active) el.scrollIntoView({ block: 'nearest' });
      });
    }

    function ensureMealEntry(week, day, slot) {
      if (!week.meals[day]) week.meals[day] = {};
      if (!week.meals[day][slot]) {
        const isWkdyLunch = slot === 'Lunch' && !['Sat', 'Sun'].includes(day) && !week.holidays?.[day];
        week.meals[day][slot] = { recipeId: '', customText: '', servings: isWkdyLunch ? 1 : 4, cook: slot === 'Lunch' ? 'Alex' : 'Together', sides: [] };
      }
      if (!Array.isArray(week.meals[day][slot].sides)) week.meals[day][slot].sides = [];
      return week.meals[day][slot];
    }

    function setMealSideAt(entry, sideIdx, sideObj) {
      if (!Array.isArray(entry.sides)) entry.sides = [];
      while (entry.sides.length <= sideIdx) entry.sides.push(null);
      entry.sides[sideIdx] = sideObj;
      // Trim trailing nulls so array stays clean
      while (entry.sides.length && !entry.sides[entry.sides.length - 1]) entry.sides.pop();
    }

    function selectMealComboOption(idx) {
      const opt = mealCombo.options[idx];
      if (!opt || !mealCombo.day || !mealCombo.slot) return;
      const { day, slot, sideIdx } = mealCombo;
      const isSideSpot = sideIdx !== null;
      mealCombo.committed = true;
      closeMealCombo();

      const week = getCurrentWeekData();
      const entry = ensureMealEntry(week, day, slot);
      let pickToast = '';

      if (isSideSpot) {
        if (opt.type === 'recipe') {
          const rec = getRecipeById(opt.recipeId);
          setMealSideAt(entry, sideIdx, { type: 'recipe', recipeId: opt.recipeId, label: rec ? rec.name : '' });
          if (rec) pickToast = `Added side recipe: ${rec.name}`;
        } else if (opt.type === 'food') {
          const f = opt.food;
          setMealSideAt(entry, sideIdx, {
            type: 'food',
            label: f.name,
            item: f.item || f.name,
            qty: f.qty || 1,
            unit: f.unit || 'serving',
            aisle: f.aisle || guessAisle(f.item || f.name)
          });
          const onHand = isIngredientOnHand(f.item || f.name, getOnHandSet());
          pickToast = onHand ? `✓ Added ${f.name} (already on hand)` : `🛒 Added ${f.name} (flows to shopping list)`;
        } else if (opt.type === 'custom') {
          setMealSideAt(entry, sideIdx, {
            type: 'custom',
            label: opt.text,
            item: opt.text,
            qty: 1,
            unit: 'serving',
            aisle: guessAisle(opt.text)
          });
          pickToast = `🛒 Added side: ${opt.text}`;
        }
        renderAll();
        if (pickToast) showToast(pickToast);
        return;
      }

      // Main spot (Spot 1)
      if (opt.type === 'recipe') {
        entry.recipeId = opt.recipeId;
        entry.customText = '';
        entry.foodItem = '';
        if (entry.servings === 0) {
          const isWkdyLunch = slot === 'Lunch' && !['Sat', 'Sun'].includes(day) && !week.holidays?.[day];
          entry.servings = isWkdyLunch ? 1 : 4;
        }
        const pickedRec = getRecipeById(opt.recipeId);
        if (pickedRec && (pickedRec.ingredients || []).length) {
          const st = getRecipeOnHandStats(pickedRec, getOnHandSet());
          if (st.missing.length === 0) {
            pickToast = `✓ ${pickedRec.name}: all ingredients on hand!`;
          } else {
            const preview = st.missing.slice(0, 3).map(s => s.replace(/\([^)]*\)/g, '').trim()).join(', ')
              + (st.missing.length > 3 ? ` +${st.missing.length - 3} more` : '');
            pickToast = `⚠ ${pickedRec.name} needs ${st.missing.length} new item${st.missing.length === 1 ? '' : 's'}: ${preview}`;
          }
        }
      } else if (opt.type === 'food') {
        const f = opt.food;
        entry.recipeId = '__FOOD__';
        entry.customText = f.name;
        entry.foodLabel = f.name;
        entry.foodItem = f.item || f.name;
        entry.foodQty = f.qty || 1;
        entry.foodUnit = f.unit || 'serving';
        entry.foodAisle = f.aisle || guessAisle(f.item || f.name);
        if (entry.servings === 0) {
          const isWkdyLunch = slot === 'Lunch' && !['Sat', 'Sun'].includes(day) && !week.holidays?.[day];
          entry.servings = isWkdyLunch ? 1 : 4;
        }
        pickToast = `🛒 Set ${DAY_NAMES[day]} ${slot} to ${f.name}`;
      } else if (opt.type === 'custom') {
        entry.recipeId = '__CUSTOM__';
        entry.customText = opt.text;
        entry.foodItem = '';
      }
      renderAll();
      if (pickToast) showToast(pickToast);
    }

    function suggestRandomMealForSlot(day, slot) {
      const week = getCurrentWeekData();
      const currentId = week.meals?.[day]?.[slot]?.recipeId || '';
      const usedIds = getScheduledRecipeIdsThisWeek();
      const useBlogs = mealCombo.mode === 'blogs' && BLOG_RECIPES.length > 0;
      const { skillFilter, timeFilter } = mealCombo;
      const passesST = r => matchesSkillFilter(r, skillFilter) && matchesTimeFilter(r, timeFilter);

      let picked = null;
      if (useBlogs) {
        const blogPool = BLOG_RECIPES.filter(r => r.mealType === slot && r.id !== currentId && !usedIds.has(r.id) && passesST(r)).slice(0, 150);
        const fallback = blogPool.length ? blogPool : BLOG_RECIPES.filter(r => r.id !== currentId && passesST(r)).slice(0, 150);
        if (fallback.length) picked = fallback[Math.floor(Math.random() * fallback.length)];
      } else {
        const slotRecipes = state.recipes.filter(r => r.mealType === slot && r.id !== currentId && passesST(r));
        const unscheduled = slotRecipes.filter(r => !usedIds.has(r.id));
        const pool = unscheduled.length ? unscheduled : (slotRecipes.length ? slotRecipes : state.recipes.filter(r => !['Baking & Dessert', 'Sauces & Basics'].includes(r.mealType) && r.id !== currentId && passesST(r)));
        if (pool.length) {
          const onHandSet = getOnHandSet();
          const weighted = [];
          pool.forEach(r => {
            const st = getRecipeOnHandStats(r, onHandSet);
            const weight = 1 + (r.mainstay ? 2 : 0) + (st.ready ? 2 : 0);
            for (let i = 0; i < weight; i++) weighted.push(r);
          });
          picked = weighted[Math.floor(Math.random() * weighted.length)];
        }
      }

      if (!picked) {
        showToast('No recipes match that skill/time filter — try clearing a toggle or switching to 🌐 Blogs!');
        return;
      }
      mealCombo.committed = true;
      closeMealCombo();

      const entry = ensureMealEntry(week, day, slot);
      entry.recipeId = picked.id;
      entry.customText = '';
      entry.foodItem = '';
      if (entry.servings === 0) {
        const isWkdyLunch = slot === 'Lunch' && !['Sat', 'Sun'].includes(day) && !week.holidays?.[day];
        entry.servings = isWkdyLunch ? 1 : 4;
      }
      renderAll();
      showToast(`Idea for ${DAY_NAMES[day]} ${slot}: ${picked.name}${picked.isBlogDb ? ' (' + picked.source + ')' : ''}`);
    }

    function clearMealSlot(day, slot) {
      mealCombo.committed = true;
      closeMealCombo();
      const week = getCurrentWeekData();
      const entry = ensureMealEntry(week, day, slot);
      entry.recipeId = '';
      entry.customText = '';
      entry.foodItem = '';
      renderAll();
    }

    function clearMealSide(day, slot, sideIdx) {
      mealCombo.committed = true;
      closeMealCombo();
      const week = getCurrentWeekData();
      const entry = ensureMealEntry(week, day, slot);
      if (Array.isArray(entry.sides) && sideIdx >= 0 && sideIdx < entry.sides.length) {
        entry.sides[sideIdx] = null;
        while (entry.sides.length && !entry.sides[entry.sides.length - 1]) entry.sides.pop();
      }
      renderAll();
    }

    function expandMealSides(day, slot, count = MAX_MEAL_SIDES, focusIdx = null) {
      const key = `${day}-${slot}`;
      const prev = expandedSideSlots.get(key) || 0;
      expandedSideSlots.set(key, Math.max(prev, count));
      renderAll();
      const targetIdx = typeof focusIdx === 'number' ? focusIdx : Math.max(0, count - 1);
      const nextEl = document.getElementById(`meal-side-${day}-${slot}-${targetIdx}`);
      if (nextEl) nextEl.focus();
    }

    function commitMealComboText(day, slot, rawValue, nextFocusId = '', sideIdx = null) {
      const sIdx = (typeof sideIdx === 'number' && !Number.isNaN(sideIdx)) ? sideIdx : null;
      const trimmed = (rawValue || '').trim();
      const week = getCurrentWeekData();
      const entry = ensureMealEntry(week, day, slot);

      let changed = false;
      if (sIdx !== null) {
        const curSide = entry.sides?.[sIdx] || null;
        const curTxt = getSideDisplayText(curSide);
        if (!trimmed) {
          if (curTxt) {
            setMealSideAt(entry, sIdx, null);
            changed = true;
          }
        } else if (trimmed !== curTxt) {
          const low = trimmed.toLowerCase();
          const quickFood = QUICK_SIDE_MAP.get(low);
          const catFood = !quickFood ? (state.ingredientCatalog || []).find(c => (c.name || '').toLowerCase() === low) : null;
          const exactRec = (!quickFood && !catFood)
            ? (state.recipes.find(r => r.name.trim().toLowerCase() === low) || BLOG_RECIPES.find(r => r._nameLower === low))
            : null;
          if (quickFood) {
            setMealSideAt(entry, sIdx, { type: 'food', label: quickFood.name, item: quickFood.item, qty: quickFood.qty, unit: quickFood.unit, aisle: quickFood.aisle });
          } else if (catFood) {
            const cap = catFood.name.charAt(0).toUpperCase() + catFood.name.slice(1);
            setMealSideAt(entry, sIdx, { type: 'food', label: cap, item: catFood.name, qty: 1, unit: catFood.unit || 'serving', aisle: catFood.aisle || guessAisle(catFood.name) });
          } else if (exactRec) {
            setMealSideAt(entry, sIdx, { type: 'recipe', recipeId: exactRec.id, label: exactRec.name });
          } else {
            setMealSideAt(entry, sIdx, { type: 'custom', label: trimmed, item: trimmed, qty: 1, unit: 'serving', aisle: guessAisle(trimmed) });
          }
          changed = true;
        }
      } else {
        if (!trimmed) {
          if (entry.recipeId || entry.customText) {
            entry.recipeId = '';
            entry.customText = '';
            entry.foodItem = '';
            changed = true;
          }
        } else {
          const low = trimmed.toLowerCase();
          const exact = state.recipes.find(r => r.name.trim().toLowerCase() === low)
            || BLOG_RECIPES.find(r => r._nameLower === low);
          const quickFood = !exact ? QUICK_SIDE_MAP.get(low) : null;
          if (exact) {
            if (entry.recipeId !== exact.id || entry.customText) {
              entry.recipeId = exact.id;
              entry.customText = '';
              entry.foodItem = '';
              if (entry.servings === 0) {
                const isWkdyLunch = slot === 'Lunch' && !['Sat', 'Sun'].includes(day);
                entry.servings = isWkdyLunch ? 1 : 4;
              }
              changed = true;
            }
          } else if (quickFood) {
            if (entry.recipeId !== '__FOOD__' || entry.customText !== quickFood.name) {
              entry.recipeId = '__FOOD__';
              entry.customText = quickFood.name;
              entry.foodLabel = quickFood.name;
              entry.foodItem = quickFood.item;
              entry.foodQty = quickFood.qty;
              entry.foodUnit = quickFood.unit;
              entry.foodAisle = quickFood.aisle;
              changed = true;
            }
          } else {
            if (entry.recipeId !== '__CUSTOM__' || entry.customText !== trimmed) {
              entry.recipeId = '__CUSTOM__';
              entry.customText = trimmed;
              entry.foodItem = '';
              changed = true;
            }
          }
        }
      }

      mealCombo.committed = true;
      closeMealCombo();
      if (changed) {
        renderAll();
        if (nextFocusId) {
          const nextEl = document.getElementById(nextFocusId);
          if (nextEl) nextEl.focus();
        }
      }
    }

    function onMealComboKeydown(e, day, slot, inputEl, sideIdx = null) {
      const sIdx = (typeof sideIdx === 'number' && !Number.isNaN(sideIdx)) ? sideIdx : null;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!mealCombo.open) openMealCombo(day, slot, inputEl, true, sIdx);
        if (mealCombo.options.length) {
          mealCombo.activeIdx = (mealCombo.activeIdx + 1) % mealCombo.options.length;
          updateMealComboActiveHighlight();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!mealCombo.open) openMealCombo(day, slot, inputEl, true, sIdx);
        if (mealCombo.options.length) {
          mealCombo.activeIdx = mealCombo.activeIdx <= 0 ? mealCombo.options.length - 1 : mealCombo.activeIdx - 1;
          updateMealComboActiveHighlight();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (mealCombo.open && mealCombo.activeIdx >= 0 && mealCombo.options[mealCombo.activeIdx]) {
          selectMealComboOption(mealCombo.activeIdx);
        } else {
          commitMealComboText(day, slot, inputEl.value, '', sIdx);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        const entry = getCurrentWeekData().meals?.[day]?.[slot];
        inputEl.value = sIdx !== null ? getSideDisplayText(entry?.sides?.[sIdx]) : getMealEntryDisplayText(entry);
        mealCombo.committed = true;
        closeMealCombo();
        inputEl.blur();
      }
    }

    function onMealComboBlur(e, day, slot, inputEl, sideIdx = null) {
      const sIdx = (typeof sideIdx === 'number' && !Number.isNaN(sideIdx)) ? sideIdx : null;
      if (mealCombo.committed) {
        closeMealCombo();
        return;
      }
      const nextFocusId = (e && e.relatedTarget && e.relatedTarget.id && (e.relatedTarget.id.startsWith('meal-input-') || e.relatedTarget.id.startsWith('meal-side-')))
        ? e.relatedTarget.id
        : '';
      commitMealComboText(day, slot, inputEl.value, nextFocusId, sIdx);
    }

    function promoteCustomMealToRecipe(day, slot) {
      const entry = getCurrentWeekData().meals?.[day]?.[slot];
      const name = (entry?.customText || '').trim();
      pendingRecipeSlotLink = { day, slot };
      openRecipeEditor(null, false, null, {
        name,
        mealType: slot,
        servings: entry?.servings || 4,
        day,
        slot,
        scope: 'week'
      });
    }

    function servingsOptionLabel(n, day, slot) {
      if (n === 0) return '0 (Out/None)';
      const isHol = !!getCurrentWeekData().holidays?.[day];
      if (n === 1 && slot === 'Lunch' && !['Sat', 'Sun'].includes(day) && !isHol) return '1 (Alex)';
      if (n === 4) return '4 (Family)';
      return `${n} meals`;
    }

    function renderMealCell(day, slot, entry, colSpanClass, recipeMap) {
      const isZero = !entry.servings || entry.servings === 0;
      const isCustom = entry.recipeId === '__CUSTOM__';
      const isFoodMain = entry.recipeId === '__FOOD__';
      const rec = (!isCustom && !isFoodMain && entry.recipeId) ? recipeMap.get(entry.recipeId) : null;
      const displayValue = getMealEntryDisplayText(entry, recipeMap);
      const hasValue = Boolean(displayValue);
      const sidesArr = Array.isArray(entry.sides) ? entry.sides : [];
      const filledSidesCount = sidesArr.filter(s => Boolean(getSideDisplayText(s, recipeMap))).length;
      const onHandSet = getOnHandSet();
      const servChoices = [0, 1, 2, 3, 4, 5, 6, 8];
      const curServ = Number(entry.servings);
      if (curServ > 0 && !servChoices.includes(curServ)) {
        servChoices.push(curServ);
        servChoices.sort((a, b) => a - b);
      }
      const servOpts = servChoices.map(n =>
        `<option value="${n}" ${curServ === n ? 'selected' : ''}>${servingsOptionLabel(n, day, slot)}</option>`
      ).join('');

      let detailChipHtml = '';
      if (rec && !isZero) {
        const unitCost = getRecipeCostPerServing(rec);
        const mealTotal = unitCost * entry.servings;
        const n = getRecipeNutrition(rec);
        const onBench = isOnPermanentBench(rec.id);
        const st = getRecipeOnHandStats(rec, onHandSet);
        const missingList = st.missing || [];
        const needBadge = st.total > 0
          ? (missingList.length === 0
              ? `<span class="badge-accent px-1 py-0 rounded text-[10px] font-medium" title="All ingredients on hand!">&#10003; Ready</span>`
              : `<span class="badge-warning px-1 py-0 rounded text-[10px] font-medium tabular-nums" title="Needs ${missingList.length} new item${missingList.length === 1 ? '' : 's'}: ${escapeHtml(missingList.join(', '))}">&#9888; +${missingList.length}</span>`)
          : '';
        const chipTitle = missingList.length
          ? `Needs ${missingList.length} new item${missingList.length === 1 ? '' : 's'}: ${missingList.join(', ')} — click for details`
          : (onBench ? 'All ingredients on hand! Click to inspect' : 'Just for This Week — all ingredients on hand! Click to inspect');
        detailChipHtml = `
          <button type="button"
                  onclick="openRecipeView('${rec.id}', { servings: ${entry.servings}, day: '${day}', slot: '${slot}' })"
                  class="meal-detail-chip w-full rounded-md px-2 py-1 text-left flex items-center justify-between gap-1.5 cursor-pointer text-xs tabular-nums"
                  title="${escapeHtml(chipTitle)}">
            <span class="flex items-center gap-1.5 min-w-0 truncate text-muted">
              ${rec.image ? `<img src="${escapeHtml(rec.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()" class="w-5 h-5 rounded object-cover shrink-0" />` : ''}
              <span class="truncate">
                <span class="font-semibold text-accent">${unitCost > 0 ? formatMoney(mealTotal) : '$0 left.'}</span>
                ${n.calories ? ` &middot; ${n.calories} cal${n.protein ? ` &middot; ${n.protein}g P` : ''}` : ''}
              </span>
            </span>
            <span class="flex items-center gap-1 shrink-0">
              ${needBadge}
              ${!onBench ? `<span class="badge-pill px-1 py-0 rounded text-[10px] font-medium" title="Just for this week — not on Permanent Bench">Wk</span>` : ''}
              <span class="text-accent font-medium">&rsaquo;</span>
            </span>
          </button>
        `;
      } else if (isFoodMain && hasValue && !isZero) {
        const onHand = isIngredientOnHand(entry.foodItem || displayValue, onHandSet);
        detailChipHtml = `
          <div class="meal-detail-chip w-full rounded-md px-2 py-1 flex items-center justify-between gap-1.5 text-xs">
            <span class="truncate text-muted">&#127822; Individual food item</span>
            ${onHand
              ? `<span class="badge-accent px-1 py-0 rounded text-[10px] font-medium shrink-0">&#10003; On hand</span>`
              : `<span class="badge-pill px-1 py-0 rounded text-[10px] font-medium shrink-0">In shop list</span>`}
          </div>
        `;
      } else if (isCustom && hasValue && !isZero) {
        detailChipHtml = `
          <div class="meal-detail-chip w-full rounded-md px-2 py-1 flex items-center justify-between gap-1.5 text-xs">
            <span class="truncate text-muted">&#9998; Custom meal</span>
            <button type="button"
                    onclick="promoteCustomMealToRecipe('${day}', '${slot}')"
                    class="no-print text-accent font-medium hover:underline cursor-pointer shrink-0"
                    title="Save this typed meal as a recipe with ingredients &amp; auto-grocery list">+ Save Recipe</button>
          </div>
        `;
      } else if (isZero && (rec || entry.customText)) {
        detailChipHtml = `<div class="text-xs text-muted px-0.5">0 meals (eating out / skipped)</div>`;
      }

      // Render Side / Food Item spots (Spots 2, 3, and 4 -> up to 4 total spots per meal!)
      let sidesHtml = '';
      if (!isZero) {
        const slotKey = `${day}-${slot}`;
        const expandedCount = expandedSideSlots.get(slotKey) || 0;
        const hasThirdSide = Boolean(getSideDisplayText(sidesArr[2], recipeMap));
        const isOneLineDinnerRecipe = slot === 'Dinner' && Boolean(rec) && !isProteinMainDinner(rec);
        const showThirdSpot = hasThirdSide || expandedCount >= MAX_MEAL_SIDES;
        const showSideSpots = (hasValue && (!isOneLineDinnerRecipe || expandedCount > 0)) || filledSidesCount > 0;
        const visibleSideCount = showSideSpots ? (showThirdSpot ? MAX_MEAL_SIDES : 2) : 0;

        if (visibleSideCount > 0) {
          const placeholders = slot === 'Dinner'
            ? [
                '+ Starch (Rice-A-Roni, potatoes, rice...)',
                '+ Veggie (broccoli, green beans, salad...)',
                '+ Extra side (bread, fruit, recipe...)'
              ]
            : slot === 'Breakfast'
              ? [
                  '+ Side 1 (fruit, yogurt, extra...)',
                  '+ Side 2 (toast, food item, recipe...)',
                  '+ Side 3 (4th spot: food or recipe...)'
                ]
              : [
                  '+ Side 1 (fruit, chips, coleslaw, recipe...)',
                  '+ Side 2 (add side or food item...)',
                  '+ Side 3 (4th spot: food or recipe...)'
                ];
          const sideRows = [];
          for (let sIdx = 0; sIdx < visibleSideCount; sIdx++) {
            const side = sidesArr[sIdx] || null;
            const sText = getSideDisplayText(side, recipeMap);
            const hasS = Boolean(sText);
            const isSideRec = side && side.type === 'recipe' && side.recipeId;
            const sideOnHand = hasS && !isSideRec && isIngredientOnHand(side.item || sText, onHandSet);
            const prefixBtn = isSideRec
              ? `<button type="button" onmousedown="event.preventDefault()" onclick="openRecipeView('${side.recipeId}', { servings: ${entry.servings}, day: '${day}', slot: '${slot}' })" class="no-print absolute left-1.5 top-1/2 -translate-y-1/2 text-[11px] text-accent hover:opacity-80 cursor-pointer" title="Open side recipe details &amp; instructions">&#128214;</button>`
              : (hasS
                  ? `<span class="absolute left-1.5 top-1/2 -translate-y-1/2 text-[10px] ${sideOnHand ? 'text-accent' : 'text-muted'}" title="${sideOnHand ? 'Already on hand in kitchen' : 'Added to shopping list'}">${sideOnHand ? '&#10003;' : '&#128722;'}</span>`
                  : '');
            sideRows.push(`
              <div class="meal-combo relative" data-day="${day}" data-slot="${slot}" data-side="${sIdx}">
                ${prefixBtn}
                <input type="text"
                       id="meal-side-${day}-${slot}-${sIdx}"
                       value="${escapeHtml(sText)}"
                       placeholder="${placeholders[sIdx]}"
                       title="${escapeHtml(sText || 'Pick a side, fruit, snack, recipe, or type any food item')}"
                       autocomplete="off"
                       role="combobox"
                       aria-autocomplete="list"
                       aria-expanded="false"
                       onfocus="openMealCombo('${day}', '${slot}', this, false, ${sIdx})"
                       oninput="onMealComboInput('${day}', '${slot}', this, ${sIdx})"
                       onkeydown="onMealComboKeydown(event, '${day}', '${slot}', this, ${sIdx})"
                       onblur="onMealComboBlur(event, '${day}', '${slot}', this, ${sIdx})"
                       class="input-field rounded-md ${hasS ? 'pl-5 pr-10' : 'pl-2 pr-6'} py-1 text-[11px] w-full truncate ${hasS ? 'font-medium' : 'opacity-80'}" />
                <div class="no-print absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                  ${hasS ? `
                    <button type="button"
                            onmousedown="event.preventDefault()"
                            onclick="clearMealSide('${day}', '${slot}', ${sIdx})"
                            class="w-3.5 h-3.5 rounded flex items-center justify-center text-muted hover:text-error cursor-pointer text-xs leading-none"
                            title="Remove side" aria-label="Remove side">&times;</button>
                  ` : ''}
                  <button type="button"
                          onmousedown="event.preventDefault()"
                          onclick="toggleMealCombo('${day}', '${slot}', ${sIdx})"
                          class="w-4 h-4 rounded flex items-center justify-center text-muted hover:text-main cursor-pointer"
                          title="Browse sides, fruits &amp; recipes" aria-label="Browse sides">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </button>
                </div>
              </div>
            `);
          }
          const add4thBtn = !showThirdSpot
            ? `<button type="button" onclick="expandMealSides('${day}', '${slot}', ${MAX_MEAL_SIDES}, ${MAX_MEAL_SIDES - 1})" class="no-print text-[10px] text-muted hover:text-accent cursor-pointer px-1 text-left">+ 4th spot (3rd side)</button>`
            : '';
          sidesHtml = `<div class="space-y-1 pt-1 border-t border-theme/50">${sideRows.join('')}${add4thBtn}</div>`;
        } else if (hasValue && isOneLineDinnerRecipe) {
          sidesHtml = `<button type="button" onclick="expandMealSides('${day}', '${slot}', 2, 0)" class="no-print text-[10px] text-muted hover:text-accent cursor-pointer px-0.5 text-left">+ Add side (starch, veggie, bread...)</button>`;
        }
      }

      return `
        <div class="${colSpanClass} surface-content rounded-lg p-2.5 flex flex-col justify-between gap-1.5 ${isZero ? 'opacity-65' : ''}">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-1.5 text-xs">
              <span class="md:hidden font-semibold text-muted uppercase tracking-wide">${slot}</span>
              <select onchange="updateMeal('${day}', '${slot}', 'servings', Number(this.value))"
                      class="input-field rounded px-1.5 py-0.5 text-xs font-medium cursor-pointer"
                      title="Number of meals needed">
                ${servOpts}
              </select>
              <div class="flex items-center gap-1 ml-auto">
                ${slot === 'Dinner' ? `
                  <button type="button" onclick="cycleCook('${day}', '${slot}')"
                          class="badge-pill px-1.5 py-0.5 rounded text-xs cursor-pointer hover:opacity-80"
                          title="Click to switch who is cooking">
                    ${escapeHtml(entry.cook || 'Together')}
                  </button>
                ` : ''}
              </div>
            </div>

            <div class="meal-combo relative" data-day="${day}" data-slot="${slot}">
              <input type="text"
                     id="meal-input-${day}-${slot}"
                     value="${escapeHtml(displayValue)}"
                     placeholder="Type or browse ${slot.toLowerCase()}..."
                     title="${escapeHtml(displayValue || `Type a ${slot.toLowerCase()} or click ▾ for ideas`)}"
                     autocomplete="off"
                     role="combobox"
                     aria-autocomplete="list"
                     aria-expanded="false"
                     onfocus="openMealCombo('${day}', '${slot}', this, false)"
                     oninput="onMealComboInput('${day}', '${slot}', this)"
                     onkeydown="onMealComboKeydown(event, '${day}', '${slot}', this)"
                     onblur="onMealComboBlur(event, '${day}', '${slot}', this)"
                     class="input-field rounded-md pl-2 ${hasValue ? 'pr-11' : 'pr-7'} py-1.5 text-xs w-full font-medium truncate" />
              <div class="no-print absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                ${hasValue ? `
                  <button type="button"
                          onmousedown="event.preventDefault()"
                          onclick="clearMealSlot('${day}', '${slot}')"
                          class="w-4 h-4 rounded flex items-center justify-center text-muted hover:text-error cursor-pointer text-sm leading-none"
                          title="Clear meal" aria-label="Clear meal">&times;</button>
                ` : ''}
                <button type="button"
                        onmousedown="event.preventDefault()"
                        onclick="toggleMealCombo('${day}', '${slot}')"
                        class="w-5 h-5 rounded flex items-center justify-center text-muted hover:text-main cursor-pointer"
                        title="Browse ${slot.toLowerCase()} ideas &amp; recipes" aria-label="Browse ${slot.toLowerCase()} ideas">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/>
                  </svg>
                </button>
              </div>
            </div>
            ${sidesHtml}
          </div>
          ${detailChipHtml}
        </div>
      `;
    }

    function toggleHolidayDay(day) {
      const week = getCurrentWeekData();
      if (!week.holidays || typeof week.holidays !== 'object') week.holidays = {};
      const next = !week.holidays[day];
      week.holidays[day] = next;
      const isWknd = day === 'Sat' || day === 'Sun';

      if (!isWknd && week.meals?.[day]?.Lunch) {
        if (next && week.meals[day].Lunch.servings === 1) {
          week.meals[day].Lunch.servings = 4;
        } else if (!next && week.meals[day].Lunch.servings === 4) {
          week.meals[day].Lunch.servings = 1;
        }
      }
      renderAll();
      if (!isWknd) {
        showToast(next
          ? `${DAY_NAMES[day]} marked Holiday / No School (Lunch → 4 Family, school boxes paused)`
          : `${DAY_NAMES[day]} back to School day (school boxes active)`);
      } else {
        showToast(next ? `${DAY_NAMES[day]} marked as Holiday` : `${DAY_NAMES[day]} Holiday turned off`);
      }
    }

    function renderWeekRows(summary) {
      const weekKey = getCurrentWeekKey();
      const week = getCurrentWeekData();
      const todayISO = getTodayISO();
      const recipeMap = getCombinedRecipeLookup();
      const activeShopDaySet = new Set(getActiveShopWindow(week).days);

      document.getElementById('week-rows').innerHTML = DAYS.map((day, idx) => {
        const dateStr = getDateForDay(weekKey, idx);
        const isToday = getDayISO(weekKey, idx) === todayISO;
        const isWknd = day === 'Sat' || day === 'Sun';
        const isHoliday = !!week.holidays?.[day];
        const inShop = activeShopDaySet.has(day);
        const dm = week.meals[day] || {
          Breakfast: { recipeId: '', customText: '', servings: 4, cook: 'Together' },
          Lunch: { recipeId: '', customText: '', servings: (isWknd || isHoliday) ? 4 : 1, cook: 'Alex' },
          Dinner: { recipeId: '', customText: '', servings: 4, cook: 'Together' }
        };
        const dSum = summary.daily[day] || { cost: 0, calories: 0, protein: 0, fiber: 0 };

        const dayBadgeBtn = isHoliday
          ? `<button type="button" onclick="toggleHolidayDay('${day}')"
                     class="badge-warning text-xs px-1.5 py-0.5 rounded-md font-medium inline-flex items-center gap-1 cursor-pointer hover:opacity-85"
                     title="Holiday active — click to turn off">&#127881; ${isWknd ? 'Holiday' : 'Holiday · No School'}</button>`
          : (isWknd
              ? `<button type="button" onclick="toggleHolidayDay('${day}')"
                         class="badge-pill text-xs px-1.5 py-0.5 rounded-md font-medium inline-flex items-center gap-1 cursor-pointer hover:opacity-80"
                         title="Click to mark ${DAY_NAMES[day]} as a Holiday">Weekend</button>`
              : `<button type="button" onclick="toggleHolidayDay('${day}')"
                         class="badge-pill text-xs px-1.5 py-0.5 rounded-md inline-flex items-center gap-1 cursor-pointer hover:opacity-80"
                         title="Click to mark ${DAY_NAMES[day]} as Holiday / No School (switches lunch to Family &amp; skips school boxes)">School day</button>`);

        const shopDayBtn = inShop
          ? `<button type="button" onclick="toggleShopDay('${day}')"
                     class="badge-accent text-[11px] px-1.5 py-0.5 rounded-md font-medium inline-flex items-center gap-1 cursor-pointer hover:opacity-85"
                     title="Included in shopping list — click to skip ${DAY_NAMES[day]} from groceries">&#128722; In Shop</button>`
          : `<button type="button" onclick="toggleShopDay('${day}')"
                     class="pill-inactive opacity-65 line-through text-[11px] px-1.5 py-0.5 rounded-md font-medium inline-flex items-center gap-1 cursor-pointer hover:opacity-90"
                     title="Skipped from shopping list — click to include ${DAY_NAMES[day]} in groceries">&#128722; Skipped</button>`;

        return `
          <article class="surface-card rounded-xl p-2.5 md:p-3 grid grid-cols-1 md:grid-cols-12 gap-2 items-stretch ${isToday ? 'day-today' : ''}">
            <div class="md:col-span-2 flex md:flex-col justify-between md:px-1.5 border-b md:border-b-0 md:border-r border-card pb-2 md:pb-0 gap-1">
              <div>
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="font-semibold text-sm">${DAY_NAMES[day]}</span>
                  ${isToday ? `<span class="badge-accent text-xs px-1.5 py-0 rounded-full font-medium">Today</span>` : ''}
                </div>
                <div class="text-xs text-muted">${dateStr}</div>
                <div class="mt-1 flex flex-wrap items-center gap-1">
                  ${dayBadgeBtn}
                  ${shopDayBtn}
                </div>
              </div>
              <div class="text-right md:text-left tabular-nums pt-0.5 md:pt-2 md:border-t md:border-theme">
                <div class="text-xs font-semibold text-accent">${formatMoney(dSum.cost)} <span class="font-normal text-muted">est.</span></div>
                ${dSum.calories > 0 ? `<div class="text-xs text-muted">${dSum.calories.toLocaleString()} cal &middot; ${dSum.protein}g P</div>` : ''}
              </div>
            </div>
            ${renderMealCell(day, 'Breakfast', dm.Breakfast, 'md:col-span-3', recipeMap)}
            ${renderMealCell(day, 'Lunch', dm.Lunch, 'md:col-span-3', recipeMap)}
            ${renderMealCell(day, 'Dinner', dm.Dinner, 'md:col-span-4', recipeMap)}
          </article>
        `;
      }).join('');
    }

    function renderSchoolLunchMatrix(summary) {
      const week = getCurrentWeekData();
      const weekKey = getCurrentWeekKey();
      const cl = week.childLunches || defaultChildWeekLunches();
      const holidayCount = SCHOOL_DAYS.filter(d => !!week.holidays?.[d]).length;
      const badge = document.getElementById('sl-summary-badge');
      if (badge) {
        badge.textContent = `${summary.schoolBoxCount} boxes${holidayCount ? ` · ${holidayCount} holiday${holidayCount > 1 ? 's' : ''}` : ''} · ~${formatMoney(summary.schoolGrossCost)}`;
      }

      document.getElementById('school-lunch-matrix').innerHTML = SCHOOL_DAYS.map((day, idx) => {
        const dateStr = getDateForDay(weekKey, idx);
        const isHoliday = !!week.holidays?.[day];
        const dayObj = cl[day] || { Zoe: {}, Clara: {} };
        return `
          <div class="surface-content rounded-xl p-3 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-theme">
              <div class="flex items-center gap-2">
                <span class="font-semibold text-xs sm:text-sm">${DAY_NAMES[day]} <span class="font-normal text-muted ml-1">${dateStr}</span></span>
                ${isHoliday ? `<span class="badge-warning text-xs px-1.5 py-0 rounded-md font-medium">&#127881; Holiday</span>` : ''}
              </div>
              <div class="no-print flex items-center gap-2 text-xs">
                <button type="button" onclick="toggleHolidayDay('${day}')"
                        class="${isHoliday ? 'badge-warning' : 'badge-pill'} px-2 py-0.5 rounded-md font-medium cursor-pointer hover:opacity-85">
                  ${isHoliday ? '&#127881; Holiday: On' : 'Mark Holiday'}
                </button>
                ${!isHoliday ? `<button type="button" onclick="copyZoeToClara('${day}')" class="text-accent hover:underline cursor-pointer">Copy Zoe &rarr; Clara</button>` : ''}
              </div>
            </div>

            ${isHoliday ? `
              <div class="flex flex-wrap items-center justify-between gap-2 py-1 text-xs text-muted">
                <span>No school &mdash; Zoe &amp; Clara eating lunch at home (school lunchboxes paused &amp; excluded from grocery list).</span>
                <button type="button" onclick="toggleHolidayDay('${day}')" class="no-print text-accent hover:underline cursor-pointer shrink-0">Switch back to School day</button>
              </div>
            ` : `
              <div class="hidden sm:grid sm:grid-cols-12 gap-2 text-xs text-muted font-medium px-1">
                <div class="sm:col-span-2">Child</div>
                <div class="sm:col-span-4">Main (cold / no-heat)</div>
                <div class="sm:col-span-2">Fruit</div>
                <div class="sm:col-span-2">Crunch / Dip</div>
                <div class="sm:col-span-2">Extra / Note</div>
              </div>

              ${['Zoe', 'Clara'].map(child => {
                const box = dayObj[child] || { main: '', fruit: '', crunch: '', extra: '' };
                const age = child === 'Zoe' ? '7' : '4';
                const m = summary.childBoxes?.[day]?.[child];
                const subMetric = m && m.packed ? `~${formatMoney(m.grossCost)} · ${m.calories} cal · ${m.protein}g P` : (m?.status || 'Not packed');
                return `
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs">
                    <div class="sm:col-span-2 flex sm:flex-col items-center sm:items-start justify-between gap-1">
                      <span class="badge-pill px-2 py-0.5 rounded-full font-semibold">${child} (${age})</span>
                      <span class="text-xs text-muted tabular-nums">${escapeHtml(subMetric)}</span>
                    </div>
                    <div class="sm:col-span-4">
                      <input list="dl-lunch-mains" value="${escapeHtml(box.main || '')}" onchange="updateChildLunch('${day}', '${child}', 'main', this.value)" placeholder="Pick or type main..." class="input-field rounded-md px-2 py-1.5 w-full text-xs" />
                    </div>
                    <div class="sm:col-span-2">
                      <input list="dl-lunch-fruits" value="${escapeHtml(box.fruit || '')}" onchange="updateChildLunch('${day}', '${child}', 'fruit', this.value)" placeholder="Fruit..." class="input-field rounded-md px-2 py-1.5 w-full text-xs" />
                    </div>
                    <div class="sm:col-span-2">
                      <input list="dl-lunch-crunch" value="${escapeHtml(box.crunch || '')}" onchange="updateChildLunch('${day}', '${child}', 'crunch', this.value)" placeholder="Crunch/dip..." class="input-field rounded-md px-2 py-1.5 w-full text-xs" />
                    </div>
                    <div class="sm:col-span-2">
                      <input list="dl-lunch-extras" value="${escapeHtml(box.extra || '')}" onchange="updateChildLunch('${day}', '${child}', 'extra', this.value)" placeholder="Extra / note..." class="input-field rounded-md px-2 py-1.5 w-full text-xs" />
                    </div>
                  </div>
                `;
              }).join('')}
            `}
          </div>
        `;
      }).join('');
    }

    function renderWeeklyBaking(summary) {
      const week = getCurrentWeekData();
      const recipeMap = getCombinedRecipeLookup();
      const items = week.baking || [];
      document.getElementById('baking-cost-badge').textContent = summary.bakingCost > 0 ? `~${formatMoney(summary.bakingCost)}` : '$0';

      document.getElementById('baking-list').innerHTML = items.length
        ? items.map(bk => {
            const rec = recipeMap.get(bk.recipeId);
            if (!rec) return '';
            const batchCost = getRecipeCostPerServing(rec) * (rec.servings || 1);
            const n = getRecipeNutrition(rec);
            return `
              <div class="surface-content rounded-lg px-2.5 py-2 flex items-center justify-between gap-2 text-xs">
                <button onclick="openRecipeView('${rec.id}')" class="text-left cursor-pointer min-w-0 flex-1 group">
                  <div class="font-medium group-hover:underline truncate">${escapeHtml(rec.name)}</div>
                  <div class="text-xs text-muted tabular-nums">${formatMoney(batchCost)} batch (${rec.servings} serv) &middot; ${n.calories} cal/ea</div>
                </button>
                <button onclick="removeWeeklyBaking('${bk.id}')" class="no-print text-muted hover:text-error px-1.5 cursor-pointer text-sm">&times;</button>
              </div>
            `;
          }).join('')
        : `<div class="text-xs text-muted italic">None scheduled this week</div>`;

      const sel = document.getElementById('add-baking-select');
      const bakeRecipes = state.recipes.filter(r => ['Snack', 'Baking & Dessert', 'Sauces & Basics'].includes(r.mealType));
      sel.innerHTML = `<option value="">Pick a snack, cookie, or cake...</option>` +
        bakeRecipes.map(r => `<option value="${r.id}">${escapeHtml(r.name)} (${formatMoney(getRecipeCostPerServing(r) * (r.servings || 1))} batch)</option>`).join('');
    }

    function renderKidsStaples(summary) {
      const week = getCurrentWeekData();
      const active = week.activeKidStaples || {};
      const list = state.kidsStaples || [];
      const activeCount = list.filter(s => active[s.id]).length;
      document.getElementById('kids-staples-count').textContent = `${activeCount}/${list.length} · ~${formatMoney(summary.staplesCost)}`;

      document.getElementById('kids-staples-pills').innerHTML = list.map(s => {
        const on = !!active[s.id];
        return `
          <span class="inline-flex items-center rounded-full overflow-hidden ${on ? 'pill-active' : 'pill-inactive'}">
            <button type="button" onclick="toggleKidStaple('${s.id}')" class="px-2 py-0.5 cursor-pointer font-medium flex items-center gap-1" title="${escapeHtml(s.store || 'Giant')} · Est. ${formatMoney(s.estCost || 3.99)}/wk">
              <span>${on ? '✓' : '+'}</span>
              <span>${escapeHtml(s.name)}</span>
            </button>
            <button type="button" onclick="removeKidStaple('${s.id}')" class="pr-1.5 pl-0.5 py-0.5 opacity-70 hover:opacity-100 cursor-pointer leading-none">&times;</button>
          </span>
        `;
      }).join('');
    }

