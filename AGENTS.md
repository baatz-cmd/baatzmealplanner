---
description: Core build, low-compute modular editing, append-only ledger, and deployment guardrails for the Baatz Family Meal Planner repository.
---

# Baatz Family Meal Planner — Workspace Rules

## Compute-Efficient Modular Editing (Never Cut Corners)
- **Optimize compute, never skip thoroughness:** Start by reading `docs/ARCHITECTURE.md` to jump directly to the target module(s) under `src/`—avoiding wasteful scans of compiled `index.html` or `recipes_db.js` / `recipes_db.json` (14 MB)—but always inspect any connected modules, state migrations, or callers needed to ensure nothing is missed.
- **Never** hand-edit compiled `index.html`; edit source modules under `src/styles/`, `src/views/`, `src/data/`, or `src/js/`, then run `npm run build` (`node scripts/build.js`) to regenerate `dist/index.html`, `dist/recipes_db.js`, and root `index.html`.
- Place scoped feature planning notes under `docs/iterations/YYYY-MM-<short-name>/`.

## Strictly Append-Only Data & Ledger Guardrails
- **Change Log Google Doc (`1apBS9jKgAimOmCjQqr0TR1L2Ak41SMYMqCAHgNO1jVo`):** On every project change, append a new chronologically numbered, dated entry at the bottom using `gdocs mutate batch` (without `--replace-all`). **NEVER edit, rewrite, or delete prior entries.**
- **Recipes (Strictly Append-Only):** Never delete recipes from `recipes_db.json`, `recipes_db.js`, `src/data/drive-recipes.js`, or user `state.recipes`. All migrations and scrapes must preserve existing IDs.

## Verification, Deploy & Google Drive Sync
- Before pushing, run `npm run build` and `npx --yes wrangler deploy --dry-run` (plus Node syntax/behavioral checks on modified logic).
- Pushing to `main` triggers Cloudflare Workers Builds (`baatzmealplanner1`, serving `./dist`) to the single permanent URL; verify completion via `gh api repos/baatz-cmd/baatzmealplanner/commits/HEAD/check-runs`.
- After dashboard UI/logic updates, sync the standalone offline Google Drive mirror (`meal_planner_dashboard.html`, File ID `1dQRUUASZKv_Ru_ZwYPNxEJfvRpUzIkoE`):
  ```bash
  npm run build:drive
  gdrive mutate update 1dQRUUASZKv_Ru_ZwYPNxEJfvRpUzIkoE /tmp/meal_planner_dashboard_bundled.html --mime-type text/html
  ```
