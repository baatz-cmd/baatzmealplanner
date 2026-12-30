    // Cold School Lunch Ideas (calibrated to Giant #106 Boar's Head + Pepperidge Farm 15-Grain + Whole Foods 365)
    const DEFAULT_SCHOOL_LUNCH_IDEAS = [
      {
        name: 'Turkey & Cheese Sandwich',
        cost: 2.83,
        nutrition: { calories: 400, protein: 29, carbs: 40, fat: 15, fiber: 6 },
        ingredients: [
          { qty: 2, unit: 'oz', item: 'deli sliced turkey', aisle: 'Meat & Protein' },
          { qty: 1, unit: 'slices', item: 'sliced cheddar or provolone cheese', aisle: 'Dairy & Eggs' },
          { qty: 2, unit: 'slices', item: 'sandwich bread', aisle: 'Bakery & Bread' }
        ]
      },
      {
        name: 'Salami & Cheese Sandwich',
        cost: 2.42,
        nutrition: { calories: 495, protein: 26, carbs: 40, fat: 27, fiber: 6 },
        ingredients: [
          { qty: 1.5, unit: 'oz', item: 'sliced salami', aisle: 'Meat & Protein' },
          { qty: 1, unit: 'slices', item: 'sliced cheddar or provolone cheese', aisle: 'Dairy & Eggs' },
          { qty: 2, unit: 'slices', item: 'sandwich bread', aisle: 'Bakery & Bread' }
        ]
      },
      {
        name: 'Salami, Cheese & Pretzel Bento',
        cost: 2.65,
        nutrition: { calories: 455, protein: 22, carbs: 28, fat: 28, fiber: 1 },
        ingredients: [
          { qty: 1.5, unit: 'oz', item: 'sliced salami', aisle: 'Meat & Protein' },
          { qty: 2, unit: 'oz', item: 'cheddar cheese cubes', aisle: 'Dairy & Eggs' },
          { qty: 1, unit: 'serving', item: 'pretzels', aisle: 'Kids & Household' }
        ]
      },
      {
        name: 'Turkey & Avocado Roll-Up',
        cost: 2.80,
        nutrition: { calories: 335, protein: 18, carbs: 29, fat: 16, fiber: 4 },
        ingredients: [
          { qty: 2, unit: 'oz', item: 'deli sliced turkey', aisle: 'Meat & Protein' },
          { qty: 1, unit: 'each', item: 'flour tortillas', aisle: 'Bakery & Bread' },
          { qty: 0.25, unit: 'each', item: 'avocado', aisle: 'Produce' },
          { qty: 1, unit: 'tbsp', item: 'cream cheese', aisle: 'Dairy & Eggs' }
        ]
      },
      {
        name: 'Hummus & Pretzel Dipper Box',
        cost: 1.90,
        nutrition: { calories: 295, protein: 15, carbs: 34, fat: 13, fiber: 5 },
        ingredients: [
          { qty: 0.25, unit: 'cup', item: 'hummus', aisle: 'Dairy & Eggs' },
          { qty: 1, unit: 'each', item: 'string cheese sticks', aisle: 'Dairy & Eggs' },
          { qty: 1, unit: 'serving', item: 'pretzels', aisle: 'Kids & Household' }
        ]
      },
      {
        name: 'SunButter / PB & Jelly Sandwich',
        cost: 1.25,
        nutrition: { calories: 410, protein: 15, carbs: 56, fat: 16, fiber: 8 },
        ingredients: [
          { qty: 2, unit: 'slices', item: 'sandwich bread', aisle: 'Bakery & Bread' },
          { qty: 1.5, unit: 'tbsp', item: 'SunButter or peanut butter', aisle: 'Pantry & Dry Goods' },
          { qty: 1, unit: 'tbsp', item: 'strawberry jam', aisle: 'Pantry & Dry Goods' }
        ]
      },
      {
        name: 'Cold Pesto Pasta & Mozzarella',
        cost: 2.25,
        nutrition: { calories: 395, protein: 18, carbs: 43, fat: 18, fiber: 3 },
        ingredients: [
          { qty: 2, unit: 'oz', item: 'bow-tie or rotini pasta', aisle: 'Pantry & Dry Goods' },
          { qty: 1.5, unit: 'tbsp', item: 'basil pesto', aisle: 'Pantry & Dry Goods' },
          { qty: 2, unit: 'oz', item: 'mozzarella pearls', aisle: 'Dairy & Eggs' }
        ]
      },
      {
        name: 'Mini Bagel & Cream Cheese',
        cost: 1.25,
        nutrition: { calories: 345, protein: 11, carbs: 54, fat: 9, fiber: 2 },
        ingredients: [
          { qty: 1, unit: 'each', item: 'mini bagels', aisle: 'Bakery & Bread' },
          { qty: 1.5, unit: 'tbsp', item: 'cream cheese', aisle: 'Dairy & Eggs' }
        ]
      },
      {
        name: 'Ham & Cheese Pinwheels',
        cost: 2.45,
        nutrition: { calories: 320, protein: 21, carbs: 27, fat: 15, fiber: 1 },
        ingredients: [
          { qty: 2, unit: 'oz', item: 'deli sliced ham', aisle: 'Meat & Protein' },
          { qty: 1, unit: 'slices', item: 'sliced cheddar or provolone cheese', aisle: 'Dairy & Eggs' },
          { qty: 1, unit: 'each', item: 'flour tortillas', aisle: 'Bakery & Bread' }
        ]
      },
      { name: 'Buy School Lunch', cost: 0, nutrition: { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }, ingredients: [] },
      { name: 'No School / Home', cost: 0, nutrition: { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }, ingredients: [] }
    ];

    const SCHOOL_FRUIT_PRESETS = [
      'Strawberries', 'Blueberries', 'Raspberries', 'Blackberries',
      'Grapes', 'Apple', 'Orange', 'Banana', 'Avocado slices'
    ];
    const SCHOOL_CRUNCH_PRESETS = [
      'Pretzels', 'Goldfish pouches', 'Chips', 'SkinnyPop', 'Hummus & pretzels',
      '365 Crackers', 'Granola bites', 'MadeGood bar', 'Cheese stick', 'Cucumber slices', 'Baby carrots'
    ];
    const SCHOOL_EXTRA_PRESETS = [
      "Welch's fruit snacks", 'Yogurt tube', 'Avocado', 'Hummus cup', 'Raisins', 'Mini cookie', 'No crusts'
    ];

    const SCHOOL_SIDE_METRICS = {
      'strawberries':         { cost: 0.76, cal: 35,  pro: 1, carb: 8,  fat: 0,  fib: 2 },
      'blueberries':          { cost: 0.98, cal: 45,  pro: 1, carb: 11, fat: 0,  fib: 2 },
      'raspberries':          { cost: 1.05, cal: 35,  pro: 1, carb: 8,  fat: 0,  fib: 4 },
      'blackberries':         { cost: 0.99, cal: 35,  pro: 1, carb: 8,  fat: 0,  fib: 4 },
      'grapes':               { cost: 0.65, cal: 60,  pro: 1, carb: 16, fat: 0,  fib: 1 },
      'apples':               { cost: 0.90, cal: 80,  pro: 0, carb: 21, fat: 0,  fib: 4 },
      'oranges':              { cost: 0.95, cal: 65,  pro: 1, carb: 16, fat: 0,  fib: 3 },
      'bananas':              { cost: 0.25, cal: 95,  pro: 1, carb: 24, fat: 0,  fib: 3 },
      'avocados':             { cost: 0.72, cal: 120, pro: 2, carb: 6,  fat: 11, fib: 5 },
      'pretzels':             { cost: 0.42, cal: 110, pro: 3, carb: 23, fat: 1,  fib: 1 },
      'goldfish pouches':     { cost: 0.77, cal: 130, pro: 3, carb: 18, fat: 5,  fib: 1 },
      'goldfish':             { cost: 0.77, cal: 130, pro: 3, carb: 18, fat: 5,  fib: 1 },
      'chips':                { cost: 0.55, cal: 150, pro: 2, carb: 16, fat: 9,  fib: 1 },
      'skinnypop':            { cost: 0.55, cal: 150, pro: 2, carb: 15, fat: 10, fib: 3 },
      'hummus & pretzels':    { cost: 0.95, cal: 180, pro: 6, carb: 28, fat: 5,  fib: 3 },
      '365 crackers':         { cost: 0.45, cal: 130, pro: 2, carb: 19, fat: 5,  fib: 1 },
      'crackers':             { cost: 0.45, cal: 130, pro: 2, carb: 19, fat: 5,  fib: 1 },
      'granola bites':        { cost: 0.48, cal: 145, pro: 4, carb: 17, fat: 7,  fib: 2 },
      'madegood bar':         { cost: 0.85, cal: 100, pro: 2, carb: 17, fat: 3,  fib: 2 },
      'cheese stick':         { cost: 0.55, cal: 80,  pro: 7, carb: 1,  fat: 6,  fib: 0 },
      'cucumber slices':      { cost: 0.35, cal: 15,  pro: 1, carb: 3,  fat: 0,  fib: 1 },
      'baby carrots':         { cost: 0.35, cal: 35,  pro: 1, carb: 8,  fat: 0,  fib: 2 },
      "welch's fruit snacks": { cost: 0.38, cal: 70,  pro: 1, carb: 17, fat: 0,  fib: 0 },
      'yogurt tube':          { cost: 0.65, cal: 50,  pro: 2, carb: 9,  fat: 1,  fib: 0 },
      'hummus':               { cost: 0.85, cal: 100, pro: 4, carb: 9,  fat: 6,  fib: 2 },
      'mini cookie':          { cost: 0.35, cal: 90,  pro: 1, carb: 12, fat: 4,  fib: 0 },
      'raisins':              { cost: 0.35, cal: 90,  pro: 1, carb: 24, fat: 0,  fib: 1 }
    };

    // Calibrated to actual Giant Store #106 (Potomac 20854) & Whole Foods 365 prices
    const DEFAULT_KIDS_STAPLES = [
      { id: 'ks-bananas',      name: 'Bananas',              aisle: 'Produce',          store: 'Giant',       estCost: 1.79, defaultOn: true },
      { id: 'ks-apples',       name: 'Apples',               aisle: 'Produce',          store: 'Giant',       estCost: 4.50, defaultOn: true },
      { id: 'ks-oranges',      name: 'Oranges',              aisle: 'Produce',          store: 'Giant',       estCost: 4.99, defaultOn: true },
      { id: 'ks-grapes',       name: 'Grapes',               aisle: 'Produce',          store: 'Giant',       estCost: 4.99, defaultOn: true },
      { id: 'ks-blueberries',  name: 'Blueberries',          aisle: 'Produce',          store: 'Giant',       estCost: 4.92, defaultOn: true },
      { id: 'ks-strawberries', name: 'Strawberries',         aisle: 'Produce',          store: 'Giant',       estCost: 4.59, defaultOn: true },
      { id: 'ks-raspberries',  name: 'Raspberries',          aisle: 'Produce',          store: 'Giant',       estCost: 4.27, defaultOn: true },
      { id: 'ks-blackberries', name: 'Blackberries',         aisle: 'Produce',          store: 'Giant',       estCost: 3.99, defaultOn: true },
      { id: 'ks-avocados',     name: 'Avocados',             aisle: 'Produce',          store: 'Giant',       estCost: 5.64, defaultOn: true },
      { id: 'ks-broccoli',     name: 'Broccoli Florets',     aisle: 'Produce',          store: 'Giant',       estCost: 2.99, defaultOn: true },
      { id: 'ks-green-beans',  name: 'Green Beans',          aisle: 'Produce',          store: 'Giant',       estCost: 3.24, defaultOn: false },
      { id: 'ks-hummus',       name: '365 Organic Hummus',   aisle: 'Dairy & Eggs',     store: 'Whole Foods', estCost: 4.49, defaultOn: true },
      { id: 'ks-pretzels',     name: "Snyder's Pretzels",    aisle: 'Kids & Household', store: 'Giant',       estCost: 3.99, defaultOn: true },
      { id: 'ks-goldfish',     name: 'Goldfish Pouches',     aisle: 'Kids & Household', store: 'Giant',       estCost: 6.89, defaultOn: false },
      { id: 'ks-welchs',       name: "Welch's Fruit Snacks", aisle: 'Kids & Household', store: 'Giant',       estCost: 3.00, defaultOn: false },
      { id: 'ks-madegood',     name: 'MadeGood Bars',        aisle: 'Kids & Household', store: 'Whole Foods', estCost: 4.99, defaultOn: false },
      { id: 'ks-chips',        name: 'Kettle / Tortilla Chips', aisle: 'Kids & Household', store: 'Giant',    estCost: 4.99, defaultOn: true }
    ];

    // Quick-pick individual foods & sides for multi-spot meal slots (Main + up to 3 Sides/Items)
    const QUICK_SIDE_FOODS = [
      // Dinner Starches & Grains
      { name: 'Rice-A-Roni',        item: 'Rice-A-Roni',             qty: 1, unit: 'box',     aisle: 'Pantry & Dry Goods', cost: 0.65, cal: 210, pro: 5, carb: 42, fat: 3,  fib: 1, group: 'Starches & Grains' },
      { name: 'Jasmine rice',       item: 'jasmine rice',            qty: 1, unit: 'bag',     aisle: 'Pantry & Dry Goods', cost: 0.35, cal: 190, pro: 4, carb: 42, fat: 0,  fib: 1, group: 'Starches & Grains' },
      { name: 'White / brown rice', item: 'white rice',              qty: 1, unit: 'bag',     aisle: 'Pantry & Dry Goods', cost: 0.35, cal: 190, pro: 4, carb: 42, fat: 0,  fib: 2, group: 'Starches & Grains' },
      { name: 'Mashed potatoes',    item: 'russet potatoes',         qty: 1, unit: 'bag',     aisle: 'Produce',            cost: 0.65, cal: 210, pro: 4, carb: 32, fat: 8,  fib: 3, group: 'Starches & Grains' },
      { name: 'Roasted potatoes',   item: 'baby potatoes',           qty: 1, unit: 'bag',     aisle: 'Produce',            cost: 0.85, cal: 180, pro: 4, carb: 34, fat: 4,  fib: 3, group: 'Starches & Grains' },
      { name: 'Baked potatoes',     item: 'russet potatoes',         qty: 1, unit: 'each',    aisle: 'Produce',            cost: 0.65, cal: 220, pro: 5, carb: 48, fat: 1,  fib: 4, group: 'Starches & Grains' },
      { name: 'Sweet potatoes',     item: 'sweet potatoes',          qty: 1, unit: 'each',    aisle: 'Produce',            cost: 0.85, cal: 160, pro: 3, carb: 37, fat: 0,  fib: 5, group: 'Starches & Grains' },
      { name: 'Mac & cheese',       item: 'macaroni and cheese',     qty: 1, unit: 'box',     aisle: 'Pantry & Dry Goods', cost: 0.75, cal: 290, pro: 10, carb: 44, fat: 9, fib: 2, group: 'Starches & Grains' },
      { name: 'Buttered noodles',   item: 'egg noodles',             qty: 1, unit: 'bag',     aisle: 'Pantry & Dry Goods', cost: 0.55, cal: 220, pro: 7, carb: 38, fat: 5,  fib: 2, group: 'Starches & Grains' },
      { name: 'Orzo',               item: 'orzo pasta',              qty: 1, unit: 'box',     aisle: 'Pantry & Dry Goods', cost: 0.55, cal: 200, pro: 7, carb: 40, fat: 1,  fib: 2, group: 'Starches & Grains' },
      { name: 'Couscous',           item: 'couscous',                qty: 1, unit: 'box',     aisle: 'Pantry & Dry Goods', cost: 0.65, cal: 180, pro: 6, carb: 36, fat: 1,  fib: 2, group: 'Starches & Grains' },
      { name: 'Quinoa',             item: 'quinoa',                  qty: 1, unit: 'bag',     aisle: 'Pantry & Dry Goods', cost: 0.75, cal: 190, pro: 7, carb: 34, fat: 3,  fib: 4, group: 'Starches & Grains' },
      { name: 'Stuffing mix',       item: 'Stove Top stuffing mix',  qty: 1, unit: 'box',     aisle: 'Pantry & Dry Goods', cost: 0.75, cal: 180, pro: 4, carb: 30, fat: 5,  fib: 1, group: 'Starches & Grains' },
      { name: 'Cornbread',          item: 'cornbread mix',           qty: 1, unit: 'box',     aisle: 'Baking & Spices',    cost: 0.55, cal: 190, pro: 4, carb: 32, fat: 5,  fib: 2, group: 'Starches & Grains' },
      { name: 'French fries / tots', item: 'frozen french fries',    qty: 1, unit: 'bag',     aisle: 'Frozen',             cost: 0.85, cal: 220, pro: 3, carb: 30, fat: 10, fib: 3, group: 'Starches & Grains' },
      // Dinner Vegetables & Salads
      { name: 'Broccoli',           item: 'broccoli',                qty: 1, unit: 'bag',     aisle: 'Produce',            cost: 0.75, cal: 45,  pro: 3, carb: 8,  fat: 0,  fib: 3, group: 'Veggies & Salad' },
      { name: 'Green beans',        item: 'green beans',             qty: 1, unit: 'bag',     aisle: 'Produce',            cost: 0.80, cal: 40,  pro: 2, carb: 8,  fat: 0,  fib: 3, group: 'Veggies & Salad' },
      { name: 'Asparagus',          item: 'asparagus',               qty: 1, unit: 'bunch',   aisle: 'Produce',            cost: 1.05, cal: 35,  pro: 3, carb: 6,  fat: 0,  fib: 3, group: 'Veggies & Salad' },
      { name: 'Brussels sprouts',   item: 'brussels sprouts',        qty: 1, unit: 'bag',     aisle: 'Produce',            cost: 0.95, cal: 55,  pro: 4, carb: 10, fat: 0,  fib: 4, group: 'Veggies & Salad' },
      { name: 'Roasted carrots',    item: 'carrots',                 qty: 1, unit: 'bag',     aisle: 'Produce',            cost: 0.55, cal: 50,  pro: 1, carb: 11, fat: 1,  fib: 3, group: 'Veggies & Salad' },
      { name: 'Sweet corn',         item: 'frozen sweet corn',       qty: 1, unit: 'bag',     aisle: 'Frozen',             cost: 0.55, cal: 95,  pro: 3, carb: 21, fat: 1,  fib: 3, group: 'Veggies & Salad' },
      { name: 'Frozen peas',        item: 'frozen peas',             qty: 1, unit: 'bag',     aisle: 'Frozen',             cost: 0.55, cal: 65,  pro: 4, carb: 11, fat: 0,  fib: 4, group: 'Veggies & Salad' },
      { name: 'Zucchini / squash',  item: 'zucchini',                qty: 2, unit: 'each',    aisle: 'Produce',            cost: 0.70, cal: 30,  pro: 2, carb: 6,  fat: 0,  fib: 2, group: 'Veggies & Salad' },
      { name: 'Cauliflower',        item: 'cauliflower',             qty: 1, unit: 'head',    aisle: 'Produce',            cost: 0.90, cal: 35,  pro: 3, carb: 7,  fat: 0,  fib: 3, group: 'Veggies & Salad' },
      { name: 'Sauteed spinach',    item: 'baby spinach',            qty: 1, unit: 'bag',     aisle: 'Produce',            cost: 0.85, cal: 30,  pro: 3, carb: 4,  fat: 1,  fib: 2, group: 'Veggies & Salad' },
      { name: 'Side salad',         item: 'mixed salad greens',      qty: 1, unit: 'bag',     aisle: 'Produce',            cost: 0.95, cal: 45,  pro: 2, carb: 5,  fat: 2,  fib: 2, group: 'Veggies & Salad' },
      { name: 'Caesar salad kit',   item: 'caesar salad kit',        qty: 1, unit: 'bag',     aisle: 'Produce',            cost: 1.10, cal: 150, pro: 4, carb: 10, fat: 11, fib: 2, group: 'Veggies & Salad' },
      { name: 'Baby carrots',       item: 'carrots',                 qty: 1, unit: 'bag',     aisle: 'Produce',            cost: 0.50, cal: 35,  pro: 1, carb: 8,  fat: 0,  fib: 2, group: 'Veggies & Salad' },
      { name: 'Cucumber slices',    item: 'cucumber',                qty: 1, unit: 'each',    aisle: 'Produce',            cost: 0.45, cal: 15,  pro: 1, carb: 3,  fat: 0,  fib: 1, group: 'Veggies & Salad' },
      { name: 'Cherry tomatoes',    item: 'cherry tomatoes',         qty: 1, unit: 'pint',    aisle: 'Produce',            cost: 0.90, cal: 30,  pro: 1, carb: 6,  fat: 0,  fib: 2, group: 'Veggies & Salad' },
      { name: 'Avocado slices',     item: 'avocado',                 qty: 1, unit: 'each',    aisle: 'Produce',            cost: 0.85, cal: 120, pro: 2, carb: 6,  fat: 11, fib: 5, group: 'Veggies & Salad' },
      // Classic Sandwich & Lunch Sides
      { name: 'Potato chips',       item: 'kettle / tortilla chips', qty: 1, unit: 'bag',     aisle: 'Kids & Household',   cost: 0.75, cal: 150, pro: 2, carb: 16, fat: 9,  fib: 1, group: 'Sandwich & Crunch' },
      { name: 'Coleslaw',           item: 'coleslaw',                qty: 1, unit: 'tub',     aisle: 'Produce',            cost: 0.95, cal: 140, pro: 1, carb: 12, fat: 10, fib: 2, group: 'Sandwich & Crunch' },
      { name: 'Potato salad',       item: 'potato salad',            qty: 1, unit: 'tub',     aisle: 'Produce',            cost: 1.10, cal: 190, pro: 3, carb: 20, fat: 11, fib: 2, group: 'Sandwich & Crunch' },
      { name: 'Pickles',            item: 'dill pickles',            qty: 1, unit: 'jar',     aisle: 'Pantry & Dry Goods', cost: 0.45, cal: 15,  pro: 0, carb: 3,  fat: 0,  fib: 1, group: 'Sandwich & Crunch' },
      { name: 'Pretzels',           item: 'pretzels',                qty: 1, unit: 'bag',     aisle: 'Kids & Household',   cost: 0.55, cal: 110, pro: 3, carb: 23, fat: 1,  fib: 1, group: 'Sandwich & Crunch' },
      { name: 'Tomato soup',        item: 'tomato soup',             qty: 1, unit: 'can',     aisle: 'Pantry & Dry Goods', cost: 0.85, cal: 140, pro: 3, carb: 24, fat: 4,  fib: 2, group: 'Sandwich & Crunch' },
      { name: 'Tortilla chips & salsa', item: 'kettle / tortilla chips', qty: 1, unit: 'bag', aisle: 'Kids & Household',   cost: 0.95, cal: 165, pro: 2, carb: 22, fat: 8,  fib: 2, group: 'Sandwich & Crunch' },
      // Fresh Fruit
      { name: 'Strawberries',       item: 'strawberries',            qty: 1, unit: 'serving', aisle: 'Produce',            cost: 0.90, cal: 50,  pro: 1, carb: 12, fat: 0,  fib: 3, group: 'Fruit' },
      { name: 'Grapes',             item: 'grapes',                  qty: 1, unit: 'serving', aisle: 'Produce',            cost: 0.85, cal: 70,  pro: 1, carb: 18, fat: 0,  fib: 1, group: 'Fruit' },
      { name: 'Apple slices',       item: 'apples',                  qty: 1, unit: 'serving', aisle: 'Produce',            cost: 0.85, cal: 80,  pro: 0, carb: 21, fat: 0,  fib: 4, group: 'Fruit' },
      { name: 'Blueberries',        item: 'blueberries',             qty: 1, unit: 'serving', aisle: 'Produce',            cost: 0.95, cal: 60,  pro: 1, carb: 14, fat: 0,  fib: 2, group: 'Fruit' },
      { name: 'Bananas',            item: 'bananas',                 qty: 1, unit: 'each',    aisle: 'Produce',            cost: 0.25, cal: 95,  pro: 1, carb: 24, fat: 0,  fib: 3, group: 'Fruit' },
      { name: 'Orange slices',      item: 'oranges',                 qty: 1, unit: 'serving', aisle: 'Produce',            cost: 0.90, cal: 65,  pro: 1, carb: 16, fat: 0,  fib: 3, group: 'Fruit' },
      { name: 'Fresh berries',      item: 'fresh berries',           qty: 1, unit: 'serving', aisle: 'Produce',            cost: 1.05, cal: 55,  pro: 1, carb: 13, fat: 0,  fib: 3, group: 'Fruit' },
      { name: 'Watermelon',         item: 'watermelon',              qty: 1, unit: 'pkg',     aisle: 'Produce',            cost: 1.15, cal: 50,  pro: 1, carb: 12, fat: 0,  fib: 1, group: 'Fruit' },
      { name: 'Applesauce',         item: 'applesauce',              qty: 1, unit: 'jar',     aisle: 'Pantry & Dry Goods', cost: 0.55, cal: 70,  pro: 0, carb: 18, fat: 0,  fib: 1, group: 'Fruit' },
      // Breads, Dairy & Extras
      { name: 'Garlic bread',       item: 'garlic bread',            qty: 1, unit: 'loaf',    aisle: 'Bakery & Bread',     cost: 0.95, cal: 160, pro: 4, carb: 22, fat: 6,  fib: 1, group: 'Breads & Extras' },
      { name: 'Dinner rolls',       item: 'dinner rolls',            qty: 1, unit: 'pack',    aisle: 'Bakery & Bread',     cost: 0.75, cal: 120, pro: 4, carb: 22, fat: 2,  fib: 1, group: 'Breads & Extras' },
      { name: 'Naan / pita bread',  item: 'sourdough pocket pita bread', qty: 1, unit: 'pack', aisle: 'Bakery & Bread',    cost: 0.95, cal: 170, pro: 5, carb: 32, fat: 2,  fib: 2, group: 'Breads & Extras' },
      { name: 'Hummus & pretzels',  item: 'hummus & pretzels',       qty: 1, unit: 'serving', aisle: 'Dairy & Eggs',       cost: 0.95, cal: 180, pro: 6, carb: 28, fat: 5,  fib: 3, group: 'Breads & Extras' },
      { name: 'Greek yogurt',       item: 'Greek yogurt',            qty: 1, unit: 'serving', aisle: 'Dairy & Eggs',       cost: 1.15, cal: 130, pro: 16, carb: 7, fat: 3,  fib: 0, group: 'Breads & Extras' },
      { name: 'String cheese',      item: 'string cheese sticks',    qty: 1, unit: 'each',    aisle: 'Dairy & Eggs',       cost: 0.55, cal: 80,  pro: 7, carb: 1,  fat: 6,  fib: 0, group: 'Breads & Extras' },
      { name: 'SkinnyPop popcorn',  item: 'SkinnyPop popcorn',       qty: 1, unit: 'bag',     aisle: 'Kids & Household',   cost: 0.65, cal: 140, pro: 2, carb: 15, fat: 9,  fib: 3, group: 'Breads & Extras' },
      { name: 'Goldfish crackers',  item: 'Goldfish Colors pouches', qty: 1, unit: 'serving', aisle: 'Kids & Household',   cost: 0.70, cal: 130, pro: 3, carb: 18, fat: 5,  fib: 1, group: 'Breads & Extras' }
    ];
    const QUICK_SIDE_MAP = new Map(QUICK_SIDE_FOODS.map(f => [f.name.toLowerCase(), f]));

