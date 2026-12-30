
    // Modal & UI runtime state (non-persisted)
    let activeModalContext = null;

    function getMondayOfWeek(offsetWeeks = 0) {
      const now = new Date();
      const day = now.getDay();
      const diff = (day === 0 ? -6 : 1 - day) + offsetWeeks * 7;
      const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
      return monday.toISOString().slice(0, 10);
    }

    function getTodayISO() {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }

    function getDayISO(mondayISO, dayIdx) {
      const [y, m, d] = mondayISO.split('-').map(Number);
      const dt = new Date(y, m - 1, d + dayIdx);
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    }

    function defaultActiveKidStaplesMap(list) {
      const m = {};
      (list || DEFAULT_KIDS_STAPLES).forEach(s => { if (s.defaultOn !== false) m[s.id] = true; });
      return m;
    }

    function defaultChildWeekLunches() {
      return {
        Mon: {
          Zoe:   { main: 'Turkey & Cheese Sandwich', fruit: 'Strawberries', crunch: 'Pretzels', extra: '' },
          Clara: { main: 'Turkey & Cheese Sandwich', fruit: 'Strawberries', crunch: 'Pretzels', extra: 'No crusts' }
        },
        Tue: {
          Zoe:   { main: 'Salami & Cheese Sandwich', fruit: 'Grapes', crunch: 'Goldfish pouches', extra: '' },
          Clara: { main: 'Salami, Cheese & Pretzel Bento', fruit: 'Grapes', crunch: 'Goldfish pouches', extra: 'Halve grapes' }
        },
        Wed: {
          Zoe:   { main: 'Turkey & Avocado Roll-Up', fruit: 'Blueberries', crunch: 'Hummus & pretzels', extra: '' },
          Clara: { main: 'Hummus & Pretzel Dipper Box', fruit: 'Blueberries', crunch: 'Avocado', extra: '' }
        },
        Thu: {
          Zoe:   { main: 'Turkey & Cheese Sandwich', fruit: 'Apple', crunch: 'MadeGood bar', extra: '' },
          Clara: { main: 'Turkey & Cheese Sandwich', fruit: 'Raspberries', crunch: 'MadeGood bar', extra: '' }
        },
        Fri: {
          Zoe:   { main: 'Salami & Cheese Sandwich', fruit: 'Orange', crunch: 'SkinnyPop', extra: "Welch's fruit snacks" },
          Clara: { main: 'Salami & Cheese Sandwich', fruit: 'Blackberries', crunch: 'SkinnyPop', extra: "Welch's fruit snacks" }
        }
      };
    }

    function createBlankWeek() {
      const meals = {};
      DAYS.forEach(d => {
        const isWknd = d === 'Sat' || d === 'Sun';
        meals[d] = {
          Breakfast: { recipeId: '', customText: '', servings: 4, cook: 'Together', sides: [] },
          Lunch:     { recipeId: '', customText: '', servings: isWknd ? 4 : 1, cook: 'Alex', sides: [] },
          Dinner:    { recipeId: '', customText: '', servings: 4, cook: 'Together', sides: [] }
        };
      });
      return {
        meals,
        holidays: {},
        shopDays: [...DAYS],
        shopIncludeStaples: true,
        weekRecipes: {},
        baking: [],
        childLunches: defaultChildWeekLunches(),
        activeKidStaples: defaultActiveKidStaplesMap(DEFAULT_KIDS_STAPLES),
        extras: [],
        checked: {}
      };
    }

    function createDefaultState() {
      const weekKey = getMondayOfWeek(0);
      const wk = createBlankWeek();
      wk.meals.Mon.Breakfast = { recipeId: 'bf-oatmeal-berries', customText: '', servings: 4, cook: 'Together', sides: [] };
      wk.meals.Mon.Lunch     = { recipeId: 'ln-alex-salad', customText: '', servings: 1, cook: 'Alex', sides: [] };
      wk.meals.Mon.Dinner    = { recipeId: 'drv-spaghetti-turkey-meatballs', customText: '', servings: 6, cook: 'Brendon', sides: [] };

      wk.meals.Tue.Breakfast = { recipeId: 'bf-yogurt-granola', customText: '', servings: 4, cook: 'Together', sides: [] };
      wk.meals.Tue.Lunch     = { recipeId: 'ln-leftovers', customText: '', servings: 1, cook: 'Alex', sides: [] };
      wk.meals.Tue.Dinner    = { recipeId: 'drv-fajita-seasoning', customText: '', servings: 4, cook: 'Alex', sides: [] };

      wk.meals.Wed.Breakfast = { recipeId: 'bf-eggs-toast', customText: '', servings: 4, cook: 'Brendon', sides: [] };
      wk.meals.Wed.Lunch     = { recipeId: 'ln-hummus-avocado-plate', customText: '', servings: 1, cook: 'Alex', sides: [] };
      wk.meals.Wed.Dinner    = { recipeId: 'drv-pulled-pork', customText: '', servings: 6, cook: 'Brendon', sides: [] };

      wk.meals.Thu.Breakfast = { recipeId: 'bf-bagels', customText: '', servings: 4, cook: 'Together', sides: [] };
      wk.meals.Thu.Lunch     = { recipeId: 'ln-leftovers', customText: '', servings: 1, cook: 'Alex', sides: [] };
      wk.meals.Thu.Dinner    = { recipeId: 'drv-baked-potato-soup-cozy', customText: '', servings: 6, cook: 'Alex', sides: [] };

      wk.meals.Fri.Breakfast = { recipeId: 'bf-yogurt-granola', customText: '', servings: 4, cook: 'Together', sides: [] };
      wk.meals.Fri.Lunch     = { recipeId: 'ln-leftovers', customText: '', servings: 1, cook: 'Alex', sides: [] };
      wk.meals.Fri.Dinner    = { recipeId: '__CUSTOM__', customText: 'Pizza Night / Eating Out', servings: 0, cook: 'Together', sides: [] };

      wk.meals.Sat.Breakfast = { recipeId: 'bf-pancakes', customText: '', servings: 4, cook: 'Kids Help!', sides: [] };
      wk.meals.Sat.Lunch     = {
        recipeId: 'ms-tuna-sandwiches', customText: '', servings: 4, cook: 'Brendon',
        sides: [
          { type: 'food', label: 'Strawberries', item: 'strawberries', qty: 1, unit: 'serving', aisle: 'Produce' },
          { type: 'food', label: 'Potato chips', item: 'kettle / tortilla chips', qty: 1, unit: 'bag', aisle: 'Kids & Household' }
        ]
      };
      wk.meals.Sat.Dinner    = { recipeId: 'drv-eggplant-pasta', customText: '', servings: 4, cook: 'Together', sides: [] };

      wk.meals.Sun.Breakfast = { recipeId: 'bf-eggs-toast', customText: '', servings: 4, cook: 'Alex', sides: [] };
      wk.meals.Sun.Lunch     = {
        recipeId: 'ms-grilled-cheese', customText: '', servings: 4, cook: 'Together',
        sides: [
          { type: 'food', label: 'Apple slices', item: 'apples', qty: 1, unit: 'serving', aisle: 'Produce' },
          { type: 'food', label: 'Potato chips', item: 'kettle / tortilla chips', qty: 1, unit: 'bag', aisle: 'Kids & Household' }
        ]
      };
      wk.meals.Sun.Dinner    = { recipeId: 'drv-meatloaf', customText: '', servings: 6, cook: 'Brendon', sides: [] };

      wk.baking = [{ id: 'bk1', recipeId: 'drv-granola-bites' }];
      wk.extras = [{ id: 'ex1', name: 'Giant Lemon Seltzer (12-pk)', aisle: 'Kids & Household', store: 'Giant', estCost: 4.49 }];

      return {
        version: 9,
        currentView: 'plan',
        inventorySubtab: 'onhand',
        inventoryZoneFilter: 'ALL',
        storeFilter: 'ALL',
        tripWindow: 'ALL',
        exportStore: 'Giant',
        recipeCategoryFilter: 'ALL',
        weekOffset: 0,
        weeklyBudget: 300,
        analyticsOpen: false,
        schoolLunchesOpen: true,
        includeSchoolLunches: true,
        hideOnHand: true,
        showSources: true,
        keepFreshAtGiant: false,
        giantOnlyIfNeeded: true,
        includeCostco: true,
        optimizerStackVersion: 2,
        enabledOptimizerStores: [...DEFAULT_OPTIMIZER_STORES],
        storeOverrides: {},
        weeklySales: JSON.parse(JSON.stringify(DEFAULT_WEEKLY_SALES)),
        ingredientCatalog: JSON.parse(JSON.stringify(DEFAULT_INGREDIENT_CATALOG)),
        inventory: JSON.parse(JSON.stringify(DEFAULT_INVENTORY)),
        recipes: JSON.parse(JSON.stringify(DRIVE_RECIPES)),
        schoolLunchIdeas: JSON.parse(JSON.stringify(DEFAULT_SCHOOL_LUNCH_IDEAS)),
        kidsStaples: JSON.parse(JSON.stringify(DEFAULT_KIDS_STAPLES)),
        weeks: { [weekKey]: wk }
      };
    }

    function migrateState(parsed) {
      if (!parsed || !Array.isArray(parsed.recipes)) return createDefaultState();
      const baseById = new Map(DRIVE_RECIPES.map(r => [r.id, r]));
      const ideaByName = new Map(DEFAULT_SCHOOL_LUNCH_IDEAS.map(i => [i.name.toLowerCase(), i]));
      const stapleById = new Map(DEFAULT_KIDS_STAPLES.map(s => [s.id, s]));

      parsed.recipes = parsed.recipes.map(r => {
        const base = baseById.get(r.id);
        return {
          ...r,
          skill: r.skill || (base ? base.skill : undefined),
          sourceUrl: r.sourceUrl || (base ? base.sourceUrl : undefined),
          costPerServing: typeof r.costPerServing === 'number' ? r.costPerServing : (base ? base.costPerServing : 2.75),
          nutrition: (r.nutrition && typeof r.nutrition.calories === 'number')
            ? r.nutrition
            : (base ? { ...base.nutrition } : { calories: 380, protein: 20, carbs: 36, fat: 14, fiber: 4 })
        };
      });

      // Strictly append-only sync: automatically add newly synced Google Drive recipes into existing saved state
      const existingRecipeIds = new Set(parsed.recipes.map(r => r.id));
      for (const base of DRIVE_RECIPES) {
        if (!existingRecipeIds.has(base.id)) {
          parsed.recipes.push(JSON.parse(JSON.stringify(base)));
          existingRecipeIds.add(base.id);
        }
      }

      if (!Array.isArray(parsed.ingredientCatalog) || !parsed.ingredientCatalog.length) {
        parsed.ingredientCatalog = JSON.parse(JSON.stringify(DEFAULT_INGREDIENT_CATALOG));
      }
      if (!Array.isArray(parsed.inventory) || !parsed.inventory.length) {
        parsed.inventory = JSON.parse(JSON.stringify(DEFAULT_INVENTORY));
        if (Array.isArray(parsed.pantryStaples)) {
          const existing = new Set(parsed.inventory.map(x => x.name.toLowerCase()));
          parsed.pantryStaples.forEach(p => {
            if (!existing.has(String(p).toLowerCase())) {
              parsed.inventory.push({ id: 'inv-m-' + Math.random().toString(36).slice(2, 7), name: p, zone: 'Pantry', brand: 'Pantry staple', store: 'Giant', onHand: true });
            }
          });
        }
      }
      if (!Array.isArray(parsed.weeklySales) || !parsed.weeklySales.length) {
        parsed.weeklySales = JSON.parse(JSON.stringify(DEFAULT_WEEKLY_SALES));
      } else {
        // Append any newly added store deals (Amazon Grocery, TJ's, Wegmans, Harris Teeter) without overwriting user edits
        const existingSaleIds = new Set(parsed.weeklySales.map(s => s.id));
        for (const defSale of DEFAULT_WEEKLY_SALES) {
          if (!existingSaleIds.has(defSale.id)) {
            parsed.weeklySales.push(JSON.parse(JSON.stringify(defSale)));
            existingSaleIds.add(defSale.id);
          }
        }
      }

      if (Array.isArray(parsed.schoolLunchIdeas)) {
        parsed.schoolLunchIdeas = parsed.schoolLunchIdeas.map(i => {
          const base = ideaByName.get((i.name || '').toLowerCase());
          return {
            ...i,
            cost: typeof i.cost === 'number' ? i.cost : (base ? base.cost : 2.15),
            nutrition: (i.nutrition && typeof i.nutrition.calories === 'number')
              ? i.nutrition
              : (base ? { ...base.nutrition } : { calories: 320, protein: 15, carbs: 32, fat: 13, fiber: 3 })
          };
        });
      } else {
        parsed.schoolLunchIdeas = JSON.parse(JSON.stringify(DEFAULT_SCHOOL_LUNCH_IDEAS));
      }

      if (Array.isArray(parsed.kidsStaples)) {
        parsed.kidsStaples = parsed.kidsStaples.map(s => {
          const base = stapleById.get(s.id);
          return {
            ...s,
            store: s.store || (base ? base.store : 'Giant'),
            estCost: typeof s.estCost === 'number' ? s.estCost : (base ? base.estCost : 3.99)
          };
        });
      } else {
        parsed.kidsStaples = JSON.parse(JSON.stringify(DEFAULT_KIDS_STAPLES));
      }

      if (typeof parsed.hideOnHand !== 'boolean') parsed.hideOnHand = parsed.hidePantry !== false;
      if (!parsed.storeFilter) parsed.storeFilter = 'ALL';
      if (!parsed.tripWindow) parsed.tripWindow = 'ALL';
      if (!parsed.exportStore) parsed.exportStore = 'Wegmans';
      if (!parsed.inventorySubtab) parsed.inventorySubtab = 'onhand';
      if (!parsed.inventoryZoneFilter) parsed.inventoryZoneFilter = 'ALL';
      if (!parsed.storeOverrides || typeof parsed.storeOverrides !== 'object') parsed.storeOverrides = {};
      if ((parsed.optimizerStackVersion || 1) < 2) {
        // Apply updated preferred stack: Amazon Grocery (Delivery), Costco (Delivery), Wegmans (Pickup), Giant (If Needed)
        parsed.enabledOptimizerStores = [...DEFAULT_OPTIMIZER_STORES];
        parsed.giantOnlyIfNeeded = true;
        parsed.keepFreshAtGiant = false;
        parsed.optimizerStackVersion = 2;
      } else {
        if (typeof parsed.keepFreshAtGiant !== 'boolean') parsed.keepFreshAtGiant = false;
        if (typeof parsed.giantOnlyIfNeeded !== 'boolean') parsed.giantOnlyIfNeeded = true;
        if (!Array.isArray(parsed.enabledOptimizerStores) || !parsed.enabledOptimizerStores.length) {
          parsed.enabledOptimizerStores = [...DEFAULT_OPTIMIZER_STORES];
        } else {
          parsed.enabledOptimizerStores = parsed.enabledOptimizerStores.filter(id => STORE_MAP.has(id));
          if (!parsed.enabledOptimizerStores.length) parsed.enabledOptimizerStores = [...DEFAULT_OPTIMIZER_STORES];
        }
      }
      parsed.includeCostco = parsed.enabledOptimizerStores.includes('Costco');
      if (parsed.currentView === 'pantry') parsed.currentView = 'inventory';
      if (typeof parsed.weeklyBudget !== 'number' || parsed.weeklyBudget <= 0) parsed.weeklyBudget = 300;
      if (typeof parsed.analyticsOpen !== 'boolean') parsed.analyticsOpen = false;
      if (parsed.weeks && typeof parsed.weeks === 'object') {
        Object.values(parsed.weeks).forEach(wk => {
          if (!wk || !wk.meals) return;
          DAYS.forEach(d => {
            if (!wk.meals[d]) return;
            MEAL_SLOTS.forEach(sl => {
              if (wk.meals[d][sl] && !Array.isArray(wk.meals[d][sl].sides)) {
                wk.meals[d][sl].sides = [];
              }
            });
          });
        });
      }
      parsed.version = 9;
      return parsed;
    }

    function loadState() {
      if (window.location.hash && window.location.hash.startsWith('#plan=')) {
        try {
          const decoded = migrateState(decodeCodeToState(window.location.hash));
          localStorage.setItem(STORAGE_KEY, JSON.stringify(decoded));
          return decoded;
        } catch (e) {}
      }
      try {
        let saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) {
          for (const k of LEGACY_KEYS) {
            saved = localStorage.getItem(k);
            if (saved) break;
          }
        }
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && Array.isArray(parsed.recipes)) return migrateState(parsed);
        }
      } catch (e) {}
      return createDefaultState();
    }

    let state = loadState();

