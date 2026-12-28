    // =========================================================================
    // VIEW 4: ON-HAND KITCHEN INVENTORY & 20854 CATALOG RENDERERS
    // =========================================================================
    function renderInventorySection() {
      const sub = state.inventorySubtab || 'onhand';
      document.getElementById('panel-onhand').classList.toggle('hidden', sub !== 'onhand');
      document.getElementById('panel-catalog').classList.toggle('hidden', sub !== 'catalog');
      document.getElementById('subtab-onhand').className = 'px-3 py-1.5 rounded-md cursor-pointer ' + (sub === 'onhand' ? 'tab-active' : 'tab-inactive');
      document.getElementById('subtab-catalog').className = 'px-3 py-1.5 rounded-md cursor-pointer ' + (sub === 'catalog' ? 'tab-active' : 'tab-inactive');
      renderInventory();
      renderCatalog();
    }

    function renderInventory() {
      const list = state.inventory || [];
      const zf = state.inventoryZoneFilter || 'ALL';
      const q = (document.getElementById('inv-search')?.value || '').trim().toLowerCase();

      document.getElementById('inv-zone-pills').innerHTML = INVENTORY_ZONES.map(z => {
        const subset = z === 'ALL' ? list : list.filter(i => i.zone === z);
        const haveCnt = subset.filter(i => i.onHand).length;
        return `<button type="button" onclick="setInventoryZone('${z}')" class="px-2.5 py-1 rounded-full cursor-pointer font-medium tabular-nums ${zf === z ? 'pill-active' : 'pill-inactive'}">${z === 'ALL' ? 'All Zones' : z} (${haveCnt}/${subset.length})</button>`;
      }).join('');

      const filtered = list.filter(i => {
        if (zf !== 'ALL' && i.zone !== zf) return false;
        if (q && ![i.name, i.brand || '', i.zone, i.store || ''].join(' ').toLowerCase().includes(q)) return false;
        return true;
      }).sort((a, b) => (b.onHand ? 1 : 0) - (a.onHand ? 1 : 0) || a.name.localeCompare(b.name));

      document.getElementById('inv-grid').innerHTML = filtered.length
        ? filtered.map(item => {
            const sInfo = getStoreInfo(item.store);
            return `
              <div class="surface-card rounded-xl p-3 flex items-center justify-between gap-2 text-xs">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="font-semibold text-main truncate">${escapeHtml(item.name)}</span>
                    <span class="badge-pill text-xs px-1.5 py-0 rounded">${escapeHtml(item.zone)}</span>
                    <span class="text-xs px-1.5 py-0 rounded ${sInfo.badgeClass}">${sInfo.short}</span>
                  </div>
                  ${item.brand ? `<div class="text-xs text-muted truncate mt-0.5">${escapeHtml(item.brand)}</div>` : ''}
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button type="button" onclick="toggleInventoryOnHand('${item.id}')"
                          class="px-2 py-1 rounded-md font-medium cursor-pointer ${item.onHand ? 'badge-accent' : 'badge-warning'}"
                          title="Toggle whether you currently have this on hand">
                    ${item.onHand ? '✓ Have it' : 'Need'}
                  </button>
                  ${!item.onHand ? `<button type="button" onclick="pushInventoryToList('${item.id}')" class="btn-secondary px-2 py-1 rounded-md cursor-pointer" title="Add directly to Shopping List">+ List</button>` : ''}
                  <button type="button" onclick="removeInventoryItem('${item.id}')" class="text-muted hover:text-error px-1 cursor-pointer">&times;</button>
                </div>
              </div>
            `;
          }).join('')
        : `<div class="col-span-full surface-card rounded-xl p-8 text-center text-muted text-xs">No kitchen inventory items match that filter.</div>`;
    }

    function renderCatalog() {
      const q = (document.getElementById('cat-search')?.value || '').trim().toLowerCase();
      const aisleF = document.getElementById('cat-aisle-filter')?.value || 'ALL';
      const storeF = document.getElementById('cat-store-filter')?.value || 'ALL';
      const list = (state.ingredientCatalog || []).filter(c => {
        if (aisleF !== 'ALL' && c.aisle !== aisleF) return false;
        if (storeF !== 'ALL' && c.store !== storeF) return false;
        if (q && ![c.name, c.brand || '', c.aisle, ...(c.aliases || [])].join(' ').toLowerCase().includes(q)) return false;
        return true;
      }).sort((a, b) => a.aisle.localeCompare(b.aisle) || a.name.localeCompare(b.name));

      const cntEl = document.getElementById('cat-count-label');
      if (cntEl) cntEl.textContent = `Showing ${list.length} of ${(state.ingredientCatalog || []).length} ingredients`;

      document.getElementById('cat-table-body').innerHTML = list.map(c => {
        const sInfo = getStoreInfo(c.store);
        return `
          <tr class="hover:bg-[var(--content,#faf9f5)]">
            <td class="py-2 px-3">
              <div class="font-medium text-main">${escapeHtml(c.name)}</div>
              ${c.brand ? `<div class="text-xs text-muted">${escapeHtml(c.brand)}</div>` : ''}
            </td>
            <td class="py-2 px-2 text-muted">${escapeHtml(c.aisle)}</td>
            <td class="py-2 px-2">
              <button type="button" onclick="toggleCatalogStore('${c.id}')" class="text-xs px-2 py-0.5 rounded font-medium cursor-pointer ${sInfo.badgeClass}" title="Click to cycle store">
                ${sInfo.label}
              </button>
            </td>
            <td class="py-2 px-2 tabular-nums">
              <div class="flex items-center gap-1">
                <span class="text-muted">$</span>
                <input type="number" step="0.05" min="0" value="${Number(c.unitPrice || 0).toFixed(2)}"
                       onchange="updateCatalogPrice('${c.id}', this.value)"
                       class="input-field rounded px-1.5 py-0.5 w-16 text-xs tabular-nums" />
                <span class="text-muted">/ ${escapeHtml(c.unit)}</span>
              </div>
            </td>
            <td class="py-2 px-3 text-right text-muted tabular-nums">
              <span class="font-medium text-main">${c.cal} cal</span> &middot; ${c.pro}g P &middot; ${c.carb}g C &middot; ${c.fat}g F &middot; ${c.fib}g Fb
            </td>
          </tr>
        `;
      }).join('');
    }

