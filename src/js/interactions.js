    // =========================================================================
    // INTERACTIONS
    // =========================================================================
    function setView(v) { state.currentView = v; renderAll(); }
    function setInventorySubtab(s) { state.inventorySubtab = s; renderInventorySection(); saveState(); }
    function setInventoryZone(z) { state.inventoryZoneFilter = z; renderInventory(); saveState(); }
    function setStoreFilter(f) { state.storeFilter = f; renderShoppingList(); saveState(); }
    function setTripWindow(tw) { setShopDaysPreset(tw); }

    function toggleShopDay(day) {
      if (!DAYS.includes(day)) return;
      const week = getCurrentWeekData();
      const curWin = getActiveShopWindow(week);
      const next = new Set(curWin.days);
      const turningOn = !next.has(day);
      if (turningOn) next.add(day);
      else next.delete(day);
      week.shopDays = DAYS.filter(d => next.has(d));
      if (typeof week.shopIncludeStaples !== 'boolean') week.shopIncludeStaples = curWin.includeStaples;
      state.tripWindow = getActiveShopWindow(week).id;
      saveState();
      renderAll();
      showToast(`${DAY_NAMES[day]} ${turningOn ? 'included in' : 'skipped from'} shopping list (${formatActiveShopDaysLabel(week.shopDays)})`);
    }

    function setShopDaysPreset(preset) {
      const week = getCurrentWeekData();
      const weekKey = getCurrentWeekKey();
      const todayISO = getTodayISO();
      let todayIdx = DAYS.findIndex((_, idx) => getDayISO(weekKey, idx) === todayISO);
      let days = [...DAYS];
      let includeStaples = true;

      if (preset === 'ALL') {
        days = [...DAYS];
        includeStaples = true;
      } else if (preset === 'TRIP1') {
        days = ['Mon', 'Tue', 'Wed'];
        includeStaples = true;
      } else if (preset === 'TRIP2') {
        days = ['Thu', 'Fri', 'Sat', 'Sun'];
        includeStaples = false;
      } else if (preset === 'FROM_TODAY') {
        const startIdx = todayIdx >= 0 ? todayIdx : 0;
        days = DAYS.slice(startIdx);
        includeStaples = true;
      } else if (preset === 'FROM_TOMORROW') {
        if (todayIdx >= 0 && todayIdx < DAYS.length - 1) {
          days = DAYS.slice(todayIdx + 1);
        } else if (todayIdx === DAYS.length - 1) {
          days = ['Sun'];
        } else {
          days = DAYS.slice(1);
        }
        includeStaples = true;
      } else if (preset === 'NONE') {
        days = [];
        includeStaples = true;
      }

      week.shopDays = days;
      week.shopIncludeStaples = includeStaples;
      state.tripWindow = getActiveShopWindow(week).id;
      saveState();
      renderAll();
      showToast(`Shopping list set to: ${formatActiveShopDaysLabel(days)}`);
    }

    function toggleShopIncludeStaples(checked) {
      const week = getCurrentWeekData();
      const curWin = getActiveShopWindow(week);
      if (!Array.isArray(week.shopDays)) week.shopDays = [...curWin.days];
      week.shopIncludeStaples = !!checked;
      saveState();
      renderAll();
    }

    function setRecipeCategory(c) { state.recipeCategoryFilter = c; renderRecipes(); }
    function shiftWeek(d) { state.weekOffset = (state.weekOffset || 0) + d; renderAll(); }
    function jumpToCurrentWeek() { state.weekOffset = 0; renderAll(); }
    function toggleAnalyticsDrawer() { state.analyticsOpen = !state.analyticsOpen; renderAll(); }
    function toggleHideOnHand() { state.hideOnHand = document.getElementById('toggle-hide-onhand').checked; renderAll(); }
    function toggleShowSources() { state.showSources = document.getElementById('toggle-show-sources').checked; renderAll(); }
    function toggleSchoolLunchSection() { state.schoolLunchesOpen = state.schoolLunchesOpen === false ? true : false; renderAll(); }
    function toggleIncludeSchoolLunches() { state.includeSchoolLunches = document.getElementById('toggle-include-lunches').checked; renderAll(); }

    function editWeeklyBudget() {
      const current = state.weeklyBudget || 300;
      const val = prompt('Set target weekly grocery budget ($ USD):', String(current));
      if (val === null) return;
      const num = parseFloat(val);
      if (!isNaN(num) && num > 0) {
        state.weeklyBudget = Math.round(num);
        renderAll();
        showToast(`Updated weekly budget to $${state.weeklyBudget}`);
      }
    }

    function nextStoreId(currentStore) {
      const idx = PRIMARY_CYCLE_STORES.indexOf(currentStore);
      if (idx === -1) return PRIMARY_CYCLE_STORES[0];
      return PRIMARY_CYCLE_STORES[(idx + 1) % PRIMARY_CYCLE_STORES.length];
    }

    function toggleItemStore(encodedNorm, currentStore) {
      const normKey = decodeURIComponent(encodedNorm);
      if (!state.storeOverrides) state.storeOverrides = {};
      const next = nextStoreId(currentStore);
      state.storeOverrides[normKey] = next;
      renderAll();
      showToast(`Assigned item to ${getStoreInfo(next).label}`);
    }

    // Inventory & Catalog interactions
    function toggleInventoryOnHand(id) {
      const item = (state.inventory || []).find(i => i.id === id);
      if (!item) return;
      item.onHand = !item.onHand;
      renderAll();
    }

    function pushInventoryToList(id) {
      const item = (state.inventory || []).find(i => i.id === id);
      if (!item) return;
      const week = getCurrentWeekData();
      if (!week.extras) week.extras = [];
      const cat = lookupCatalogItem(item.name);
      week.extras.push({
        id: 'ex-' + Date.now(),
        name: item.brand ? `${item.name} (${item.brand})` : item.name,
        aisle: cat?.aisle || guessAisle(item.name),
        store: item.store || 'Giant',
        estCost: cat ? Math.max(2.50, Math.round(cat.unitPrice * 100) / 100) : 4.50
      });
      renderAll();
      showToast(`Added "${item.name}" to Shopping List`);
    }

    function addInventoryItem(e) {
      e.preventDefault();
      const nameEl = document.getElementById('inv-new-name');
      const brandEl = document.getElementById('inv-new-brand');
      const zoneEl = document.getElementById('inv-new-zone');
      const storeEl = document.getElementById('inv-new-store');
      const name = nameEl.value.trim();
      if (!name) return;
      state.inventory.unshift({
        id: 'inv-' + Date.now(),
        name,
        brand: brandEl.value.trim(),
        zone: zoneEl.value,
        store: storeEl.value,
        onHand: true
      });
      nameEl.value = ''; brandEl.value = '';
      renderAll();
      showToast(`Added "${name}" to ${zoneEl.value} (On Hand)`);
    }

    function removeInventoryItem(id) {
      state.inventory = (state.inventory || []).filter(i => i.id !== id);
      renderAll();
    }

    function resetPerishablesToNeed() {
      if (!confirm('Mark Fridge & Bread Box perishables (produce, milk, eggs, bread, meat) as "Need to Buy" for a fresh week? Pantry spices, oils, and baking staples will stay "Have it".')) return;
      const keepCondiments = /ketchup|jam|bbq|maple|soy|curry|taco sauce|dressing|parm|butter/i;
      for (const item of state.inventory || []) {
        if ((item.zone === 'Fridge' || item.zone === 'Bread Box') && !keepCondiments.test(item.name)) {
          item.onHand = false;
        }
      }
      renderAll();
      showToast('Perishables marked as Need to Buy — Shopping List updated!');
    }

    function toggleCatalogStore(id) {
      const c = (state.ingredientCatalog || []).find(x => x.id === id);
      if (!c) return;
      c.store = nextStoreId(c.store);
      renderAll();
    }

    function updateCatalogPrice(id, val) {
      const c = (state.ingredientCatalog || []).find(x => x.id === id);
      const num = parseFloat(val);
      if (!c || isNaN(num) || num < 0) return;
      c.unitPrice = Math.round(num * 100) / 100;
      saveState();
      showToast(`Updated ${c.name} to ${formatMoney(c.unitPrice)}/${c.unit}`);
    }

    function addCatalogIngredient(e) {
      e.preventDefault();
      const name = document.getElementById('cat-new-name').value.trim();
      if (!name) return;
      const aisle = document.getElementById('cat-new-aisle').value;
      const store = document.getElementById('cat-new-store').value;
      const unit = document.getElementById('cat-new-unit').value.trim() || 'each';
      const unitPrice = parseFloat(document.getElementById('cat-new-price').value) || 0;
      const cal = parseInt(document.getElementById('cat-new-cal').value, 10) || 0;
      const pro = parseInt(document.getElementById('cat-new-pro').value, 10) || 0;
      state.ingredientCatalog.unshift({
        id: 'c-' + Date.now(), name, brand: 'Custom 20854 item', aisle, store, unit, unitPrice,
        cal, pro, carb: Math.round(Math.max(0, (cal - pro * 4) * 0.5) / 4), fat: Math.round(Math.max(0, (cal - pro * 4) * 0.5) / 9), fib: 2, aliases: []
      });
      document.getElementById('cat-new-name').value = '';
      renderAll();
      showToast(`Added "${name}" to 20854 Ingredient Catalog`);
    }

    function updateMeal(day, slot, field, value) {
      const week = getCurrentWeekData();
      if (!week.meals[day]) week.meals[day] = {};
      if (!week.meals[day][slot]) week.meals[day][slot] = { recipeId: '', customText: '', servings: 4, cook: 'Together' };
      week.meals[day][slot][field] = value;
      if (field === 'recipeId' && value && value !== '__CUSTOM__' && week.meals[day][slot].servings === 0) {
        const isWkdyLunch = slot === 'Lunch' && !['Sat', 'Sun'].includes(day);
        week.meals[day][slot].servings = isWkdyLunch ? 1 : 4;
      }
      renderAll();
    }

    function cycleCook(day, slot) {
      const week = getCurrentWeekData();
      const entry = week.meals[day][slot];
      const order = ['Brendon', 'Alex', 'Together', 'Kids Help!'];
      entry.cook = order[(order.indexOf(entry.cook) + 1) % order.length];
      renderAll();
    }

    function shuffleCopy(arr) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    function autoFillSlotInternal(week, slot) {
      const allForSlot = state.recipes.filter(r => r.mealType === slot);
      if (!allForSlot.length) return 0;

      const isRelaxedDay = d => d === 'Sat' || d === 'Sun' || !!week.holidays?.[d];
      const isWeekendTag = r => (r.tags || []).some(t => /weekend/i.test(t));
      const isQuickEasy = r => getRecipeSkill(r) === 'Easy' && (Number(r.time) || 30) <= 45;
      const isQuickBreakfast = r => (Number(r.time) || 15) <= 15 && !isWeekendTag(r);
      const isWeekendSpecialBreakfast = r => isWeekendTag(r) || (Number(r.time) || 0) >= 18;
      const isWeekendDinner = r => getRecipeSkill(r) !== 'Easy' || (Number(r.time) || 30) > 45 || isWeekendTag(r);

      const usedIds = new Set(
        DAYS.map(d => week.meals[d]?.[slot]?.recipeId).filter(id => id && id !== '__CUSTOM__')
      );

      // Build shuffled priority buckets so every Auto-Fill feels fresh while favoring Mainstays
      const mainstays = shuffleCopy(allForSlot.filter(r => r.mainstay));
      const regulars = shuffleCopy(allForSlot.filter(r => !r.mainstay));
      const orderedPool = [...mainstays, ...regulars];

      const pickForDay = (day, prevId) => {
        const relaxed = isRelaxedDay(day);
        let preferred;
        if (slot === 'Breakfast') {
          preferred = relaxed
            ? orderedPool.filter(isWeekendSpecialBreakfast)
            : orderedPool.filter(isQuickBreakfast);
        } else if (slot === 'Dinner') {
          preferred = relaxed
            ? orderedPool.filter(isWeekendDinner)
            : orderedPool.filter(isQuickEasy);
        } else {
          // Lunch: on school days prefer lighter/1-person + leftovers; on weekends/holidays prefer family lunches
          preferred = relaxed
            ? orderedPool.filter(r => r.id !== 'ln-alex-salad')
            : orderedPool;
        }
        const candidates = [...preferred, ...orderedPool.filter(r => !preferred.includes(r))];

        // 1) Prefer unused this week AND not same as yesterday
        let chosen = candidates.find(r => !usedIds.has(r.id) && r.id !== prevId);
        // 2) If pool is smaller than 7 (e.g. Lunch with 5 recipes), allow reuse but avoid consecutive days
        if (!chosen) chosen = candidates.find(r => r.id !== prevId);
        // 3) Fallback to first candidate
        if (!chosen) chosen = candidates[0];
        return chosen;
      };

      let filled = 0;
      let prevId = '';
      for (const d of DAYS) {
        const entry = week.meals[d]?.[slot];
        if (!entry) continue;
        const alreadyFilled = Boolean(
          (entry.recipeId && entry.recipeId !== '__CUSTOM__') ||
          (entry.recipeId === '__CUSTOM__' && (entry.customText || '').trim())
        );
        if (alreadyFilled) {
          prevId = entry.recipeId;
          continue;
        }
        const rec = pickForDay(d, prevId);
        if (!rec) continue;
        entry.recipeId = rec.id;
        entry.customText = '';
        if (!entry.servings || entry.servings === 0) {
          if (slot === 'Lunch') {
            entry.servings = isRelaxedDay(d) ? 4 : 1;
          } else {
            entry.servings = 4;
          }
        }
        usedIds.add(rec.id);
        prevId = rec.id;
        filled++;
      }
      return filled;
    }

    function autoFillMeals(slot) {
      const week = getCurrentWeekData();
      const filled = autoFillSlotInternal(week, slot);
      renderAll();
      const label = slot.toLowerCase();
      const plural = slot === 'Lunch' ? 'lunches' : `${label}s`;
      showToast(filled ? `Filled ${filled} open ${filled === 1 ? label : plural}!` : `All ${plural} already filled!`);
    }

    function autoFillAllMeals() {
      const week = getCurrentWeekData();
      const b = autoFillSlotInternal(week, 'Breakfast');
      const l = autoFillSlotInternal(week, 'Lunch');
      const d = autoFillSlotInternal(week, 'Dinner');
      const total = b + l + d;
      renderAll();
      if (!total) {
        showToast('All Breakfast, Lunch & Dinner slots are already filled!');
        return;
      }
      const parts = [];
      if (b) parts.push(`${b} breakfast${b === 1 ? '' : 's'}`);
      if (l) parts.push(`${l} lunch${l === 1 ? '' : 'es'}`);
      if (d) parts.push(`${d} dinner${d === 1 ? '' : 's'}`);
      showToast(`Auto-filled ${parts.join(', ')}!`);
    }

    function autoFillFromOnHand(silent = false) {
      const week = getCurrentWeekData();
      const onHandSet = getOnHandSet();
      const isRelaxedDay = d => d === 'Sat' || d === 'Sun' || !!week.holidays?.[d];
      const isWeekendTag = r => (r.tags || []).some(t => /weekend/i.test(t));
      const isQuickEasy = r => getRecipeSkill(r) === 'Easy' && (Number(r.time) || 30) <= 45;
      const isQuickBreakfast = r => (Number(r.time) || 15) <= 15 && !isWeekendTag(r);

      let filledB = 0, filledL = 0, filledD = 0;
      const missingUnion = new Set();

      for (const slot of MEAL_SLOTS) {
        const allForSlot = state.recipes.filter(r => r.mealType === slot);
        if (!allForSlot.length) continue;
        const statsMap = new Map(allForSlot.map(r => [r.id, getRecipeOnHandStats(r, onHandSet)]));
        const usedIds = new Set(
          DAYS.map(d => week.meals[d]?.[slot]?.recipeId).filter(id => id && id !== '__CUSTOM__')
        );

        let prevId = '';
        for (const d of DAYS) {
          const entry = week.meals[d]?.[slot];
          if (!entry) continue;
          const alreadyFilled = Boolean(
            (entry.recipeId && entry.recipeId !== '__CUSTOM__') ||
            (entry.recipeId === '__CUSTOM__' && (entry.customText || '').trim())
          );
          if (alreadyFilled) {
            prevId = entry.recipeId;
            continue;
          }
          const relaxed = isRelaxedDay(d);
          const ranked = [...allForSlot].sort((a, b) => {
            const sa = statsMap.get(a.id) || { missingCount: 99, pct: 0 };
            const sb = statsMap.get(b.id) || { missingCount: 99, pct: 0 };
            // Primary: fewest new items needed, then highest % on hand
            if (sa.missingCount !== sb.missingCount) return sa.missingCount - sb.missingCount;
            if (sb.pct !== sa.pct) return sb.pct - sa.pct;
            // Secondary: weekday vs weekend/holiday fit
            const fitA = slot === 'Dinner' ? (relaxed ? 1 : (isQuickEasy(a) ? 1 : 0))
              : slot === 'Breakfast' ? (relaxed ? (isWeekendTag(a) ? 1 : 0) : (isQuickBreakfast(a) ? 1 : 0))
              : (relaxed ? (a.id !== 'ln-alex-salad' ? 1 : 0) : 1);
            const fitB = slot === 'Dinner' ? (relaxed ? 1 : (isQuickEasy(b) ? 1 : 0))
              : slot === 'Breakfast' ? (relaxed ? (isWeekendTag(b) ? 1 : 0) : (isQuickBreakfast(b) ? 1 : 0))
              : (relaxed ? (b.id !== 'ln-alex-salad' ? 1 : 0) : 1);
            if (fitB !== fitA) return fitB - fitA;
            return ((b.mainstay ? 1 : 0) - (a.mainstay ? 1 : 0)) || a.name.localeCompare(b.name);
          });

          let rec = ranked.find(r => !usedIds.has(r.id) && r.id !== prevId);
          if (!rec) rec = ranked.find(r => r.id !== prevId) || ranked[0];
          if (!rec) continue;

          entry.recipeId = rec.id;
          entry.customText = '';
          if (!entry.servings || entry.servings === 0) {
            entry.servings = (slot === 'Lunch' && !relaxed) ? 1 : 4;
          }
          usedIds.add(rec.id);
          prevId = rec.id;
          const st = statsMap.get(rec.id);
          if (st?.missing) st.missing.forEach(m => missingUnion.add(normalizeStapleKey(m) || m.toLowerCase()));
          if (slot === 'Breakfast') filledB++;
          else if (slot === 'Lunch') filledL++;
          else filledD++;
        }
      }

      const total = filledB + filledL + filledD;
      renderAll();
      if (!silent) {
        if (!total) {
          showToast('All open Breakfast, Lunch & Dinner slots are already filled — clear any slots to re-fill from On-Hand!');
        } else {
          const parts = [];
          if (filledB) parts.push(`${filledB}B`);
          if (filledL) parts.push(`${filledL}L`);
          if (filledD) parts.push(`${filledD}D`);
          const extraNote = missingUnion.size ? ` (⚠ ${missingUnion.size} extra item${missingUnion.size === 1 ? '' : 's'} flagged)` : ' (✓ 0 extra items needed!)';
          showToast(`Filled ${parts.join(' / ')} from On-Hand${extraNote}`);
        }
      }
      return { filledB, filledL, filledD, total, missingCount: missingUnion.size };
    }

    function autoFillDinners() {
      return autoFillMeals('Dinner');
    }

    function clearWeekPlan() {
      if (!confirm('Clear Breakfast, Lunch & Dinner selections for this week?')) return;
      const week = getCurrentWeekData();
      DAYS.forEach(d => {
        const isWknd = d === 'Sat' || d === 'Sun';
        week.meals[d] = {
          Breakfast: { recipeId: '', customText: '', servings: 4, cook: 'Together', sides: [] },
          Lunch: { recipeId: '', customText: '', servings: isWknd ? 4 : 1, cook: 'Alex', sides: [] },
          Dinner: { recipeId: '', customText: '', servings: 4, cook: 'Together', sides: [] }
        };
      });
      week.checked = {};
      renderAll();
      showToast('Cleared weekly family meals');
    }

    // Per-child School Lunches
    function updateChildLunch(day, child, field, value) {
      const week = getCurrentWeekData();
      if (!week.childLunches) week.childLunches = defaultChildWeekLunches();
      if (!week.childLunches[day]) week.childLunches[day] = { Zoe: {}, Clara: {} };
      if (!week.childLunches[day][child]) week.childLunches[day][child] = { main: '', fruit: '', crunch: '', extra: '' };
      week.childLunches[day][child][field] = value;
      renderAll();
    }

    function copyZoeToClara(day) {
      const week = getCurrentWeekData();
      const zoe = week.childLunches?.[day]?.Zoe;
      if (!zoe) return;
      week.childLunches[day].Clara = { ...zoe };
      renderAll();
      showToast(`Copied Zoe's ${DAY_NAMES[day]} lunch to Clara`);
    }

    function autoMixSchoolLunches() {
      const week = getCurrentWeekData();
      week.childLunches = defaultChildWeekLunches();
      renderAll();
      showToast('Auto-mixed Mon–Fri school lunches for Zoe & Clara');
    }

    function addSchoolLunchIdea(e) {
      e.preventDefault();
      const nameEl = document.getElementById('new-lunch-name');
      const ingrEl = document.getElementById('new-lunch-ingr');
      const costEl = document.getElementById('new-lunch-cost');
      const name = nameEl.value.trim();
      if (!name) return;
      const ingredients = ingrEl.value.split(',').map(s => s.trim()).filter(Boolean).map(item => ({
        qty: 1, unit: 'serving', item, aisle: guessAisle(item)
      }));
      const cost = parseFloat(costEl.value);
      state.schoolLunchIdeas.unshift({
        name, cost: !isNaN(cost) && cost >= 0 ? cost : 2.25,
        nutrition: { calories: 330, protein: 16, carbs: 32, fat: 14, fiber: 3 },
        ingredients
      });
      nameEl.value = ''; ingrEl.value = ''; costEl.value = '';
      renderAll();
      showToast(`Saved "${name}" to School Lunch dropdown!`);
    }

    function copySchoolLunchPlan() {
      const week = getCurrentWeekData();
      const cl = week.childLunches || {};
      const lines = [`Zoe & Clara School Lunches — Week of ${formatWeekRange(getCurrentWeekKey())}`, ''];
      for (const d of SCHOOL_DAYS) {
        lines.push(DAY_NAMES[d].toUpperCase());
        for (const child of ['Zoe', 'Clara']) {
          const b = cl[d]?.[child] || {};
          const parts = [b.main, b.fruit, b.crunch, b.extra].filter(Boolean);
          lines.push(`  ${child}: ${parts.join(' + ') || 'None'}`);
        }
      }
      copyToClipboard(lines.join('\n'), 'Copied Zoe & Clara’s Mon–Fri School Lunch Menu!');
    }

    // Weekly Baking & Staples
    function addWeeklyBaking() {
      const sel = document.getElementById('add-baking-select');
      if (!sel.value) return;
      const week = getCurrentWeekData();
      if (!week.baking) week.baking = [];
      week.baking.push({ id: 'bk-' + Date.now(), recipeId: sel.value });
      sel.value = '';
      renderAll();
    }
    function removeWeeklyBaking(id) {
      const week = getCurrentWeekData();
      week.baking = (week.baking || []).filter(b => b.id !== id);
      renderAll();
    }
    function toggleKidStaple(id) {
      const week = getCurrentWeekData();
      if (!week.activeKidStaples) week.activeKidStaples = {};
      week.activeKidStaples[id] = !week.activeKidStaples[id];
      renderAll();
    }
    function setAllKidStaples(val) {
      const week = getCurrentWeekData();
      week.activeKidStaples = {};
      if (val) state.kidsStaples.forEach(s => week.activeKidStaples[s.id] = true);
      renderAll();
    }
    function addKidStaple(e) {
      e.preventDefault();
      const nameEl = document.getElementById('new-kid-staple-name');
      const aisleEl = document.getElementById('new-kid-staple-aisle');
      const name = nameEl.value.trim();
      if (!name) return;
      const id = 'ks-' + Date.now();
      state.kidsStaples.push({ id, name, aisle: aisleEl.value, store: resolveItemStore(name, normalizeStapleKey(name)), estCost: 4.00, defaultOn: true });
      getCurrentWeekData().activeKidStaples[id] = true;
      nameEl.value = '';
      renderAll();
    }
    function removeKidStaple(id) {
      state.kidsStaples = state.kidsStaples.filter(s => s.id !== id);
      renderAll();
    }

    // Shopping List Actions & Exports
    function toggleCheckItem(encodedKey) {
      const key = decodeURIComponent(encodedKey);
      const week = getCurrentWeekData();
      week.checked[key] = !week.checked[key];
      renderAll();
    }
    function clearCheckedItems() {
      getCurrentWeekData().checked = {};
      renderAll();
      showToast('Reset shopping checkboxes');
    }
    function addExtraItem(e) {
      e.preventDefault();
      const nameEl = document.getElementById('extra-item-name');
      const storeEl = document.getElementById('extra-item-store');
      const name = nameEl.value.trim();
      if (!name) return;
      getCurrentWeekData().extras.push({ id: 'ex-' + Date.now(), name, aisle: guessAisle(name), store: storeEl.value, estCost: 4.50 });
      nameEl.value = '';
      renderAll();
    }
    function removeExtraItem(id) {
      const week = getCurrentWeekData();
      week.extras = (week.extras || []).filter(x => x.id !== id);
      renderAll();
    }

    function copyShoppingList(format = 'plain') {
      const week = getCurrentWeekData();
      const { grouped } = buildShoppingList();
      const sum = computeWeeklySummary();
      const checkedMap = week.checked || {};
      const storeTitle = state.storeFilter === 'ALL' ? 'All Stores' : getStoreInfo(state.storeFilter).label;
      const lines = [`Baatz Family Grocery List (${storeTitle}) — Week of ${formatWeekRange(getCurrentWeekKey())} (Est. ~${formatMoneyShort(sum.totalEstimatedCost)})`, ''];
      let count = 0;
      for (const [aisle, items] of grouped.entries()) {
        const unchecked = items.filter(i => !checkedMap[i.key]);
        if (!unchecked.length) continue;
        lines.push(format === 'markdown' ? `### ${aisle}` : `${aisle.toUpperCase()}`);
        for (const it of unchecked) {
          const text = it.qtyText ? `${it.qtyText} ${it.label}` : it.label;
          const storeTag = state.storeFilter === 'ALL' ? ` [${getStoreInfo(it.store).short}]` : '';
          lines.push(format === 'markdown' ? `- [ ] ${text}${storeTag}` : `• ${text}${storeTag}`);
          count++;
        }
        lines.push('');
      }
      if (!count) return showToast('No unchecked items to copy!');
      copyToClipboard(lines.join('\n').trim(), `Copied ${count} items (${storeTitle})!`);
    }

    function exportShoppingCsv() {
      const week = getCurrentWeekData();
      const { grouped } = buildShoppingList();
      const checkedMap = week.checked || {};
      const rows = [['Store', 'Aisle', 'Quantity', 'Item', 'Brand Hint', 'Shop Link', 'Sources']];
      for (const [aisle, items] of grouped.entries()) {
        for (const it of items) {
          if (checkedMap[it.key]) continue;
          rows.push([
            getStoreInfo(it.store).label,
            aisle,
            it.qtyText || '1',
            it.label,
            it.brand || '',
            getStoreSearchUrl(it.label, it.store),
            it.sources.join('; ')
          ]);
        }
      }
      if (rows.length <= 1) return showToast('No unchecked items to export!');
      const csv = rows.map(r => r.map(v => '"' + String(v || '').replace(/"/g, '""') + '"').join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `baatz-grocery-list-${state.storeFilter.toLowerCase().replace(/\s+/g, '-')}-${getCurrentWeekKey()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported ${rows.length - 1} grocery items to CSV!`);
    }

    // Mainstays
    function toggleMainstay(id) {
      let rec = state.recipes.find(r => r.id === id);
      if (!rec) {
        if (BLOG_RECIPE_MAP.has(id)) {
          saveBlogRecipeToPersonal(id, true);
        }
        return;
      }
      rec.mainstay = !rec.mainstay;
      renderAll();
      showToast(rec.mainstay ? `Starred "${rec.name}"` : `Unstarred "${rec.name}"`);
    }

    function quickAddMainstay(e) {
      e.preventDefault();
      const nameEl = document.getElementById('quick-mainstay-name');
      const typeEl = document.getElementById('quick-mainstay-type');
      const costEl = document.getElementById('quick-mainstay-cost');
      const noteEl = document.getElementById('quick-mainstay-kidnote');
      const name = nameEl.value.trim();
      if (!name) return;
      const cost = parseFloat(costEl.value);
      state.recipes.unshift({
        id: 'ms-' + Date.now(), name, mealType: typeEl.value, mainstay: true,
        servings: 4, time: 30,
        costPerServing: !isNaN(cost) && cost >= 0 ? cost : 3.25,
        nutrition: { calories: 420, protein: 24, carbs: 40, fat: 16, fiber: 4 },
        kidNote: noteEl.value.trim(), tags: ['Mainstay'], ingredients: [], notes: ''
      });
      nameEl.value = ''; costEl.value = ''; noteEl.value = '';
      renderAll();
      showToast(`Added "${name}" to Mainstays & meal dropdowns`);
    }

