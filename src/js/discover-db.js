    // =========================================================================
    // FOOD BLOG RECIPE DATABASE (READ-ONLY LIBRARY KEPT SEPARATE FROM LOCALSTORAGE)
    // =========================================================================
    let BLOG_RECIPES = [];
    let BLOG_RECIPE_MAP = new Map();
    let BLOG_SOURCES = [];
    let BLOG_SOURCE_COUNTS = new Map();

    function getRecipeSkill(r) {
      if (!r) return 'Medium';
      if (r.skill === 'Easy' || r.skill === 'Medium' || r.skill === 'Project') return r.skill;
      const title = String(r.name || '');
      const prep = Number(r.prepTime) || 0;
      const total = Number(r.time) || 30;
      const ingCount = Array.isArray(r.ingredients) ? r.ingredients.length : 0;
      const isSlow = /slow cooker|crockpot|crock pot/i.test(title) || (r.tags || []).includes('Slow Cooker');
      if (/\b(lasagna|risotto|braised|wellington|brisket|pot roast|short rib|dumpling|sourdough|croissant|puff pastry|tart|pie|cheesecake|layer cake|tiramisu|ramen|pho|birria|paella|bolognese|ravioli|stuffed shells|pot pie)\b/i.test(title)) return 'Project';
      if (prep >= 30 || ingCount >= 16 || (total >= 75 && !isSlow && prep >= 15) || (total >= 120 && !isSlow)) return 'Project';
      if (isSlow && prep <= 15 && ingCount <= 12) return 'Easy';
      if (ingCount <= 8 && total <= 35 && prep <= 15) return 'Easy';
      if (/\b(easy|simple|quick|sheet pan|one pot|one-pot|air fryer|quesadilla|taco|sandwich|salad|oatmeal|eggs|bagel|toast|pancake|leftover|grilled cheese|tuna|hummus|yogurt)\b/i.test(title) && total <= 45 && ingCount <= 11) return 'Easy';
      return 'Medium';
    }

    const PROTEIN_MAIN_DINNER_IDS = new Set([
      'gdoc-grilled-chicken-breast',
      'gdoc-grilled-chicken-thighs',
      'gdoc-grilled-pork-chops',
      'gdoc-grilled-steak',
      'gdoc-pan-fried-salmon',
      'gdoc-grilled-hot-dogs',
      'drv-meatloaf'
    ]);

    function isProteinMainDinner(r) {
      if (!r || r.mealType !== 'Dinner') return false;
      if (PROTEIN_MAIN_DINNER_IDS.has(r.id)) return true;
      const tags = Array.isArray(r.tags) ? r.tags : [];
      if (tags.some(t => /^protein\s*(main|\+\s*sides)$/i.test(String(t)))) return true;
      const title = String(r.name || '');
      if (/\b(pasta|spaghetti|noodle|soup|stew|chili|taco|fajita|enchilada|burrito|quesadilla|stir[- ]?fry|bowl|salad|sandwich|wrap|pizza|casserole|bake|risotto|curry|lasagna|fried rice|pilaf|ramen|pho|gumbo|paella|stuffed|pot pie|pulled pork|cacciatore|stroganoff|alfredo|scampi|marsala|piccata|tetrazzini|gnocchi|mac and cheese|mac & cheese)\b/i.test(title)) {
        return false;
      }
      if (/\b(with|&|and)\s+(rice|potatoes?|pasta|noodles?|veggies?|vegetables?|broccoli|beans|couscous|quinoa)\b/i.test(title)) {
        return false;
      }
      return /\b(grilled|baked|roasted|pan[- ]?fried|pan[- ]?seared|seared|air[- ]?fryer|broiled|bbq|barbecue|blackened|lemon[- ]?herb|garlic[- ]?butter|honey[- ]?garlic|teriyaki|crispy|herb)\b.*\b(chicken|salmon|steak|pork chops?|pork tenderloin|shrimp|cod|tilapia|halibut|fish|turkey burgers?|burgers?|meatloaf|lamb|ribs|sausage|hot dogs?)\b/i.test(title)
        || /\b(meatloaf|pork chops?|roast chicken|rotisserie chicken|ribeye|sirloin|filet mignon|flank steak|salmon fillets?)\b/i.test(title);
    }

    function matchesSkillFilter(r, filter) {
      if (!filter || filter === 'ALL') return true;
      const sk = getRecipeSkill(r);
      if (filter === 'EasyMed') return sk === 'Easy' || sk === 'Medium';
      return sk === filter;
    }

    function matchesTimeFilter(r, maxTotal) {
      if (!maxTotal || maxTotal === 'ALL') return true;
      const lim = Number(maxTotal);
      const t = Number(r.time) || 0;
      if (lim === 46) return t >= 45;
      if (lim === 61) return t > 60;
      return t > 0 && t <= lim;
    }

    function skillBadgeHtml(skill, compact = false) {
      const sk = skill || 'Medium';
      const pad = compact ? 'px-1.5 py-0 text-[10px]' : 'px-1.5 py-0.5 text-[11px]';
      if (sk === 'Easy') return `<span class="badge-accent ${pad} rounded-md font-medium">Easy</span>`;
      if (sk === 'Project') return `<span class="badge-warning ${pad} rounded-md font-medium">Project</span>`;
      return `<span class="badge-pill ${pad} rounded-md font-medium">Medium</span>`;
    }

    function hydrateBlogRecipeDb(rawDb) {
      BLOG_RECIPES = [];
      BLOG_RECIPE_MAP = new Map();
      BLOG_SOURCES = [];
      BLOG_SOURCE_COUNTS = new Map();
      if (!rawDb || !Array.isArray(rawDb.recipes)) return;
      const sources = Array.isArray(rawDb.sources) ? rawDb.sources : [];
      const aisles = Array.isArray(rawDb.aisles) ? rawDb.aisles : AISLES;
      BLOG_SOURCES = [...sources];

      for (const r of rawDb.recipes) {
        const srcName = sources[r.b] || 'Food Blog';
        const ings = Array.isArray(r.ing)
          ? r.ing.map(x => ({
              qty: x[0],
              unit: x[1] || '',
              item: x[2] || '',
              aisle: aisles[x[3]] || 'Pantry & Dry Goods'
            }))
          : [];
        const fts = Array.isArray(r.ft) ? r.ft : [];
        const stepsArr = Array.isArray(r.st) ? r.st.filter(Boolean) : [];
        const rec = {
          id: r.id,
          name: r.n || 'Untitled Recipe',
          source: srcName,
          sourceUrl: r.u || '',
          image: r.im || '',
          mealType: r.m || 'Dinner',
          skill: r.sk || '',
          prepTime: Number(r.pt) || 0,
          cookTime: Number(r.ct) || 0,
          time: Number(r.tt) || 30,
          servings: Number(r.sv) || 4,
          cuisine: r.cu || 'American',
          foodTypes: fts,
          tags: fts,
          costPerServing: typeof r.co === 'number' ? r.co : 2.75,
          rating: Number(r.rt) || 0,
          ratingCount: Number(r.rc) || 0,
          nutrition: (Array.isArray(r.nu) && r.nu.length >= 5)
            ? { calories: r.nu[0], protein: r.nu[1], carbs: r.nu[2], fat: r.nu[3], fiber: r.nu[4] }
            : { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 },
          description: r.d || '',
          notes: stepsArr.join('\n'),
          hasArchivedSteps: stepsArr.length > 0,
          kidNote: '',
          mainstay: false,
          isBlogDb: true,
          ingredients: ings
        };
        if (!rec.skill) rec.skill = getRecipeSkill(rec);
        rec._nameLower = rec.name.toLowerCase();
        rec._searchText = `${rec._nameLower} ${srcName.toLowerCase()} ${rec.mealType.toLowerCase()} ${rec.skill.toLowerCase()} ${rec.cuisine.toLowerCase()} ${fts.join(' ').toLowerCase()} ${ings.map(i => i.item).join(' ').toLowerCase()}`;
        BLOG_RECIPES.push(rec);
        BLOG_RECIPE_MAP.set(rec.id, rec);
        BLOG_SOURCE_COUNTS.set(srcName, (BLOG_SOURCE_COUNTS.get(srcName) || 0) + 1);
      }
    }
    hydrateBlogRecipeDb(window.BLOG_RECIPE_DB);

    function getWeekOnlyRecipeById(id) {
      if (!id) return null;
      const cur = getCurrentWeekData();
      if (cur?.weekRecipes?.[id]) return cur.weekRecipes[id];
      for (const wk of Object.values(state.weeks || {})) {
        if (wk?.weekRecipes?.[id]) return wk.weekRecipes[id];
      }
      return null;
    }

    function isOnPermanentBench(id) {
      if (!id || id === '__CUSTOM__') return false;
      return state.recipes.some(r => r.id === id);
    }

    function isWeekOnlyRecipe(id) {
      if (!id || id === '__CUSTOM__' || isOnPermanentBench(id)) return false;
      return Boolean(getWeekOnlyRecipeById(id));
    }

    function getRecipeById(id) {
      if (!id || id === '__CUSTOM__') return null;
      return state.recipes.find(r => r.id === id) || getWeekOnlyRecipeById(id) || BLOG_RECIPE_MAP.get(id) || null;
    }

    function getCombinedRecipeLookup() {
      const personal = new Map(state.recipes.map(r => [r.id, r]));
      const curWeekRecs = getCurrentWeekData()?.weekRecipes || {};
      return {
        get(id) {
          if (!id || id === '__CUSTOM__') return null;
          return personal.get(id) || curWeekRecs[id] || getWeekOnlyRecipeById(id) || BLOG_RECIPE_MAP.get(id) || null;
        }
      };
    }

    function promoteRecipeToPermanentBench(id, asMainstay = false, silent = false) {
      const existing = state.recipes.find(r => r.id === id);
      if (existing) {
        if (asMainstay && !existing.mainstay) {
          existing.mainstay = true;
          renderAll();
          if (!silent) showToast(`Starred "${existing.name}" on your Permanent Bench`);
        }
        return existing;
      }
      const wkRec = getWeekOnlyRecipeById(id);
      if (wkRec) {
        const clone = { ...wkRec, mainstay: !!asMainstay || !!wkRec.mainstay, weekOnly: false };
        delete clone.weekOnly;
        state.recipes.unshift(clone);
        for (const wk of Object.values(state.weeks || {})) {
          if (wk?.weekRecipes?.[id]) delete wk.weekRecipes[id];
        }
        renderAll();
        if (!silent) showToast(`Added "${clone.name}" to your Permanent Bench (${state.recipes.length})!`);
        return clone;
      }
      const b = BLOG_RECIPE_MAP.get(id);
      if (!b) return null;
      const clone = {
        id: b.id,
        name: b.name,
        source: b.source,
        sourceUrl: b.sourceUrl,
        image: b.image,
        mealType: b.mealType,
        skill: getRecipeSkill(b),
        prepTime: b.prepTime,
        cookTime: b.cookTime,
        time: b.time,
        servings: b.servings,
        cuisine: b.cuisine,
        costPerServing: b.costPerServing,
        nutrition: { ...b.nutrition },
        kidNote: b.kidNote || '',
        tags: [...(b.foodTypes || [])],
        ingredients: b.ingredients.map(i => ({ ...i })),
        notes: b.notes || b.description || '',
        mainstay: !!asMainstay
      };
      state.recipes.unshift(clone);
      renderAll();
      if (!silent) {
        showToast(asMainstay
          ? `Added & starred "${clone.name}" to your Permanent Bench (${state.recipes.length})!`
          : `Added "${clone.name}" to your Permanent Bench (${state.recipes.length})!`);
      }
      return clone;
    }

    function saveBlogRecipeToPersonal(id, asMainstay = false) {
      return promoteRecipeToPermanentBench(id, asMainstay, false);
    }

    function loadBlogDbJsonFile(e) {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || !Array.isArray(parsed.recipes)) throw new Error('Invalid DB');
          hydrateBlogRecipeDb(parsed);
          populateDiscoverBlogDropdown();
          renderAll();
          showToast(`Loaded ${BLOG_RECIPES.length.toLocaleString()} recipes from ${f.name}`);
        } catch (err) {
          showToast('Could not read recipes_db.json file');
        }
      };
      reader.readAsText(f);
      e.target.value = '';
    }

    function saveState() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    }

    function getCurrentWeekKey() { return getMondayOfWeek(state.weekOffset || 0); }
    function getCurrentWeekData() {
      const k = getCurrentWeekKey();
      if (!state.weeks[k]) state.weeks[k] = createBlankWeek();
      return state.weeks[k];
    }

    function encodeStateToCode(obj) {
      const bytes = new TextEncoder().encode(JSON.stringify(obj));
      let bin = '';
      bytes.forEach(b => bin += String.fromCharCode(b));
      return 'MP9_' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    function decodeCodeToState(raw) {
      let code = (raw || '').trim();
      const idx = code.indexOf('#plan=');
      if (idx !== -1) code = code.slice(idx + 6);
      if (/^MP\d+_/.test(code)) code = code.replace(/^MP\d+_/, '');
      code = code.replace(/-/g, '+').replace(/_/g, '/');
      while (code.length % 4) code += '=';
      const bin = atob(code);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const parsed = JSON.parse(new TextDecoder().decode(bytes));
      if (!parsed || !Array.isArray(parsed.recipes)) throw new Error('Invalid');
      return parsed;
    }

    function formatWeekRange(mondayISO) {
      const [y, m, d] = mondayISO.split('-').map(Number);
      const start = new Date(y, m - 1, d);
      const end = new Date(y, m - 1, d + 6);
      const opts = { month: 'short', day: 'numeric' };
      return `${start.toLocaleDateString(undefined, opts)} – ${end.toLocaleDateString(undefined, opts)}, ${end.getFullYear()}`;
    }

    function getDateForDay(mondayISO, dayIdx) {
      const [y, m, d] = mondayISO.split('-').map(Number);
      return new Date(y, m - 1, d + dayIdx).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }

    function formatMoney(val) { return '$' + (Number(val) || 0).toFixed(2); }
    function formatMoneyShort(val) {
      const n = Number(val) || 0;
      return n >= 100 ? '$' + Math.round(n) : '$' + n.toFixed(2);
    }
    function formatTime(mins) {
      const t = Number(mins) || 20;
      if (t >= 120) {
        const hrs = Math.round((t / 60) * 10) / 10;
        return hrs + (hrs === 1 ? ' hr' : ' hrs');
      }
      return t + ' min';
    }

