#!/usr/bin/env node
/**
 * Zero-dependency modular build script for Baatz Family Meal Planner.
 *
 * Assembles modular files under src/ into:
 *   - dist/index.html + dist/recipes_db.js  (Cloudflare Workers `baatzmealplanner1` assets)
 *   - index.html                            (Root mirror for local preview & backwards compatibility)
 *
 * Pass `--bundle` (or run `npm run build:drive`) to also emit a single-file offline
 * HTML bundle at `/tmp/meal_planner_dashboard_bundled.html` (with recipes_db.js inlined)
 * ready for uploading to Google Drive (`meal_planner_dashboard.html`).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

const read = rel => fs.readFileSync(path.join(SRC, rel), 'utf8').replace(/\n$/, '');

const VIEW_FILES = [
  'views/weekly-plan.html',
  'views/shopping.html',
  'views/recipes-mainstays.html',
  'views/discover.html',
  'views/inventory.html'
];

const SCRIPT_FILES = [
  // Static data modules
  'data/stores.js',
  'data/catalog.js',
  'data/inventory.js',
  'data/drive-recipes.js',
  'data/school-lunches.js',
  // Application logic modules (ordered for clean top-level declarations & boot)
  'js/state.js',
  'js/discover-db.js',
  'js/catalog-engine.js',
  'js/optimizer.js',
  'js/render-core.js',
  'js/render-plan.js',
  'js/render-shopping.js',
  'js/render-discover.js',
  'js/render-inventory.js',
  'js/interactions.js',
  'js/modals-recipe.js',
  'js/modals-shopping.js',
  'js/import-order-theme.js'
];

function buildHtml() {
  const shell = fs.readFileSync(path.join(SRC, 'shell.html'), 'utf8');
  const styles = read('styles/theme.css');
  const header = read('views/header.html');
  const views = VIEW_FILES.map(read).join('\n\n');
  const modals = read('views/modals.html');
  const scripts = SCRIPT_FILES.map(read).join('\n');

  return shell
    .replace('<!-- @include:styles -->', () => styles)
    .replace('<!-- @include:header -->', () => header)
    .replace('<!-- @include:views -->', () => views)
    .replace('<!-- @include:modals -->', () => modals)
    .replace('<!-- @include:scripts -->', () => scripts);
}

function main() {
  const args = new Set(process.argv.slice(2));
  const compiled = buildHtml();

  fs.mkdirSync(DIST, { recursive: true });
  fs.writeFileSync(path.join(DIST, 'index.html'), compiled, 'utf8');
  fs.copyFileSync(path.join(ROOT, 'recipes_db.js'), path.join(DIST, 'recipes_db.js'));

  // Keep root index.html in sync when building locally (Cloudflare only needs dist/)
  if (!args.has('--dist-only')) {
    fs.writeFileSync(path.join(ROOT, 'index.html'), compiled, 'utf8');
  }

  console.log(`Built dist/index.html (${compiled.length.toLocaleString()} bytes from ${VIEW_FILES.length + SCRIPT_FILES.length + 3} modular src/ files) + dist/recipes_db.js`);

  if (args.has('--bundle')) {
    const db = fs.readFileSync(path.join(ROOT, 'recipes_db.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
    const target = '<script src="recipes_db.js"></script>';
    if (!compiled.includes(target)) {
      throw new Error('Could not find recipes_db.js script tag for bundling');
    }
    const bundled = compiled.replace(target, () => `<script>\n${db}\n</script>`);
    const outPath = '/tmp/meal_planner_dashboard_bundled.html';
    fs.writeFileSync(outPath, bundled, 'utf8');
    console.log(`Bundled offline Google Drive HTML -> ${outPath} (${bundled.length.toLocaleString()} bytes)`);
  }
}

main();
