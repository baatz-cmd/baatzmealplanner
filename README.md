# Baatz Family Meal Planner

Collaborative weekly meal planner, Mon–Fri school box lunch planner (Zoe & Clara), `20854` Potomac store optimizer (default stack: **Amazon Grocery Delivery**, **Costco Delivery**, **Wegmans Pickup**, and **Giant #106 If Needed**, plus optional **Whole Foods**, **Trader Joe's**, and **Harris Teeter**), price & nutrition catalog, kitchen inventory, Whole Foods / grocery order importer, Permanent Bench synced from Google Drive (69 recipes), and searchable **6,900+ recipe Food Blog Library** with offline cooking instructions.

> **Starting in a fresh workspace?** Read [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) first (1 page) to jump straight to the exact small file in `src/` without scanning the whole repo.

## Permanent Creation & Change Log (Strictly Append-Only)

- **Google Doc:** [Baatz Meal Planner — Creation & Change Log](https://docs.google.com/document/d/1apBS9jKgAimOmCjQqr0TR1L2Ak41SMYMqCAHgNO1jVo/edit) (located in Google Drive `Meal Planner` folder)
- **Rule:** **Strictly append-only.** Never edit, rewrite, or delete prior entries. On every future change to this project, append a new dated entry at the bottom of the document.

## Modular Folder Structure

- `src/styles/` — `theme.css` (light/dark tokens, store badges, print styles)
- `src/views/` — HTML templates split by page (`header.html`, `weekly-plan.html`, `shopping.html`, `recipes-mainstays.html`, `discover.html`, `inventory.html`, `modals.html`)
- `src/data/` — Static datasets (`stores.js`, `catalog.js`, `inventory.js`, `drive-recipes.js`, `school-lunches.js`)
- `src/js/` — Focused logic & renderer modules (`state.js`, `discover-db.js`, `catalog-engine.js`, `optimizer.js`, `render-core.js`, `render-plan.js`, `render-shopping.js`, `render-discover.js`, `render-inventory.js`, `interactions.js`, `modals-recipe.js`, `modals-shopping.js`, `import-order-theme.js`)
- `src/shell.html` — Outer document shell assembled by `scripts/build.js`
- `docs/` — [`ARCHITECTURE.md`](docs/ARCHITECTURE.md) fast-edit map & `iterations/` folder for scoped future feature notes
- `scripts/build.js` — Zero-dependency Node build (`npm run build` → `dist/index.html`, `dist/recipes_db.js`, and root `index.html`; `npm run build:drive` also outputs a standalone offline Drive HTML bundle)
- `recipes_db.js` / `recipes_db.json` — **Strictly append-only** 6,943-recipe food blog database with offline cooking instructions
- `scripts/scrape_recipes.py` & `.github/workflows/weekly-recipe-scrape.yml` — Automated weekly Sunday scrape (append-only)
- `wrangler.jsonc` — Cloudflare Workers (`baatzmealplanner1`) static assets config serving `./dist`

## Quick Commands

```bash
# Build modular src/ into dist/ + index.html (<50ms, no dependencies)
npm run build

# Also generate standalone offline bundle for Google Drive
npm run build:drive

# Append up to 120 brand-new recipes per food blog (never deletes existing recipes)
python3 scripts/scrape_recipes.py --batch 120
```
