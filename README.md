# Baatz Family Meal Planner

Collaborative weekly meal planner, Mon–Fri school box lunch planner (Zoe & Clara), `20854` Potomac store optimizer (default stack: **Amazon Grocery Delivery**, **Costco Delivery**, **Wegmans Pickup**, and **Giant #106 If Needed**, plus optional **Whole Foods**, **Trader Joe's**, and **Harris Teeter**), price & nutrition catalog, kitchen inventory, Whole Foods / grocery order importer, Permanent Bench synced from Google Drive (69 recipes), and searchable **6,900+ recipe Food Blog Library** with offline cooking instructions.

## Permanent Creation & Change Log (Strictly Append-Only)

- **Google Doc:** [Baatz Meal Planner — Creation & Change Log](https://docs.google.com/document/d/1apBS9jKgAimOmCjQqr0TR1L2Ak41SMYMqCAHgNO1jVo/edit) (located in Google Drive `Meal Planner` folder)
- **Rule:** **Strictly append-only.** Never edit, rewrite, or delete prior entries. On every future change to this project, append a new dated entry at the bottom of the document.

## Repository Structure

- `index.html` — Main meal planner dashboard (full-width Weekly Plan with KPI cards and searchable meal comboboxes, dedicated **Shopping & Stores** tab with 7-store optimizer & per-store toggles, **Discover** multi-facet search tab, **My Bench** Recipe Book, **Mainstays**, **Kitchen Inventory** with Whole Foods order import, **20854 Catalog**, and Dark/Light mode).
- `recipes_db.js` / `recipes_db.json` — **Strictly append-only** structured recipe database collected from 17 top food blogs (Schema.org `Recipe` JSON-LD metadata, archived offline cooking instructions, dish photos, and direct links back to each original blog post).
- `package.json` & `wrangler.jsonc` — Zero-dependency build (`npm run build` outputs `dist/index.html` and `dist/recipes_db.js`) for automatic Cloudflare Workers deployment (`baatzmealplanner1`).
- `scripts/scrape_recipes.py` — Polite incremental Schema.org JSON-LD collector. Never deletes existing recipes; preserves recipe IDs and blogger indices; caches checked non-recipe URLs in `scripts/scrape_checked_urls.json`.
- `.github/workflows/weekly-recipe-scrape.yml` — Automated **weekly scheduled GitHub Actions scrape** (runs every Sunday at 11:00 UTC / 6:00 AM EST, plus 1-click manual trigger via `workflow_dispatch`), appending new recipes and committing directly back to `main`.

## Running an Incremental Scrape Locally

```bash
# Append up to 120 brand-new recipes per food blog (never deletes existing recipes)
python3 scripts/scrape_recipes.py --batch 120
```
