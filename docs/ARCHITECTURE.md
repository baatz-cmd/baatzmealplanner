# Baatz Family Meal Planner — Modular Architecture & Fast-Edit Map

> **For agents starting in a fresh workspace:** You do **NOT** need to read the compiled 11,000-line `index.html` or the 14 MB `recipes_db.js`. Edit ONLY the specific small module under `src/` listed below, then run `npm run build`.

## Fast-Edit Lookup Table ("Want to change X? Open ONLY file Y")

| Area / Feature | Edit These File(s) Only | Size |
|---|---|---|
| Colors, Dark/Light mode, badges, print CSS | `src/styles/theme.css` | ~245 lines |
| Top header, navigation tabs, theme button | `src/views/header.html` | ~46 lines |
| Weekly Plan HTML (KPI strip, meals, school lunches, staples) | `src/views/weekly-plan.html` | ~138 lines |
| Shopping & Stores tab HTML | `src/views/shopping.html` | ~86 lines |
| Mainstays & My Permanent Bench HTML | `src/views/recipes-mainstays.html` | ~76 lines |
| Discover Food Blog Search HTML | `src/views/discover.html` | ~111 lines |
| Kitchen Inventory & 20854 Catalog HTML | `src/views/inventory.html` | ~138 lines |
| All Modals HTML (Breakdown, Editor, Share, Export, Import Order, Sales) | `src/views/modals.html` | ~459 lines |
| Store definitions, Delivery/Pickup modes, Weekly Sales deals | `src/data/stores.js` | ~130 lines |
| 128-item Potomac `20854` Price & USDA Nutrition Catalog | `src/data/catalog.js` | ~131 lines |
| 92-item Default On-Hand Kitchen Inventory | `src/data/inventory.js` | ~94 lines |
| 69 Personal Google Drive Permanent Bench Recipes | `src/data/drive-recipes.js` | ~3,200 lines *(only open when syncing Drive recipes)* |
| Zoe & Clara School Lunch Ideas + Household Staples | `src/data/school-lunches.js` | ~158 lines |
| `localStorage` state schema, defaults & migrations | `src/js/state.js` | ~282 lines |
| Discover `recipes_db.js` loader & hydration | `src/js/discover-db.js` | ~284 lines |
| Unit normalization, catalog lookup, cost/macro auto-calc, on-hand matching | `src/js/catalog-engine.js` | ~485 lines |
| Store Optimizer (Amazon Grocery Del., Costco Del., Wegmans Pickup, Giant If Needed) & `buildShoppingList` | `src/js/optimizer.js` | ~400 lines |
| `escapeHtml`, `escJs`, `renderAll`, KPI strip, analytics drawer | `src/js/render-core.js` | ~242 lines |
| Searchable meal combobox, weekly plan grid, school lunches, baking | `src/js/render-plan.js` | ~1,113 lines |
| Shopping list renderer, Recipe Book & Mainstays renderers | `src/js/render-shopping.js` | ~337 lines |
| Discover search, filters, presets & pagination | `src/js/render-discover.js` | ~369 lines |
| Kitchen inventory & 20854 catalog renderers | `src/js/render-inventory.js` | ~103 lines |
| View switching, meal edits, holiday toggle, smart auto-fill, inventory actions | `src/js/interactions.js` | ~606 lines |
| Recipe Breakdown modal & Recipe Editor modal | `src/js/modals-recipe.js` | ~648 lines |
| Shop/Export modal, Build-from-Kitchen modal, Weekly Sales & Optimizer modal, Alex's Doc | `src/js/modals-shopping.js` | ~705 lines |
| Whole Foods / Grocery Order importer, Dark/Light mode toggle & app boot | `src/js/import-order-theme.js` | ~410 lines |
| Chrome Extension (Semi-Auto Cart Filler for Amazon, Costco, Wegmans, Giant) | `extensions/baatz-cart-filler/` | MV3 extension (no build needed) |

## Build, Deploy & Sync Commands

```bash
# 1. Compile modular src/ -> dist/index.html + dist/recipes_db.js + root index.html (~40ms, zero dependencies)
npm run build

# 2. Verify Cloudflare Workers bundle (dry-run)
npx --yes wrangler deploy --dry-run

# 3. Push to main -> Cloudflare Workers Builds (`baatzmealplanner1`) auto-deploys to the single permanent URL
git add src/ index.html docs/ README.md && git commit -m "..." && git push origin main
gh api repos/baatz-cmd/baatzmealplanner/commits/HEAD/check-runs --jq '.check_runs[] | "\(.name): \(.status) / \(.conclusion)"'

# 4. Sync standalone offline Google Drive mirror (`meal_planner_dashboard.html`)
npm run build:drive
gdrive mutate update 1dQRUUASZKv_Ru_ZwYPNxEJfvRpUzIkoE /tmp/meal_planner_dashboard_bundled.html --mime-type text/html
```

## Non-Negotiable Project Rules

1. **Strictly Append-Only Change Log Google Doc:** Every project change MUST append a new dated entry at the bottom of **[Baatz Meal Planner — Creation & Change Log](https://docs.google.com/document/d/1apBS9jKgAimOmCjQqr0TR1L2Ak41SMYMqCAHgNO1jVo/edit)** (Doc ID `1apBS9jKgAimOmCjQqr0TR1L2Ak41SMYMqCAHgNO1jVo`) via `gdocs mutate batch` (without `--replace-all`). **Never edit or delete prior entries.**
2. **Strictly Append-Only Recipes:** Never delete recipes from `recipes_db.json`, `recipes_db.js`, `src/data/drive-recipes.js`, or user `state.recipes`.
3. **Always edit `src/`, never edit compiled `index.html` by hand:** Run `npm run build` after any `src/` edit so `dist/index.html` and root `index.html` stay deterministically in sync.
4. **Future Iterations:** Store optional per-feature design notes or prototypes in `docs/iterations/<YYYY-MM-feature>/` so historical context stays out of active code folders.

## Key External Resources

- **GitHub Repo:** `baatz-cmd/baatzmealplanner` (`main` triggers Cloudflare Workers `baatzmealplanner1`)
- **Google Drive `Meal Planner` folder:** `1fLc7WQHahv679DQF8KGEBE6DwlvuuanW`
- **Permanent Change Log Google Doc:** `1apBS9jKgAimOmCjQqr0TR1L2Ak41SMYMqCAHgNO1jVo`
- **Offline Dashboard HTML Mirror (Drive):** `1dQRUUASZKv_Ru_ZwYPNxEJfvRpUzIkoE`
- **Handoff Notes (Drive):** `1LP5BdLx_CVuVizd5CGNOJbNuwkzTQuiM`
- **Discover Recipe Backups Folder (Drive):** `1xIlwTKjC9pGaUuBIlxwritxPMiTpGDxY` (19 Google Docs + full JSON)
- **Personal Recipe Source Folders (Drive):** `Recipes` (`1SxpHlxp9y1V6ksN5b_Fex0OXmeEtwqri`) & `Meal Recipes` (`1Zfqf-Sc66viA-uZT5G7KBilFlgL4ePfY`)
