    // =========================================================================
    // WEEKLY SALES MATCHING & 3-STORE PRICE OPTIMIZER (GIANT · FRESH/WF · COSTCO)
    // =========================================================================
    function isCostcoBulkEligible(label, aisle) {
      const s = (label || '').toLowerCase();
      if (/cilantro|parsley|basil|dill|mint|chive|ginger|jalapeno|lime|lemon|shallot|scallion|green onion|deli |salami|provolone|tortilla|bagel|bun|roll/.test(s)) return false;
      if (/granola|turkey|beef|chicken|strawberr|blueberr|raspberr|butter|egg|cheddar|mozzarella|parmesan|yogurt|olive oil|peanut butter|almond butter|maple syrup|honey|oat|rice|pasta|pretzel|goldfish|fruit snack|cheez-it|seltzer|sparkling|cereal|marinara|broth|almond|walnut|chocolate chip|flour|sugar|hummus/.test(s)) return true;
      return aisle === 'Kids & Household' || aisle === 'Frozen';
    }

    function isAlexFreshGiantPreferred(label, aisle) {
      const s = (label || '').toLowerCase();
      if (/deli |boar|turkey breast|ham|salami|cilantro|parsley|basil|dill|lettuce|spinach|arugula|herb|fresh bread|bagel|brioche|bun|roll|banana|cucumber|tomato|pepper|broccoli|green bean|celery|carrot|scallion/.test(s)) return true;
      return aisle === 'Bakery & Bread';
    }

    function matchSaleToItem(sale, label, normKey) {
      if (!sale || !sale.active) return false;
      const clean = (label || '').toLowerCase().trim();
      const nk = (normKey || '').toLowerCase().trim();
      const sItem = (sale.item || '').toLowerCase().trim();
      if (!sItem) return false;

      // Prevent broth/sauce/powder false positives against raw protein names
      const isBrothOrCondiment = /\b(broth|stock|bouillon|sauce|paste|powder|seasoning|oil|vinegar)\b/.test(clean);
      const saleIsBrothOrCondiment = /\b(broth|stock|bouillon|sauce|paste|powder|seasoning|oil|vinegar)\b/.test(sItem);
      if (isBrothOrCondiment !== saleIsBrothOrCondiment) return false;

      const candidates = [sItem, ...(sale.aliases || []).map(a => String(a).toLowerCase().trim())].filter(Boolean);
      for (const c of candidates) {
        if (clean === c || nk === c) return true;
        if (c.length >= 4 && (clean.includes(c) || c.includes(clean))) return true;
      }
      return false;
    }

    function findMatchingSales(label, normKey) {
      const sales = (state.weeklySales || []).filter(s => s.active);
      return sales.filter(s => matchSaleToItem(s, label, normKey));
    }

    function estimateBaseLineCost(label, aisle, unitsMap) {
      const cat = lookupCatalogItem(label);
      if (cat && cat.pricePerUnit > 0) {
        let total = 0;
        if (unitsMap && unitsMap.size > 0) {
          for (const [u, q] of unitsMap.entries()) {
            const factor = convertQtyToBaseUnit(q, u, cat.unit);
            total += (factor !== null ? factor : Math.max(0.5, q * 0.5)) * cat.pricePerUnit;
          }
          return Math.max(1.25, Math.min(28, total));
        }
        return Math.max(1.99, Math.min(18, cat.pricePerUnit * 1.1));
      }
      if (aisle === 'Meat & Protein') return 8.99;
      if (aisle === 'Dairy & Eggs') return 4.75;
      if (aisle === 'Produce') return 3.99;
      if (aisle === 'Kids & Household') return 4.99;
      return 3.75;
    }

    function getEnabledOptimizerStores() {
      const list = Array.isArray(state?.enabledOptimizerStores) && state.enabledOptimizerStores.length
        ? state.enabledOptimizerStores.filter(id => STORE_MAP.has(id))
        : DEFAULT_OPTIMIZER_STORES.filter(id => !(state?.includeCostco === false && id === 'Costco'));
      return list.length ? list : ['Wegmans'];
    }

    function evaluateItemAcross3Stores(label, normKey, aisle, unitsMap) {
      const baseGiant = estimateBaseLineCost(label, aisle, unitsMap);
      const bulkOk = isCostcoBulkEligible(label, aisle);
      const freshPref = isAlexFreshGiantPreferred(label, aisle);
      const matches = findMatchingSales(label, normKey);
      const lbl = String(label || '').toLowerCase();
      const enabled = getEnabledOptimizerStores();
      const enabledSet = new Set(enabled);

      // Everyday Potomac 20854 baseline multipliers vs Giant #106 (1.00) before weekly ads:
      // - Wegmans Pickup uses in-store prices (no delivery markup), very strong on Produce/Bakery/Meat/Dairy
      // - Amazon Grocery Delivery is strong on Pantry, Baking, Kids/Household & Dairy staples
      // - Costco Delivery wins on bulk-eligible staples & proteins
      const isWfSpecialty = /organic|hummus|pita|basil|salmon|meatball|veggie burger|maple syrup|salami|365/.test(lbl);
      const isTjStrong = aisle === 'Frozen' || aisle === 'Pantry & Dry Goods' || aisle === 'Baking & Spices'
        || /cheese|hummus|pasta|marinara|salsa|nut|almond|peanut|pretzel|cracker|tortilla|pita|yogurt|granola|bagel|sausage|meatball|olive oil|peanut butter|seltzer|chocolate|pizza dough|banana/.test(lbl);
      const isAmzStrong = aisle === 'Pantry & Dry Goods' || aisle === 'Baking & Spices' || aisle === 'Kids & Household';
      const isWegPickupStrong = aisle === 'Produce' || aisle === 'Bakery & Bread' || aisle === 'Meat & Protein' || aisle === 'Dairy & Eggs';

      const costsByStore = {
        'Giant': baseGiant,
        'Amazon Fresh': baseGiant * (isAmzStrong ? 0.92 : aisle === 'Dairy & Eggs' ? 0.95 : 0.99),
        'Whole Foods': baseGiant * (isWfSpecialty ? 0.96 : 1.06),
        'Costco': bulkOk ? baseGiant * 0.78 : Infinity,
        "Trader Joe's": baseGiant * (isTjStrong ? 0.87 : 0.97),
        'Wegmans': baseGiant * (isWegPickupStrong ? 0.90 : 0.94),
        'Harris Teeter': baseGiant * 0.99
      };
      const salesByStore = {};
      STORES.forEach(s => { salesByStore[s.id] = null; });

      for (const s of matches) {
        if (!STORE_MAP.has(s.store)) continue;
        const ratio = (s.regularPrice && s.regularPrice > 0) ? Math.min(0.95, Math.max(0.32, s.salePrice / s.regularPrice)) : 0.75;
        const discounted = baseGiant * ratio;
        if (discounted < (costsByStore[s.store] ?? Infinity)) {
          costsByStore[s.store] = discounted;
          salesByStore[s.store] = s;
        }
      }

      const candidates = [];
      for (const sid of enabled) {
        const c = costsByStore[sid];
        if (typeof c === 'number' && c < Infinity) {
          candidates.push({ store: sid, cost: c, sale: salesByStore[sid] || null });
        }
      }
      if (!candidates.length) {
        const fallbackStore = enabled[0] || 'Wegmans';
        candidates.push({ store: fallbackStore, cost: baseGiant, sale: salesByStore[fallbackStore] || null });
      }
      candidates.sort((a, b) => a.cost - b.cost);

      let winner = candidates[0];
      // Giant (If Needed) rule: only send an item to Giant when Giant beats your best Delivery/Pickup store by >=20% (big weekly ad deal)
      const nonGiantCandidates = candidates.filter(c => c.store !== 'Giant');
      if (state.giantOnlyIfNeeded !== false && winner.store === 'Giant' && nonGiantCandidates.length > 0) {
        const bestPrimary = nonGiantCandidates[0];
        if ((bestPrimary.cost - winner.cost) / bestPrimary.cost < 0.20) {
          winner = bestPrimary;
        }
      }
      // Optional override: if keepFreshAtGiant is explicitly checked, prefer Giant for fresh deli/herbs unless beaten by >=20%
      if (state.keepFreshAtGiant === true && freshPref && enabledSet.has('Giant') && winner.store !== 'Giant') {
        const gCost = costsByStore['Giant'];
        if ((gCost - winner.cost) / gCost < 0.20) {
          winner = { store: 'Giant', cost: gCost, sale: salesByStore['Giant'] };
        }
      }

      const freshCost = Math.min(costsByStore['Amazon Fresh'], costsByStore['Whole Foods']);
      return {
        giantRegular: baseGiant,
        giantCost: costsByStore['Giant'],
        freshCost,
        costcoCost: costsByStore['Costco'],
        costsByStore,
        bestStore: winner.store,
        bestCost: winner.cost,
        winningSale: winner.sale,
        savingsVsGiant: Math.max(0, baseGiant - winner.cost),
        salesByStore,
        allSales: matches,
        isBulkEligible: bulkOk
      };
    }

    function formatActiveShopDaysLabel(days) {
      const ordered = DAYS.filter(d => days.includes(d));
      if (ordered.length === 0) return 'No meal days (staples only)';
      if (ordered.length === DAYS.length) return 'Full Week';
      if (ordered.length === 1) return `${DAY_NAMES[ordered[0]]} only`;
      // Check if contiguous range in Mon..Sun
      const idxs = ordered.map(d => DAYS.indexOf(d));
      let contiguous = true;
      for (let i = 1; i < idxs.length; i++) {
        if (idxs[i] !== idxs[i - 1] + 1) { contiguous = false; break; }
      }
      if (contiguous) {
        return `${ordered[0]}–${ordered[ordered.length - 1]} (${ordered.length} days)`;
      }
      return `${ordered.join(', ')} (${ordered.length} days)`;
    }

    function getActiveShopWindow(week = null, overrideTripWindow = null) {
      if (overrideTripWindow) {
        const preset = TRIP_WINDOWS.find(t => t.id === overrideTripWindow) || TRIP_WINDOWS[0];
        return {
          ...preset,
          isPartial: preset.days.length < DAYS.length
        };
      }
      const wk = week || getCurrentWeekData();
      let days;
      let includeStaples;
      if (Array.isArray(wk.shopDays)) {
        days = DAYS.filter(d => wk.shopDays.includes(d));
        includeStaples = wk.shopIncludeStaples !== false;
      } else {
        const legacy = TRIP_WINDOWS.find(t => t.id === (state.tripWindow || 'ALL')) || TRIP_WINDOWS[0];
        days = [...legacy.days];
        includeStaples = legacy.includeStaples;
      }
      const isAll = days.length === DAYS.length;
      const isTrip1 = days.length === 3 && days.join(',') === 'Mon,Tue,Wed';
      const isTrip2 = days.length === 4 && days.join(',') === 'Thu,Fri,Sat,Sun';
      const id = isAll ? 'ALL' : isTrip1 ? 'TRIP1' : isTrip2 ? 'TRIP2' : 'CUSTOM';
      return {
        id,
        label: formatActiveShopDaysLabel(days),
        days,
        includeStaples,
        isPartial: !isAll
      };
    }

    function buildShoppingList(overrideTripWindow = null) {
      const week = getCurrentWeekData();
      const recipeMap = getCombinedRecipeLookup();
      const onHandSet = getOnHandSet();
      const agg = new Map();
      const tripWin = getActiveShopWindow(week, overrideTripWindow);
      const allowedDays = new Set(tripWin.days);

      function addToAgg(itemName, qty, unit, aisle, sourceLabel, preferredStore = null) {
        const clean = (itemName || '').trim();
        if (!clean) return;
        const key = normalizeStapleKey(clean);
        const u = normalizeUnit(unit);
        const nQty = parseFloat(qty) || 0;
        if (!agg.has(key)) {
          const cat = lookupCatalogItem(clean);
          const store = preferredStore || resolveItemStore(clean, key);
          agg.set(key, {
            key: `ing:${key}`,
            normKey: key,
            item: clean,
            brand: cat?.brand || '',
            aisle: aisle || cat?.aisle || guessAisle(clean),
            store,
            units: new Map(),
            sources: new Set(),
            isOnHand: isIngredientOnHand(clean, onHandSet)
          });
        }
        const bucket = agg.get(key);
        if (nQty > 0) bucket.units.set(u, (bucket.units.get(u) || 0) + nQty);
        if (sourceLabel) bucket.sources.add(sourceLabel);
      }

      // 1. Weekly Family Meals + Attached Sides/Foods (filtered by active shopping days)
      function addFoodItemToShopping(foodName, qty, unit, aisle, servings, sourceLabel) {
        const clean = (foodName || '').trim();
        if (!clean) return;
        const low = clean.toLowerCase();
        if (low === 'hummus & pretzels') {
          addToAgg('hummus', Math.max(1, Math.round(servings * 0.25)), 'cup', 'Dairy & Eggs', sourceLabel);
          addToAgg('pretzels', 1, 'bag', 'Kids & Household', sourceLabel);
          return;
        }
        const u = (unit || 'serving').toLowerCase();
        const isContainerUnit = ['bag', 'tub', 'jar', 'can', 'loaf', 'pack', 'pkg', 'box', 'pint', 'bottle', 'bunch', 'head'].includes(u);
        const scaledQty = isContainerUnit ? (parseFloat(qty) || 1) : (parseFloat(qty) || 1) * Math.max(1, servings || 1);
        addToAgg(clean, scaledQty, u, aisle || guessAisle(clean), sourceLabel);
      }

      for (const day of DAYS) {
        if (!allowedDays.has(day)) continue;
        const dayMeals = week.meals?.[day] || {};
        for (const slot of ['Breakfast', 'Lunch', 'Dinner']) {
          const entry = dayMeals[slot];
          if (!entry || !entry.servings || entry.servings <= 0) continue;

          // Spot 1 (Main dish: recipe or individual food item)
          if (entry.recipeId === '__FOOD__' && (entry.foodItem || entry.customText)) {
            addFoodItemToShopping(
              entry.foodItem || entry.customText,
              entry.foodQty || 1,
              entry.foodUnit || 'serving',
              entry.foodAisle || '',
              entry.servings,
              `${day} ${slot} (${entry.servings}): ${entry.customText || entry.foodItem}`
            );
          } else if (entry.recipeId && entry.recipeId !== '__CUSTOM__') {
            const rec = recipeMap.get(entry.recipeId);
            if (rec) {
              const mult = entry.servings / (rec.servings || 4);
              for (const ing of rec.ingredients || []) {
                addToAgg(ing.item, (parseFloat(ing.qty) || 0) * mult, ing.unit, ing.aisle, `${day} ${slot} (${entry.servings}): ${rec.name}`);
              }
            }
          }

          // Spots 2..4 (Up to 3 side recipes or individual food items per meal)
          for (const side of (entry.sides || [])) {
            if (!side) continue;
            if (side.type === 'recipe' && side.recipeId) {
              const sideRec = recipeMap.get(side.recipeId);
              if (!sideRec) continue;
              const mult = entry.servings / (sideRec.servings || 4);
              for (const ing of sideRec.ingredients || []) {
                addToAgg(ing.item, (parseFloat(ing.qty) || 0) * mult, ing.unit, ing.aisle, `${day} ${slot} Side: ${sideRec.name}`);
              }
            } else if ((side.type === 'food' || side.type === 'custom') && (side.item || side.label || side.customText)) {
              const label = side.label || side.item || side.customText;
              addFoodItemToShopping(
                side.item || label,
                side.qty || 1,
                side.unit || 'serving',
                side.aisle || '',
                entry.servings,
                `${day} ${slot} Side: ${label}`
              );
            }
          }
        }
      }

      // 2. Weekly Baking / Snack Prep (included on Full Week & Trip 1)
      if (tripWin.includeStaples) {
        for (const bk of week.baking || []) {
          const rec = recipeMap.get(bk.recipeId);
          if (!rec) continue;
          for (const ing of rec.ingredients || []) {
            addToAgg(ing.item, ing.qty, ing.unit, ing.aisle, `Baking/Snack: ${rec.name}`);
          }
        }
      }

      // 3. Zoe & Clara Mon-Fri School Box Lunches (filtered by active Trip Window)
      if (state.includeSchoolLunches !== false && week.childLunches) {
        const ideaByName = new Map((state.schoolLunchIdeas || []).map(i => [i.name.trim().toLowerCase(), i]));
        const skipPhrases = /^(|none|no crusts|halve grapes|buy school lunch|no school \/ home|no school|home)$/i;

        for (const day of SCHOOL_DAYS) {
          if (!allowedDays.has(day)) continue;
          if (week.holidays?.[day]) continue;
          const dayBoxes = week.childLunches[day] || {};
          for (const child of ['Zoe', 'Clara']) {
            const box = dayBoxes[child];
            if (!box) continue;
            const mainTxt = (box.main || '').trim();
            if (/buy school lunch|no school/i.test(mainTxt)) continue;

            if (mainTxt && !skipPhrases.test(mainTxt)) {
              const matchedIdea = ideaByName.get(mainTxt.toLowerCase());
              if (matchedIdea) {
                for (const ing of matchedIdea.ingredients || []) {
                  addToAgg(ing.item, ing.qty, ing.unit, ing.aisle, `${day} ${child} Lunch: ${matchedIdea.name}`);
                }
              } else {
                addToAgg(mainTxt, 1, 'serving', guessAisle(mainTxt), `${day} ${child} Lunch`);
              }
            }

            const fruitTxt = (box.fruit || '').trim();
            if (fruitTxt && !skipPhrases.test(fruitTxt)) {
              addToAgg(fruitTxt, 1, 'serving', 'Produce', `${day} ${child} Fruit`);
            }

            const crunchTxt = (box.crunch || '').trim();
            if (crunchTxt && !skipPhrases.test(crunchTxt)) {
              if (crunchTxt.toLowerCase() === 'hummus & pretzels') {
                addToAgg('Hummus', 1, 'serving', 'Dairy & Eggs', `${day} ${child} Side`);
                addToAgg('Pretzels', 1, 'serving', 'Kids & Household', `${day} ${child} Side`);
              } else {
                addToAgg(crunchTxt, 1, 'serving', guessAisle(crunchTxt), `${day} ${child} Side`);
              }
            }

            const extraTxt = (box.extra || '').trim();
            if (extraTxt && !skipPhrases.test(extraTxt) && !/^(no |cut |halve |peel |slice |warm |cold )/i.test(extraTxt)) {
              addToAgg(extraTxt, 1, 'serving', guessAisle(extraTxt), `${day} ${child} Extra`);
            }
          }
        }
      }

      // 4. Household Fruit & Snack Staples (included on Full Week & Trip 1)
      if (tripWin.includeStaples) {
        const activeStaples = week.activeKidStaples || {};
        for (const st of state.kidsStaples || []) {
          if (!activeStaples[st.id]) continue;
          addToAgg(st.name, 0, '', st.aisle, 'Weekly Staple', st.store || null);
        }
      }

      const allItems = [];
      let hiddenOnHandCount = 0;

      for (const bucket of agg.values()) {
        if (bucket.isOnHand && state.hideOnHand) {
          hiddenOnHandCount++;
          continue;
        }
        const qtyParts = [];
        for (const [unit, totalQty] of bucket.units.entries()) {
          if (totalQty > 0) {
            const uLabel = pluralizeUnit(totalQty, unit);
            qtyParts.push(uLabel ? `${formatQty(totalQty)} ${uLabel}` : formatQty(totalQty));
          }
        }
        const assignedStore = state.storeOverrides?.[bucket.normKey] || bucket.store;
        const eval3 = evaluateItemAcross3Stores(bucket.item, bucket.normKey, bucket.aisle, bucket.units);
        const activeSale = eval3.salesByStore[assignedStore] || null;
        const assignedCost = (eval3.costsByStore && eval3.costsByStore[assignedStore] < Infinity)
          ? eval3.costsByStore[assignedStore]
          : eval3.giantRegular;

        allItems.push({
          key: bucket.key,
          normKey: bucket.normKey,
          label: bucket.item,
          brand: bucket.brand,
          qtyText: qtyParts.join(' + '),
          aisle: bucket.aisle,
          store: assignedStore,
          sources: Array.from(bucket.sources),
          isOnHand: bucket.isOnHand,
          isExtra: false,
          eval3,
          activeSale,
          estCost: assignedCost
        });
      }

      if (tripWin.includeStaples) {
        for (const ex of week.extras || []) {
          const exNorm = normalizeStapleKey(ex.name);
          const assignedStore = state.storeOverrides?.[`extra:${ex.id}`] || ex.store || 'Giant';
          const eval3 = evaluateItemAcross3Stores(ex.name, exNorm, ex.aisle || guessAisle(ex.name), null);
          const activeSale = eval3.salesByStore[assignedStore] || null;
          const assignedCost = (eval3.costsByStore && eval3.costsByStore[assignedStore] < Infinity)
            ? eval3.costsByStore[assignedStore]
            : eval3.giantRegular;
          allItems.push({
            key: `extra:${ex.id}`,
            normKey: `extra:${ex.id}`,
            extraId: ex.id,
            label: ex.name,
            brand: '',
            qtyText: '',
            aisle: ex.aisle || guessAisle(ex.name),
            store: assignedStore,
            sources: ['Added manually'],
            isOnHand: false,
            isExtra: true,
            eval3,
            activeSale,
            estCost: ex.estCost || assignedCost
          });
        }
      }

      const storeCounts = {};
      STORES.forEach(s => { storeCounts[s.id] = 0; });
      let giantBaseline = 0, currentAssignedCost = 0, optimalCost = 0;
      let costcoSubtotal = 0, costcoSavings = 0, costcoCount = 0, saleMatchCount = 0;
      let giantSubtotal = 0, giantDealSavings = 0;
      for (const it of allItems) {
        storeCounts[it.store] = (storeCounts[it.store] || 0) + 1;
        giantBaseline += it.eval3.giantRegular;
        currentAssignedCost += it.estCost;
        optimalCost += it.eval3.bestCost;
        if (it.eval3.allSales.length > 0) saleMatchCount++;
        if (it.store === 'Costco') {
          costcoCount++;
          costcoSubtotal += it.estCost;
          costcoSavings += Math.max(0, it.eval3.giantRegular - it.estCost);
        } else if (it.store === 'Giant') {
          giantSubtotal += it.estCost;
          giantDealSavings += Math.max(0, it.eval3.giantRegular - it.estCost);
        }
      }
      const giantCount = storeCounts['Giant'] || 0;
      const wfCount = storeCounts['Whole Foods'] || 0;
      const freshWfCount = (storeCounts['Amazon Fresh'] || 0) + (storeCounts['Whole Foods'] || 0);
      const activeFilter = state.storeFilter || 'ALL';
      const visibleItems = activeFilter === 'ALL'
        ? allItems
        : activeFilter === 'FRESH_WF'
          ? allItems.filter(i => i.store === 'Amazon Fresh' || i.store === 'Whole Foods')
          : allItems.filter(i => i.store === activeFilter);

      const grouped = new Map();
      for (const a of AISLES) grouped.set(a, []);
      for (const it of visibleItems) {
        if (!grouped.has(it.aisle)) grouped.set(it.aisle, []);
        grouped.get(it.aisle).push(it);
      }
      for (const list of grouped.values()) list.sort((a, b) => a.label.localeCompare(b.label));

      const optimizerStats = {
        giantBaseline,
        currentAssignedCost,
        optimalCost,
        activeSavings: Math.max(0, giantBaseline - currentAssignedCost),
        potentialSavings: Math.max(0, giantBaseline - optimalCost),
        costcoSubtotal,
        costcoSavings,
        costcoCount,
        giantCount,
        giantSubtotal,
        giantDealSavings,
        saleMatchCount
      };

      return { grouped, allItems, totalItems: visibleItems.length, totalAllStores: allItems.length, storeCounts, giantCount, wfCount, freshWfCount, hiddenOnHandCount, optimizerStats, tripWin };
    }

