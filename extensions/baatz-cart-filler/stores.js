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
    'boneless', 'skinless', 'plain', 'classic', 'unsalted', 'salted', 'low', 'fat',
    'lb', 'lbs', 'oz', 'cup', 'cups', 'tbsp', 'tsp', 'pack', 'bag', 'box', 'can', 'jar', 'bottle',
    'giant', '106', 'whole', 'foods', 'costco', 'wegmans', 'amazon', 'delivered', 'equiv'
  ]);

  // Guardrails against classic grocery search mismatches (e.g., "butter" -> "peanut butter")
  const NEGATIVE_GUARDS = [
    { whenQueryHas: /\bbutter\b/, unlessQueryHas: /\b(peanut|almond|cashew|sunflower|cookie|apple|buttermilk|lettuce|squash|butterscotch)\b/, rejectTitle: /\b(peanut butter|almond butter|cashew butter|sunflower butter|buttermilk|butterscotch|butter lettuce|butternut|cookie butter|apple butter)\b/i },
    { whenQueryHas: /\bmilk\b/, unlessQueryHas: /\b(chocolate|coconut|oat|almond|soy|condensed|evaporated|buttermilk|powdered)\b/, rejectTitle: /\b(milk chocolate|chocolate milk|coconut milk|oat milk|almond milk|soy milk|condensed milk|evaporated milk|buttermilk|milkshake)\b/i },
    { whenQueryHas: /\beggs?\b/, unlessQueryHas: /\b(eggplant|noodle|roll|nog|bite|muffin|sandwich|salad)\b/, rejectTitle: /\b(eggplant|egg noodle|egg roll|eggnog|egg bite|easter egg|chocolate egg|egg salad)\b/i },
    { whenQueryHas: /\bchicken\b/, unlessQueryHas: /\b(broth|stock|soup|noodle|bouillon|ramen|pot pie|salad|cat|dog)\b/, rejectTitle: /\b(broth|stock|bouillon|ramen|soup|cat food|dog food|pet)\b/i },
    { whenQueryHas: /\bgarlic\b/, unlessQueryHas: /\b(powder|salt|bread|knot|sauce|butter|hummus|herb|paste)\b/, rejectTitle: /\b(garlic bread|garlic knot|garlic powder|garlic salt|garlic sauce|garlic croutons)\b/i },
    { whenQueryHas: /\bonions?\b/, unlessQueryHas: /\b(powder|ring|dip|soup|green|scallion|french|crispy|fried)\b/, rejectTitle: /\b(onion rings?|onion powder|onion dip|french onion|crispy fried onion|scallions?|green onion)\b/i },
    { whenQueryHas: /\bbananas?\b/, unlessQueryHas: /\b(bread|chip|pudding|muffin|pepper|baby|pouch|smoothie)\b/, rejectTitle: /\b(banana bread|banana chips?|banana pudding|banana pepper|banana muffin|baby food)\b/i },
    { whenQueryHas: /\bapples?\b/, unlessQueryHas: /\b(sauce|juice|cider|vinegar|pie|butter|chips?|cinnamon)\b/, rejectTitle: /\b(applesauce|apple sauce|apple juice|apple cider|apple pie|apple chips?|apple butter)\b/i },
    { whenQueryHas: /\btomato(es)?\b/, unlessQueryHas: /\b(sauce|paste|soup|juice|ketchup|salsa|marinara|diced|crushed|canned)\b/, rejectTitle: /\b(tomato soup|tomato juice|tomato ketchup|tomato paste|pasta sauce|marinara)\b/i },
    { whenQueryHas: /\bbroccoli\b/, unlessQueryHas: /\b(soup|cheddar|cheese|slaw|rabe)\b/, rejectTitle: /\b(broccoli cheddar soup|broccoli cheese soup)\b/i },
    { whenQueryHas: /\bcheese\b/, unlessQueryHas: /\b(cracker|puff|mac|macaroni|pizza|dip|sauce|cake|cheesecake)\b/, rejectTitle: /\b(cheesecake|mac and cheese|macaroni|cheese puffs?|cheez-it|crackers?)\b/i }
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

  function tokenize(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length >= 2 && !STOP_WORDS.has(t));
  }

  function cleanSearchQuery(item, brandHint) {
    // Strip parenthetical pricing/notes like "($4.99/lb)" or "(Giant)"
    let q = String(item || '')
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    // Add meaningful brand name if short and helpful (avoid store names or prices)
    if (brandHint) {
      const cleanBrand = String(brandHint)
        .replace(/\([^)]*\)/g, ' ')
        .replace(/\$[\d.,]+(\/[a-z0-9-]+)?/gi, ' ')
        .replace(/\b(giant|store|#106|whole foods|costco|wegmans|delivered|equiv|pint|bag|box|lb|oz|ct|pack|pk|freezer|deli|counter|pantry|staple)\b/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const firstBrandToken = cleanBrand.split(/[/,]/)[0].trim();
      if (firstBrandToken && firstBrandToken.length >= 3 && firstBrandToken.length <= 22 && !q.toLowerCase().includes(firstBrandToken.toLowerCase())) {
        // Keep query crisp: only append recognizable national brands
        if (/^(tillamook|boar's head|rao's|kirkland|chobani|fage|siggi's|noosa|daisy|thomas'|pepperidge farm|nature's promise|nature's own|amylu|dr\.? praeger|just bare|starkist|hormel|barilla|kraft|cabot|vital farms|eggland|purely elizabeth|michele's|skinny ?pop|goldfish|madegood|welch's|sabra|365)/i.test(firstBrandToken)) {
          q = `${firstBrandToken} ${q}`;
        }
      }
    }
    return q.slice(0, 80);
  }

  function scoreProductCandidate(itemQuery, brandHint, candidate) {
    const title = String(candidate.title || '').trim();
    if (!title) return -999;
    const tLow = title.toLowerCase();
    const qLow = String(itemQuery || '').toLowerCase();

    // Reject out of stock / unavailable
    if (/\b(out of stock|currently unavailable|temporarily unavailable|sold out|in-store only)\b/i.test(candidate.cardText || title)) {
      return -500;
    }

    // Apply negative mismatch guards
    for (const g of NEGATIVE_GUARDS) {
      if (g.whenQueryHas.test(qLow) && !g.unlessQueryHas.test(qLow) && g.rejectTitle.test(tLow)) {
        return -100;
      }
    }

    const qTokens = tokenize(itemQuery);
    if (!qTokens.length) return 10;

    let score = 0;
    let matchedCount = 0;
    for (const tok of qTokens) {
      const singular = tok.endsWith('es') && tok.length > 4 ? tok.slice(0, -2) : (tok.endsWith('s') && tok.length > 3 ? tok.slice(0, -1) : tok);
      const re = new RegExp(`\\b${singular.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
      if (re.test(tLow)) {
        matchedCount++;
        score += 24;
      }
    }

    const coverage = matchedCount / qTokens.length;
    if (matchedCount === 0) return -80;
    score += Math.round(coverage * 30);

    // Exact phrase bonus
    const corePhrase = qTokens.join(' ');
    if (corePhrase.length >= 4 && tLow.includes(corePhrase)) score += 18;

    // Brand hint bonus
    if (brandHint) {
      const brandTokens = tokenize(brandHint).filter(t => t.length >= 3);
      let brandHits = 0;
      for (const bt of brandTokens) {
        if (tLow.includes(bt)) brandHits++;
      }
      if (brandHits > 0) score += Math.min(20, brandHits * 10);
    }

    // Prefer organic if requested
    if (/\borganic\b/i.test(qLow) && /\borganic\b/i.test(tLow)) score += 10;

    // Slight preference for top organic rank & penalize sponsored ads
    if (candidate.isSponsored) score -= 14;
    score -= Math.min(12, (candidate.index || 0) * 1.5);

    return score;
  }

  root.BAATZ_STORES = {
    SUPPORTED_STORES,
    STORE_ORDER,
    normalizeStoreId,
    cleanSearchQuery,
    scoreProductCandidate
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
