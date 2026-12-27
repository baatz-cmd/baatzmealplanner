# Baatz Family Meal Planner

Collaborative weekly meal planner, Mon–Fri school box lunch planner (Zoe & Clara), `20854` Potomac (Giant #106, Amazon Fresh / Whole Foods, Costco Delivery) price & nutrition catalog, kitchen inventory, and searchable **5,000+ recipe Food Blog Library**.

## Repository Structure

- `index.html` — Main meal planner dashboard (weekly Breakfast/Lunch/Dinner comboboxes, Discover multi-facet search tab, Recipe Book, Mainstays, Kitchen Inventory, 20854 Catalog, and 3-Store Shopping List Optimizer).
- `recipes_db.js` / `recipes_db.json` — **Strictly append-only** structured recipe database collected from 17 top food blogs (Schema.org `Recipe` JSON-LD metadata + direct links back to each original blog post for full instructions & photos).
- `scripts/scrape_recipes.py` — Polite incremental Schema.org JSON-LD collector. Never deletes existing recipes; preserves recipe IDs and blogger indices; caches checked non-recipe URLs in `scripts/scrape_checked_urls.json`.
- `.github/workflows/weekly-recipe-scrape.yml` — Automated **weekly scheduled GitHub Actions scrape** (runs every Sunday at 11:00 UTC / 6:00 AM EST, plus 1-click manual trigger via `workflow_dispatch`), appending new recipes and committing directly back to `main`.

## Running an Incremental Scrape Locally

```bash
# Append up to 120 brand-new recipes per food blog (never deletes existing recipes)
python3 scripts/scrape_recipes.py --batch 120
```
