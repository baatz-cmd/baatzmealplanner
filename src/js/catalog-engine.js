    // =========================================================================
    // UNIT NORMALIZATION, 20854 CATALOG MATCHING & AUTO-CALC ENGINE
    // =========================================================================
    function normalizeUnit(u) {
      const s = (u || '').trim().toLowerCase();
      const map = {
        tbsp: 'tbsp', tablespoon: 'tbsp', tablespoons: 'tbsp',
        tsp: 'tsp', teaspoon: 'tsp', teaspoons: 'tsp',
        cup: 'cup', cups: 'cup',
        oz: 'oz', ounce: 'oz', ounces: 'oz',
        lb: 'lb', lbs: 'lb', pound: 'lb', pounds: 'lb',
        clove: 'cloves', cloves: 'cloves',
        can: 'can', cans: 'can',
        bunch: 'bunch', bunches: 'bunch',
        head: 'head', heads: 'head',
        slice: 'slices', slices: 'slices',
        stalk: 'stalks', stalks: 'stalks',
        bottle: 'bottle', bottles: 'bottle',
        jar: 'jar', jars: 'jar',
        bag: 'bag', bags: 'bag',
        tub: 'tub', tubs: 'tub',
        serving: 'serving', servings: 'serving',
        each: 'each', whole: 'each',
        medium: 'each', large: 'each', small: 'each'
      };
      return map[s] || s;
    }

    function formatQty(num) {
      if (!num || isNaN(num)) return '';
      const rounded = Math.round(num * 100) / 100;
      const whole = Math.floor(rounded);
      const frac = rounded - whole;
      const fracs = [[0.125, '⅛'], [0.25, '¼'], [0.33, '⅓'], [0.5, '½'], [0.67, '⅔'], [0.75, '¾']];
      for (const [val, sym] of fracs) {
        if (Math.abs(frac - val) < 0.04) return whole > 0 ? `${whole}${sym}` : sym;
      }
      return String(rounded);
    }

    function pluralizeUnit(qty, unit) {
      if (!unit || unit === 'each') return '';
      if (qty <= 1) {
        if (unit === 'cloves') return 'clove';
        if (unit === 'stalks') return 'stalk';
        if (unit === 'slices') return 'slice';
        if (unit === 'servings') return 'serving';
        return unit;
      }
      const plurals = { cup: 'cups', can: 'cans', bunch: 'bunches', head: 'heads', bottle: 'bottles', jar: 'jars', bag: 'bags', tub: 'tubs', lb: 'lbs', serving: 'servings' };
      return plurals[unit] || unit;
    }

    function guessAisle(name) {
      const s = (name || '').toLowerCase();
      if (/turkey|salami|ham|chicken|beef|pork|bacon|pepperoni|tuna|salmon|meatball/.test(s)) return 'Meat & Protein';
      if (/cheese|yogurt|hummus|cream|milk|butter|egg|mozzarella|tortellini/.test(s)) return 'Dairy & Eggs';
      if (/bread|tortilla|bagel|pita|roll|bun|wrap|pizza dough/.test(s)) return 'Bakery & Bread';
      if (/apple|berry|berries|strawberr|blueberr|raspberr|blackberr|grape|orange|banana|avocado|cucumber|carrot|tomato|lettuce|spinach|celery|onion|pepper|broccoli|green bean/.test(s)) return 'Produce';
      if (/pretzel|chip|cracker|goldfish|pouch|granola bite|cookie|welch|madegood|skinnypop|raisin|seltzer/.test(s)) return 'Kids & Household';
      return 'Pantry & Dry Goods';
    }

    function normalizeStapleKey(name) {
      const s = (name || '').trim().toLowerCase()
        .replace(/^365 organic\s+/, '')
        .replace(/^snyder's\s+/, '')
        .replace(/^kettle \/ tortilla\s+/, '');
      if (/^(apple|apple slices|apples)$/.test(s)) return 'apples';
      if (/^(orange|orange wedges|oranges|clementine)$/.test(s)) return 'oranges';
      if (/^(banana|bananas)$/.test(s)) return 'bananas';
      if (/^(avocado|avocado slices|avocados)$/.test(s)) return 'avocados';
      if (/^(grape|grapes|red seedless grapes)$/.test(s)) return 'grapes';
      if (/^(hummus|hummus cup|original hummus|classic hummus)$/.test(s)) return 'hummus';
      if (/^(broccoli|broccoli florets)$/.test(s)) return 'broccoli';
      if (/^(goldfish|goldfish pouches|goldfish colors pouches)$/.test(s)) return 'goldfish pouches';
      if (/^(madegood|madegood bar|madegood bars|madegood granola bar \/ minis)$/.test(s)) return 'madegood bar';
      if (/^(skinnypop|skinnypop popcorn)$/.test(s)) return 'skinnypop';
      if (/^(strawberries|fresh strawberries)$/.test(s)) return 'strawberries';
      if (/^(blueberries|fresh blueberries)$/.test(s)) return 'blueberries';
      if (/^(raspberries|fresh raspberries)$/.test(s)) return 'raspberries';
      if (/^(blackberries|fresh blackberries)$/.test(s)) return 'blackberries';
      return s;
    }

    function lookupCatalogItem(rawName) {
      const q = (rawName || '').trim().toLowerCase();
      if (!q) return null;
      const qNorm = normalizeStapleKey(q);
      const list = state.ingredientCatalog || [];
      // 1. Exact name or normalized match
      for (const c of list) {
        if (c.name.toLowerCase() === q || normalizeStapleKey(c.name) === qNorm) return c;
      }
      // 2. Exact alias match
      for (const c of list) {
        if ((c.aliases || []).some(a => a.toLowerCase() === q || normalizeStapleKey(a) === qNorm)) return c;
      }
      // 3. Substring containment (prefer longest matching catalog name/alias)
      let best = null, bestLen = 0;
      for (const c of list) {
        const candidates = [c.name, ...(c.aliases || [])];
        for (const cand of candidates) {
          const cl = cand.toLowerCase();
          if (cl.length >= 4 && (q.includes(cl) || cl.includes(q)) && cl.length > bestLen) {
            best = c; bestLen = cl.length;
          }
        }
      }
      return best;
    }

    function convertUnitQty(qty, fromUnitRaw, toUnitRaw, itemName = '') {
      const q = parseFloat(qty) || 0;
      if (q <= 0) return 0;
      const from = normalizeUnit(fromUnitRaw || toUnitRaw);
      const to = normalizeUnit(toUnitRaw || fromUnitRaw);
      if (from === to) return q;

      // Weight conversions
      if (from === 'oz' && to === 'lb') return q / 16;
      if (from === 'lb' && to === 'oz') return q * 16;

      // Volume conversions
      const volToTsp = { tsp: 1, tbsp: 3, cup: 48 };
      if (volToTsp[from] && volToTsp[to]) return (q * volToTsp[from]) / volToTsp[to];

      // Common kitchen density bridges
      const n = (itemName || '').toLowerCase();
      if (from === 'cup' && to === 'oz') {
        if (/cheese|mozzarella|cheddar|parmesan/.test(n)) return q * 4;
        if (/choc|chip/.test(n)) return q * 6;
        if (/flour/.test(n)) return q * 4.25;
        if (/oat/.test(n)) return q * 3;
        return q * 8;
      }
      if (from === 'oz' && to === 'cup') {
        if (/cheese|mozzarella|cheddar|parmesan/.test(n)) return q / 4;
        if (/choc|chip/.test(n)) return q / 6;
        return q / 8;
      }
      if (from === 'oz' && to === 'tbsp') return q * 2;
      if (from === 'tbsp' && to === 'oz') return q / 2;
      if (from === 'tbsp' && to === 'can') return q / 10; // e.g., tomato paste
      if (from === 'oz' && to === 'can') return q / 15;
      if (from === 'cup' && to === 'lb') return /butter/.test(n) ? q * 0.5 : q * 0.45;
      if (from === 'tbsp' && to === 'bunch') return q / 8;
      if (from === 'cup' && to === 'bunch') return q * 0.5;
      if (from === 'cup' && to === 'each') return q * 1;
      if (from === 'slices' && to === 'oz') return q * 1;
      if (from === 'oz' && to === 'slices') return q * 1;
      return q;
    }

    function evaluateIngredientRow(qty, unit, itemName) {
      const cat = lookupCatalogItem(itemName);
      if (!cat) return null;
      const units = convertUnitQty(qty, unit, cat.unit, itemName);
      return {
        catalog: cat,
        cost: units * (cat.unitPrice || 0),
        cal: units * (cat.cal || 0),
        pro: units * (cat.pro || 0),
        carb: units * (cat.carb || 0),
        fat: units * (cat.fat || 0),
        fib: units * (cat.fib || 0)
      };
    }

    function calculateRecipeFromIngredients(ingredients, servings) {
      const serv = Math.max(1, parseInt(servings, 10) || 4);
      let totalCost = 0, cal = 0, pro = 0, carb = 0, fat = 0, fib = 0;
      let matched = 0, total = 0;
      for (const ing of ingredients || []) {
        if (!(ing.item || '').trim()) continue;
        total++;
        const ev = evaluateIngredientRow(ing.qty, ing.unit, ing.item);
        if (ev) {
          matched++;
          totalCost += ev.cost;
          cal += ev.cal; pro += ev.pro; carb += ev.carb; fat += ev.fat; fib += ev.fib;
        }
      }
      return {
        matched,
        total,
        totalCost: Math.round(totalCost * 100) / 100,
        costPerServing: Math.round((totalCost / serv) * 100) / 100,
        nutrition: {
          calories: Math.round(cal / serv),
          protein: Math.round(pro / serv),
          carbs: Math.round(carb / serv),
          fat: Math.round(fat / serv),
          fiber: Math.round(fib / serv)
        }
      };
    }

    function getOnHandSet() {
      const set = new Set();
      for (const item of state.inventory || []) {
        if (!item.onHand) continue;
        const low = (item.name || '').trim().toLowerCase();
        if (!low) continue;
        set.add(low);
        const norm = normalizeStapleKey(low);
        if (norm) set.add(norm);
        // Strip parenthetical qualifiers like "(80/20)", "(block)", "(5 oz cans)"
        const base = low.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
        if (base) set.add(base);
      }
      return set;
    }

    const TRIVIAL_PANTRY_RE = /^(water|cold water|warm water|hot water|boiling water|ice|ice cubes|salt|kosher salt|sea salt|fine salt|table salt|black pepper|pepper|freshly ground black pepper|ground black pepper|salt and pepper|salt & pepper|salt and black pepper|kosher salt and black pepper|cooking spray|nonstick spray|nonstick cooking spray|oil for frying)$/;

    function isTrivialPantryItem(itemName) {
      const s = (itemName || '').toLowerCase().replace(/\([^)]*\)/g, '').replace(/,.*$/, '').replace(/\s+/g, ' ').trim();
      if (!s) return true;
      return TRIVIAL_PANTRY_RE.test(s);
    }

    function cleanIngredientCore(raw) {
      return (raw || '')
        .toLowerCase()
        .replace(/\([^)]*\)/g, ' ')
        .replace(/,.*$/, ' ')
        .replace(/\b(fresh|freshly|organic|large|medium|small|extra[\s-]?virgin|unsalted|salted|boneless|skinless|lean|low[\s-]?sodium|whole|plain|shredded|grated|diced|chopped|minced|sliced|crushed|ground|raw|cooked|ripe|frozen|canned|dried|baby|thinly|finely|optional|to taste|divided|softened|melted|chilled|cold|warm|hot|room temperature|pasture[\s-]?raised|cage[\s-]?free|grass[\s-]?fed|wild[\s-]?caught|365|whole foods|market)\b/g, ' ')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function isIngredientOnHand(itemName, onHandSet) {
      if (isTrivialPantryItem(itemName)) return true;
      const oh = onHandSet || getOnHandSet();
      const rawLow = (itemName || '').trim().toLowerCase();
      const key = normalizeStapleKey(rawLow);
      if (oh.has(rawLow) || (key && oh.has(key))) return true;
      const core = cleanIngredientCore(rawLow);
      if (!core) return true;
      if (oh.has(core)) return true;
      const coreSing = core.replace(/ies$/, 'y').replace(/es$/, '').replace(/s$/, '');
      if (coreSing.length >= 3 && oh.has(coreSing)) return true;
      for (const h of oh) {
        if (!h || h.length < 3) continue;
        const hCore = cleanIngredientCore(h);
        if (!hCore || hCore.length < 3) continue;
        if (hCore === core || hCore === coreSing) return true;
        // Bidirectional whole-word containment for multi-word descriptions (e.g., "chicken breast" <-> "chicken breasts or thighs")
        const hSing = hCore.replace(/ies$/, 'y').replace(/es$/, '').replace(/s$/, '');
        if (hSing.length >= 4 && (core.includes(hSing) || hCore.includes(coreSing))) {
          // Guard against false positives like "butter" matching "peanut butter" or "apple butter"
          if ((hSing === 'butter' || coreSing === 'butter') && /(peanut|almond|apple|sunflower|cashew|cocoa|cookie)\s+butter/.test(core + ' ' + hCore)) continue;
          if ((hSing === 'milk' || coreSing === 'milk') && /(coconut|almond|oat|soy|condensed|evaporated)\s+milk/.test(core + ' ' + hCore)) continue;
          if ((hSing === 'oil' || coreSing === 'oil') && hCore !== core) continue;
          if ((hSing === 'sauce' || coreSing === 'sauce') && hCore !== core) continue;
          if ((hSing === 'cheese' || coreSing === 'cheese') && hCore !== core) continue;
          if ((hSing === 'bread' || coreSing === 'bread') && /(crumb|crumbs)/.test(core + ' ' + hCore)) continue;
          if ((hSing === 'pepper' || coreSing === 'pepper') && /(bell|jalapeno|chili|cayenne|red pepper flake)/.test(core + ' ' + hCore)) continue;
          return true;
        }
      }
      return false;
    }

    function getStoreInfo(storeId) {
      return STORE_MAP.get(storeId) || STORES[0];
    }

    function resolveItemStore(itemName, key) {
      if (state.storeOverrides && state.storeOverrides[key] && STORE_MAP.has(state.storeOverrides[key])) {
        return state.storeOverrides[key];
      }
      const cat = lookupCatalogItem(itemName);
      if (cat && STORE_MAP.has(cat.store)) return cat.store;
      const inv = (state.inventory || []).find(x => normalizeStapleKey(x.name) === key || x.name.toLowerCase() === (itemName || '').toLowerCase());
      if (inv && STORE_MAP.has(inv.store)) return inv.store;
      if (/wegmans/.test((itemName || '').toLowerCase())) return 'Wegmans';
      if (/365|organic|madegood|kodiak|baladi|amylu|praeger|vital farms|califia|coombs|rufus|pesto|pine nut|flaxseed|cacao|thai curry/.test((itemName || '').toLowerCase())) return 'Whole Foods';
      return 'Giant';
    }

    function getStoreSearchUrl(itemName, store) {
      return getStoreInfo(store).searchUrl(itemName || '');
    }

    function getRecipeOnHandStats(rec, onHandSet) {
      const ings = (rec && rec.ingredients) || [];
      if (!ings.length) return { have: 0, total: 0, pct: 100, ready: true, missing: [], missingCount: 0 };
      const oh = onHandSet || getOnHandSet();
      let have = 0;
      let countable = 0;
      const missing = [];
      for (const ing of ings) {
        if (isTrivialPantryItem(ing.item)) continue;
        countable++;
        if (isIngredientOnHand(ing.item, oh)) have++;
        else missing.push(ing.item);
      }
      const total = countable || ings.length;
      if (!countable) have = total;
      const pct = total ? Math.round((have / total) * 100) : 100;
      return { have, total, pct, ready: missing.length === 0 && total > 0, missing, missingCount: missing.length };
    }

    function getRecipeCostPerServing(rec) {
      if (!rec) return 0;
      return typeof rec.costPerServing === 'number' ? rec.costPerServing : 2.75;
    }

    function getRecipeNutrition(rec) {
      if (!rec || !rec.nutrition) return { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
      return {
        calories: Number(rec.nutrition.calories) || 0,
        protein: Number(rec.nutrition.protein) || 0,
        carbs: Number(rec.nutrition.carbs) || 0,
        fat: Number(rec.nutrition.fat) || 0,
        fiber: Number(rec.nutrition.fiber) || 0
      };
    }

    function calcChildBoxMetrics(box, ideaByName, activeStapleKeys) {
      if (!box) return { packed: false, grossCost: 0, netGroceryCost: 0, calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
      const mainTxt = (box.main || '').trim();
      if (!mainTxt || /buy school lunch|no school/i.test(mainTxt)) {
        return { packed: false, status: mainTxt || 'Empty', grossCost: 0, netGroceryCost: 0, calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
      }

      let grossCost = 0, netGroceryCost = 0, calories = 0, protein = 0, carbs = 0, fat = 0, fiber = 0;
      const matched = ideaByName.get(mainTxt.toLowerCase());
      if (matched) {
        const mc = typeof matched.cost === 'number' ? matched.cost : 2.25;
        grossCost += mc;
        netGroceryCost += mc;
        const n = matched.nutrition || {};
        calories += Number(n.calories) || 0;
        protein += Number(n.protein) || 0;
        carbs += Number(n.carbs) || 0;
        fat += Number(n.fat) || 0;
        fiber += Number(n.fiber) || 0;
      } else {
        grossCost += 2.25; netGroceryCost += 2.25;
        calories += 320; protein += 15; carbs += 32; fat += 13; fiber += 3;
      }

      const skipExact = /^(none|no crusts|halve grapes)$/i;
      const skipPrefix = /^(no |cut |halve |peel |slice |warm |cold )/i;
      const addSide = (txt) => {
        const clean = (txt || '').trim();
        if (!clean || skipExact.test(clean) || skipPrefix.test(clean)) return;
        const key = normalizeStapleKey(clean);
        const m = SCHOOL_SIDE_METRICS[key] || { cost: 0.60, cal: 95, pro: 2, carb: 14, fat: 3, fib: 2 };
        grossCost += m.cost;
        const coveredByStaple = activeStapleKeys && (
          activeStapleKeys.has(key) ||
          (key === 'hummus & pretzels' && activeStapleKeys.has('hummus') && activeStapleKeys.has('pretzels'))
        );
        if (!coveredByStaple) netGroceryCost += m.cost;
        calories += m.cal; protein += m.pro; carbs += m.carb; fat += m.fat; fiber += m.fib;
      };

      addSide(box.fruit);
      addSide(box.crunch);
      addSide(box.extra);

      return { packed: true, grossCost, netGroceryCost, calories, protein, carbs, fat, fiber };
    }

    function computeWeeklySummary() {
      const week = getCurrentWeekData();
      const recipeMap = getCombinedRecipeLookup();
      const ideaByName = new Map((state.schoolLunchIdeas || []).map(i => [i.name.trim().toLowerCase(), i]));

      const activeStapleMap = week.activeKidStaples || {};
      const activeStapleKeys = new Set();
      let staplesCost = 0, activeStaplesCount = 0;
      for (const st of state.kidsStaples || []) {
        if (activeStapleMap[st.id]) {
          activeStaplesCount++;
          activeStapleKeys.add(normalizeStapleKey(st.name));
          staplesCost += typeof st.estCost === 'number' ? st.estCost : 3.99;
        }
      }

      let familyMealsCost = 0, totalServingsPlanned = 0, paidServingsPlanned = 0, plannedMealSlots = 0;
      let daysWithNutrition = 0, sumDayCal = 0, sumDayPro = 0, sumDayCarb = 0, sumDayFat = 0, sumDayFib = 0;
      const daily = {};

      for (const day of DAYS) {
        let dayCost = 0, dayCal = 0, dayPro = 0, dayCarb = 0, dayFat = 0, dayFib = 0, daySlots = 0;
        const dm = week.meals?.[day] || {};

        for (const slot of ['Breakfast', 'Lunch', 'Dinner']) {
          const entry = dm[slot];
          if (!entry || !entry.servings || entry.servings <= 0) continue;
          const filledSides = (entry.sides || []).filter(s => s && (s.recipeId || s.label || s.item || s.customText));
          if (!entry.recipeId && !entry.customText && !filledSides.length) continue;
          plannedMealSlots++;
          daySlots++;
          totalServingsPlanned += entry.servings;

          const addFoodNutritionAndCost = (labelOrItem, servings) => {
            const qHit = (typeof QUICK_SIDE_MAP !== 'undefined' && QUICK_SIDE_MAP.get((labelOrItem || '').toLowerCase())) || null;
            const cHit = !qHit ? lookupCatalogItem(labelOrItem) : null;
            const unitCost = qHit ? (qHit.cost || 0.75) : (cHit ? Math.min(2.5, Math.max(0.35, cHit.unitPrice || 0.75)) : 0.75);
            const totalC = unitCost * servings;
            dayCost += totalC;
            familyMealsCost += totalC;
            if (unitCost > 0) paidServingsPlanned += servings;
            if (qHit) {
              dayCal += qHit.cal || 0; dayPro += qHit.pro || 0; dayCarb += qHit.carb || 0; dayFat += qHit.fat || 0; dayFib += qHit.fib || 0;
            } else if (cHit && cHit.cal) {
              dayCal += Math.min(300, cHit.cal); dayPro += Math.min(25, cHit.pro || 0); dayCarb += Math.min(40, cHit.carb || 0); dayFat += Math.min(20, cHit.fat || 0); dayFib += Math.min(8, cHit.fib || 0);
            }
          };

          if (entry.recipeId === '__FOOD__' && (entry.foodLabel || entry.customText || entry.foodItem)) {
            addFoodNutritionAndCost(entry.foodLabel || entry.customText || entry.foodItem, entry.servings);
          } else if (entry.recipeId && entry.recipeId !== '__CUSTOM__') {
            const rec = recipeMap.get(entry.recipeId);
            if (rec) {
              const unitCost = getRecipeCostPerServing(rec);
              const slotCost = unitCost * entry.servings;
              dayCost += slotCost;
              familyMealsCost += slotCost;
              if (unitCost > 0) paidServingsPlanned += entry.servings;

              const n = getRecipeNutrition(rec);
              dayCal += n.calories; dayPro += n.protein; dayCarb += n.carbs; dayFat += n.fat; dayFib += n.fiber;
            }
          }

          for (const side of filledSides) {
            if (side.type === 'recipe' && side.recipeId) {
              const sRec = recipeMap.get(side.recipeId);
              if (!sRec) continue;
              const sUnitCost = getRecipeCostPerServing(sRec);
              const sCost = sUnitCost * entry.servings;
              dayCost += sCost;
              familyMealsCost += sCost;
              const sn = getRecipeNutrition(sRec);
              dayCal += sn.calories; dayPro += sn.protein; dayCarb += sn.carbs; dayFat += sn.fat; dayFib += sn.fiber;
            } else {
              addFoodNutritionAndCost(side.label || side.item || side.customText, entry.servings);
            }
          }
        }

        if (dayCal > 0) {
          daysWithNutrition++;
          sumDayCal += dayCal; sumDayPro += dayPro; sumDayCarb += dayCarb; sumDayFat += dayFat; sumDayFib += dayFib;
        }
        daily[day] = {
          cost: dayCost, slots: daySlots,
          calories: Math.round(dayCal), protein: Math.round(dayPro),
          carbs: Math.round(dayCarb), fat: Math.round(dayFat), fiber: Math.round(dayFib)
        };
      }

      let schoolBoxCount = 0, schoolGrossCost = 0, schoolNetGroceryCost = 0, schoolCalSum = 0, schoolProSum = 0;
      const childBoxes = {};

      for (const day of SCHOOL_DAYS) {
        childBoxes[day] = {};
        const isHoliday = !!week.holidays?.[day];
        for (const child of ['Zoe', 'Clara']) {
          if (isHoliday) {
            childBoxes[day][child] = { packed: false, status: 'Holiday / No school', grossCost: 0, netGroceryCost: 0, calories: 0, protein: 0 };
            continue;
          }
          const box = week.childLunches?.[day]?.[child];
          const m = calcChildBoxMetrics(box, ideaByName, activeStapleKeys);
          childBoxes[day][child] = m;
          if (m.packed) {
            schoolBoxCount++;
            schoolGrossCost += m.grossCost;
            schoolNetGroceryCost += m.netGroceryCost;
            schoolCalSum += m.calories;
            schoolProSum += m.protein;
          }
        }
      }
      const schoolCostForGrocery = state.includeSchoolLunches !== false ? schoolNetGroceryCost : 0;

      let bakingCost = 0;
      for (const bk of week.baking || []) {
        const rec = recipeMap.get(bk.recipeId);
        if (rec) bakingCost += getRecipeCostPerServing(rec) * (rec.servings || 1);
      }

      let extrasCost = 0;
      for (const ex of week.extras || []) {
        extrasCost += typeof ex.estCost === 'number' ? ex.estCost : 4.50;
      }

      const totalEstimatedCost = familyMealsCost + schoolCostForGrocery + bakingCost + staplesCost + extrasCost;
      const avgCostPerServing = paidServingsPlanned > 0 ? (familyMealsCost / paidServingsPlanned) : 0;

      return {
        familyMealsCost, schoolGrossCost, schoolNetGroceryCost: schoolCostForGrocery,
        schoolBoxCount,
        schoolAvgCal: schoolBoxCount ? Math.round(schoolCalSum / schoolBoxCount) : 0,
        schoolAvgPro: schoolBoxCount ? Math.round(schoolProSum / schoolBoxCount) : 0,
        schoolAvgCost: schoolBoxCount ? (schoolGrossCost / schoolBoxCount) : 0,
        bakingCost, staplesCost, activeStaplesCount, extrasCost,
        totalEstimatedCost, avgCostPerServing, plannedMealSlots, totalServingsPlanned,
        avgDaily: {
          calories: daysWithNutrition ? Math.round(sumDayCal / daysWithNutrition) : 0,
          protein: daysWithNutrition ? Math.round(sumDayPro / daysWithNutrition) : 0,
          carbs: daysWithNutrition ? Math.round(sumDayCarb / daysWithNutrition) : 0,
          fat: daysWithNutrition ? Math.round(sumDayFat / daysWithNutrition) : 0,
          fiber: daysWithNutrition ? Math.round(sumDayFib / daysWithNutrition) : 0
        },
        daily, childBoxes
      };
    }

