    // =========================================================================
    // VIEW 3B: DISCOVER FOOD BLOG RECIPE DATABASE (5,000+ RECIPES)
    // =========================================================================
    const DISCOVER_FOOD_TYPES = [
      'Chicken', 'Beef & Pork', 'Seafood', 'Vegetarian',
      'Pasta & Noodles', 'Soup & Chili', 'Salads & Bowls',
      'Tacos & Tex-Mex', 'Sandwiches & Pizza', 'Rice & Grains',
      'Sheet Pan', 'One-Pot', 'Slow Cooker', 'Instant Pot',
      'Air Fryer', 'Grilled', '30-Min', 'Kid-Friendly', 'Healthy'
    ];
    let discoverState = {
      foodTypes: new Set(),
      activePreset: '',
      limit: 36,
      searchTimer: null,
      blogDropdownPopulated: false,
      lastMatched: []
    };

    function populateDiscoverBlogDropdown() {
      const sel = document.getElementById('disc-blog');
      if (!sel) return;
      const cur = sel.value || 'ALL';
      const sorted = [...BLOG_SOURCES].sort((a, b) => (BLOG_SOURCE_COUNTS.get(b) || 0) - (BLOG_SOURCE_COUNTS.get(a) || 0));
      sel.innerHTML = `<option value="ALL">All Top Bloggers (${BLOG_RECIPES.length.toLocaleString()})</option>` +
        sorted.map(name => `<option value="${escapeHtml(name)}">${escapeHtml(name)} (${(BLOG_SOURCE_COUNTS.get(name) || 0).toLocaleString()})</option>`).join('');
      sel.value = [...sel.options].some(o => o.value === cur) ? cur : 'ALL';
      discoverState.blogDropdownPopulated = true;
    }

    function openDiscoverWithQuery(encodedQuery, mealType = 'ALL') {
      closeMealCombo();
      const q = encodedQuery ? decodeURIComponent(encodedQuery) : '';
      const searchEl = document.getElementById('disc-search');
      const mealEl = document.getElementById('disc-meal');
      if (searchEl) searchEl.value = q;
      if (mealEl && mealType) mealEl.value = mealType;
      discoverState.activePreset = '';
      discoverState.limit = 36;
      state.currentView = 'discover';
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function updateDiscoverPresetButtons() {
      document.querySelectorAll('#disc-preset-pills [data-preset]').forEach(btn => {
        const on = btn.dataset.preset === discoverState.activePreset;
        btn.className = `px-2.5 py-1 rounded-full cursor-pointer font-medium ${on ? 'pill-active' : 'pill-inactive'}`;
      });
    }

    function applyDiscoverPreset(presetId) {
      if (discoverState.activePreset === presetId) {
        resetDiscoverFilters();
        return;
      }
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      setVal('disc-search', '');
      setVal('disc-blog', 'ALL');
      setVal('disc-cuisine', 'ALL');
      setVal('disc-prep-time', 'ALL');
      setVal('disc-sort', 'popular');
      discoverState.foodTypes.clear();

      if (presetId === 'weekday-dinner') {
        setVal('disc-meal', 'Dinner');
        setVal('disc-skill', 'EasyMed');
        setVal('disc-total-time', '45');
        setVal('disc-prep-time', '20');
      } else if (presetId === 'fast-easy') {
        setVal('disc-meal', 'Dinner');
        setVal('disc-skill', 'Easy');
        setVal('disc-total-time', '30');
        setVal('disc-prep-time', '15');
      } else if (presetId === 'weekend-project') {
        setVal('disc-meal', 'Dinner');
        setVal('disc-skill', 'Project');
        setVal('disc-total-time', '46');
      } else if (presetId === 'kid-weeknight') {
        setVal('disc-meal', 'Dinner');
        setVal('disc-skill', 'EasyMed');
        setVal('disc-total-time', '45');
        discoverState.foodTypes.add('Kid-Friendly');
      }
      discoverState.activePreset = presetId;
      discoverState.limit = 36;
      renderDiscover();
    }

    function onDiscoverSearchInput() {
      clearTimeout(discoverState.searchTimer);
      discoverState.activePreset = '';
      discoverState.limit = 36;
      discoverState.searchTimer = setTimeout(renderDiscover, 110);
    }

    function onDiscoverFilterChange() {
      discoverState.activePreset = '';
      discoverState.limit = 36;
      renderDiscover();
    }

    function toggleDiscoverFoodType(ft) {
      discoverState.activePreset = '';
      if (ft === 'ALL') {
        discoverState.foodTypes.clear();
      } else if (discoverState.foodTypes.has(ft)) {
        discoverState.foodTypes.delete(ft);
      } else {
        discoverState.foodTypes.add(ft);
      }
      discoverState.limit = 36;
      renderDiscover();
    }

    function resetDiscoverFilters() {
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      setVal('disc-search', '');
      setVal('disc-meal', 'ALL');
      setVal('disc-skill', 'ALL');
      setVal('disc-total-time', 'ALL');
      setVal('disc-prep-time', 'ALL');
      setVal('disc-blog', 'ALL');
      setVal('disc-cuisine', 'ALL');
      setVal('disc-sort', 'popular');
      const tr = document.getElementById('disc-top-rated'); if (tr) tr.checked = false;
      const oh = document.getElementById('disc-onhand-only'); if (oh) oh.checked = false;
      discoverState.foodTypes.clear();
      discoverState.activePreset = '';
      discoverState.limit = 36;
      renderDiscover();
    }

    function loadMoreDiscover() {
      discoverState.limit += 36;
      renderDiscover();
    }

    function pickRandomDiscoverRecipe() {
      const pool = discoverState.lastMatched.length ? discoverState.lastMatched : BLOG_RECIPES;
      if (!pool.length) {
        showToast('No matching recipes to pick from — try resetting filters!');
        return;
      }
      const picked = pool[Math.floor(Math.random() * pool.length)];
      openRecipeView(picked.id);
    }

    function getFilteredDiscoverRecipes(onHandSet) {
      const q = (document.getElementById('disc-search')?.value || '').trim().toLowerCase();
      const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
      const meal = document.getElementById('disc-meal')?.value || 'ALL';
      const skill = document.getElementById('disc-skill')?.value || 'ALL';
      const maxTotal = document.getElementById('disc-total-time')?.value || 'ALL';
      const maxPrep = document.getElementById('disc-prep-time')?.value || 'ALL';
      const blog = document.getElementById('disc-blog')?.value || 'ALL';
      const cuisine = document.getElementById('disc-cuisine')?.value || 'ALL';
      const topRated = !!document.getElementById('disc-top-rated')?.checked;
      const onHandOnly = !!document.getElementById('disc-onhand-only')?.checked;
      const sortBy = document.getElementById('disc-sort')?.value || 'popular';
      const reqTypes = [...discoverState.foodTypes];

      const hasAnyFilter = Boolean(
        tokens.length || meal !== 'ALL' || skill !== 'ALL' || maxTotal !== 'ALL' || maxPrep !== 'ALL' ||
        blog !== 'ALL' || cuisine !== 'ALL' || topRated || onHandOnly || reqTypes.length
      );
      const resetBtn = document.getElementById('disc-reset-btn');
      if (resetBtn) resetBtn.classList.toggle('hidden', !hasAnyFilter);
      updateDiscoverPresetButtons();

      const needOnHand = onHandOnly || sortBy === 'onhand-desc';
      const out = [];

      for (let i = 0; i < BLOG_RECIPES.length; i++) {
        const r = BLOG_RECIPES[i];
        if (meal !== 'ALL' && r.mealType !== meal) continue;
        if (!matchesSkillFilter(r, skill)) continue;
        if (blog !== 'ALL' && r.source !== blog) continue;
        if (cuisine !== 'ALL' && r.cuisine !== cuisine) continue;
        if (topRated && (!r.rating || r.rating < 4.8)) continue;
        if (!matchesTimeFilter(r, maxTotal)) continue;

        if (maxPrep !== 'ALL') {
          const plim = Number(maxPrep);
          if (plim === 31) {
            if ((r.prepTime || 0) < 30) continue;
          } else {
            const pVal = r.prepTime > 0 ? r.prepTime : (r.time > 0 && r.time <= plim ? r.time : 999);
            if (pVal > plim) continue;
          }
        }
        if (reqTypes.length) {
          let ftOk = true;
          for (let j = 0; j < reqTypes.length; j++) {
            if (!r.foodTypes.includes(reqTypes[j])) { ftOk = false; break; }
          }
          if (!ftOk) continue;
        }
        if (tokens.length) {
          let tokOk = true;
          for (let j = 0; j < tokens.length; j++) {
            if (!r._searchText.includes(tokens[j])) { tokOk = false; break; }
          }
          if (!tokOk) continue;
        }
        if (needOnHand) {
          r._onHandStats = getRecipeOnHandStats(r, onHandSet);
          if (onHandOnly && r._onHandStats.pct < 0.6) continue;
        }
        out.push(r);
      }

      if (sortBy === 'reviews') {
        out.sort((a, b) => ((b.ratingCount || 0) - (a.ratingCount || 0)) || ((b.rating || 0) - (a.rating || 0)));
      } else if (sortBy === 'time-asc') {
        out.sort((a, b) => ((a.time || 999) - (b.time || 999)) || ((b.ratingCount || 0) - (a.ratingCount || 0)));
      } else if (sortBy === 'prep-asc') {
        out.sort((a, b) => ((a.prepTime || a.time || 999) - (b.prepTime || b.time || 999)) || ((a.time || 999) - (b.time || 999)));
      } else if (sortBy === 'cost-asc') {
        out.sort((a, b) => ((a.costPerServing || 99) - (b.costPerServing || 99)) || ((b.ratingCount || 0) - (a.ratingCount || 0)));
      } else if (sortBy === 'onhand-desc') {
        out.sort((a, b) => ((b._onHandStats?.pct || 0) - (a._onHandStats?.pct || 0)) || ((b.ratingCount || 0) - (a.ratingCount || 0)));
      } else if (sortBy === 'name') {
        out.sort((a, b) => a.name.localeCompare(b.name));
      }
      return out;
    }

    function discoverCardHtml(r, onHandSet, personalIdSet) {
      const st = getRecipeOnHandStats(r, onHandSet);
      const isSaved = personalIdSet.has(r.id);
      const unitCost = getRecipeCostPerServing(r);
      const n = getRecipeNutrition(r);
      const sk = getRecipeSkill(r);
      const timeBits = [];
      if (r.prepTime > 0) timeBits.push(`Prep ${formatTime(r.prepTime)}`);
      if (r.cookTime > 0) timeBits.push(`Cook ${formatTime(r.cookTime)}`);
      timeBits.push(`Total ${formatTime(r.time)}`);

      const readyPill = st.total > 0
        ? (st.ready
            ? `<span class="badge-accent px-1.5 py-0.5 rounded-md font-medium">&#10003; Ready</span>`
            : `<span class="badge-pill px-1.5 py-0.5 rounded-md tabular-nums">Have ${st.have}/${st.total}</span>`)
        : '';

      return `
        <article class="surface-card rounded-xl overflow-hidden flex flex-col justify-between hover:border-theme transition-colors">
          <div>
            ${r.image ? `
              <div class="relative h-36 surface-subtle overflow-hidden cursor-pointer" onclick="openRecipeView('${r.id}')">
                <img src="${escapeHtml(r.image)}" alt="${escapeHtml(r.name)}" loading="lazy" referrerpolicy="no-referrer"
                     onerror="this.parentElement.remove()"
                     class="w-full h-full object-cover" />
                <div class="absolute top-2 left-2 flex items-center gap-1">
                  <span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-black/70 text-white backdrop-blur-xs">${escapeHtml(r.source)}</span>
                </div>
                ${r.rating ? `
                  <div class="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-black/70 text-amber-300 backdrop-blur-xs tabular-nums">
                    &#9733; ${r.rating.toFixed(1)}${r.ratingCount ? ` <span class="text-white/80 font-normal">(${r.ratingCount.toLocaleString()})</span>` : ''}
                  </div>
                ` : ''}
              </div>
            ` : ''}

            <div class="p-3.5 space-y-2">
              <div class="cursor-pointer group" onclick="openRecipeView('${r.id}')">
                <div class="flex items-start justify-between gap-2">
                  <h3 class="font-semibold text-sm leading-snug group-hover:underline line-clamp-2">${escapeHtml(r.name)}</h3>
                  ${!r.image && r.rating ? `<span class="badge-warning px-1.5 py-0.5 rounded text-[11px] font-medium shrink-0 tabular-nums">&#9733; ${r.rating.toFixed(1)}</span>` : ''}
                </div>
                <div class="text-xs text-muted mt-0.5">
                  ${!r.image ? `<span class="font-medium text-main">${escapeHtml(r.source)}</span> &middot; ` : ''}
                  ${escapeHtml(r.mealType)} &middot; ${escapeHtml(r.cuisine)} &middot; ${r.servings} serv
                </div>
              </div>

              <div class="text-[11px] text-muted tabular-nums flex items-center gap-1.5 flex-wrap">
                ${skillBadgeHtml(sk)}
                <span class="badge-pill px-1.5 py-0.5 rounded-md font-medium text-main">&#9201; ${timeBits.join(' &middot; ')}</span>
              </div>

              <div class="surface-content rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs tabular-nums cursor-pointer" onclick="openRecipeView('${r.id}')">
                <div class="truncate">
                  <span class="font-semibold text-accent">~${formatMoney(unitCost)}/serv</span>
                  ${n.calories ? `<span class="text-muted"> &middot; ${n.calories} cal${n.protein ? ` &middot; ${n.protein}g P` : ''}</span>` : ''}
                </div>
                ${readyPill}
              </div>

              ${r.foodTypes.length ? `
                <div class="flex flex-wrap gap-1 text-[11px]">
                  ${r.foodTypes.slice(0, 5).map(t => `<button type="button" onclick="toggleDiscoverFoodType('${escapeHtml(t)}')" class="badge-pill px-1.5 py-0 rounded-full hover:opacity-80 cursor-pointer">${escapeHtml(t)}</button>`).join('')}
                </div>
              ` : ''}
            </div>
          </div>

          <div class="px-3.5 py-2.5 border-t border-card surface-content flex items-center justify-between gap-1.5 text-xs">
            <button type="button" onclick="openRecipeView('${r.id}')" class="btn-primary px-2.5 py-1 rounded-md font-medium cursor-pointer" title="View details &amp; schedule just for this week">&#128197; Just This Week</button>
            <div class="flex items-center gap-1.5">
              ${isSaved
                ? `<span class="badge-accent px-2 py-1 rounded-md font-medium">&#10003; On Bench</span>`
                : `<button type="button" onclick="promoteRecipeToPermanentBench('${r.id}', false)" class="btn-secondary px-2 py-1 rounded-md font-medium cursor-pointer" title="Save permanently to My Bench (${state.recipes.length} family recipes)">&#128218; + Bench</button>`}
              ${r.sourceUrl ? `<a href="${escapeHtml(r.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="btn-secondary px-2 py-1 rounded-md font-medium no-underline" title="Open original recipe instructions &amp; photos on ${escapeHtml(r.source)}">Blog &nearr;</a>` : ''}
            </div>
          </div>
        </article>
      `;
    }

    function renderDiscover() {
      if (!discoverState.blogDropdownPopulated && BLOG_RECIPES.length) {
        populateDiscoverBlogDropdown();
      }

      const pillsEl = document.getElementById('disc-foodtype-pills');
      if (pillsEl) {
        const allActive = discoverState.foodTypes.size === 0;
        pillsEl.innerHTML =
          `<button type="button" onclick="toggleDiscoverFoodType('ALL')" class="px-2.5 py-1 rounded-full cursor-pointer ${allActive ? 'pill-active' : 'pill-inactive'}">All Food Types</button>` +
          DISCOVER_FOOD_TYPES.map(ft => {
            const on = discoverState.foodTypes.has(ft);
            return `<button type="button" onclick="toggleDiscoverFoodType('${ft}')" class="px-2.5 py-1 rounded-full cursor-pointer ${on ? 'pill-active' : 'pill-inactive'}">${escapeHtml(ft)}</button>`;
          }).join('');
      }

      const gridEl = document.getElementById('discover-grid');
      const pagEl = document.getElementById('discover-pagination');
      const badgeEl = document.getElementById('disc-match-badge');

      if (!BLOG_RECIPES.length) {
        if (badgeEl) badgeEl.textContent = '0 loaded';
        gridEl.innerHTML = `
          <div class="col-span-full surface-card rounded-xl p-8 text-center space-y-2 text-xs">
            <div class="font-semibold text-sm text-main">Food Blog Recipe Database Not Loaded</div>
            <p class="text-muted max-w-md mx-auto">Keep <code class="px-1 py-0.5 rounded surface-subtle">recipes_db.js</code> next to <code class="px-1 py-0.5 rounded surface-subtle">index.html</code> for automatic loading, or click <strong>Load DB (.json)</strong> above to pick your <code class="px-1 py-0.5 rounded surface-subtle">recipes_db.json</code> file.</p>
          </div>
        `;
        if (pagEl) pagEl.innerHTML = '';
        return;
      }

      const onHandSet = getOnHandSet();
      const personalIdSet = new Set(state.recipes.map(r => r.id));
      const matched = getFilteredDiscoverRecipes(onHandSet);
      discoverState.lastMatched = matched;

      const shown = matched.slice(0, discoverState.limit);
      if (badgeEl) {
        badgeEl.textContent = matched.length === BLOG_RECIPES.length
          ? `${BLOG_RECIPES.length.toLocaleString()} recipes`
          : `${matched.length.toLocaleString()} of ${BLOG_RECIPES.length.toLocaleString()} match`;
      }

      gridEl.innerHTML = shown.length
        ? shown.map(r => discoverCardHtml(r, onHandSet, personalIdSet)).join('')
        : `<div class="col-span-full surface-card rounded-xl p-8 text-center text-muted text-xs space-y-2">
             <div>No food blog recipes match all of your active filters.</div>
             <button type="button" onclick="resetDiscoverFilters()" class="btn-secondary px-3 py-1.5 rounded-lg font-medium cursor-pointer">Reset Filters</button>
           </div>`;

      if (pagEl) {
        const remaining = matched.length - shown.length;
        pagEl.innerHTML = remaining > 0
          ? `<button type="button" onclick="loadMoreDiscover()" class="btn-secondary px-5 py-2 rounded-xl text-xs font-medium cursor-pointer">Load More (${Math.min(36, remaining)} of ${remaining.toLocaleString()} remaining)</button>`
          : (matched.length > 0 ? `<div class="text-xs text-muted">Showing all ${matched.length.toLocaleString()} matching recipes</div>` : '');
      }
    }

