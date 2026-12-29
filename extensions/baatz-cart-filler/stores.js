/**
 * Shared store configuration & brand-aware product matcher for Baatz Cart Filler.
 * Supports the 4 primary Potomac 20854 stores:
 *   1. Amazon Grocery Delivery (id: "Amazon Fresh")
 *   2. Costco Delivery         (id: "Costco")
 *   3. Wegmans Pickup          (id: "Wegmans")
 *   4. Giant #106              (id: "Giant")
 */
(function (root) {
  const SUPPORTED_STORES = {
    'Amazon Fresh': {
      id: 'Amazon Fresh',
      label: 'Amazon Grocery Delivery',
      short: 'Amazon',
      mode: 'Delivery',
      color: '#0369a1',
      hostMatch: ['amazon.com'],
      searchUrl: q => `https://www.amazon.com/s?k=${encodeURIComponent(q)}&i=amazonfresh`,
      cartUrl: 'https://www.amazon.com/cart/localmarket?almBrandId=QW1hem9uIEZyZXNo',
      altCartUrl: 'https://www.amazon.com/gp/cart/view.html',
      loginHints: ['/ap/signin', 'Sign in to continue', 'Enter your email or mobile phone']
    },
    'Costco': {
      id: 'Costco',
      label: 'Costco Delivery',
      short: 'Costco',
      mode: 'Delivery',
      color: '#b91c1c',
      hostMatch: ['sameday.costco.com'],
      searchUrl: q => `https://sameday.costco.com/store/costco/s?k=${encodeURIComponent(q)}`,
      cartUrl: 'https://sameday.costco.com/store/costco/storefront',
      loginHints: ['/login', '?next=', 'Sign in via Costco.com', 'Sign in to Costco', 'Enter your Costco membership']
    },
    'Wegmans': {
      id: 'Wegmans',
      label: 'Wegmans Pickup',
      short: 'Wegmans',
      mode: 'Pickup',
      color: '#7c2d12',
      hostMatch: ['www.wegmans.com', 'shop.wegmans.com', 'wegmans.com'],
      searchUrl: q => `https://www.wegmans.com/shop/search?query=${encodeURIComponent(q)}`,
      cartUrl: 'https://www.wegmans.com/shop/cart',
      loginHints: ['/login', '/signin', 'Sign in to your Wegmans']
    },
    'Giant': {
      id: 'Giant',
      label: 'Giant #106',
      short: 'Giant',
      mode: 'If Needed',
      color: '#991b1b',
      hostMatch: ['giantfood.com'],
      searchUrl: q => `https://giantfood.com/product-search/${encodeURIComponent(q)}`,
      cartUrl: 'https://giantfood.com/cart',
      loginHints: ['/login', 'Sign in to Giant', 'Sign In to Your Account', 'Slide right to secure your access']
    }
  };

  const STORE_ORDER = ['Amazon Fresh', 'Costco', 'Wegmans', 'Giant'];

  const STOP_WORDS = new Set([
    'a', 'an', 'and', 'or', 'of', 'the', 'to', 'for', 'with', 'in', 'on', 'by', 'from',
    'fresh', 'organic', 'large', 'medium', 'small', 'extra', 'lean', 'raw', 'cooked',
    'chopped', 'diced', 'sliced', 'minced', 'shredded', 'grated', 'crushed', 'whole',
    'boneless', 'skinless', 'bone', 'plain', 'classic', 'unsalted', 'salted', 'low', 'fat',
    'lb', 'lbs', 'oz', 'cup', 'cups', 'tbsp', 'tsp', 'pack', 'bag', 'box', 'can', 'cans', 'jar', 'bottle',
    'packet', 'sticks', 'leaves', 'block', 'cubed', 'chilled', 'optional', 'frozen', 'canned', 'deli',
    'giant', '106', 'whole', 'foods', 'costco', 'wegmans', 'amazon', 'delivered', 'equiv', '365', 'style'
  ]);

  // Curated grocery-search rewrites for compound / descriptive catalog names
  const QUERY_REWRITES = [
    [/^chicken breasts? or thighs?$/i, 'chicken breast'],
    [/^bone-?in skinless chicken thighs?$/i, 'chicken thighs'],
    [/^lean ground beef/i, 'ground beef'],
    [/^boneless pork shoulder/i, 'pork shoulder'],
    [/^stewing beef/i, 'beef stew meat'],
    [/^cooked chopped ham$/i, 'diced ham'],
    [/^deli sliced turkey$/i, 'sliced turkey breast'],
    [/^deli sliced ham$/i, 'sliced deli ham'],
    [/^sliced salami$/i, 'salami'],
    [/^sliced pepperoni$/i, 'pepperoni'],
    [/^thick-?cut bacon$/i, 'thick cut bacon'],
    [/^dr\.?\s*praeger'?s.*veggie burger/i, 'veggie burger'],
    [/^amylu chicken meatballs$/i, 'chicken meatballs'],
    [/^sliced cheddar or provolone cheese$/i, 'sliced cheddar cheese'],
    [/^sharp cheddar cheese/i, 'sharp cheddar cheese'],
    [/^grated parmesan cheese$/i, 'grated parmesan'],
    [/^string cheese sticks$/i, 'string cheese'],
    [/^5-?cheese tortellini/i, 'cheese tortellini'],
    [/^sourdough pocket pita bread$/i, 'pita bread'],
    [/^pancake mix/i, 'pancake mix'],
    [/^canned pinto or black beans$/i, 'canned black beans'],
    [/^taco seasoning packet$/i, 'taco seasoning'],
    [/^chili sauce/i, 'chili sauce'],
    [/^red wine/i, 'red cooking wine'],
    [/^crispy rice cereal/i, 'rice krispies cereal'],
    [/^365 golden round crackers$/i, 'ritz crackers'],
    [/^kettle\s*\/\s*tortilla chips$/i, 'tortilla chips'],
    [/^madegood granola bar/i, 'madegood granola bars'],
    [/^goldfish colors pouches$/i, 'goldfish crackers'],
    [/^silver dollar pancakes/i, 'frozen mini pancakes'],
    [/^shredded green cabbage$/i, 'green cabbage'],
    [/^fresh basil leaves$/i, 'fresh basil'],
    [/^fresh berries$/i, 'strawberries'],
    [/^mixed salad greens$/i, 'spring mix salad'],
    [/^frozen berry blend$/i, 'frozen mixed berries'],
    [/^dried spices & seasonings$/i, 'italian seasoning'],
    [/^assorted sprinkles$/i, 'rainbow sprinkles'],
    [/^vegetable shortening/i, 'vegetable shortening'],
    [/^chocolate chips/i, 'semi sweet chocolate chips'],
    [/^granulated sugar$/i, 'white sugar'],
    [/^all-?purpose flour$/i, 'all purpose flour'],
    [/^tomato sauce/i, 'tomato sauce'],
    [/^crushed tomatoes/i, 'crushed tomatoes'],
    [/^tomato paste/i, 'tomato paste'],
    [/^canned tuna/i, 'canned tuna'],
    [/^pumpkin puree/i, 'canned pumpkin']
  ];

  // Guardrails against classic grocery search mismatches (e.g., "butter" -> "peanut butter")
  const NEGATIVE_GUARDS = [
    { whenQueryHas: /\bbutter\b/, unlessQueryHas: /\b(peanut|almond|cashew|sunflower|cookie|apple|buttermilk|lettuce|squash|butterscotch)\b/, rejectTitle: /\b(peanut butter|almond butter|cashew butter|sunflower butter|buttermilk|butterscotch|butter lettuce|butternut|cookie butter|apple butter)\b/i },
    { whenQueryHas: /\bmilk\b/, unlessQueryHas: /\b(chocolate|coconut|oat|almond|soy|condensed|evaporated|buttermilk|powdered)\b/, rejectTitle: /\b(milk chocolate|chocolate milk|coconut milk|oat milk|almond milk|soy milk|condensed milk|evaporated milk|buttermilk|milkshake)\b/i },
    { whenQueryHas: /\beggs?\b/, unlessQueryHas: /\b(eggplant|noodle|roll|nog|bite|muffin|sandwich|salad)\b/, rejectTitle: /\b(eggplant|egg noodle|egg roll|eggnog|egg bite|easter egg|chocolate egg|egg salad)\b/i },
    { whenQueryHas: /\bchicken\b/, unlessQueryHas: /\b(broth|stock|soup|noodle|bouillon|ramen|pot pie|salad|cat|dog|meatball|sausage)\b/, rejectTitle: /\b(broth|stock|bouillon|ramen|soup|cat food|dog food|pet)\b/i },
    { whenQueryHas: /\bgarlic\b/, unlessQueryHas: /\b(powder|salt|bread|knot|sauce|butter|hummus|herb|paste)\b/, rejectTitle: /\b(garlic bread|garlic knot|garlic powder|garlic salt|garlic sauce|garlic croutons)\b/i },
    { whenQueryHas: /\bonions?\b/, unlessQueryHas: /\b(powder|ring|dip|soup|green|scallion|french|crispy|fried)\b/, rejectTitle: /\b(onion rings?|onion powder|onion dip|french onion|crispy fried onion|scallions?|green onion)\b/i },
    { whenQueryHas: /\bbananas?\b/, unlessQueryHas: /\b(bread|chip|pudding|muffin|pepper|baby|pouch|smoothie)\b/, rejectTitle: /\b(banana bread|banana chips?|banana pudding|banana pepper|banana muffin|baby food)\b/i },
    { whenQueryHas: /\bapples?\b/, unlessQueryHas: /\b(sauce|juice|cider|vinegar|pie|butter|chips?|cinnamon)\b/, rejectTitle: /\b(applesauce|apple sauce|apple juice|apple cider|apple pie|apple chips?|apple butter)\b/i },
    { whenQueryHas: /\btomato(es)?\b/, unlessQueryHas: /\b(sauce|paste|soup|juice|ketchup|salsa|marinara|diced|crushed|canned)\b/, rejectTitle: /\b(tomato soup|tomato juice|tomato ketchup|tomato paste|pasta sauce|marinara)\b/i },
    { whenQueryHas: /\bbroccoli\b/, unlessQueryHas: /\b(soup|cheddar|cheese|slaw|rabe)\b/, rejectTitle: /\b(broccoli cheddar soup|broccoli cheese soup)\b/i },
    { whenQueryHas: /\bcheese\b/, unlessQueryHas: /\b(cracker|puff|mac|macaroni|pizza|dip|sauce|cake|cheesecake|tortellini)\b/, rejectTitle: /\b(cheesecake|mac and cheese|macaroni|cheese puffs?|cheez-it|crackers?)\b/i }
  ];

  function normalizeStoreId(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (!s) return 'Amazon Fresh';
    if (s.includes('amazon') || s.includes('fresh')) return 'Amazon Fresh';
    if (s.includes('costco')) return 'Costco';
    if (s.includes('wegman')) return 'Wegmans';
    if (s.includes('giant')) return 'Giant';
    return null;
  }

  function stemToken(tok) {
    let t = String(tok || '').toLowerCase();
    if (t.endsWith('ies') && t.length > 4) return t.slice(0, -3) + 'y';
    if (t.endsWith('oes') && t.length > 4) return t.slice(0, -2);
    if (t.endsWith('es') && t.length > 4 && /(ch|sh|x|s|z)es$/.test(t)) return t.slice(0, -2);
    if (t.endsWith('s') && t.length > 3 && !t.endsWith('ss')) return t.slice(0, -1);
    return t;
  }

  function tokenize(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length >= 2 && !STOP_WORDS.has(t));
  }

  function cleanSearchQuery(item, _brandHint, _storeId) {
    const raw = String(item || '').trim();
    if (!raw) return '';

    // 1. Check curated rewrite map first (handles compound / descriptive catalog entries cleanly)
    for (const [re, replacement] of QUERY_REWRITES) {
      if (re.test(raw)) return replacement;
    }

    // 2. Strip parenthetical notes like "(80/20)", "(15 oz)", "(fresh)", "(optional)"
    let q = raw
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\$[\d.,]+(\/[a-z0-9-]+)?/gi, ' ')
      // Strip store-exclusive private labels so they never break search on other stores
      .replace(/\b(365 organic|365 by whole foods|365|nature'?s promise|giant #?106|trader joe'?s|kirkland signature)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // 3. Resolve "A or B" / "A / B" alternatives -> keep primary clean term
    if (/\s+or\s+/i.test(q)) {
      q = q.split(/\s+or\s+/i)[0].trim();
    }
    if (/\s*\/\s*/.test(q)) {
      q = q.split(/\s*\/\s*/)[0].trim();
    }

    // 4. Trim noisy recipe-prep adjectives that hurt store search engines
    q = q
      .replace(/\b(bone-?in|skinless|boneless|cooked|chopped|minced|cubed|chilled|optional|packet|leaves|sticks)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // 5. Never prepend brandHint into the search URL (keeps results broad across all 4 stores;
    //    brandHint is applied as a scoring preference when ranking returned products).
    return (q || raw.replace(/\([^)]*\)/g, '').trim()).slice(0, 60);
  }

  function shortenSearchQuery(query) {
    const tokens = tokenize(query);
    if (tokens.length <= 1) return '';
    // Keep the last 2 core nouns (in English grocery phrases, head nouns come last: e.g. "red Thai curry paste" -> "curry paste")
    if (tokens.length >= 3) return tokens.slice(-2).join(' ');
    // For 2-word queries, try the last word only if meaningful (>= 4 chars)
    return tokens[tokens.length - 1].length >= 4 ? tokens[tokens.length - 1] : '';
  }

  function scoreProductCandidate(itemQuery, brandHint, candidate) {
    const title = String(candidate.title || '').trim();
    if (!title) return -999;
    const tLow = title.toLowerCase();
    const cleanQ = cleanSearchQuery(itemQuery);
    const qLow = cleanQ.toLowerCase();

    // Reject out of stock / unavailable
    if (/\b(out of stock|currently unavailable|temporarily unavailable|sold out|in-store only)\b/i.test(candidate.cardText || title)) {
      return -500;
    }

    // Apply negative mismatch guards against the cleaned query
    for (const g of NEGATIVE_GUARDS) {
      if (g.whenQueryHas.test(qLow) && !g.unlessQueryHas.test(qLow) && g.rejectTitle.test(tLow)) {
        return -100;
      }
    }

    const qTokens = tokenize(cleanQ);
    if (!qTokens.length) return 28;

    const titleWords = tLow.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
    const titleStems = new Set(titleWords.map(stemToken));

    let score = 0;
    let matchedCount = 0;
    for (const tok of qTokens) {
      const stem = stemToken(tok);
      const esc = stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${esc}`, 'i');
      if (titleStems.has(stem) || re.test(tLow)) {
        matchedCount++;
        score += 24;
      }
    }

    if (matchedCount === 0) return -80;
    const coverage = matchedCount / qTokens.length;
    score += Math.round(coverage * 30);

    // Exact phrase bonus
    const corePhrase = qTokens.join(' ');
    if (corePhrase.length >= 4 && tLow.includes(corePhrase)) score += 16;

    // Brand hint bonus (used ONLY for ranking, never for restricting search!)
    if (brandHint) {
      const brandTokens = tokenize(brandHint).filter(t => t.length >= 3);
      let brandHits = 0;
      for (const bt of brandTokens) {
        if (tLow.includes(bt)) brandHits++;
      }
      if (brandHits > 0) score += Math.min(18, brandHits * 9);
    }

    // Prefer organic if explicitly requested in raw item name
    if (/\borganic\b/i.test(String(itemQuery || '')) && /\borganic\b/i.test(tLow)) score += 10;

    // Trust top organic (non-sponsored) search rank when at least one core noun matched
    if (candidate.isSponsored) {
      score -= 16;
    } else {
      const idx = candidate.index || 0;
      if (idx === 0) score += 10;
      else if (idx === 1) score += 6;
      else if (idx === 2) score += 3;
      else score -= Math.min(10, (idx - 2) * 1.2);
    }

    return score;
  }

  root.BAATZ_STORES = {
    SUPPORTED_STORES,
    STORE_ORDER,
    normalizeStoreId,
    cleanSearchQuery,
    shortenSearchQuery,
    scoreProductCandidate
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
