    // =========================================================================
    // CONSTANTS, MULTI-STORE STACK, WEEKLY SALES, CATALOG, INVENTORY & RECIPES
    // =========================================================================
    const STORAGE_KEY = 'baatz_family_meal_planner_v9';
    const LEGACY_KEYS = ['baatz_family_meal_planner_v8', 'baatz_family_meal_planner_v7', 'baatz_family_meal_planner_v6', 'baatz_family_meal_planner_v5'];
    const STORES = [
      { id: 'Amazon Fresh',  label: 'Amazon Grocery Delivery', short: 'Amazon',  primary: true,  mode: 'delivery',  modeTag: 'Delivery',  badgeClass: 'badge-fresh',   searchUrl: q => `https://www.amazon.com/s?k=${encodeURIComponent(q)}&i=amazonfresh` },
      { id: 'Costco',        label: 'Costco Delivery',         short: 'Costco',  primary: true,  mode: 'delivery',  modeTag: 'Delivery',  badgeClass: 'badge-costco',  searchUrl: q => `https://sameday.costco.com/store/costco/s?k=${encodeURIComponent(q)}` },
      { id: 'Wegmans',       label: 'Wegmans Pickup',          short: 'Wegmans', primary: true,  mode: 'pickup',    modeTag: 'Pickup',    badgeClass: 'badge-wegmans', searchUrl: q => `https://shop.wegmans.com/search?search_term=${encodeURIComponent(q)}` },
      { id: 'Giant',         label: 'Giant #106 (If Needed)',  short: 'Giant',   primary: true,  mode: 'in-person', modeTag: 'If Needed', badgeClass: 'badge-giant',   searchUrl: q => `https://giantfood.com/product-search/${encodeURIComponent(q)}` },
      { id: 'Whole Foods',   label: 'Whole Foods Delivery',    short: 'WF',      primary: false, mode: 'delivery',  modeTag: 'Delivery',  badgeClass: 'badge-wf',      searchUrl: q => `https://www.amazon.com/s?k=${encodeURIComponent(q)}&i=wholefoods` },
      { id: "Trader Joe's",  label: "Trader Joe's",            short: "TJ's",    primary: false, mode: 'in-person', modeTag: 'In-Person', badgeClass: 'badge-tj',      searchUrl: q => `https://www.traderjoes.com/home/search?q=${encodeURIComponent(q)}&section=products` },
      { id: 'Harris Teeter', label: 'Harris Teeter',           short: 'HT',      primary: false, mode: 'in-person', modeTag: 'In-Person', badgeClass: 'badge-ht',      searchUrl: q => `https://www.harristeeter.com/search?query=${encodeURIComponent(q)}` }
    ];
    const DEFAULT_OPTIMIZER_STORES = ['Amazon Fresh', 'Costco', 'Wegmans', 'Giant'];
    const PRIMARY_CYCLE_STORES = STORES.map(s => s.id);
    const STORE_MAP = new Map(STORES.map(s => [s.id, s]));
    const TRIP_WINDOWS = [
      { id: 'ALL',   label: 'Full Week',       days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], includeStaples: true },
      { id: 'TRIP1', label: 'Trip 1 (Mon–Wed)', days: ['Mon', 'Tue', 'Wed'],                            includeStaples: true },
      { id: 'TRIP2', label: 'Trip 2 (Thu–Sun)', days: ['Thu', 'Fri', 'Sat', 'Sun'],                     includeStaples: false }
    ];
    const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const MEAL_SLOTS = ['Breakfast', 'Lunch', 'Dinner'];
    const SCHOOL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const DAY_NAMES = {
      Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday',
      Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday'
    };
    // Giant #106 (7919 Tuckerman Ln) natural walk-the-store aisle order
    const AISLES = [
      'Produce',
      'Bakery & Bread',
      'Meat & Protein',
      'Dairy & Eggs',
      'Pantry & Dry Goods',
      'Baking & Spices',
      'Kids & Household',
      'Frozen'
    ];
    const INVENTORY_ZONES = ['ALL', 'Pantry', 'Fridge', 'Freezer', 'Bread Box'];
    const RECIPE_CATEGORIES = ['ALL', 'Mainstays', 'Breakfast', 'Lunch', 'Dinner', 'Side', 'Snack', 'Baking & Dessert', 'Sauces & Basics'];

    // Live verified weekly sales & everyday value deals across Potomac 20854 stores
    const DEFAULT_WEEKLY_SALES = [
      // AMAZON GROCERY DELIVERY (Amazon Grocery / Fresh Prime Everyday & Weekly Wins)
      { id: 'ws-ag-pasta',  store: 'Amazon Fresh', item: 'pasta', aliases: ['spaghetti', 'penne', 'rotini', 'orzo'], salePrice: 0.99, regularPrice: 2.19, unit: 'box', validThru: 'Prime Deal', note: 'Amazon Grocery Pasta ($0.99/lb)', active: true },
      { id: 'ws-ag-marin',  store: 'Amazon Fresh', item: 'marinara sauce', aliases: ['pasta sauce', 'tomato sauce', 'pizza sauce'], salePrice: 1.99, regularPrice: 4.29, unit: 'jar', validThru: 'Prime Deal', note: 'Amazon Grocery Marinara 24oz', active: true },
      { id: 'ws-ag-beans',  store: 'Amazon Fresh', item: 'black beans', aliases: ['kidney beans', 'chickpeas', 'cannellini beans', 'pinto beans', 'canned tomatoes'], salePrice: 0.85, regularPrice: 1.49, unit: 'can', validThru: 'Prime Deal', note: 'Amazon Grocery Canned Beans & Tomatoes', active: true },
      { id: 'ws-ag-eggs',   store: 'Amazon Fresh', item: 'eggs', aliases: ['large eggs', 'brown eggs'], salePrice: 3.19, regularPrice: 4.99, unit: 'dozen', validThru: 'Prime Deal', note: 'Amazon Grocery Cage-Free Dozen', active: true },
      { id: 'ws-ag-butter', store: 'Amazon Fresh', item: 'butter', aliases: ['unsalted butter', 'salted butter'], salePrice: 3.29, regularPrice: 4.69, unit: 'lb', validThru: 'Prime Deal', note: 'Amazon Grocery Butter 16oz', active: true },
      { id: 'ws-ag-ched',   store: 'Amazon Fresh', item: 'shredded cheddar cheese', aliases: ['cheddar cheese', 'shredded cheese', 'shredded mozzarella', 'sliced cheddar or provolone cheese'], salePrice: 2.29, regularPrice: 4.74, unit: 'bag', validThru: 'Prime Deal', note: 'Amazon Grocery Shredded Cheese 8oz', active: true },
      { id: 'ws-ag-tort',   store: 'Amazon Fresh', item: 'flour tortillas', aliases: ['tortillas', 'corn tortillas'], salePrice: 2.19, regularPrice: 3.79, unit: 'pack', validThru: 'Prime Deal', note: 'Amazon Grocery Soft Tortillas', active: true },
      { id: 'ws-ag-avo',    store: 'Amazon Fresh', item: 'avocado', aliases: ['avocados', 'hass avocados'], salePrice: 1.15, regularPrice: 2.00, unit: 'each', validThru: 'Prime Deal', note: 'Amazon Grocery Hass Avocados w/ Prime', active: true },
      { id: 'ws-ag-oats',   store: 'Amazon Fresh', item: 'rolled oats', aliases: ['oatmeal', 'oats', 'old-fashioned oats'], salePrice: 2.69, regularPrice: 4.49, unit: 'canister', validThru: 'Prime Deal', note: 'Amazon Grocery Old Fashioned Oats 42oz', active: true },
      { id: 'ws-ag-hummus', store: 'Amazon Fresh', item: 'hummus', aliases: ['classic hummus'], salePrice: 2.79, regularPrice: 4.99, unit: 'tub', validThru: 'Prime Deal', note: 'Amazon Grocery / Fresh Hummus 10oz', active: true },

      // GIANT #106 WEEKLY AD (Fri Dec 4 - Thu Dec 10, 2026)
      { id: 'ws-g-berries', store: 'Giant', item: 'blueberries', aliases: ['raspberries', 'blackberries', 'berries', 'fresh berries'], salePrice: 1.99, regularPrice: 4.92, unit: 'pint', validThru: 'Dec 10', note: 'Giant Weekly Ad ($1.99/ea!)', active: true },
      { id: 'ws-g-beef',    store: 'Giant', item: 'ground beef', aliases: ['80% lean ground beef', 'lean ground beef'], salePrice: 3.99, regularPrice: 7.79, unit: 'lb', validThru: 'Dec 10', note: 'Giant Weekly Ad (80% Lean)', active: true },
      { id: 'ws-g-chkb',    store: 'Giant', item: 'boneless skinless chicken breasts', aliases: ['chicken breast', 'chicken breasts', 'chicken tenderloins'], salePrice: 3.99, regularPrice: 5.24, unit: 'lb', validThru: 'Dec 10', note: 'Giant Ad (Chicken Tenderloins)', active: true },
      { id: 'ws-g-chkt',    store: 'Giant', item: 'chicken thighs', aliases: ['chicken drumsticks', 'bone-in chicken'], salePrice: 0.99, regularPrice: 3.49, unit: 'lb', validThru: 'Dec 10', note: 'Giant Ad ($0.99/lb!)', active: true },
      { id: 'ws-g-pork',    store: 'Giant', item: 'pork tenderloin', aliases: ['boneless pork tenderloin'], salePrice: 3.99, regularPrice: 6.99, unit: 'lb', validThru: 'Dec 10', note: 'Giant Weekly Ad', active: true },
      { id: 'ws-g-shrimp',  store: 'Giant', item: 'shrimp', aliases: ['raw shrimp', 'jumbo shrimp'], salePrice: 6.99, regularPrice: 11.99, unit: 'lb', validThru: 'Dec 10', note: 'Giant Ad (Jumbo EZ Peel)', active: true },
      { id: 'ws-g-broc',    store: 'Giant', item: 'broccoli', aliases: ['broccoli florets', 'broccoli crowns'], salePrice: 1.99, regularPrice: 2.99, unit: 'lb', validThru: 'Dec 10', note: 'Giant Digital Coupon', active: true },
      { id: 'ws-g-cuc',     store: 'Giant', item: 'cucumbers', aliases: ['mini cucumbers', 'cucumber slices', 'cucumber'], salePrice: 2.49, regularPrice: 3.99, unit: 'bag', validThru: 'Dec 10', note: 'Giant Ad (Mini Cucumbers / Salad)', active: true },
      { id: 'ws-g-mand',    store: 'Giant', item: 'mandarins', aliases: ['clementines', 'clementine', 'cuties', 'oranges'], salePrice: 4.49, regularPrice: 5.99, unit: 'bag', validThru: 'Dec 10', note: "Nature's Promise Organic", active: true },
      { id: 'ws-g-tom',     store: 'Giant', item: 'tomatoes', aliases: ['hothouse tomatoes', 'roma tomatoes', 'diced tomatoes'], salePrice: 1.99, regularPrice: 3.29, unit: 'lb', validThru: 'Dec 10', note: 'Giant Ad (Hothouse)', active: true },
      { id: 'ws-g-onion',   store: 'Giant', item: 'yellow onion', aliases: ['yellow onions', 'sweet onion', 'carrots', 'baby carrots'], salePrice: 2.49, regularPrice: 3.49, unit: 'bag', validThru: 'Dec 10', note: 'Giant Onions / NP Org Carrots', active: true },
      { id: 'ws-g-butter',  store: 'Giant', item: 'butter', aliases: ['unsalted butter', 'salted butter'], salePrice: 2.99, regularPrice: 4.69, unit: 'lb', validThru: 'Dec 10', note: 'Giant Butter 16 oz', active: true },
      { id: 'ws-g-eggs',    store: 'Giant', item: 'eggs', aliases: ['large eggs', 'brown eggs'], salePrice: 3.99, regularPrice: 4.99, unit: 'dozen', validThru: 'Dec 10', note: "Eggland's Best Cage-Free", active: true },
      { id: 'ws-g-ched',    store: 'Giant', item: 'shredded cheddar cheese', aliases: ['cheddar cheese', 'shredded cheese', 'shredded mozzarella'], salePrice: 2.50, regularPrice: 4.74, unit: 'bag', validThru: 'Dec 10', note: 'Kraft Shredded 2/$5', active: true },
      { id: 'ws-g-mozz',    store: 'Giant', item: 'fresh mozzarella', aliases: ['mozzarella cheese', 'string cheese'], salePrice: 2.99, regularPrice: 4.99, unit: 'ea', validThru: 'Dec 10', note: 'BelGioioso Digital Coupon', active: true },
      { id: 'ws-g-yog',     store: 'Giant', item: 'greek yogurt', aliases: ['yogurt', 'yogurt pouch', 'yogurt tubes', 'chobani'], salePrice: 4.00, regularPrice: 5.49, unit: 'pack', validThru: 'Dec 10', note: 'Chobani Multipack 2/$8', active: true },
      { id: 'ws-g-broth',   store: 'Giant', item: 'chicken broth', aliases: ['vegetable broth', 'beef broth', 'broth'], salePrice: 1.50, regularPrice: 2.99, unit: 'carton', validThru: 'Dec 10', note: 'Giant Broth 2/$3', active: true },
      { id: 'ws-g-beans',   store: 'Giant', item: 'black beans', aliases: ['kidney beans', 'chickpeas', 'cannellini beans', 'pinto beans'], salePrice: 0.89, regularPrice: 1.49, unit: 'can', validThru: 'Dec 10', note: 'Giant Canned Beans', active: true },
      { id: 'ws-g-bread',   store: 'Giant', item: 'whole wheat bread', aliases: ['sandwich bread', 'sourdough bread', 'brioche buns', 'dinner rolls'], salePrice: 2.99, regularPrice: 4.49, unit: 'loaf', validThru: 'Dec 10', note: "Nature's Own / Artesano", active: true },
      { id: 'ws-g-hummus',  store: 'Giant', item: 'hummus', aliases: ['classic hummus'], salePrice: 4.99, regularPrice: 7.49, unit: 'tub', validThru: 'Dec 10', note: "Boar's Head Hummus", active: true },
      { id: 'ws-g-flour',   store: 'Giant', item: 'all-purpose flour', aliases: ['all purpose flour', 'chocolate chips', 'granulated sugar', 'white sugar'], salePrice: 1.49, regularPrice: 3.49, unit: 'bag', validThru: 'Dec 10', note: 'Giant Baking Buy-3 Deal', active: true },
      { id: 'ws-g-frtsnk',  store: 'Giant', item: 'fruit snacks', aliases: ['granola bars', 'nutri-grain'], salePrice: 2.49, regularPrice: 3.99, unit: 'box', validThru: 'Dec 10', note: 'Nutri-Grain $1.99 / Fruit Snacks $3', active: true },

      // WHOLE FOODS PRIME DEALS (Dec 2 - Dec 8, 2026)
      { id: 'ws-wf-raos',   store: 'Whole Foods', item: 'marinara sauce', aliases: ['pasta sauce', 'tomato sauce', 'pizza sauce'], salePrice: 5.99, regularPrice: 8.99, unit: 'jar', validThru: 'Dec 8', note: "Rao's 24oz w/ Prime (vs $6.99 Giant)", active: true },
      { id: 'ws-wf-avo',    store: 'Whole Foods', item: 'avocado', aliases: ['avocados', 'hass avocados'], salePrice: 1.25, regularPrice: 2.00, unit: 'each', validThru: 'Dec 8', note: 'Hass Avocados 4/$5 w/ Prime', active: true },
      { id: 'ws-wf-apple',  store: 'Whole Foods', item: 'apples', aliases: ['apple slices', 'cosmic crisp apples', 'organic apples'], salePrice: 2.69, regularPrice: 3.49, unit: 'lb', validThru: 'Dec 8', note: 'Organic Cosmic Crisp w/ Prime', active: true },
      { id: 'ws-wf-zucch',  store: 'Whole Foods', item: 'zucchini', aliases: ['organic zucchini'], salePrice: 2.49, regularPrice: 2.99, unit: 'lb', validThru: 'Dec 8', note: 'Organic Zucchini w/ Prime', active: true },
      { id: 'ws-wf-salmon', store: 'Whole Foods', item: 'salmon fillets', aliases: ['salmon', 'sockeye salmon'], salePrice: 15.99, regularPrice: 19.99, unit: 'lb', validThru: 'Dec 8', note: 'Wild Sockeye 20% off w/ Prime', active: true },
      { id: 'ws-wf-chksau', store: 'Whole Foods', item: 'chicken sausage', aliases: ['italian sausage', 'breakfast sausage', 'meatballs'], salePrice: 3.40, regularPrice: 6.79, unit: 'pack', validThru: 'Dec 8', note: 'WF Organic Sausage BOGO w/ Prime', active: true },
      { id: 'ws-wf-nug',    store: 'Whole Foods', item: 'chicken bites', aliases: ['chicken nuggets', 'breaded chicken', 'chicken strips'], salePrice: 7.00, regularPrice: 13.99, unit: 'bag', validThru: 'Dec 8', note: 'Just Bare Chicken BOGO w/ Prime', active: true },
      { id: 'ws-wf-pita',   store: 'Whole Foods', item: 'pita bread', aliases: ['pita', 'naan'], salePrice: 3.74, regularPrice: 4.99, unit: 'pack', validThru: 'Dec 8', note: 'Angel Bakeries Pita 25% off Prime', active: true },
      { id: 'ws-wf-maple',  store: 'Whole Foods', item: 'maple syrup', aliases: ['pure maple syrup'], salePrice: 8.95, regularPrice: 12.79, unit: 'bottle', validThru: 'Dec 8', note: 'Shady Maple 30% off w/ Prime', active: true },
      { id: 'ws-wf-pasta',  store: 'Whole Foods', item: 'pasta', aliases: ['spaghetti', 'penne', 'rotini'], salePrice: 2.65, regularPrice: 3.79, unit: 'box', validThru: 'Dec 8', note: "Rao's / Organic Pasta 25-30% off Prime", active: true },

      // COSTCO DELIVERY (Nov 16 - Dec 20, 2026 Instant Savings + Bulk Everyday Wins)
      { id: 'ws-c-granola', store: 'Costco', item: 'granola', aliases: ['purely elizabeth granola', "michele's granola"], salePrice: 4.80, regularPrice: 9.15, unit: 'bag', validThru: 'Dec 20', note: 'Costco Bulk (equiv 12oz, ~48% off Giant)', active: true },
      { id: 'ws-c-turkey',  store: 'Costco', item: 'ground turkey', aliases: ['organic ground turkey', 'lean ground turkey'], salePrice: 5.75, regularPrice: 9.24, unit: 'lb', validThru: 'Dec 20', note: 'Costco 4-lb Organic Pack (delivered)', active: true },
      { id: 'ws-c-pretzel', store: 'Costco', item: 'pretzels', aliases: ['pretzel crisps', 'crackers'], salePrice: 3.80, regularPrice: 7.60, unit: 'bag', validThru: 'Dec 20', note: 'Snack Factory 28oz 50% off Book!', active: true },
      { id: 'ws-c-strawb',  store: 'Costco', item: 'strawberries', aliases: ['organic strawberries'], salePrice: 3.49, regularPrice: 4.59, unit: 'lb', validThru: 'Dec 20', note: 'Costco 2-lb Pack (delivered)', active: true },
      { id: 'ws-c-goldf',   store: 'Costco', item: 'goldfish', aliases: ['goldfish crackers', 'pirate booty', 'cheez-it'], salePrice: 3.99, regularPrice: 6.89, unit: 'box', validThru: 'Dec 20', note: 'Costco Bulk Snack Packs', active: true },
      { id: 'ws-c-oil',     store: 'Costco', item: 'olive oil', aliases: ['extra virgin olive oil'], salePrice: 0.28, regularPrice: 0.48, unit: 'oz', validThru: 'Dec 20', note: 'Kirkland 2L EVOO (delivered)', active: true },
      { id: 'ws-c-pb',      store: 'Costco', item: 'peanut butter', aliases: ['creamy peanut butter', 'almond butter'], salePrice: 3.49, regularPrice: 5.99, unit: 'jar', validThru: 'Dec 20', note: 'Kirkland Organic 2-Pack', active: true },
      { id: 'ws-c-seltz',   store: 'Costco', item: 'seltzer', aliases: ['sparkling water', 'lemon seltzer', 'lacroix'], salePrice: 3.45, regularPrice: 4.49, unit: '12-pk', validThru: 'Dec 20', note: 'Kirkland 35-Pack (equiv 12-pk)', active: true },

      // TRADER JOE'S (Travilah / Rockville Everyday Value Wins)
      { id: 'ws-tj-pasta',  store: "Trader Joe's", item: 'pasta', aliases: ['spaghetti', 'penne', 'rotini', 'orzo'], salePrice: 0.99, regularPrice: 2.19, unit: 'bag', validThru: 'Everyday', note: "TJ's Italian Artisan Pasta ($0.99/lb)", active: true },
      { id: 'ws-tj-hummus', store: "Trader Joe's", item: 'hummus', aliases: ['classic hummus', 'roasted garlic hummus'], salePrice: 2.49, regularPrice: 4.49, unit: 'tub', validThru: 'Everyday', note: "TJ's Mediterranean Hummus", active: true },
      { id: 'ws-tj-tort',   store: "Trader Joe's", item: 'flour tortillas', aliases: ['tortillas', 'corn tortillas'], salePrice: 1.99, regularPrice: 3.79, unit: 'pack', validThru: 'Everyday', note: "TJ's Handmade Tortillas", active: true },
      { id: 'ws-tj-banan',  store: "Trader Joe's", item: 'bananas', aliases: ['banana'], salePrice: 0.23, regularPrice: 0.35, unit: 'each', validThru: 'Everyday', note: "TJ's 23¢/banana everyday", active: true },
      { id: 'ws-tj-marin',  store: "Trader Joe's", item: 'marinara sauce', aliases: ['pasta sauce', 'tomato basil marinara'], salePrice: 1.99, regularPrice: 4.29, unit: 'jar', validThru: 'Everyday', note: "TJ's Tomato Basil Marinara 24oz", active: true },
      { id: 'ws-tj-nuts',   store: "Trader Joe's", item: 'almonds', aliases: ['cashews', 'walnuts', 'mixed nuts', 'pecans'], salePrice: 4.99, regularPrice: 7.99, unit: 'bag', validThru: 'Everyday', note: "TJ's 16oz Raw/Roasted Nuts", active: true },
      { id: 'ws-tj-piz',    store: "Trader Joe's", item: 'fresh pizza dough', aliases: ['pizza dough', 'white pizza dough'], salePrice: 1.49, regularPrice: 2.25, unit: 'each', validThru: 'Everyday', note: "TJ's Fresh Pizza Dough ($1.49)", active: true },
      { id: 'ws-tj-parm',   store: "Trader Joe's", item: 'parmesan', aliases: ['grated parmesan cheese', 'parmesan cheese'], salePrice: 3.49, regularPrice: 4.99, unit: 'wedge', validThru: 'Everyday', note: "TJ's Shaved/Grated Parmigiano", active: true },

      // WEGMANS PICKUP (Rockville / Germantown In-Store Pickup Pricing & Family Packs)
      { id: 'ws-weg-chk',   store: 'Wegmans', item: 'boneless skinless chicken breasts', aliases: ['chicken breast', 'chicken breasts', 'chicken breasts or thighs'], salePrice: 2.49, regularPrice: 5.24, unit: 'lb', validThru: 'Everyday', note: 'Wegmans Pickup Family Pack ($2.49/lb)', active: true },
      { id: 'ws-weg-milk',  store: 'Wegmans', item: 'milk', aliases: ['whole milk', '2% milk'], salePrice: 3.29, regularPrice: 4.89, unit: 'gal', validThru: 'Everyday', note: 'Wegmans Pickup Gallon Milk Everyday Low', active: true },
      { id: 'ws-weg-sal',   store: 'Wegmans', item: 'mixed salad greens', aliases: ['baby spinach', 'spring mix', 'salad greens', 'spinach'], salePrice: 3.49, regularPrice: 5.49, unit: 'clamshell', validThru: 'Everyday', note: 'Wegmans Pickup Organic Greens Family Pack', active: true },
      { id: 'ws-weg-yog',   store: 'Wegmans', item: 'greek yogurt', aliases: ['plain greek yogurt', 'yogurt'], salePrice: 3.79, regularPrice: 5.49, unit: '32oz', validThru: 'Everyday', note: 'Wegmans Pickup 32oz Plain/Vanilla Greek', active: true },
      { id: 'ws-weg-bread', store: 'Wegmans', item: 'sandwich bread', aliases: ['whole wheat bread', 'sourdough bread', 'bread'], salePrice: 2.49, regularPrice: 4.49, unit: 'loaf', validThru: 'Everyday', note: 'Wegmans Pickup Bakery / 100% Whole Wheat', active: true },
      { id: 'ws-weg-broth', store: 'Wegmans', item: 'chicken broth', aliases: ['vegetable broth', 'beef broth', 'broth'], salePrice: 1.49, regularPrice: 2.99, unit: 'carton', validThru: 'Everyday', note: 'Wegmans Pickup Organic Broth 32oz', active: true },
      { id: 'ws-weg-rice',  store: 'Wegmans', item: 'rice', aliases: ['jasmine rice', 'white rice', 'brown rice'], salePrice: 2.49, regularPrice: 3.99, unit: 'bag', validThru: 'Everyday', note: 'Wegmans Pickup Jasmine / Long Grain 2lb', active: true },

      // HARRIS TEETER (Potomac / Darnestown VIC Weekly Ad & e-VIC Deals)
      { id: 'ws-ht-berr',   store: 'Harris Teeter', item: 'strawberries', aliases: ['blueberries', 'raspberries', 'blackberries', 'fresh berries'], salePrice: 2.50, regularPrice: 4.99, unit: 'pack', validThru: 'Weekly VIC', note: 'HT VIC Berries BOGO / 2 for $5', active: true },
      { id: 'ws-ht-chz',    store: 'Harris Teeter', item: 'shredded cheddar cheese', aliases: ['cheddar cheese', 'shredded mozzarella', 'sliced cheddar or provolone cheese'], salePrice: 2.00, regularPrice: 4.74, unit: 'bag', validThru: 'Weekly VIC', note: 'HT Cheese B2G3F / $2 VIC', active: true },
      { id: 'ws-ht-bacon',  store: 'Harris Teeter', item: 'bacon', aliases: ['thick-cut bacon'], salePrice: 3.99, regularPrice: 7.99, unit: 'pack', validThru: 'Weekly VIC', note: 'HT VIC BOGO Bacon 16oz', active: true },
      { id: 'ws-ht-beans',  store: 'Harris Teeter', item: 'black beans', aliases: ['chickpeas', 'kidney beans', 'pinto beans', 'canned tomatoes'], salePrice: 0.79, regularPrice: 1.49, unit: 'can', validThru: 'Weekly VIC', note: 'HT Brand Canned Beans $0.79 VIC', active: true },
      { id: 'ws-ht-cereal', store: 'Harris Teeter', item: 'rolled oats', aliases: ['oatmeal', 'oats', 'cereal'], salePrice: 2.49, regularPrice: 4.49, unit: 'canister', validThru: 'Weekly VIC', note: 'HT VIC Quaker / Cereal BOGO', active: true },
      { id: 'ws-ht-bagel',  store: 'Harris Teeter', item: 'bagels', aliases: ['plain bagels', 'mini bagels', 'english muffins'], salePrice: 2.49, regularPrice: 4.99, unit: 'pack', validThru: 'Weekly VIC', note: "HT VIC Thomas' Bagels BOGO", active: true }
    ];
