#!/usr/bin/env python3
"""
Strictly Append-Only Schema.org JSON-LD Recipe Collector for Baatz Family Meal Planner.

Core guarantees:
- NEVER deletes or overwrites existing recipes in recipes_db.json / recipes_db.js
- Preserves existing recipe IDs and blogger source indices so weekly meal plans
  and Share-with-Alex sync codes never break
- Skips already-collected recipe URLs and previously checked non-recipe URLs
  (tracked in scripts/scrape_checked_urls.json) so weekly runs only fetch NEW recipes
- Respects robots.txt per domain, rate-limits politely, and stops cleanly on 403/429
- Writes outputs atomically and asserts len(merged) >= len(existing) before saving
- Extracts ONLY structured Schema.org JSON-LD metadata and always links back to
  the original food blog post for full step-by-step instructions & photos.

Usage:
  python3 scripts/scrape_recipes.py                 # add up to 120 NEW recipes/blog
  python3 scripts/scrape_recipes.py --batch 60      # add up to 60 NEW recipes/blog
  python3 scripts/scrape_recipes.py --batch 250 --bundle /tmp/meal_planner_dashboard_bundled.html
"""

import concurrent.futures
import html
import json
import math
import os
import random
import re
import ssl
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser
from collections import Counter

UA = "Mozilla/5.0 (compatible; BaatzMealPlanner/1.0; +https://github.com/baatz-cmd/baatzmealplanner)"
SSL_CTX = ssl.create_default_context()

# 17 top food blogs with open sitemaps & Schema.org Recipe JSON-LD
BLOGS = [
    {"key": "bb",  "name": "Budget Bytes",               "base": "https://www.budgetbytes.com",          "sitemap": "https://www.budgetbytes.com/sitemap_index.xml"},
    {"key": "rte", "name": "RecipeTin Eats",             "base": "https://www.recipetineats.com",        "sitemap": "https://www.recipetineats.com/sitemap_index.xml"},
    {"key": "st",  "name": "Skinnytaste",                "base": "https://www.skinnytaste.com",          "sitemap": "https://www.skinnytaste.com/sitemap_index.xml"},
    {"key": "poy", "name": "Pinch of Yum",               "base": "https://pinchofyum.com",               "sitemap": "https://pinchofyum.com/sitemap_index.xml"},
    {"key": "sba", "name": "Sally's Baking Addiction",   "base": "https://sallysbakingaddiction.com",    "sitemap": "https://sallysbakingaddiction.com/sitemap_index.xml"},
    {"key": "hbh", "name": "Half Baked Harvest",         "base": "https://www.halfbakedharvest.com",     "sitemap": "https://www.halfbakedharvest.com/sitemap_index.xml"},
    {"key": "mb",  "name": "Minimalist Baker",           "base": "https://minimalistbaker.com",          "sitemap": "https://minimalistbaker.com/sitemap_index.xml"},
    {"key": "gso", "name": "Gimme Some Oven",            "base": "https://www.gimmesomeoven.com",        "sitemap": "https://www.gimmesomeoven.com/sitemap_index.xml"},
    {"key": "tp",  "name": "Two Peas & Their Pod",       "base": "https://www.twopeasandtheirpod.com",   "sitemap": "https://www.twopeasandtheirpod.com/sitemap_index.xml"},
    {"key": "wp",  "name": "Well Plated",                "base": "https://www.wellplated.com",           "sitemap": "https://www.wellplated.com/sitemap_index.xml"},
    {"key": "nk",  "name": "Natasha's Kitchen",          "base": "https://natashaskitchen.com",          "sitemap": "https://natashaskitchen.com/sitemap_index.xml"},
    {"key": "trc", "name": "The Recipe Critic",          "base": "https://therecipecritic.com",          "sitemap": "https://therecipecritic.com/sitemap_index.xml"},
    {"key": "tbfs","name": "Tastes Better From Scratch", "base": "https://tastesbetterfromscratch.com",  "sitemap": "https://tastesbetterfromscratch.com/sitemap_index.xml"},
    {"key": "cd",  "name": "Cafe Delites",               "base": "https://cafedelites.com",              "sitemap": "https://cafedelites.com/sitemap_index.xml"},
    {"key": "pk",  "name": "Preppy Kitchen",             "base": "https://preppykitchen.com",            "sitemap": "https://preppykitchen.com/sitemap_index.xml"},
    {"key": "jc",  "name": "Jo Cooks",                   "base": "https://www.jocooks.com",              "sitemap": "https://www.jocooks.com/sitemap_index.xml"},
    {"key": "dz",  "name": "Dinner at the Zoo",          "base": "https://www.dinneratthezoo.com",       "sitemap": "https://www.dinneratthezoo.com/sitemap_index.xml"},
]

AISLES = [
    "Produce",
    "Bakery & Bread",
    "Meat & Protein",
    "Dairy & Eggs",
    "Pantry & Dry Goods",
    "Baking & Spices",
    "Kids & Household",
    "Frozen",
]
AISLE_IDX = {a: i for i, a in enumerate(AISLES)}

SKIP_URL_RE = re.compile(
    r"/(category|tag|author|page|shop|store|about|contact|privacy|terms|disclosure|"
    r"cookbook|books|resources|podcast|videos|newsletter|subscribe|faq|search|archive|"
    r"travel|lifestyle|favorites|gift-guide|giveaway|meal-plan|weekly-meal-plan|"
    r"roundup|collection|best-of|\d+-best|\d+-easy|\d+-healthy|\d+-recipes|"
    r"what-to-serve|how-to-store|kitchen-essentials|grocery-haul|sponsored)/?",
    re.I,
)

UNICODE_FRACS = {
    "¼": " 1/4", "½": " 1/2", "¾": " 3/4", "⅐": " 1/7", "⅑": " 1/9",
    "⅒": " 1/10", "⅓": " 1/3", "⅔": " 2/3", "⅕": " 1/5", "⅖": " 2/5",
    "⅗": " 3/5", "⅘": " 4/5", "⅙": " 1/6", "⅚": " 5/6", "⅛": " 1/8",
    "⅜": " 3/8", "⅝": " 5/8", "⅞": " 7/8",
}

UNIT_MAP = {
    "tablespoon": "tbsp", "tablespoons": "tbsp", "tbsp": "tbsp", "tbsps": "tbsp", "tbs": "tbsp", "T": "tbsp",
    "teaspoon": "tsp", "teaspoons": "tsp", "tsp": "tsp", "tsps": "tsp",
    "cup": "cup", "cups": "cup", "c": "cup",
    "pound": "lb", "pounds": "lb", "lb": "lb", "lbs": "lb",
    "ounce": "oz", "ounces": "oz", "oz": "oz",
    "clove": "clove", "cloves": "clove",
    "can": "can", "cans": "can",
    "slice": "slice", "slices": "slice",
    "bunch": "bunch", "bunches": "bunch",
    "stalk": "stalk", "stalks": "stalk",
    "rib": "stalk", "ribs": "stalk",
    "sprig": "sprig", "sprigs": "sprig",
    "package": "pkg", "packages": "pkg", "pkg": "pkg", "packet": "pkg", "packets": "pkg", "box": "box", "boxes": "box",
    "bag": "bag", "bags": "bag",
    "jar": "jar", "jars": "jar",
    "bottle": "bottle", "bottles": "bottle",
    "head": "head", "heads": "head",
    "piece": "piece", "pieces": "piece",
    "fillet": "fillet", "fillets": "fillet", "filet": "fillet", "filets": "fillet",
    "breast": "breast", "breasts": "breast",
    "thigh": "thigh", "thighs": "thigh",
    "strip": "slice", "strips": "slice",
    "pint": "pint", "pints": "pint",
    "quart": "quart", "quarts": "quart",
    "liter": "L", "liters": "L", "ml": "ml", "g": "g", "gram": "g", "grams": "g", "kg": "kg",
    "pinch": "pinch", "dash": "dash", "handful": "handful", "loaf": "loaf", "sheet": "sheet", "sheets": "sheet",
    "stick": "stick", "sticks": "stick", "ear": "ear", "ears": "ear", "link": "link", "links": "link",
}

def norm_url(u):
    u = html.unescape(str(u or "")).strip()
    if not u:
        return ""
    # Normalize trailing slash & scheme casing
    parsed = urllib.parse.urlsplit(u)
    path = parsed.path.rstrip("/")
    return f"{parsed.scheme.lower()}://{parsed.netloc.lower()}{path}"

def clean_text(s):
    if not s:
        return ""
    if isinstance(s, list):
        s = " ".join(str(x) for x in s if x)
    s = html.unescape(str(s))
    s = re.sub(r"<[^>]+>", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s

def fetch_url(url, timeout=9):
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout, context=SSL_CTX) as resp:
        data = resp.read()
        return data.decode("utf-8", errors="ignore")

def load_robots(base_url):
    rp = urllib.robotparser.RobotFileParser()
    try:
        txt = fetch_url(base_url.rstrip("/") + "/robots.txt", timeout=6)
        rp.parse(txt.splitlines())
    except Exception:
        return None
    return rp

def find_recipe_in_ld(obj):
    if isinstance(obj, list):
        for item in obj:
            found = find_recipe_in_ld(item)
            if found:
                return found
    elif isinstance(obj, dict):
        t = obj.get("@type")
        if t == "Recipe" or (isinstance(t, list) and "Recipe" in t):
            return obj
        for v in obj.values():
            if isinstance(v, (dict, list)):
                found = find_recipe_in_ld(v)
                if found:
                    return found
    return None

def parse_iso_minutes(val):
    if not val:
        return 0
    if isinstance(val, (int, float)):
        return max(0, int(round(val)))
    s = str(val).strip().upper()
    if not s:
        return 0
    m = re.match(r"^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$", s)
    if m and any(m.groups()):
        days = int(m.group(1) or 0)
        hrs = int(m.group(2) or 0)
        mins = int(m.group(3) or 0)
        secs = int(m.group(4) or 0)
        total = days * 1440 + hrs * 60 + mins + (1 if secs >= 30 else 0)
        return min(total, 1440)
    hrs_m = re.search(r"(\d+)\s*(?:h|hr|hrs|hour|hours)", s, re.I)
    min_m = re.search(r"(\d+)\s*(?:m|min|mins|minute|minutes)", s, re.I)
    if hrs_m or min_m:
        return min((int(hrs_m.group(1)) if hrs_m else 0) * 60 + (int(min_m.group(1)) if min_m else 0), 1440)
    num_m = re.match(r"^(\d+)$", s)
    if num_m:
        return min(int(num_m.group(1)), 1440)
    return 0

def parse_servings(val):
    if not val:
        return 4
    if isinstance(val, list):
        for v in val:
            s = parse_servings(v)
            if s:
                return s
        return 4
    if isinstance(val, (int, float)):
        v = int(round(val))
        return v if 1 <= v <= 60 else 4
    m = re.search(r"(\d+)", str(val))
    if m:
        v = int(m.group(1))
        if 1 <= v <= 60:
            return v
    return 4

def parse_number(val):
    if val is None:
        return 0
    if isinstance(val, (int, float)):
        return float(val)
    m = re.search(r"(\d+(?:\.\d+)?)", str(val))
    return float(m.group(1)) if m else 0

PROJECT_SKILL_RE = re.compile(
    r"\b(lasagna|risotto|braised|wellington|brisket|pot roast|short rib|prime rib|roast turkey|roast duck|"
    r"dumpling|gyoza|gnocchi|sourdough|croissant|puff pastry|danish|brioche|artisan bread|yeast|"
    r"tart|galette|pie|cheesecake|layer cake|tiramisu|macaron|souffle|soufflé|profiterole|eclair|éclair|"
    r"cannoli|baklava|cinnamon roll|babka|focaccia|ramen|pho|birria|mole|tamale|paella|cassoulet|"
    r"bourguignon|bolognese|ossobuco|osso buco|coq au vin|cordon bleu|beef stroganoff|"
    r"homemade pasta|ravioli|pierogi|empanada|wonton|bao|pad see ew|caramel|fudge|meringue|pavlova|"
    r"stuffed shells|manicotti|moussaka|shepherd'?s pie|pot pie)\b",
    re.I,
)
EASY_SKILL_RE = re.compile(
    r"\b(easy|simple|quick|5-ingredient|3-ingredient|4-ingredient|6-ingredient|no-bake|no bake|"
    r"sheet pan|sheet-pan|one pan|one-pan|one pot|one-pot|slow cooker|crockpot|crock pot|air fryer|"
    r"dump|quesadilla|taco|tacos|sandwich|wrap|panini|salad|smoothie|oatmeal|overnight oats|"
    r"toast|scramble|scrambled|omelet|omelette|grilled cheese|sloppy joe|stir[\s-]?fry|fried rice|"
    r"pasta salad|grain bowl|burrito bowl|caprese|bruschetta|microwave|skillet)\b",
    re.I,
)

def classify_skill(title, food_tags, prep, total, ing_count):
    fts = set(food_tags or [])
    is_slow = "Slow Cooker" in fts or bool(re.search(r"\b(slow cooker|crockpot|crock pot)\b", title or "", re.I))
    if PROJECT_SKILL_RE.search(title or ""):
        return "Project"
    if prep >= 30 or ing_count >= 16:
        return "Project"
    if total >= 75 and not is_slow and prep >= 15:
        return "Project"
    if total >= 120 and not is_slow:
        return "Project"
    if is_slow and prep <= 15 and ing_count <= 12:
        return "Easy"
    if ing_count <= 8 and prep <= 15 and total <= 35:
        return "Easy"
    if EASY_SKILL_RE.search(title or "") and prep <= 15 and ing_count <= 11 and total <= 45:
        return "Easy"
    if ("30-Min" in fts or total <= 30) and prep <= 15 and ing_count <= 10:
        return "Easy"
    return "Medium"

def extract_image_url(img, page_html=""):
    candidates = []
    def collect(val):
        if not val:
            return
        if isinstance(val, str):
            u = val.strip()
            if u.startswith("http") and "#primaryimage" not in u:
                candidates.append(u)
        elif isinstance(val, list):
            for x in val:
                collect(x)
        elif isinstance(val, dict):
            u = str(val.get("url") or "").strip()
            if u.startswith("http") and "#primaryimage" not in u:
                candidates.append(u)
    collect(img)

    if not candidates and page_html:
        m = re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\'](https?://[^"\']+)["\']', page_html, re.I)
        if not m:
            m = re.search(r'<meta[^>]+content=["\'](https?://[^"\']+)["\'][^>]+property=["\']og:image["\']', page_html, re.I)
        if m:
            candidates.append(html.unescape(m.group(1).strip()))

    if not candidates:
        return ""
    # Prefer crisp medium/large photos over tiny 150px/225px thumbnails
    def img_score(u):
        if "225" in u or "150x150" in u or "300x300" in u:
            return 1
        if "500x500" in u or "600" in u or "800" in u or "1200" in u:
            return 3
        return 2
    candidates.sort(key=img_score, reverse=True)
    best = candidates[0]
    best = best.replace("fit=225%2C225", "fit=600%2C600").replace("fit=225,225", "fit=600,600")
    return best

def extract_instructions(raw):
    """Extract clean ordered step strings from Schema.org recipeInstructions."""
    if not raw:
        return []
    steps = []

    def add_step(text, section_name=""):
        s = clean_text(text)
        if not s or len(s) < 4:
            return
        # Strip redundant leading step numbers like "1." or "Step 1:"
        s = re.sub(r"^(?:step\s*)?\d+[\.\):\-]\s+", "", s, flags=re.I).strip()
        if not s:
            return
        if section_name:
            sec = clean_text(section_name).rstrip(":")
            if sec and not s.lower().startswith(sec.lower()):
                s = f"[{sec}] {s}"
        if steps and steps[-1] == s:
            return
        steps.append(s)

    def walk(node, section_name=""):
        if not node:
            return
        if isinstance(node, str):
            # Split multi-line instruction blocks cleanly
            parts = [p.strip() for p in re.split(r"(?:\r?\n)+", node) if p.strip()]
            for p in parts:
                add_step(p, section_name)
                section_name = ""
        elif isinstance(node, list):
            first = True
            for item in node:
                walk(item, section_name if first else "")
                if steps:
                    first = False
        elif isinstance(node, dict):
            ntype = str(node.get("@type") or "")
            if "HowToSection" in ntype or "itemListElement" in node:
                sec = node.get("name") or section_name
                walk(node.get("itemListElement") or node.get("steps"), sec)
            else:
                txt = node.get("text") or node.get("description") or node.get("name") or ""
                if txt:
                    add_step(txt, section_name)

    walk(raw)
    return steps

def guess_aisle_idx(item_name):
    s = item_name.lower()
    if re.search(r"\b(frozen|ice cream|edamame|tater tot|waffle)\b", s) and "fresh" not in s:
        return AISLE_IDX["Frozen"]
    if re.search(r"\b(chicken|turkey|beef|pork|salmon|shrimp|cod|tilapia|tuna|fish|bacon|sausage|ham|steak|lamb|tofu|tempeh|meatball|prosciutto|pepperoni|salami|chorizo|crab|scallop|brisket|chuck roast|ground)\b", s):
        return AISLE_IDX["Meat & Protein"]
    if re.search(r"\b(milk|cream|butter|cheese|cheddar|mozzarella|parmesan|feta|ricotta|yogurt|egg|eggs|sour cream|cream cheese|ghee|buttermilk|half and half|half-and-half|brie|gouda|gruyere|cotija|mascarpone|kefir)\b", s) and "coconut milk" not in s and "peanut butter" not in s and "almond butter" not in s and "cocoa butter" not in s:
        return AISLE_IDX["Dairy & Eggs"]
    if re.search(r"\b(bread|bun|buns|roll|rolls|bagel|tortilla|pita|naan|croissant|brioche|baguette|english muffin|ciabatta|sourdough|flatbread|crust|biscuit dough|puff pastry|pizza dough)\b", s):
        return AISLE_IDX["Bakery & Bread"]
    if re.search(r"\b(flour|sugar|brown sugar|powdered sugar|baking powder|baking soda|yeast|vanilla|cocoa|chocolate chip|chocolate|cinnamon|nutmeg|paprika|cumin|oregano|thyme|rosemary|chili powder|cayenne|turmeric|curry powder|garam masala|garlic powder|onion powder|italian seasoning|red pepper flake|salt|pepper|cornstarch|molasses|honey|maple syrup|almond extract|sprinkle|oat|oats)\b", s) and not re.search(r"\b(bell pepper|jalapeno|serrano|poblano|banana pepper|fresh)\b", s):
        return AISLE_IDX["Baking & Spices"]
    if re.search(r"\b(apple|banana|orange|lemon|lime|berry|berries|strawberry|strawberries|blueberry|blueberries|raspberry|blackberry|grape|mango|pineapple|peach|pear|cherry|avocado|tomato|tomatoes|onion|shallot|scallion|green onion|garlic|ginger|carrot|celery|potato|potatoes|sweet potato|broccoli|cauliflower|spinach|kale|lettuce|arugula|cabbage|cucumber|zucchini|squash|eggplant|pepper|jalapeno|mushroom|asparagus|green bean|pea|corn|cilantro|parsley|basil|mint|dill|chive|sage|leek|radish|beet|fennel|bok choy|brussels|artichoke|sprout|fresh)\b", s) and not re.search(r"\b(paste|sauce|canned|crushed|diced tomato|broth|stock|powder|dried|oil|vinegar|chip|juice)\b", s):
        return AISLE_IDX["Produce"]
    if re.search(r"\b(pretzel|cracker|goldfish|chip|chips|popcorn|granola bar|fruit snack|seltzer|sparkling water|hummus)\b", s):
        return AISLE_IDX["Kids & Household"]
    return AISLE_IDX["Pantry & Dry Goods"]

def parse_qty_str(qstr):
    qstr = qstr.strip()
    if not qstr:
        return 1.0
    qstr = re.split(r"\s*(?:-|–|to)\s*", qstr)[0].strip()
    parts = qstr.split()
    total = 0.0
    for p in parts:
        if "/" in p:
            try:
                a, b = p.split("/", 1)
                total += float(a) / float(b)
            except Exception:
                pass
        else:
            try:
                total += float(p)
            except Exception:
                pass
    return round(total, 2) if total > 0 else 1.0

def parse_ingredient_line(raw):
    s = clean_text(raw)
    if not s or len(s) < 2:
        return None
    if s.endswith(":") or (re.match(r"^(for the |to serve|optional toppings|marinade|dressing|glaze|topping|frosting|filling)\b", s, re.I) and len(s.split()) <= 5):
        return None
    for uf, rep in UNICODE_FRACS.items():
        s = s.replace(uf, rep)
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"^[\-\*•·]+\s*", "", s)

    qty = 1.0
    m = re.match(r"^((?:\d+\s+)?\d+/\d+|\d+(?:\.\d+)?(?:\s*(?:-|–|to)\s*\d+(?:\.\d+)?)?)\s+(.*)$", s)
    rest = s
    if m:
        qty = parse_qty_str(m.group(1))
        rest = m.group(2).strip()

    rest = re.sub(r"^\(\s*\d+[^)]*\)\s*", "", rest)

    unit = ""
    tokens = rest.split()
    if tokens:
        cand = tokens[0].rstrip(".,").lower()
        if cand in UNIT_MAP and len(tokens) > 1:
            unit = UNIT_MAP[cand]
            rest = " ".join(tokens[1:])
            if rest.lower().startswith("of "):
                rest = rest[3:]

    item = rest.strip(" ,;-")
    item = re.sub(r"\s*\([^)]*(?:\bg\b|\bml\b|\bkg\b|\bgrams?\b|\boz\b|\blb\b|note|see|optional)[^)]*\)", "", item, flags=re.I)
    item = re.sub(r"\s+", " ", item).strip(" ,;-")
    if not item:
        return None
    if len(item) > 70:
        first = item.split(",")[0].strip()
        item = first if len(first) >= 4 else item[:68].strip()

    return [qty, unit, item, guess_aisle_idx(item)]

def normalize_meal_type(title, cats, kws):
    blob = f"{title} {' '.join(cats)} {' '.join(kws)}".lower()
    cat_blob = " ".join(cats).lower()
    t_low = title.lower()
    if re.search(r"\b(breakfast|brunch|pancake|waffle|oatmeal|overnight oats|omelet|omelette|frittata|shakshuka|granola|french toast|muffin|smoothie|eggs benedict|breakfast burrito|hash brown|quiche|scone|cinnamon roll)\b", blob):
        if re.search(r"\b(muffin|scone|cinnamon roll|coffee cake|banana bread|zucchini bread)\b", blob) and "breakfast" not in cat_blob:
            return "Baking & Dessert"
        return "Breakfast"
    if re.search(r"\b(dessert|cookie|cookies|brownie|cake|cupcake|pie|tart|cheesecake|pudding|crumble|cobbler|ice cream|sorbet|fudge|truffle|candy|bar|bars|blondie|macaron|pastry|donut|doughnut|bread pudding|tiramisu|mousse|frosting|icing|sourdough bread|whole wheat bread|artisan bread|brioche|focaccia|dinner rolls|biscuits)\b", blob) and not re.search(r"\b(pot pie|shepherd'?s pie|savory|chicken|beef|pork|salmon|crab cake|fish cake|potato cake|rice cake|meatball|burger|sandwich|slider)\b", blob):
        return "Baking & Dessert"
    if re.search(r"\b(sauce|dressing|marinade|seasoning|spice mix|pesto|salsa|guacamole|vinaigrette|gravy|chutney|jam|curd|syrup|aioli|dip|hummus)\b", t_low) and not re.search(r"\b(pasta|chicken|salmon|pork|beef|taco|bowl|salad|sandwich|burger|noodle|rice|soup)\b", t_low):
        return "Sauces & Basics"
    if re.search(r"\b(snack|appetizer|energy bite|energy ball|granola bite|popcorn|trail mix|chex mix|cracker|bite|bites)\b", cat_blob) and not re.search(r"\b(main|dinner|entree)\b", cat_blob):
        return "Snack"
    if re.search(r"\b(side dish|side|sides)\b", cat_blob) and not re.search(r"\b(main|dinner|lunch|entree|soup|salad)\b", cat_blob):
        return "Side"
    if re.search(r"\b(lunch|sandwich|wrap|panini|sub|club|salad|grain bowl|power bowl|lunchbox)\b", cat_blob) and not re.search(r"\b(dinner|main course|entree)\b", cat_blob):
        return "Lunch"
    return "Dinner"

def normalize_cuisine(cuisines, title, kws):
    blob = f"{' '.join(cuisines)} {title} {' '.join(kws)}".lower()
    checks = [
        ("Italian",       r"\b(italian|pasta|lasagna|risotto|gnocchi|marinara|alfredo|pesto|carbonara|bolognese|parmesan|piccata|marsala|tortellini|ravioli|pizza|focaccia|minestrone|ziti|bruschetta|tiramisu)\b"),
        ("Mexican",       r"\b(mexican|tex-mex|taco|tacos|enchilada|fajita|burrito|quesadilla|carnitas|al pastor|birria|elote|chipotle|salsa|guacamole|pozole|tamale|chilaquiles|cilantro lime)\b"),
        ("Asian",         r"\b(asian|chinese|thai|japanese|korean|vietnamese|stir[\s-]?fry|teriyaki|sesame|fried rice|lo mein|chow mein|pad thai|ramen|udon|pho|bibimbap|bulgogi|dumpling|gyoza|spring roll|bao|katsu|orange chicken|kung pao|general tso|satay|miso|hibachi|dan dan)\b"),
        ("Mediterranean", r"\b(mediterranean|greek|middle eastern|tzatziki|falafel|shawarma|gyro|souvlaki|hummus|tabbouleh|shakshuka|orzo|spanakopita|kofta|tahini|harissa|za'?atar)\b"),
        ("Indian",        r"\b(indian|curry|tikka masala|butter chicken|korma|vindaloo|dal|dahl|chana masala|palak paneer|biryani|naan|samosa|tandoori|garam masala)\b"),
        ("French",        r"\b(french|coq au vin|ratatouille|quiche|croissant|bouillabaisse|crepe|cassoulet|gratin|bechamel|bourguignon|nicoise|galette)\b"),
        ("American",      r"\b(american|southern|bbq|barbecue|burger|meatloaf|mac and cheese|pot roast|chili|chowder|biscuit|cornbread|buffalo|sloppy joe|casserole|comfort|cajun|creole)\b"),
    ]
    for label, pat in checks:
        if re.search(pat, blob):
            return label
    return "American"

def extract_food_tags(title, meal_type, cats, kws, ing_items, total_mins):
    blob = f"{title} {' '.join(cats)} {' '.join(kws)}".lower()
    ing_blob = " ".join(ing_items).lower()
    tags = []

    def add(t):
        if t not in tags:
            tags.append(t)

    if re.search(r"\b(chicken)\b", title.lower()) or re.search(r"\b(chicken breast|chicken thigh|rotisserie chicken|ground chicken)\b", ing_blob):
        add("Chicken")
    if re.search(r"\b(beef|steak|brisket|pork|bacon|sausage|ham|meatball|meatloaf|burger|bolognese|carnitas|ribs|pulled pork|chuck roast|tenderloin|turkey)\b", title.lower()) or re.search(r"\b(ground beef|ground turkey|ground pork|pork shoulder|pork chop|pork tenderloin|flank steak|sirloin|beef chuck)\b", ing_blob):
        add("Beef & Pork")
    if re.search(r"\b(salmon|shrimp|cod|fish|tuna|tilapia|halibut|crab|scallop|seafood|mahi|trout|lobster)\b", blob):
        add("Seafood")
    if re.search(r"\b(vegetarian|vegan|plant-based|meatless)\b", blob) or (
        "Chicken" not in tags and "Beef & Pork" not in tags and "Seafood" not in tags
        and not re.search(r"\b(chicken|beef|pork|turkey|bacon|sausage|ham|salmon|shrimp|fish|tuna|lamb|steak|prosciutto|salami|anchovy)\b", ing_blob)
        and meal_type not in ("Baking & Dessert", "Sauces & Basics")
    ):
        add("Vegetarian")

    if re.search(r"\b(pasta|spaghetti|penne|rigatoni|fettuccine|linguine|lasagna|mac and cheese|mac & cheese|orzo|gnocchi|tortellini|ravioli|ziti|noodle|ramen|udon|lo mein|pad thai)\b", blob):
        add("Pasta & Noodles")
    if re.search(r"\b(soup|chili|stew|chowder|bisque|broth|pho|ramen|minestrone|gumbo|pozole)\b", blob):
        add("Soup & Chili")
    if re.search(r"\b(salad|bowl|grain bowl|buddha bowl|power bowl|burrito bowl|poke bowl|rice bowl)\b", blob):
        add("Salads & Bowls")
    if re.search(r"\b(taco|tacos|burrito|enchilada|fajita|quesadilla|nacho|tostada)\b", blob):
        add("Tacos & Tex-Mex")
    if re.search(r"\b(sandwich|wrap|panini|burger|slider|melt|sub|pita|gyro|flatbread|pizza|calzone)\b", blob):
        add("Sandwiches & Pizza")
    if re.search(r"\b(rice|risotto|quinoa|fried rice|pilaf|paella|couscous|farro)\b", title.lower()):
        add("Rice & Grains")

    if re.search(r"\b(sheet pan|sheet-pan|one pan|one-pan)\b", blob):
        add("Sheet Pan")
    if re.search(r"\b(one pot|one-pot|skillet|dutch oven|one skillet|one-skillet)\b", blob):
        add("One-Pot")
    if re.search(r"\b(slow cooker|crockpot|crock pot|crock-pot)\b", blob):
        add("Slow Cooker")
    if re.search(r"\b(instant pot|pressure cooker)\b", blob):
        add("Instant Pot")
    if re.search(r"\b(air fryer|air-fryer)\b", blob):
        add("Air Fryer")
    if re.search(r"\b(grill|grilled|grilling)\b", title.lower()):
        add("Grilled")

    if 0 < total_mins <= 30:
        add("30-Min")
    if re.search(r"\b(healthy|high protein|high-protein|low carb|gluten free|gluten-free|whole30|mediterranean|light|skinny)\b", blob):
        add("Healthy")
    if re.search(r"\b(kid|kids|family|mac and cheese|meatball|taco|quesadilla|pasta|pizza|pancake|waffle|nugget|tender|burger|grilled cheese|sloppy joe|fried rice|fajita|muffin|cookie|brownie)\b", blob) and not re.search(r"\b(extra spicy|habanero|ghost pepper|vindaloo|bourbon|vodka|rum|wine sauce|anchovy|oyster)\b", title.lower()):
        add("Kid-Friendly")

    return tags[:8]

def estimate_cost_per_serving(ings, servings, meal_type):
    if not ings:
        return 2.50
    total = 0.0
    for qty, unit, item, aisle_i in ings:
        s = item.lower()
        q = qty if isinstance(qty, (int, float)) and qty > 0 else 1.0
        if aisle_i == AISLE_IDX["Meat & Protein"]:
            if re.search(r"\b(salmon|steak|shrimp|scallop|crab|halibut|lamb|brisket|tenderloin)\b", s):
                est = (q * 9.5) if unit == "lb" else (q * 0.65 if unit == "oz" else min(16.0, max(5.0, q * 3.5)))
            elif re.search(r"\b(chicken|turkey|pork|beef|sausage|bacon|ham)\b", s):
                est = (q * 5.75) if unit == "lb" else (q * 0.42 if unit == "oz" else min(11.0, max(3.5, q * 1.8)))
            else:
                est = 3.25
        elif aisle_i == AISLE_IDX["Dairy & Eggs"]:
            if re.search(r"\b(cheese|cheddar|mozzarella|parmesan|feta|ricotta|brie|gruyere|goat)\b", s):
                est = (q * 2.2) if unit == "cup" else (q * 0.45 if unit == "oz" else 2.25)
            elif re.search(r"\b(egg|eggs)\b", s):
                est = q * 0.45
            elif re.search(r"\b(butter|cream|yogurt)\b", s):
                est = 0.90 if unit in ("tbsp", "tsp") else 1.85
            else:
                est = 1.15
        elif aisle_i == AISLE_IDX["Produce"]:
            if re.search(r"\b(avocado|berry|berries|strawberry|blueberry|raspberry|blackberry|asparagus|mushroom|bell pepper|mango)\b", s):
                est = min(5.5, max(1.25, q * 1.35))
            elif re.search(r"\b(garlic|ginger|cilantro|parsley|basil|thyme|rosemary|scallion|chive|lemon|lime)\b", s):
                est = 0.45
            else:
                est = min(4.5, max(0.85, q * 0.95))
        elif aisle_i == AISLE_IDX["Bakery & Bread"]:
            est = 2.50
        elif aisle_i == AISLE_IDX["Baking & Spices"]:
            est = 0.25 if unit in ("tsp", "tbsp", "pinch", "dash") else 0.95
        else:
            est = 1.65 if unit in ("can", "jar", "box", "pkg", "bag", "lb") else 0.75
        total += min(est, 18.0)

    sv = max(1, servings or 4)
    per = total / sv
    if meal_type in ("Baking & Dessert", "Snack", "Sauces & Basics"):
        per = max(0.35, min(per, 3.50))
    else:
        per = max(0.85, min(per, 9.50))
    return round(per, 2)

def extract_nutrition(ld_nut):
    if not isinstance(ld_nut, dict):
        ld_nut = {}
    cal = int(round(parse_number(ld_nut.get("calories"))))
    pro = int(round(parse_number(ld_nut.get("proteinContent"))))
    carb = int(round(parse_number(ld_nut.get("carbohydrateContent"))))
    fat = int(round(parse_number(ld_nut.get("fatContent"))))
    fib = int(round(parse_number(ld_nut.get("fiberContent"))))
    if cal > 2200 or cal < 0: cal = 0
    if pro > 150: pro = 0
    if carb > 250: carb = 0
    if fat > 150: fat = 0
    if fib > 50: fib = 0
    return cal, pro, carb, fat, fib

def collect_sitemap_urls(blog):
    xml = fetch_url(blog["sitemap"], timeout=10)
    locs = re.findall(r"<loc>(.*?)</loc>", xml)
    post_sms = [u for u in locs if "post-sitemap" in u or "posts-post" in u or "recipe" in u.lower()]
    if not post_sms:
        post_sms = [u for u in locs if u.endswith(".xml") and "page" not in u and "category" not in u and "tag" not in u and "author" not in u]

    all_urls = []
    if post_sms:
        for sm_url in post_sms:
            try:
                sm_xml = fetch_url(sm_url, timeout=10)
                urls = re.findall(r"<loc>(.*?)</loc>", sm_xml)
                all_urls.extend(urls)
            except Exception:
                continue
    else:
        all_urls = locs

    base_clean = norm_url(blog["base"])
    filtered = []
    seen = set()
    for u in all_urls:
        u = html.unescape(u.strip())
        if not u.startswith("http"):
            continue
        nu = norm_url(u)
        if not nu or nu == base_clean:
            continue
        if SKIP_URL_RE.search(u):
            continue
        if nu not in seen:
            seen.add(nu)
            filtered.append(u)

    # Newest posts first (from tail of sitemaps) mixed with shuffled archive so weekly runs catch brand-new posts AND explore archives
    newest = list(reversed(filtered[-40:]))
    rest = filtered[:-40]
    rng = random.Random(f"baatz-{blog['key']}-{time.strftime('%Y-%W')}")
    rng.shuffle(rest)
    return newest + rest

def crawl_blog_incremental(blog_idx, blog, batch_limit, existing_urls, existing_titles, start_seq, checked_non_recipe_urls):
    name = blog["name"]
    rp = load_robots(blog["base"])
    try:
        urls = collect_sitemap_urls(blog)
    except Exception as e:
        print(f"  [!] {name}: sitemap error: {e}", flush=True)
        return [], []

    unseen = [u for u in urls if norm_url(u) not in existing_urls and norm_url(u) not in checked_non_recipe_urls]
    print(f"  [+] {name}: {len(unseen)} unseen URLs (of {len(urls)} total) -> adding up to {batch_limit} new recipes", flush=True)
    if not unseen:
        return [], []

    new_results = []
    new_non_recipes = []
    seen_titles = set(existing_titles)
    next_seq = start_seq
    consec_errors = 0
    tried = 0
    max_attempts = min(len(unseen), int(batch_limit * 2.2) + 20)

    for u in unseen[:max_attempts]:
        if len(new_results) >= batch_limit:
            break
        if rp is not None:
            try:
                if not rp.can_fetch(UA, u):
                    continue
            except Exception:
                pass

        tried += 1
        try:
            page_html = fetch_url(u, timeout=9)
            consec_errors = 0
        except urllib.error.HTTPError as he:
            if he.code in (403, 429):
                print(f"  [!] {name}: HTTP {he.code} at {tried} tries — stopping politely with +{len(new_results)} new recipes", flush=True)
                break
            if he.code in (404, 410):
                new_non_recipes.append(norm_url(u))
            consec_errors += 1
            if consec_errors >= 8:
                break
            continue
        except Exception:
            consec_errors += 1
            if consec_errors >= 8:
                break
            continue

        time.sleep(0.16)

        rec_ld = None
        for m in re.finditer(r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', page_html, re.S | re.I):
            try:
                parsed = json.loads(m.group(1))
                rec_ld = find_recipe_in_ld(parsed)
                if rec_ld:
                    break
            except Exception:
                continue

        if not rec_ld:
            new_non_recipes.append(norm_url(u))
            continue

        title = clean_text(rec_ld.get("name"))
        title = re.sub(r"\s+recipe\s*[:!]*\s*$", "", title, flags=re.I).strip()
        if not title or len(title) < 3 or len(title) > 115:
            new_non_recipes.append(norm_url(u))
            continue

        t_key = re.sub(r"[^a-z0-9]+", "", title.lower())
        if t_key in seen_titles:
            new_non_recipes.append(norm_url(u))
            continue

        raw_ings = rec_ld.get("recipeIngredient") or []
        if isinstance(raw_ings, str):
            raw_ings = [x.strip() for x in raw_ings.splitlines() if x.strip()]
        parsed_ings = []
        for line in raw_ings:
            p = parse_ingredient_line(line)
            if p:
                parsed_ings.append(p)
        if len(parsed_ings) < 2:
            new_non_recipes.append(norm_url(u))
            continue

        prep = parse_iso_minutes(rec_ld.get("prepTime"))
        cook = parse_iso_minutes(rec_ld.get("cookTime"))
        total = parse_iso_minutes(rec_ld.get("totalTime"))
        if total <= 0 and (prep > 0 or cook > 0):
            total = prep + cook
        if total <= 0:
            total = 30
        if prep <= 0 and cook > 0 and total > cook:
            prep = total - cook
        if cook <= 0 and prep > 0 and total > prep:
            cook = total - prep

        servings = parse_servings(rec_ld.get("recipeYield"))

        cats = rec_ld.get("recipeCategory") or []
        if isinstance(cats, str):
            cats = [x.strip() for x in cats.split(",") if x.strip()]
        cats = [clean_text(c) for c in cats if c]

        cuisines = rec_ld.get("recipeCuisine") or []
        if isinstance(cuisines, str):
            cuisines = [x.strip() for x in cuisines.split(",") if x.strip()]
        cuisines = [clean_text(c) for c in cuisines if c]

        kws_raw = rec_ld.get("keywords") or []
        if isinstance(kws_raw, str):
            kws = [clean_text(x) for x in kws_raw.split(",") if x.strip()]
        elif isinstance(kws_raw, list):
            kws = [clean_text(x) for x in kws_raw if x]
        else:
            kws = []

        meal_type = normalize_meal_type(title, cats, kws)
        cuisine = normalize_cuisine(cuisines, title, kws)
        ing_names = [x[2] for x in parsed_ings]
        food_tags = extract_food_tags(title, meal_type, cats, kws, ing_names, total)

        agg = rec_ld.get("aggregateRating") or {}
        if isinstance(agg, list) and agg:
            agg = agg[0] if isinstance(agg[0], dict) else {}
        rt = round(parse_number(agg.get("ratingValue")), 2) if isinstance(agg, dict) else 0
        if rt > 5.0 or rt < 0:
            rt = 0
        rc = int(round(parse_number(agg.get("ratingCount") or agg.get("reviewCount")))) if isinstance(agg, dict) else 0

        cal, pro, carb, fat, fib = extract_nutrition(rec_ld.get("nutrition"))
        cost = estimate_cost_per_serving(parsed_ings, servings, meal_type)

        desc = clean_text(rec_ld.get("description"))
        if len(desc) > 155:
            desc = desc[:152].rsplit(" ", 1)[0].rstrip(" ,;:-") + "…"

        img = extract_image_url(rec_ld.get("image"), page_html)
        skill = classify_skill(title, food_tags, prep, total, len(parsed_ings))
        steps = extract_instructions(rec_ld.get("recipeInstructions"))

        seen_titles.add(t_key)
        next_seq += 1
        rid = f"b-{blog['key']}-{next_seq}"
        entry = {
            "id": rid,
            "n": title,
            "b": blog_idx,
            "u": u,
            "m": meal_type,
            "sk": skill,
            "pt": prep,
            "ct": cook,
            "tt": total,
            "sv": servings,
            "cu": cuisine,
            "ft": food_tags,
            "co": cost,
            "ing": parsed_ings,
        }
        if rt > 0:
            entry["rt"] = rt
        if rc > 0:
            entry["rc"] = rc
        if cal > 0:
            entry["nu"] = [cal, pro, carb, fat, fib]
        if desc:
            entry["d"] = desc
        if img:
            entry["im"] = img
        if steps:
            entry["st"] = steps

        new_results.append(entry)
        if len(new_results) % 50 == 0:
            print(f"    ... {name}: +{len(new_results)}/{batch_limit} new ({tried} checked)", flush=True)

    print(f"  [✓] {name}: +{len(new_results)} new recipes ({tried} pages checked)", flush=True)
    return new_results, new_non_recipes

def atomic_write(path, content):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(content)
    os.replace(tmp, path)

def build_self_contained_bundle(repo_root, bundle_out):
    index_path = os.path.join(repo_root, "index.html")
    db_js_path = os.path.join(repo_root, "recipes_db.js")
    html_src = open(index_path, encoding="utf-8").read()
    db_js = open(db_js_path, encoding="utf-8").read()
    tag = '<script src="recipes_db.js"></script>'
    if tag not in html_src:
        raise RuntimeError(f"Missing {tag} in index.html")
    safe_db_js = db_js.replace("</script", "<\\/script")
    bundled = html_src.replace(tag, f"<script>\n{safe_db_js}\n  </script>", 1)
    atomic_write(bundle_out, bundled)
    print(f"Bundled standalone HTML -> {bundle_out} ({os.path.getsize(bundle_out)/(1024*1024):.2f} MB)", flush=True)

def backfill_instructions_mode(meal_filter, repo_root, bundle_out=None):
    t0 = time.time()
    json_path = os.path.join(repo_root, "recipes_db.json")
    js_path = os.path.join(repo_root, "recipes_db.js")
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    recipes = data.get("recipes") or []
    sources = data.get("sources") or []
    orig_count = len(recipes)

    targets_by_blog = {}
    for idx, r in enumerate(recipes):
        if meal_filter != "ALL" and r.get("m") != meal_filter:
            continue
        if r.get("st"):
            continue
        if not r.get("u"):
            continue
        targets_by_blog.setdefault(r.get("b"), []).append(idx)

    total_targets = sum(len(v) for v in targets_by_blog.values())
    print(f"Backfilling cooking instructions (filter={meal_filter}): {total_targets:,} recipes across {len(targets_by_blog)} blogs...", flush=True)
    if total_targets == 0:
        print("All matching recipes already have archived instructions!", flush=True)
        return

    blog_base_by_name = {b["name"]: b["base"] for b in BLOGS}

    def worker(b_idx, rec_indices):
        bname = sources[b_idx] if b_idx < len(sources) else f"blog-{b_idx}"
        base = blog_base_by_name.get(bname)
        rp = load_robots(base) if base else None
        enriched = {}
        consec_err = 0
        for pos, ridx in enumerate(rec_indices, 1):
            u = recipes[ridx]["u"]
            if rp is not None:
                try:
                    if not rp.can_fetch(UA, u):
                        continue
                except Exception:
                    pass
            try:
                page_html = fetch_url(u, timeout=10)
                consec_err = 0
            except urllib.error.HTTPError as he:
                if he.code in (403, 429):
                    print(f"  [!] {bname}: HTTP {he.code} at {pos}/{len(rec_indices)} — stopping politely ({len(enriched)} archived)", flush=True)
                    break
                consec_err += 1
                if consec_err >= 8:
                    break
                continue
            except Exception:
                consec_err += 1
                if consec_err >= 8:
                    break
                continue

            time.sleep(0.14)
            rec_ld = None
            for m in re.finditer(r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', page_html, re.S | re.I):
                try:
                    parsed = json.loads(m.group(1))
                    rec_ld = find_recipe_in_ld(parsed)
                    if rec_ld:
                        break
                except Exception:
                    continue
            if not rec_ld:
                continue
            steps = extract_instructions(rec_ld.get("recipeInstructions"))
            if steps:
                enriched[ridx] = steps
            if pos % 50 == 0:
                print(f"    ... {bname}: {pos}/{len(rec_indices)} checked ({len(enriched)} archived)", flush=True)
        print(f"  [✓] {bname}: archived instructions for {len(enriched)}/{len(rec_indices)} recipes", flush=True)
        return enriched

    total_archived = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=min(12, len(targets_by_blog))) as ex:
        futs = {ex.submit(worker, b_idx, idxs): b_idx for b_idx, idxs in targets_by_blog.items()}
        for fut in concurrent.futures.as_completed(futs):
            try:
                res_map = fut.result()
                for ridx, steps in res_map.items():
                    recipes[ridx]["st"] = steps
                    total_archived += 1
            except Exception as e:
                print(f"  [!] worker error: {e}", flush=True)

    assert len(recipes) == orig_count, "Safety check failed: recipe count changed!"
    data["generatedAt"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    json_str = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    atomic_write(json_path, json_str)
    js_str = "// Auto-generated append-only Food Blog Recipe Library (Schema.org JSON-LD metadata + instructions + source links)\nwindow.BLOG_RECIPE_DB = " + json_str + ";\n"
    atomic_write(js_path, js_str)

    if bundle_out:
        build_self_contained_bundle(repo_root, bundle_out)

    dinner_total = sum(1 for r in recipes if r.get("m") == "Dinner")
    dinner_with_st = sum(1 for r in recipes if r.get("m") == "Dinner" and r.get("st"))
    elapsed = time.time() - t0
    print(f"\n=== BACKFILL COMPLETE in {elapsed:.1f}s ===", flush=True)
    print(f"Newly archived: +{total_archived:,} recipes (0 deleted)", flush=True)
    print(f"Dinner recipes with archived instructions: {dinner_with_st:,}/{dinner_total:,}", flush=True)
    print(f"recipes_db.json: {os.path.getsize(json_path)/(1024*1024):.2f} MB", flush=True)

def main():
    t0 = time.time()
    batch_limit = 120
    bundle_out = None
    if "--batch" in sys.argv:
        batch_limit = int(sys.argv[sys.argv.index("--batch") + 1])
    elif "--target" in sys.argv:
        batch_limit = int(sys.argv[sys.argv.index("--target") + 1])
    if "--bundle" in sys.argv:
        bundle_out = sys.argv[sys.argv.index("--bundle") + 1]

    repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if "--backfill-instructions" in sys.argv:
        idx = sys.argv.index("--backfill-instructions")
        meal_filter = sys.argv[idx + 1] if (idx + 1 < len(sys.argv) and not sys.argv[idx + 1].startswith("--")) else "Dinner"
        backfill_instructions_mode(meal_filter, repo_root, bundle_out)
        return

    json_path = os.path.join(repo_root, "recipes_db.json")
    js_path = os.path.join(repo_root, "recipes_db.js")
    checked_path = os.path.join(repo_root, "scripts", "scrape_checked_urls.json")

    # 1. Load existing database (STRICTLY APPEND-ONLY: NEVER DELETE EXISTING RECIPES)
    existing_recipes = []
    sources = []
    if os.path.exists(json_path):
        with open(json_path, "r", encoding="utf-8") as f:
            prev = json.load(f)
        existing_recipes = prev.get("recipes") or []
        sources = list(prev.get("sources") or [])
        print(f"Loaded existing database: {len(existing_recipes)} recipes across {len(sources)} bloggers (append-only mode).", flush=True)

    # Preserve existing source indices; append any new bloggers cleanly at the end
    source_to_idx = {name: i for i, name in enumerate(sources)}
    for b in BLOGS:
        if b["name"] not in source_to_idx:
            source_to_idx[b["name"]] = len(sources)
            sources.append(b["name"])

    # Index existing URLs, titles per blog, and max sequence ID per blog key
    existing_urls = set()
    existing_titles_by_idx = {}
    max_seq_by_key = {}
    id_re = re.compile(r"^b-([a-z0-9]+)-(\d+)$")
    for r in existing_recipes:
        nu = norm_url(r.get("u"))
        if nu:
            existing_urls.add(nu)
        b_i = r.get("b")
        t_key = re.sub(r"[^a-z0-9]+", "", (r.get("n") or "").lower())
        existing_titles_by_idx.setdefault(b_i, set()).add(t_key)
        m = id_re.match(str(r.get("id") or ""))
        if m:
            k, num = m.group(1), int(m.group(2))
            if num > max_seq_by_key.get(k, 0):
                max_seq_by_key[k] = num

    checked_non_recipes = set()
    if os.path.exists(checked_path):
        try:
            with open(checked_path, "r", encoding="utf-8") as f:
                checked_non_recipes = set(json.load(f))
        except Exception:
            checked_non_recipes = set()

    print(f"Starting incremental polite collection across {len(BLOGS)} blogs (up to +{batch_limit} new recipes/blog)...", flush=True)
    added_recipes = []
    added_non_recipes = []

    with concurrent.futures.ThreadPoolExecutor(max_workers=min(12, len(BLOGS))) as ex:
        futs = {}
        for b in BLOGS:
            b_idx = source_to_idx[b["name"]]
            fut = ex.submit(
                crawl_blog_incremental,
                b_idx,
                b,
                batch_limit,
                existing_urls,
                existing_titles_by_idx.get(b_idx, set()),
                max_seq_by_key.get(b["key"], 0),
                checked_non_recipes,
            )
            futs[fut] = b["name"]

        for fut in concurrent.futures.as_completed(futs):
            bname = futs[fut]
            try:
                recs, non_recs = fut.result()
                added_recipes.extend(recs)
                added_non_recipes.extend(non_recs)
            except Exception as e:
                print(f"  [!] {bname} worker error: {e}", flush=True)

    # 2. Merge strictly append-only (preserve every single existing recipe!)
    merged_recipes = list(existing_recipes) + added_recipes
    assert len(merged_recipes) >= len(existing_recipes), "Safety check failed: recipe count cannot shrink!"

    # Sort globally by rating * log10(reviews + 10) for best Discover browsing order (IDs stay immutable!)
    merged_recipes.sort(key=lambda r: (-(r.get("rt", 0) * math.log10(r.get("rc", 0) + 10)), -(r.get("rc", 0)), r["n"].lower()))

    now_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    payload = {
        "generatedAt": now_iso,
        "lastAddedCount": len(added_recipes),
        "count": len(merged_recipes),
        "sources": sources,
        "aisles": AISLES,
        "recipes": merged_recipes,
    }

    # 3. Atomic writes
    json_str = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    atomic_write(json_path, json_str)
    js_str = "// Auto-generated append-only Food Blog Recipe Library (Schema.org JSON-LD metadata + source links)\nwindow.BLOG_RECIPE_DB = " + json_str + ";\n"
    atomic_write(js_path, js_str)

    # Save checked non-recipe URLs cache so future weekly runs skip them
    checked_non_recipes.update(added_non_recipes)
    atomic_write(checked_path, json.dumps(sorted(checked_non_recipes), ensure_ascii=False))

    if bundle_out:
        build_self_contained_bundle(repo_root, bundle_out)

    meal_counts = Counter(r["m"] for r in merged_recipes)
    blog_counts = Counter(sources[r["b"]] for r in merged_recipes)

    elapsed = time.time() - t0
    print(f"\n=== INCREMENTAL SCRAPE COMPLETE in {elapsed:.1f}s ===", flush=True)
    print(f"Previous recipes: {len(existing_recipes):,}", flush=True)
    print(f"New recipes added: +{len(added_recipes):,}", flush=True)
    print(f"Total recipes now: {len(merged_recipes):,} (0 deleted)", flush=True)
    print(f"recipes_db.json: {os.path.getsize(json_path) / (1024*1024):.2f} MB", flush=True)
    print("By mealType:", dict(meal_counts), flush=True)
    print("By blogger:", dict(blog_counts), flush=True)

if __name__ == "__main__":
    main()
