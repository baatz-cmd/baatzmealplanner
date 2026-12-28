    const DRIVE_RECIPES = [
      {
        "id": "bf-eggs-toast",
        "name": "Scrambled Eggs, Toast & Fruit",
        "mealType": "Breakfast",
        "mainstay": true,
        "servings": 4,
        "time": 10,
        "kidNote": "Quick weekday or weekend family breakfast",
        "tags": [
          "Quick",
          "Kid-Friendly"
        ],
        "ingredients": [
          { "qty": 6, "unit": "each", "item": "eggs", "aisle": "Dairy & Eggs" },
          { "qty": 4, "unit": "slices", "item": "sandwich bread", "aisle": "Bakery & Bread" },
          { "qty": 1, "unit": "tbsp", "item": "butter", "aisle": "Dairy & Eggs" }
        ],
        "notes": "Scramble eggs softly in butter, serve with buttered toast and fresh berries or banana.",
        "costPerServing": 1.45,
        "nutrition": {
          "calories": 295,
          "protein": 16,
          "carbs": 26,
          "fat": 14,
          "fiber": 4
        }
      },
      {
        "id": "bf-oatmeal-berries",
        "name": "Warm Oatmeal with Berries & Honey",
        "mealType": "Breakfast",
        "mainstay": true,
        "servings": 4,
        "time": 10,
        "kidNote": "Top with blueberries, strawberries, or banana slices",
        "tags": [
          "Quick",
          "Kid-Friendly"
        ],
        "ingredients": [
          { "qty": 2, "unit": "cup", "item": "rolled oats", "aisle": "Pantry & Dry Goods" },
          { "qty": 1, "unit": "cup", "item": "milk", "aisle": "Dairy & Eggs" },
          { "qty": 1, "unit": "cup", "item": "fresh berries", "aisle": "Produce" }
        ],
        "notes": "Simmer rolled oats with water/milk 5 min; let Zoe & Clara pick toppings.",
        "costPerServing": 1.25,
        "nutrition": {
          "calories": 250,
          "protein": 9,
          "carbs": 44,
          "fat": 4,
          "fiber": 6
        }
      },
      {
        "id": "bf-yogurt-granola",
        "name": "Yogurt Bowls with Fruit & Granola",
        "mealType": "Breakfast",
        "mainstay": true,
        "servings": 4,
        "time": 5,
        "kidNote": "Fast school-morning breakfast",
        "tags": [
          "Quick",
          "No-Cook"
        ],
        "ingredients": [
          { "qty": 2, "unit": "cup", "item": "Greek yogurt", "aisle": "Dairy & Eggs" },
          { "qty": 1, "unit": "cup", "item": "granola", "aisle": "Pantry & Dry Goods" }
        ],
        "notes": "Spoon yogurt into bowls, top with granola, berries, and a drizzle of honey.",
        "costPerServing": 2.25,
        "nutrition": {
          "calories": 315,
          "protein": 16,
          "carbs": 39,
          "fat": 10,
          "fiber": 4
        }
      },
      {
        "id": "bf-bagels",
        "name": "Toasted Bagels & Cream Cheese",
        "mealType": "Breakfast",
        "mainstay": false,
        "servings": 4,
        "time": 5,
        "kidNote": "Easy busy morning option",
        "tags": [
          "Quick"
        ],
        "ingredients": [
          { "qty": 4, "unit": "each", "item": "bagels", "aisle": "Bakery & Bread" },
          { "qty": 4, "unit": "tbsp", "item": "cream cheese", "aisle": "Dairy & Eggs" }
        ],
        "notes": "Toast bagels and spread with cream cheese; pair with oranges or bananas.",
        "costPerServing": 1.08,
        "nutrition": {
          "calories": 320,
          "protein": 11,
          "carbs": 54,
          "fat": 7,
          "fiber": 2
        }
      },
      {
        "id": "bf-pancakes",
        "name": "Weekend Pancakes & Fruit",
        "mealType": "Breakfast",
        "mainstay": true,
        "servings": 4,
        "time": 20,
        "kidNote": "Fun Saturday/Sunday morning breakfast with Zoe & Clara",
        "tags": [
          "Weekend",
          "Kid-Friendly"
        ],
        "ingredients": [
          { "qty": 2, "unit": "cup", "item": "pancake mix (or flour)", "aisle": "Pantry & Dry Goods" },
          { "qty": 1.5, "unit": "cup", "item": "milk", "aisle": "Dairy & Eggs" },
          { "qty": 2, "unit": "each", "item": "eggs", "aisle": "Dairy & Eggs" },
          { "qty": 0.25, "unit": "cup", "item": "maple syrup", "aisle": "Pantry & Dry Goods" }
        ],
        "notes": "Cook pancakes on lightly buttered griddle; add blueberries or chocolate chips if desired.",
        "costPerServing": 1.4,
        "nutrition": {
          "calories": 380,
          "protein": 19,
          "carbs": 58,
          "fat": 7,
          "fiber": 5
        }
      },
      {
        "id": "ln-leftovers",
        "name": "Dinner Leftovers (Reheat)",
        "mealType": "Lunch",
        "mainstay": true,
        "servings": 1,
        "time": 5,
        "kidNote": "Easy 1-person lunch for Alexandra using last night’s dinner (adds 0 groceries)",
        "tags": [
          "Zero Groceries",
          "Quick"
        ],
        "ingredients": [],
        "notes": "Use leftovers from the previous night’s dinner.",
        "costPerServing": 0,
        "nutrition": {
          "calories": 460,
          "protein": 28,
          "carbs": 42,
          "fat": 18,
          "fiber": 4
        }
      },
      {
        "id": "ln-alex-salad",
        "name": "Big Green Salad with Avocado & Protein",
        "mealType": "Lunch",
        "mainstay": true,
        "servings": 1,
        "time": 10,
        "kidNote": "Quick at-home lunch for Alexandra",
        "tags": [
          "Quick",
          "Healthy"
        ],
        "ingredients": [
          { "qty": 2, "unit": "cup", "item": "mixed salad greens", "aisle": "Produce" },
          { "qty": 0.5, "unit": "each", "item": "avocado", "aisle": "Produce" },
          { "qty": 0.5, "unit": "cup", "item": "cherry tomatoes", "aisle": "Produce" },
          { "qty": 0.25, "unit": "lb", "item": "deli sliced turkey (or grilled chicken)", "aisle": "Meat & Protein" }
        ],
        "notes": "Toss greens, halved cherry tomatoes, sliced avocado, and turkey/chicken with favorite vinaigrette.",
        "costPerServing": 5.95,
        "nutrition": {
          "calories": 395,
          "protein": 30,
          "carbs": 18,
          "fat": 22,
          "fiber": 9
        }
      },
      {
        "id": "ln-hummus-avocado-plate",
        "name": "Avocado Toast & Hummus Veggie Plate",
        "mealType": "Lunch",
        "mainstay": false,
        "servings": 1,
        "time": 10,
        "kidNote": "Light 1-person weekday lunch",
        "tags": [
          "Quick",
          "Plant-Based"
        ],
        "ingredients": [
          { "qty": 2, "unit": "slices", "item": "sourdough or sandwich bread", "aisle": "Bakery & Bread" },
          { "qty": 0.5, "unit": "each", "item": "avocado", "aisle": "Produce" },
          { "qty": 0.25, "unit": "cup", "item": "hummus", "aisle": "Dairy & Eggs" }
        ],
        "notes": "Mash avocado onto toasted bread with salt & chili crisp; serve with hummus & veggies.",
        "costPerServing": 3.15,
        "nutrition": {
          "calories": 445,
          "protein": 16,
          "carbs": 46,
          "fat": 23,
          "fiber": 13
        }
      },
      {
        "id": "ms-tuna-sandwiches",
        "name": "Tuna Fish Sandwiches",
        "mealType": "Lunch",
        "mainstay": true,
        "servings": 4,
        "time": 10,
        "kidNote": "Weekend / at-home lunch favorite (not for school lunchboxes)",
        "tags": [
          "Kid-Friendly",
          "Quick",
          "At-Home Lunch"
        ],
        "ingredients": [
          { "qty": 2, "unit": "can", "item": "canned tuna (5 oz cans)", "aisle": "Pantry & Dry Goods" },
          { "qty": 0.25, "unit": "cup", "item": "mayonnaise", "aisle": "Pantry & Dry Goods" },
          { "qty": 8, "unit": "slices", "item": "sandwich bread", "aisle": "Bakery & Bread" },
          { "qty": 2, "unit": "stalks", "item": "celery (optional)", "aisle": "Produce" }
        ],
        "notes": "Drain tuna well, mix with mayo, optional finely diced celery, salt & pepper. Serve on bread with chips or fruit.",
        "costPerServing": 1.95,
        "nutrition": {
          "calories": 385,
          "protein": 28,
          "carbs": 36,
          "fat": 16,
          "fiber": 6
        }
      },
      {
        "id": "ms-grilled-cheese",
        "name": "Grilled Cheese Sandwiches",
        "mealType": "Lunch",
        "mainstay": true,
        "servings": 4,
        "time": 15,
        "kidNote": "Weekend / at-home hot lunch (not for school lunchboxes) — great with soup",
        "tags": [
          "Kid-Friendly",
          "Quick",
          "At-Home Lunch"
        ],
        "ingredients": [
          { "qty": 8, "unit": "slices", "item": "sandwich bread", "aisle": "Bakery & Bread" },
          { "qty": 8, "unit": "slices", "item": "cheddar or American cheese", "aisle": "Dairy & Eggs" },
          { "qty": 2, "unit": "tbsp", "item": "butter", "aisle": "Dairy & Eggs" }
        ],
        "notes": "Butter outsides of bread, layer cheese inside, griddle over medium-low 3-4 min per side until golden.",
        "costPerServing": 1.6,
        "nutrition": {
          "calories": 440,
          "protein": 22,
          "carbs": 38,
          "fat": 24,
          "fiber": 6
        }
      },
      {
        "id": "drv-spaghetti-turkey-meatballs",
        "name": "Spaghetti & Turkey Meatballs",
        "mealType": "Dinner",
        "mainstay": true,
        "servings": 6,
        "time": 60,
        "kidNote": "Family recipe — big hit with Zoe & Clara; halve red pepper flakes for Clara",
        "tags": [
          "Family Recipe",
          "Kid-Friendly",
          "Pasta"
        ],
        "source": "Google Drive: Spaghetti & Turkey Meatballs",
        "ingredients": [
          { "qty": 2, "unit": "lb", "item": "ground turkey", "aisle": "Meat & Protein" },
          { "qty": 2, "unit": "cup", "item": "grated parmesan cheese", "aisle": "Dairy & Eggs" },
          { "qty": 1, "unit": "each", "item": "eggs", "aisle": "Dairy & Eggs" },
          { "qty": 1.5, "unit": "cup", "item": "bread crumbs", "aisle": "Pantry & Dry Goods" },
          { "qty": 16, "unit": "oz", "item": "spaghetti", "aisle": "Pantry & Dry Goods" },
          { "qty": 3, "unit": "can", "item": "tomato sauce (large cans)", "aisle": "Pantry & Dry Goods" },
          { "qty": 1, "unit": "can", "item": "tomato paste (small can)", "aisle": "Pantry & Dry Goods" },
          { "qty": 4, "unit": "tbsp", "item": "dried basil", "aisle": "Baking & Spices" },
          { "qty": 4, "unit": "tbsp", "item": "dried oregano", "aisle": "Baking & Spices" },
          { "qty": 3, "unit": "tsp", "item": "garlic powder", "aisle": "Baking & Spices" },
          { "qty": 3, "unit": "tsp", "item": "black pepper", "aisle": "Baking & Spices" },
          { "qty": 2, "unit": "tbsp", "item": "granulated sugar", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "red pepper flakes", "aisle": "Baking & Spices" }
        ],
        "notes": "Meatballs (per 1 lb turkey makes ~12 meatballs): Mix parmesan, breadcrumbs, basil, oregano, garlic powder, pepper; blend into turkey with 1/2 egg per lb. Bake at 350°F 20 min/side. Simmer in seasoned tomato sauce + paste + water for 3 hrs.",
        "costPerServing": 5.15,
        "nutrition": {
          "calories": 615,
          "protein": 45,
          "carbs": 62,
          "fat": 19,
          "fiber": 6
        }
      },
      {
        "id": "drv-fajita-seasoning",
        "name": "Chicken Fajitas & Homemade Seasoning",
        "mealType": "Dinner",
        "mainstay": true,
        "servings": 4,
        "time": 30,
        "kidNote": "Build-your-own tortillas! Omit cayenne for Clara",
        "tags": [
          "Quick",
          "Kid-Friendly",
          "Mexican"
        ],
        "source": "Google Drive: Culinary Hill PDF",
        "ingredients": [
          { "qty": 2, "unit": "lb", "item": "chicken breasts or thighs", "aisle": "Meat & Protein" },
          { "qty": 3, "unit": "each", "item": "bell peppers", "aisle": "Produce" },
          { "qty": 1, "unit": "medium", "item": "red onion", "aisle": "Produce" },
          { "qty": 1, "unit": "bunch", "item": "fresh cilantro", "aisle": "Produce" },
          { "qty": 2, "unit": "each", "item": "limes", "aisle": "Produce" },
          { "qty": 1, "unit": "each", "item": "avocado", "aisle": "Produce" },
          { "qty": 8, "unit": "each", "item": "flour tortillas", "aisle": "Bakery & Bread" },
          { "qty": 0.5, "unit": "cup", "item": "sour cream", "aisle": "Dairy & Eggs" },
          { "qty": 4, "unit": "tsp", "item": "chili powder", "aisle": "Baking & Spices" },
          { "qty": 2, "unit": "tsp", "item": "ground cumin", "aisle": "Baking & Spices" },
          { "qty": 2, "unit": "tsp", "item": "paprika", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "garlic powder", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "onion powder", "aisle": "Baking & Spices" },
          { "qty": 2, "unit": "tbsp", "item": "olive oil", "aisle": "Baking & Spices" }
        ],
        "notes": "Seasoning blend: chili powder, cumin, paprika, sugar, garlic & onion powder. Marinate chicken with 2 tbsp seasoning, lime juice, cilantro 30 min; sear 8 min/side, slice, saute peppers & onion 5 min.",
        "costPerServing": 5.65,
        "nutrition": {
          "calories": 560,
          "protein": 46,
          "carbs": 44,
          "fat": 22,
          "fiber": 7
        }
      },
      {
        "id": "drv-pulled-pork",
        "name": "Slow Cooker Pulled Pork",
        "mealType": "Dinner",
        "mainstay": true,
        "servings": 8,
        "time": 505,
        "kidNote": "5 min morning prep! Serve on buns or sliders for Zoe & Clara",
        "tags": [
          "Slow Cooker",
          "Kid-Friendly",
          "Make Ahead"
        ],
        "source": "Google Drive: Fifteen Spatulas PDF",
        "ingredients": [
          { "qty": 4, "unit": "lb", "item": "boneless pork shoulder (pork butt)", "aisle": "Meat & Protein" },
          { "qty": 8, "unit": "each", "item": "hamburger buns", "aisle": "Bakery & Bread" },
          { "qty": 1, "unit": "bottle", "item": "BBQ sauce", "aisle": "Pantry & Dry Goods" },
          { "qty": 1, "unit": "tbsp", "item": "kosher salt", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "black pepper", "aisle": "Baking & Spices" }
        ],
        "notes": "Season pork shoulder with salt & pepper, cook LOW ~8 hrs until 200°F. Rest 20-60 min, shred, toss with strained juices & BBQ sauce.",
        "costPerServing": 3.3,
        "nutrition": {
          "calories": 520,
          "protein": 38,
          "carbs": 42,
          "fat": 21,
          "fiber": 2
        }
      },
      {
        "id": "drv-baked-potato-soup-cozy",
        "name": "Baked Potato Soup (The Cozy Cook)",
        "mealType": "Dinner",
        "mainstay": true,
        "servings": 8,
        "time": 45,
        "kidNote": "Kids love topping their own bowls with cheddar & bacon bits",
        "tags": [
          "Soup",
          "Comfort",
          "Kid-Friendly"
        ],
        "source": "Google Drive: The Cozy Cook PDF",
        "ingredients": [
          { "qty": 2, "unit": "lb", "item": "russet potatoes (4 large)", "aisle": "Produce" },
          { "qty": 1, "unit": "large", "item": "yellow onion", "aisle": "Produce" },
          { "qty": 3, "unit": "cloves", "item": "garlic", "aisle": "Produce" },
          { "qty": 1, "unit": "bunch", "item": "fresh chives", "aisle": "Produce" },
          { "qty": 6, "unit": "slices", "item": "thick-cut bacon", "aisle": "Meat & Protein" },
          { "qty": 2, "unit": "tbsp", "item": "butter", "aisle": "Dairy & Eggs" },
          { "qty": 2, "unit": "cup", "item": "half and half", "aisle": "Dairy & Eggs" },
          { "qty": 0.75, "unit": "cup", "item": "sour cream", "aisle": "Dairy & Eggs" },
          { "qty": 2, "unit": "cup", "item": "sharp cheddar cheese (block)", "aisle": "Dairy & Eggs" },
          { "qty": 3.5, "unit": "cup", "item": "chicken broth", "aisle": "Pantry & Dry Goods" },
          { "qty": 0.25, "unit": "cup", "item": "all-purpose flour", "aisle": "Baking & Spices" },
          { "qty": 0.75, "unit": "tsp", "item": "salt", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "black pepper", "aisle": "Baking & Spices" }
        ],
        "notes": "Crisp bacon (reserve 2 tbsp drippings). Boil & mash potatoes. Saute onion, garlic, butter, flour; whisk in broth & half-and-half, fold in potatoes, sour cream, freshly shredded cheddar.",
        "costPerServing": 2.85,
        "nutrition": {
          "calories": 410,
          "protein": 16,
          "carbs": 30,
          "fat": 25,
          "fiber": 3
        }
      },
      {
        "id": "drv-meatloaf",
        "name": "The Best Meatloaf",
        "mealType": "Dinner",
        "mainstay": true,
        "servings": 8,
        "time": 70,
        "kidNote": "Classic comfort dinner — great leftovers for Alex’s weekday lunches",
        "tags": [
          "Comfort",
          "Kid-Friendly",
          "Spend With Pennies"
        ],
        "source": "Google Drive: Spend With Pennies PDF",
        "ingredients": [
          { "qty": 2, "unit": "lb", "item": "lean ground beef (80/20)", "aisle": "Meat & Protein" },
          { "qty": 0.5, "unit": "medium", "item": "yellow onion", "aisle": "Produce" },
          { "qty": 2, "unit": "tbsp", "item": "fresh parsley", "aisle": "Produce" },
          { "qty": 2, "unit": "each", "item": "eggs", "aisle": "Dairy & Eggs" },
          { "qty": 0.75, "unit": "cup", "item": "milk", "aisle": "Dairy & Eggs" },
          { "qty": 1, "unit": "tsp", "item": "butter", "aisle": "Dairy & Eggs" },
          { "qty": 0.75, "unit": "cup", "item": "Italian bread crumbs", "aisle": "Pantry & Dry Goods" },
          { "qty": 0.5, "unit": "cup", "item": "chili sauce (Heinz style)", "aisle": "Pantry & Dry Goods" },
          { "qty": 0.5, "unit": "cup", "item": "ketchup", "aisle": "Pantry & Dry Goods" },
          { "qty": 2, "unit": "tbsp", "item": "brown sugar", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "Italian seasoning", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "kosher salt", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "black pepper", "aisle": "Baking & Spices" }
        ],
        "notes": "Saute onion in butter. Soak breadcrumbs in eggs & milk. Mix gently with beef & seasonings; shape 8x4\" loaf on baking pan. Bake 350°F 40 min, glaze with chili sauce + ketchup + brown sugar, bake 10-15 min more.",
        "costPerServing": 2.95,
        "nutrition": {
          "calories": 385,
          "protein": 27,
          "carbs": 22,
          "fat": 20,
          "fiber": 1
        }
      },
      {
        "id": "drv-beef-stew",
        "name": "Classic Beef Stew",
        "mealType": "Dinner",
        "mainstay": true,
        "servings": 8,
        "time": 90,
        "kidNote": "Tender veggies & beef — serve with crusty bread",
        "tags": [
          "Comfort",
          "Dutch Oven",
          "Spend With Pennies"
        ],
        "source": "Google Drive: Spend With Pennies PDF",
        "ingredients": [
          { "qty": 2, "unit": "lb", "item": "stewing beef (cubed)", "aisle": "Meat & Protein" },
          { "qty": 1, "unit": "medium", "item": "yellow onion", "aisle": "Produce" },
          { "qty": 1, "unit": "lb", "item": "potatoes", "aisle": "Produce" },
          { "qty": 4, "unit": "each", "item": "carrots", "aisle": "Produce" },
          { "qty": 4, "unit": "stalks", "item": "celery", "aisle": "Produce" },
          { "qty": 0.75, "unit": "cup", "item": "frozen peas", "aisle": "Frozen" },
          { "qty": 6, "unit": "cup", "item": "beef broth", "aisle": "Pantry & Dry Goods" },
          { "qty": 3, "unit": "tbsp", "item": "tomato paste", "aisle": "Pantry & Dry Goods" },
          { "qty": 0.5, "unit": "cup", "item": "red wine (optional)", "aisle": "Pantry & Dry Goods" },
          { "qty": 3, "unit": "tbsp", "item": "olive oil", "aisle": "Baking & Spices" },
          { "qty": 3, "unit": "tbsp", "item": "all-purpose flour", "aisle": "Baking & Spices" },
          { "qty": 2, "unit": "tbsp", "item": "cornstarch", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "dried rosemary", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "garlic powder", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "salt", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "black pepper", "aisle": "Baking & Spices" }
        ],
        "notes": "Brown floured beef in batches, saute onion, deglaze with broth & wine, simmer beef, veggies, tomato paste & rosemary 60-90 min. Thicken with cornstarch slurry, add peas last 5-10 min.",
        "costPerServing": 3.65,
        "nutrition": {
          "calories": 360,
          "protein": 29,
          "carbs": 28,
          "fat": 13,
          "fiber": 4
        }
      },
      {
        "id": "drv-eggplant-pasta",
        "name": "Creamy Roasted Eggplant & Tomato Pasta",
        "mealType": "Dinner",
        "mainstay": false,
        "servings": 3,
        "time": 35,
        "kidNote": "Serve chili crisp on the side for adults; silky pasta sauce for kids",
        "tags": [
          "Plant-Based",
          "Pasta",
          "Dr. Vegan"
        ],
        "source": "Google Drive: Dr. Vegan PDF",
        "ingredients": [
          { "qty": 2, "unit": "medium", "item": "eggplant", "aisle": "Produce" },
          { "qty": 3, "unit": "large", "item": "tomatoes", "aisle": "Produce" },
          { "qty": 7, "unit": "cloves", "item": "garlic", "aisle": "Produce" },
          { "qty": 1, "unit": "bunch", "item": "fresh parsley", "aisle": "Produce" },
          { "qty": 1, "unit": "cup", "item": "oat cream (or heavy cream)", "aisle": "Dairy & Eggs" },
          { "qty": 2, "unit": "tbsp", "item": "vegan parmesan (or parmesan)", "aisle": "Dairy & Eggs" },
          { "qty": 10.5, "unit": "oz", "item": "linguine pasta", "aisle": "Pantry & Dry Goods" },
          { "qty": 2, "unit": "tbsp", "item": "chili crisp", "aisle": "Baking & Spices" },
          { "qty": 3, "unit": "tbsp", "item": "olive oil", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "smoked paprika", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "red pepper flakes", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "salt", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "black pepper", "aisle": "Baking & Spices" }
        ],
        "notes": "Cook halved eggplants, tomatoes & garlic covered in olive oil 20-25 min; peel skins & mash. Stir in spices, chili crisp, parmesan & oat cream; toss with linguine.",
        "costPerServing": 4.95,
        "nutrition": {
          "calories": 590,
          "protein": 16,
          "carbs": 82,
          "fat": 22,
          "fiber": 10
        }
      },
      {
        "id": "drv-chicken-cacciatore",
        "name": "Chicken Cacciatore",
        "mealType": "Dinner",
        "mainstay": false,
        "servings": 6,
        "time": 50,
        "kidNote": "Rich Italian tomato sauce — olives optional for kids",
        "tags": [
          "Italian",
          "One-Pan",
          "Cafe Delites"
        ],
        "source": "Google Drive: Cafe Delites PDF",
        "ingredients": [
          { "qty": 6, "unit": "each", "item": "bone-in skinless chicken thighs", "aisle": "Meat & Protein" },
          { "qty": 1, "unit": "medium", "item": "yellow onion", "aisle": "Produce" },
          { "qty": 6, "unit": "cloves", "item": "garlic", "aisle": "Produce" },
          { "qty": 1, "unit": "small", "item": "yellow bell pepper", "aisle": "Produce" },
          { "qty": 1, "unit": "small", "item": "red bell pepper", "aisle": "Produce" },
          { "qty": 1, "unit": "large", "item": "carrots", "aisle": "Produce" },
          { "qty": 10, "unit": "oz", "item": "mushrooms", "aisle": "Produce" },
          { "qty": 7, "unit": "oz", "item": "roma tomatoes", "aisle": "Produce" },
          { "qty": 1, "unit": "bunch", "item": "fresh thyme, parsley & basil", "aisle": "Produce" },
          { "qty": 28, "unit": "oz", "item": "crushed tomatoes (can)", "aisle": "Pantry & Dry Goods" },
          { "qty": 2, "unit": "tbsp", "item": "tomato paste", "aisle": "Pantry & Dry Goods" },
          { "qty": 0.5, "unit": "cup", "item": "pitted black olives", "aisle": "Pantry & Dry Goods" },
          { "qty": 0.67, "unit": "cup", "item": "red wine (150 ml)", "aisle": "Pantry & Dry Goods" },
          { "qty": 3, "unit": "tbsp", "item": "olive oil", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "dried oregano", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "red pepper flakes", "aisle": "Baking & Spices" }
        ],
        "notes": "Sear chicken thighs 3-4 min/side. Saute veggies & herbs, deglaze with wine, add tomatoes & paste, simmer covered 40 min, add olives last 10 min.",
        "costPerServing": 4.15,
        "nutrition": {
          "calories": 395,
          "protein": 34,
          "carbs": 18,
          "fat": 18,
          "fiber": 4
        }
      },
      {
        "id": "drv-ultimate-potato-soup",
        "name": "Ultimate One-Pot Potato Soup (Sugar Spun Run)",
        "mealType": "Dinner",
        "mainstay": false,
        "servings": 8,
        "time": 30,
        "kidNote": "One-pot with Yukon gold potatoes; omit ancho chili for Clara",
        "tags": [
          "Soup",
          "Quick",
          "One-Pot"
        ],
        "source": "Google Drive: Sugar Spun Run PDF",
        "ingredients": [
          { "qty": 2.5, "unit": "lb", "item": "gold potatoes", "aisle": "Produce" },
          { "qty": 1, "unit": "medium", "item": "yellow onion", "aisle": "Produce" },
          { "qty": 3, "unit": "cloves", "item": "garlic", "aisle": "Produce" },
          { "qty": 6, "unit": "slices", "item": "bacon", "aisle": "Meat & Protein" },
          { "qty": 3, "unit": "tbsp", "item": "butter", "aisle": "Dairy & Eggs" },
          { "qty": 2, "unit": "cup", "item": "milk", "aisle": "Dairy & Eggs" },
          { "qty": 0.67, "unit": "cup", "item": "heavy cream", "aisle": "Dairy & Eggs" },
          { "qty": 0.67, "unit": "cup", "item": "sour cream", "aisle": "Dairy & Eggs" },
          { "qty": 1, "unit": "cup", "item": "cheddar cheese (for topping)", "aisle": "Dairy & Eggs" },
          { "qty": 4, "unit": "cup", "item": "chicken broth", "aisle": "Pantry & Dry Goods" },
          { "qty": 0.33, "unit": "cup", "item": "all-purpose flour", "aisle": "Baking & Spices" },
          { "qty": 0.25, "unit": "tsp", "item": "ancho chili powder", "aisle": "Baking & Spices" },
          { "qty": 1.5, "unit": "tsp", "item": "salt", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "black pepper", "aisle": "Baking & Spices" }
        ],
        "notes": "Cook bacon, saute onion & garlic in butter, stir in flour, add gold potatoes, broth, milk, cream & spices. Boil 10 min, puree half, stir in sour cream & bacon, simmer 15 min.",
        "costPerServing": 2.55,
        "nutrition": {
          "calories": 390,
          "protein": 14,
          "carbs": 34,
          "fat": 22,
          "fiber": 3
        }
      },
      {
        "id": "drv-ham-cabbage-soup",
        "name": "Ham & Cabbage Soup",
        "mealType": "Dinner",
        "mainstay": false,
        "servings": 4,
        "time": 45,
        "kidNote": "Great for leftover holiday ham",
        "tags": [
          "Soup",
          "Hearty",
          "Brooklyn Farm Girl"
        ],
        "source": "Google Drive: Brooklyn Farm Girl PDF",
        "ingredients": [
          { "qty": 2, "unit": "cup", "item": "cooked chopped ham", "aisle": "Meat & Protein" },
          { "qty": 4, "unit": "cup", "item": "shredded green cabbage", "aisle": "Produce" },
          { "qty": 1, "unit": "small", "item": "green bell pepper", "aisle": "Produce" },
          { "qty": 0.5, "unit": "medium", "item": "yellow onion", "aisle": "Produce" },
          { "qty": 2, "unit": "stalks", "item": "celery", "aisle": "Produce" },
          { "qty": 1, "unit": "medium", "item": "carrots", "aisle": "Produce" },
          { "qty": 2, "unit": "tbsp", "item": "butter", "aisle": "Dairy & Eggs" },
          { "qty": 4, "unit": "cup", "item": "chicken broth", "aisle": "Pantry & Dry Goods" },
          { "qty": 3, "unit": "tbsp", "item": "all-purpose flour", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "salt", "aisle": "Baking & Spices" },
          { "qty": 0.25, "unit": "tsp", "item": "white or black pepper", "aisle": "Baking & Spices" }
        ],
        "notes": "Saute veggies in butter 10 min, coat with flour, add broth, cabbage, ham, salt & pepper; simmer 30 min.",
        "costPerServing": 3.05,
        "nutrition": {
          "calories": 255,
          "protein": 18,
          "carbs": 16,
          "fat": 13,
          "fiber": 4
        }
      },
      {
        "id": "drv-granola-bites",
        "name": "No-Bake Granola Bites",
        "mealType": "Snack",
        "mainstay": true,
        "servings": 24,
        "time": 15,
        "kidNote": "Great school snack — Zoe & Clara love rolling them!",
        "tags": [
          "Kid-Friendly",
          "Lunchbox",
          "No-Bake"
        ],
        "source": "Google Drive: Tastes Better From Scratch PDF",
        "ingredients": [
          { "qty": 1.5, "unit": "cup", "item": "rolled oats", "aisle": "Pantry & Dry Goods" },
          { "qty": 1, "unit": "cup", "item": "ground flaxseed", "aisle": "Pantry & Dry Goods" },
          { "qty": 0.67, "unit": "cup", "item": "crispy rice cereal (Rice Krispies)", "aisle": "Pantry & Dry Goods" },
          { "qty": 1, "unit": "cup", "item": "creamy peanut butter", "aisle": "Pantry & Dry Goods" },
          { "qty": 1, "unit": "cup", "item": "mini chocolate chips (or raisins)", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "cup", "item": "honey", "aisle": "Baking & Spices" },
          { "qty": 2, "unit": "tsp", "item": "vanilla extract", "aisle": "Baking & Spices" }
        ],
        "notes": "Mix all ingredients in a large bowl, scoop & roll into balls. Refrigerate up to 2 weeks or freeze.",
        "costPerServing": 0.48,
        "nutrition": {
          "calories": 145,
          "protein": 4,
          "carbs": 17,
          "fat": 7,
          "fiber": 2
        }
      },
      {
        "id": "drv-homemade-pesto",
        "name": "Easy Homemade Basil Pesto",
        "mealType": "Sauces & Basics",
        "mainstay": false,
        "servings": 4,
        "time": 10,
        "kidNote": "Great for pasta or cold school-lunch pesto pasta salad",
        "tags": [
          "Sauce",
          "Quick",
          "Sally's Baking"
        ],
        "source": "Google Drive: Sally's Baking PDF",
        "ingredients": [
          { "qty": 2, "unit": "cup", "item": "fresh basil leaves", "aisle": "Produce" },
          { "qty": 3, "unit": "cloves", "item": "garlic", "aisle": "Produce" },
          { "qty": 1, "unit": "each", "item": "lemon", "aisle": "Produce" },
          { "qty": 0.33, "unit": "cup", "item": "pine nuts", "aisle": "Pantry & Dry Goods" },
          { "qty": 0.33, "unit": "cup", "item": "parmesan cheese (freshly grated)", "aisle": "Dairy & Eggs" },
          { "qty": 0.33, "unit": "cup", "item": "olive oil", "aisle": "Baking & Spices" },
          { "qty": 0.25, "unit": "tsp", "item": "salt", "aisle": "Baking & Spices" }
        ],
        "notes": "Pulse basil, pine nuts, parmesan, garlic; blend in olive oil, 1 tsp lemon juice, salt & pepper.",
        "costPerServing": 2.75,
        "nutrition": {
          "calories": 295,
          "protein": 5,
          "carbs": 4,
          "fat": 29,
          "fiber": 1
        }
      },
      {
        "id": "drv-pie-crust",
        "name": "Homemade Buttery Flaky Pie Crust (2 Crusts)",
        "mealType": "Sauces & Basics",
        "mainstay": false,
        "servings": 2,
        "time": 20,
        "kidNote": "Pair with The Great Pumpkin Pie",
        "tags": [
          "Baking Base",
          "Sally's Baking"
        ],
        "source": "Google Drive: Sally's Baking PDF",
        "ingredients": [
          { "qty": 2.5, "unit": "cup", "item": "all-purpose flour", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "salt", "aisle": "Baking & Spices" },
          { "qty": 6, "unit": "tbsp", "item": "unsalted butter (chilled)", "aisle": "Dairy & Eggs" },
          { "qty": 0.67, "unit": "cup", "item": "vegetable shortening (chilled)", "aisle": "Baking & Spices" }
        ],
        "notes": "Cut cold butter & shortening into flour+salt, add ~1/2 cup ice water slowly, chill 2 discs at least 2 hrs.",
        "costPerServing": 1.55,
        "nutrition": {
          "calories": 1240,
          "protein": 15,
          "carbs": 118,
          "fat": 78,
          "fiber": 4
        }
      },
      {
        "id": "drv-whipped-cream",
        "name": "Homemade Whipped Cream",
        "mealType": "Sauces & Basics",
        "mainstay": false,
        "servings": 8,
        "time": 5,
        "kidNote": "5-minute topping for pie or berries",
        "tags": [
          "Topping",
          "Quick",
          "Sally's Baking"
        ],
        "source": "Google Drive: Sally's Baking PDF",
        "ingredients": [
          { "qty": 1, "unit": "cup", "item": "heavy whipping cream", "aisle": "Dairy & Eggs" },
          { "qty": 2, "unit": "tbsp", "item": "powdered sugar", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "vanilla extract", "aisle": "Baking & Spices" }
        ],
        "notes": "Whip cold cream, powdered sugar, and vanilla 3-4 min to medium peaks.",
        "costPerServing": 0.35,
        "nutrition": {
          "calories": 110,
          "protein": 1,
          "carbs": 3,
          "fat": 11,
          "fiber": 0
        }
      },
      {
        "id": "drv-choc-chip-cookies",
        "name": "The Best Chocolate Chip Cookies",
        "mealType": "Baking & Dessert",
        "mainstay": true,
        "servings": 36,
        "time": 30,
        "kidNote": "No chilling — great afternoon bake with Zoe & Clara",
        "tags": [
          "Cookies",
          "Kid-Friendly",
          "JoyFoodSunshine"
        ],
        "source": "Google Drive: JoyFoodSunshine PDF",
        "ingredients": [
          { "qty": 1, "unit": "cup", "item": "salted butter", "aisle": "Dairy & Eggs" },
          { "qty": 2, "unit": "each", "item": "eggs", "aisle": "Dairy & Eggs" },
          { "qty": 1, "unit": "cup", "item": "granulated sugar", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "cup", "item": "light brown sugar", "aisle": "Baking & Spices" },
          { "qty": 3, "unit": "cup", "item": "all-purpose flour", "aisle": "Baking & Spices" },
          { "qty": 12, "unit": "oz", "item": "chocolate chips (2 cups)", "aisle": "Baking & Spices" },
          { "qty": 2, "unit": "tsp", "item": "vanilla extract", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "baking soda", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "baking powder", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "sea salt", "aisle": "Baking & Spices" }
        ],
        "notes": "Cream butter & sugars, beat in eggs & vanilla, mix dry ingredients & chips. Bake 375°F 8-10 min — pull barely golden.",
        "costPerServing": 0.34,
        "nutrition": {
          "calories": 165,
          "protein": 2,
          "carbs": 22,
          "fat": 8,
          "fiber": 1
        }
      },
      {
        "id": "drv-no-bake-cookies",
        "name": "No-Bake Chocolate Peanut Butter Cookies",
        "mealType": "Baking & Dessert",
        "mainstay": false,
        "servings": 29,
        "time": 33,
        "kidNote": "Fast stovetop fudgy cookies",
        "tags": [
          "Cookies",
          "No-Bake",
          "Cooking Classy"
        ],
        "source": "Google Drive: Cooking Classy PDF",
        "ingredients": [
          { "qty": 0.5, "unit": "cup", "item": "salted butter", "aisle": "Dairy & Eggs" },
          { "qty": 0.5, "unit": "cup", "item": "milk", "aisle": "Dairy & Eggs" },
          { "qty": 1.75, "unit": "cup", "item": "granulated sugar", "aisle": "Baking & Spices" },
          { "qty": 0.33, "unit": "cup", "item": "unsweetened cocoa powder", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "vanilla extract", "aisle": "Baking & Spices" },
          { "qty": 0.67, "unit": "cup", "item": "creamy peanut butter", "aisle": "Pantry & Dry Goods" },
          { "qty": 3, "unit": "cup", "item": "quick oats", "aisle": "Pantry & Dry Goods" }
        ],
        "notes": "Boil butter, sugar, cocoa & milk 60 sec without stirring. Off heat stir in vanilla, PB & quick oats; scoop & set.",
        "costPerServing": 0.24,
        "nutrition": {
          "calories": 150,
          "protein": 3,
          "carbs": 21,
          "fat": 6,
          "fiber": 2
        }
      },
      {
        "id": "drv-sugar-cookies",
        "name": "Soft Cut-Out Sugar Cookies",
        "mealType": "Baking & Dessert",
        "mainstay": false,
        "servings": 24,
        "time": 45,
        "kidNote": "Cookie-cutter decorating project with Zoe & Clara",
        "tags": [
          "Cookies",
          "Holiday",
          "Sally's Baking"
        ],
        "source": "Google Drive: Sally's Baking PDF",
        "ingredients": [
          { "qty": 0.75, "unit": "cup", "item": "unsalted butter", "aisle": "Dairy & Eggs" },
          { "qty": 1, "unit": "each", "item": "eggs", "aisle": "Dairy & Eggs" },
          { "qty": 2.25, "unit": "cup", "item": "all-purpose flour", "aisle": "Baking & Spices" },
          { "qty": 0.75, "unit": "cup", "item": "granulated sugar", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "baking powder", "aisle": "Baking & Spices" },
          { "qty": 0.25, "unit": "tsp", "item": "salt", "aisle": "Baking & Spices" },
          { "qty": 2, "unit": "tsp", "item": "vanilla extract", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "almond extract (optional)", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "jar", "item": "assorted sprinkles", "aisle": "Baking & Spices" }
        ],
        "notes": "Roll dough 1/4\" thick, chill 1-2 hrs, cut shapes, bake 350°F 11-12 min.",
        "costPerServing": 0.29,
        "nutrition": {
          "calories": 135,
          "protein": 2,
          "carbs": 18,
          "fat": 6,
          "fiber": 0
        }
      },
      {
        "id": "drv-blueberry-crumb-bars",
        "name": "Blueberry Crumb Bars",
        "mealType": "Baking & Dessert",
        "mainstay": false,
        "servings": 15,
        "time": 60,
        "kidNote": "Buttery crumb bars — swap with any berry",
        "tags": [
          "Bars",
          "Fruit",
          "Cooking Classy"
        ],
        "source": "Google Drive: Cooking Classy PDF",
        "ingredients": [
          { "qty": 4, "unit": "cup", "item": "fresh blueberries", "aisle": "Produce" },
          { "qty": 1, "unit": "each", "item": "lemon", "aisle": "Produce" },
          { "qty": 1, "unit": "cup", "item": "unsalted butter (chilled)", "aisle": "Dairy & Eggs" },
          { "qty": 1, "unit": "each", "item": "eggs", "aisle": "Dairy & Eggs" },
          { "qty": 3, "unit": "cup", "item": "all-purpose flour", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "cup", "item": "granulated sugar", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "cup", "item": "brown sugar", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "baking powder", "aisle": "Baking & Spices" },
          { "qty": 1.5, "unit": "tsp", "item": "vanilla extract", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tbsp", "item": "cornstarch", "aisle": "Baking & Spices" },
          { "qty": 0.25, "unit": "tsp", "item": "salt", "aisle": "Baking & Spices" }
        ],
        "notes": "Press half crumb dough into 9x13 dish, top with tossed blueberry filling & remaining crumbs, bake 375°F 38-42 min.",
        "costPerServing": 1.05,
        "nutrition": {
          "calories": 295,
          "protein": 4,
          "carbs": 42,
          "fat": 13,
          "fiber": 2
        }
      },
      {
        "id": "drv-choc-cc-cupcakes",
        "name": "Chocolate Cream Cheese Cupcakes",
        "mealType": "Baking & Dessert",
        "mainstay": false,
        "servings": 24,
        "time": 55,
        "kidNote": "Cheesecake center — great for birthdays",
        "tags": [
          "Cupcakes",
          "Chocolate",
          "Life Currents"
        ],
        "source": "Google Drive: Life Currents PDF",
        "ingredients": [
          { "qty": 8, "unit": "oz", "item": "cream cheese", "aisle": "Dairy & Eggs" },
          { "qty": 1, "unit": "each", "item": "eggs", "aisle": "Dairy & Eggs" },
          { "qty": 6, "unit": "oz", "item": "semisweet chocolate chips", "aisle": "Baking & Spices" },
          { "qty": 2.25, "unit": "cup", "item": "all-purpose flour", "aisle": "Baking & Spices" },
          { "qty": 2.5, "unit": "cup", "item": "granulated sugar", "aisle": "Baking & Spices" },
          { "qty": 0.375, "unit": "cup", "item": "unsweetened cocoa powder", "aisle": "Baking & Spices" },
          { "qty": 1.5, "unit": "tsp", "item": "baking soda", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "cup", "item": "vegetable oil", "aisle": "Baking & Spices" },
          { "qty": 1.5, "unit": "tsp", "item": "apple cider vinegar", "aisle": "Baking & Spices" },
          { "qty": 1.5, "unit": "tsp", "item": "vanilla extract", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "salt", "aisle": "Baking & Spices" }
        ],
        "notes": "Fill 24 cupcake liners with 2 tbsp chocolate batter + 1 tbsp cream cheese chocolate-chip filling; bake 350°F 25-30 min.",
        "costPerServing": 0.39,
        "nutrition": {
          "calories": 215,
          "protein": 3,
          "carbs": 31,
          "fat": 9,
          "fiber": 1
        }
      },
      {
        "id": "drv-apple-butter-cake",
        "name": "Apple Butter Cake with Brown Sugar Buttercream",
        "mealType": "Baking & Dessert",
        "mainstay": false,
        "servings": 16,
        "time": 55,
        "kidNote": "Fall layer cake with caramel-molasses frosting",
        "tags": [
          "Cake",
          "Fall"
        ],
        "source": "Google Drive: The View from Great Island PDF",
        "ingredients": [
          { "qty": 2.5, "unit": "cup", "item": "unsalted butter (5 sticks)", "aisle": "Dairy & Eggs" },
          { "qty": 4, "unit": "each", "item": "eggs", "aisle": "Dairy & Eggs" },
          { "qty": 0.5, "unit": "cup", "item": "milk or half and half", "aisle": "Dairy & Eggs" },
          { "qty": 4, "unit": "tbsp", "item": "heavy whipping cream", "aisle": "Dairy & Eggs" },
          { "qty": 1, "unit": "cup", "item": "apple butter", "aisle": "Pantry & Dry Goods" },
          { "qty": 3, "unit": "cup", "item": "all-purpose flour", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tbsp", "item": "baking powder", "aisle": "Baking & Spices" },
          { "qty": 0.75, "unit": "cup", "item": "granulated sugar", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "cup", "item": "brown sugar", "aisle": "Baking & Spices" },
          { "qty": 5, "unit": "cup", "item": "powdered sugar", "aisle": "Baking & Spices" },
          { "qty": 3, "unit": "tbsp", "item": "molasses", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "ground cinnamon", "aisle": "Baking & Spices" },
          { "qty": 0.25, "unit": "tsp", "item": "ground nutmeg", "aisle": "Baking & Spices" },
          { "qty": 0.75, "unit": "tsp", "item": "salt", "aisle": "Baking & Spices" }
        ],
        "notes": "Bake two 8\" cake layers at 350°F 25-35 min. Cool & frost with molasses brown sugar buttercream.",
        "costPerServing": 1.15,
        "nutrition": {
          "calories": 545,
          "protein": 5,
          "carbs": 76,
          "fat": 26,
          "fiber": 1
        }
      },
      {
        "id": "drv-pumpkin-pie",
        "name": "The Great Pumpkin Pie",
        "mealType": "Baking & Dessert",
        "mainstay": false,
        "servings": 8,
        "time": 110,
        "kidNote": "Holiday classic — pair with Homemade Pie Crust & Whipped Cream",
        "tags": [
          "Pie",
          "Holiday",
          "Sally's Baking"
        ],
        "source": "Google Drive: Sally's Baking PDF",
        "ingredients": [
          { "qty": 1, "unit": "can", "item": "pumpkin puree (15 oz)", "aisle": "Pantry & Dry Goods" },
          { "qty": 1, "unit": "each", "item": "pie crust", "aisle": "Bakery & Bread" },
          { "qty": 4, "unit": "each", "item": "eggs", "aisle": "Dairy & Eggs" },
          { "qty": 1, "unit": "cup", "item": "heavy whipping cream", "aisle": "Dairy & Eggs" },
          { "qty": 0.25, "unit": "cup", "item": "milk", "aisle": "Dairy & Eggs" },
          { "qty": 1.25, "unit": "cup", "item": "brown sugar", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tbsp", "item": "cornstarch", "aisle": "Baking & Spices" },
          { "qty": 1.5, "unit": "tsp", "item": "ground cinnamon", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "ground ginger", "aisle": "Baking & Spices" },
          { "qty": 0.25, "unit": "tsp", "item": "ground nutmeg", "aisle": "Baking & Spices" },
          { "qty": 0.125, "unit": "tsp", "item": "ground cloves", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "salt", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "cup", "item": "fresh cranberries (optional)", "aisle": "Produce" }
        ],
        "notes": "Par-bake crust 10+7 min at 375°F. Whisk filling, pour into warm crust, bake 55-60 min. Cool 3 hrs.",
        "costPerServing": 1.55,
        "nutrition": {
          "calories": 385,
          "protein": 6,
          "carbs": 48,
          "fat": 19,
          "fiber": 3
        }
      },
      {
        "id": "drv-vasilopita",
        "name": "Vasilopita (Greek New Year's Cake)",
        "mealType": "Baking & Dessert",
        "mainstay": false,
        "servings": 16,
        "time": 105,
        "kidNote": "Zoe & Clara will love searching for the lucky coin!",
        "tags": [
          "Cake",
          "Holiday",
          "Greek"
        ],
        "source": "Google Drive: My Greek Dish PDF",
        "ingredients": [
          { "qty": 2, "unit": "each", "item": "oranges", "aisle": "Produce" },
          { "qty": 13, "unit": "oz", "item": "butter (375g)", "aisle": "Dairy & Eggs" },
          { "qty": 6, "unit": "each", "item": "eggs", "aisle": "Dairy & Eggs" },
          { "qty": 7, "unit": "oz", "item": "Greek yogurt (200g)", "aisle": "Dairy & Eggs" },
          { "qty": 26.5, "unit": "oz", "item": "self-rising flour (750g)", "aisle": "Baking & Spices" },
          { "qty": 3, "unit": "cup", "item": "granulated sugar", "aisle": "Baking & Spices" },
          { "qty": 3, "unit": "cup", "item": "powdered sugar (glaze)", "aisle": "Baking & Spices" },
          { "qty": 3, "unit": "tsp", "item": "vanilla extract", "aisle": "Baking & Spices" }
        ],
        "notes": "Whip egg whites, cream butter+sugar 20 min, add yolks, citrus, yogurt, fold flour & meringue. Bake 350°F 60 min (do not open oven first 30 min).",
        "costPerServing": 0.95,
        "nutrition": {
          "calories": 490,
          "protein": 8,
          "carbs": 69,
          "fat": 21,
          "fiber": 2
        }
      },
      {
        "id": "drv-pb-frosting",
        "name": "Peanut Butter Frosting",
        "mealType": "Baking & Dessert",
        "mainstay": false,
        "servings": 12,
        "time": 10,
        "kidNote": "Great on chocolate cupcakes",
        "tags": [
          "Frosting",
          "Sugar Spun Run"
        ],
        "source": "Google Drive: Sugar Spun Run PDF",
        "ingredients": [
          { "qty": 1, "unit": "cup", "item": "unsalted butter", "aisle": "Dairy & Eggs" },
          { "qty": 2, "unit": "tbsp", "item": "milk", "aisle": "Dairy & Eggs" },
          { "qty": 1, "unit": "cup", "item": "creamy peanut butter", "aisle": "Pantry & Dry Goods" },
          { "qty": 3, "unit": "cup", "item": "powdered sugar", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tsp", "item": "vanilla extract", "aisle": "Baking & Spices" },
          { "qty": 0.5, "unit": "tsp", "item": "salt", "aisle": "Baking & Spices" }
        ],
        "notes": "Beat butter & peanut butter, add powdered sugar, vanilla, salt & milk.",
        "costPerServing": 0.55,
        "nutrition": {
          "calories": 365,
          "protein": 6,
          "carbs": 36,
          "fat": 23,
          "fiber": 1
        }
      },
      {
        "id": "drv-vanilla-bc-sparrow",
        "name": "Vanilla Buttercream (Sugar & Sparrow)",
        "mealType": "Baking & Dessert",
        "mainstay": false,
        "servings": 12,
        "time": 20,
        "kidNote": "Fluffy 7-min buttercream",
        "tags": [
          "Frosting"
        ],
        "source": "Google Drive: Sugar & Sparrow PDF",
        "ingredients": [
          { "qty": 1, "unit": "cup", "item": "unsalted butter", "aisle": "Dairy & Eggs" },
          { "qty": 2, "unit": "tbsp", "item": "whole milk or heavy whipping cream", "aisle": "Dairy & Eggs" },
          { "qty": 3.5, "unit": "cup", "item": "powdered sugar", "aisle": "Baking & Spices" },
          { "qty": 2, "unit": "tsp", "item": "vanilla extract", "aisle": "Baking & Spices" },
          { "qty": 0.25, "unit": "tsp", "item": "salt", "aisle": "Baking & Spices" }
        ],
        "notes": "Cream butter 7 min, add powdered sugar 1 cup at a time, then vanilla, milk & salt.",
        "costPerServing": 0.44,
        "nutrition": {
          "calories": 295,
          "protein": 0,
          "carbs": 39,
          "fat": 16,
          "fiber": 0
        }
      },
      {
        "id": "drv-vanilla-bc-belle",
        "name": "Vanilla Buttercream Frosting (Belle)",
        "mealType": "Baking & Dessert",
        "mainstay": false,
        "servings": 12,
        "time": 10,
        "kidNote": "Piping frosting for cakes & cupcakes",
        "tags": [
          "Frosting"
        ],
        "source": "Google Drive: Belle of the Kitchen PDF",
        "ingredients": [
          { "qty": 1, "unit": "cup", "item": "unsalted butter", "aisle": "Dairy & Eggs" },
          { "qty": 4.5, "unit": "tbsp", "item": "heavy whipping cream or milk", "aisle": "Dairy & Eggs" },
          { "qty": 4.5, "unit": "cup", "item": "powdered sugar", "aisle": "Baking & Spices" },
          { "qty": 1, "unit": "tbsp", "item": "vanilla extract", "aisle": "Baking & Spices" }
        ],
        "notes": "Beat softened butter, powdered sugar, vanilla, and cream/milk 1 tbsp at a time.",
        "costPerServing": 0.48,
        "nutrition": {
          "calories": 340,
          "protein": 0,
          "carbs": 50,
          "fat": 16,
          "fiber": 0
        }
      },
      {
        "id": "gdoc-moms-stovetop-stuffing",
        "name": "Mom's Ground Beef Stovetop Stuffing",
        "mealType": "Dinner",
        "skill": "Easy",
        "mainstay": true,
        "servings": 6,
        "time": 25,
        "kidNote": "Treasured family recipe card — cozy stovetop favorite; too dry add milk, too wet add bread!",
        "tags": [
          "Family Recipe",
          "Stovetop",
          "Comfort Food",
          "Quick"
        ],
        "source": "Google Doc (Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1Q9CUX5SCxG-zvL1JJf212brvGoO6n6-xT1DtbJS4ZIs/edit",
        "ingredients": [
          {
            "qty": 1,
            "unit": "lb",
            "item": "lean ground beef (80/20)",
            "aisle": "Meat & Protein"
          },
          {
            "qty": 1,
            "unit": "medium",
            "item": "yellow onion",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "stalks",
            "item": "celery",
            "aisle": "Produce"
          },
          {
            "qty": 1,
            "unit": "lb",
            "item": "plain bread cubes",
            "aisle": "Bakery & Bread"
          },
          {
            "qty": 8,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 0.5,
            "unit": "cup",
            "item": "milk",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "dried spices & seasonings",
            "aisle": "Baking & Spices"
          }
        ],
        "notes": "• Brown the Meat & Vegetables\nIn a large skillet over medium heat, brown the ground beef together with the diced onions and celery, simmering until the beef is cooked through and the vegetables are tender. (Drain off excess fat if needed, or leave as-is if using lean beef.)\n• Add Butter & Seasonings\nRight after browning the meat, add the 1/4 lb (1 stick) of butter so it melts into the beef and vegetables, along with poultry seasoning, salt, and black pepper to taste. (Note: You can also melt the butter first to soften the onions and celery before adding the ground beef.)\n• Fold in the Bread Cubes\nAdd the 1 lb of plain bread cubes to the skillet and toss thoroughly until evenly coated with the melted butter, meat, and seasonings.\n• Adjust Moisture\nCheck the consistency of the stuffing—if it is too dry, splash in milk a little at a time until soft and moist; if it is too wet, fold in additional plain bread cubes until it reaches your preferred texture. Keep covered over low heat until ready to serve.\nOriginal Recipe Card Notes:\n• \"Too dry add milk.\"\n• \"Too wet add bread.\"",
        "costPerServing": 2.45,
        "nutrition": {
          "calories": 485,
          "protein": 24,
          "carbs": 42,
          "fat": 24,
          "fiber": 3
        }
      },
      {
        "id": "gdoc-scalloped-potatoes-ham-bake",
        "name": "Scalloped Potatoes and Ham (9x13 Bake)",
        "mealType": "Dinner",
        "skill": "Medium",
        "mainstay": true,
        "servings": 6,
        "time": 70,
        "kidNote": "Fast-track microwave par-cook + cheesy Gouda/cheddar crust — zero stovetop roux needed!",
        "tags": [
          "Family Recipe",
          "Comfort Food",
          "Baked",
          "Weekend"
        ],
        "source": "Google Doc (Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1ACUe-sB0TcqD9D6_r856lFUr0rjiwx6vV7boa220LMk/edit",
        "ingredients": [
          {
            "qty": 2.75,
            "unit": "lb",
            "item": "russet potatoes",
            "aisle": "Produce"
          },
          {
            "qty": 1,
            "unit": "medium",
            "item": "yellow onion",
            "aisle": "Produce"
          },
          {
            "qty": 1.25,
            "unit": "cup",
            "item": "cooked chopped ham",
            "aisle": "Meat & Protein"
          },
          {
            "qty": 1,
            "unit": "cup",
            "item": "Gouda cheese (grated)",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "cup",
            "item": "sharp cheddar cheese (block)",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 3,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "all-purpose flour",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 1,
            "unit": "cup",
            "item": "half and half",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 0.75,
            "unit": "cup",
            "item": "milk",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1.5,
            "unit": "tsp",
            "item": "fresh parsley",
            "aisle": "Produce"
          }
        ],
        "notes": "• Preheat & Prep Dish: Preheat the oven to 375°F. Spray a 9 x 13-inch baking dish with nonstick cooking spray.\n• Slice Vegetables (Do Not Rinse): Peel the potatoes and slice them thinly and evenly (~1/8 inch) using a mandoline or sharp knife. Do not rinse the slices so the surface starch helps thicken the sauce. Thinly slice the onion.\n• Par-Cook Potatoes: Place the sliced potatoes in a large microwave-safe bowl with 2 tablespoons of water. Cover with a microwave-safe plate or plastic wrap and microwave on high for 6–7 minutes, stirring halfway through, until the slices are pliable and slightly tender around the edges.\n• Bottom Layer: Arrange half of the par-cooked potatoes in an even layer in the bottom of the 9 x 13-inch baking dish. Top with all of the sliced onion and the 1 to 1¼ cups of diced ham.\n• Season, Butter & Cheese: Sprinkle evenly with the 2 tablespoons flour, ¾ teaspoon salt, and ¾ teaspoon pepper. Dot the 3 tablespoons of cubed cold butter across the layer, then sprinkle with the 1 cup of grated Gouda and ½ cup of the grated cheddar.\n• Top Potato Layer: Finish with a final layer of the remaining potatoes.\n• Mix Cold Dairy (No Roux Needed): In a measuring cup, whisk or stir together the 1 cup half-and-half and ¾ cup 2% milk until combined.\n• Pour & Top: Pour the cold half-and-half and milk mixture evenly over the casserole (it should come most of the way up the potatoes without submerging the top layer). Sprinkle the remaining ½ cup sharp cheddar over the top.\n• Bake Covered: Cover tightly with foil and place the baking dish on a rimmed baking sheet to catch any drips. Bake at 375°F for 20–25 minutes until the dairy is simmering.\n• Bake Uncovered: Remove the foil and continue baking for 15–20 minutes, until the sauce is thick and bubbly, the cheddar topping is golden brown, and a butter knife slides easily through the center potatoes.\n• Rest & Serve: Let rest for 10 minutes before serving so the starches and cheese finish setting the sauce. Garnish with chopped parsley, if desired.\nNotes & Tips:\n• Why Half-and-Half + 2% Milk Works: Combining 1 cup half-and-half (~12% fat) with ¾ cup 2% milk yields ~7.5% milkfat—richer than whole milk (~3.25%), which helps prevent curdling at 375°F and lets you skip making a stovetop roux.\n• Potato-to-Ham Ratio: Keep roughly a 4:1 ratio of medium potatoes to cups of diced ham (about 4–5 potatoes per 1–1¼ cups ham, or 8–9 potatoes for 2½ cups ham) so the ham flavors the dish rather than overwhelming it.\n• Cheese Choice: Young or medium Gouda melts smoothly into the interior without turning grainy; save sharp cheddar for the top crust.",
        "costPerServing": 3.45,
        "nutrition": {
          "calories": 495,
          "protein": 22,
          "carbs": 44,
          "fat": 26,
          "fiber": 3
        }
      },
      {
        "id": "gdoc-scalloped-potatoes-ham-stovetop",
        "name": "Stovetop-Simmered Scalloped Potatoes and Ham",
        "mealType": "Dinner",
        "skill": "Medium",
        "mainstay": false,
        "servings": 6,
        "time": 60,
        "kidNote": "45-min never-watery version: simmers unrinsed russets in creamy roux before broiling crisp cheddar top",
        "tags": [
          "Family Recipe",
          "Comfort Food",
          "Stovetop",
          "Baked"
        ],
        "source": "Google Doc (Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1mw3Q49eCX-R81NMMUUk5x0RvyIlLzXnKhCpGWNJYEcU/edit",
        "ingredients": [
          {
            "qty": 2.5,
            "unit": "lb",
            "item": "russet potatoes",
            "aisle": "Produce"
          },
          {
            "qty": 1,
            "unit": "medium",
            "item": "yellow onion",
            "aisle": "Produce"
          },
          {
            "qty": 1.5,
            "unit": "cup",
            "item": "cooked chopped ham",
            "aisle": "Meat & Protein"
          },
          {
            "qty": 1,
            "unit": "cup",
            "item": "Gouda cheese (grated)",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "cup",
            "item": "sharp cheddar cheese (block)",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 3,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "all-purpose flour",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 1,
            "unit": "cup",
            "item": "half and half",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 0.75,
            "unit": "cup",
            "item": "milk",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "fresh parsley",
            "aisle": "Produce"
          }
        ],
        "notes": "• Preheat & Prep Dish: Preheat the oven to 400°F with a rack in the upper-middle position. Lightly grease a 9 x 13-inch baking dish with butter or cooking spray.\n• Sauté Onion & Build Roux: Melt the 3 tablespoons of butter in a large Dutch oven or wide pot over medium heat. Add the sliced onion and cook for 4–5 minutes until softened and translucent (this cooks out the raw onion water before it hits the baking dish). Sprinkle the 2 tablespoons of flour over the onions and stir constantly for 1 minute until golden and bubbly.\n• Make the Cream Base: Slowly whisk in the 1 cup half-and-half and ¾ cup 2% milk until completely smooth. Stir in the ¾ teaspoon salt, ½ teaspoon black pepper, and optional ¼ teaspoon garlic powder. Bring to a gentle simmer over medium heat.\n• Simmer Potatoes in the Sauce: Add the unrinsed potato slices to the pot, gently separating any slices that stick together so they are submerged in the liquid. Cover and simmer gently over medium-low heat for 8–10 minutes, stirring carefully from the bottom every 2–3 minutes so the dairy does not scorch, until the potatoes are just tender and the starch has turned the liquid into a thick, velvety sauce.\n• Fold in Ham & Cheese: Remove the pot from the heat. Gently fold in the 1½ cups diced ham, the 1 cup grated Gouda, and ½ cup of the sharp cheddar until melted and evenly coated.\n• Transfer & Top: Pour the entire mixture into the prepared 9 x 13-inch baking dish and spread into an even layer. Sprinkle the remaining ½ cup sharp cheddar evenly across the top.\n• Bake Uncovered to Brown: Bake uncovered at 400°F for 18–22 minutes (no foil needed), until the sauce is thick and bubbling around the edges, the cheddar topping is browned, and a paring knife slides effortlessly into the potatoes.\n• Rest & Serve: Let rest for 10 minutes before serving so the sauce finishes setting. Garnish with chopped parsley, if desired.\nWhy This Version Never Turns Watery:\n• Sweating the onion first cooks off its excess water upfront instead of releasing it into the pan during baking.\n• Building a 1-minute butter-flour roux emulsifies the butterfat and dairy so it cannot split or look greasy.\n• Simmering unrinsed russets directly in the dairy releases potato starch straight into the sauce, thickening it to gravy consistency on the stovetop in under 10 minutes—so you see the exact thickness before it ever goes into the oven.",
        "costPerServing": 3.6,
        "nutrition": {
          "calories": 510,
          "protein": 24,
          "carbs": 43,
          "fat": 27,
          "fiber": 3
        }
      },
      {
        "id": "gdoc-breakfast-bacon-sausage",
        "name": "Breakfast Bacon & Sausage",
        "mealType": "Breakfast",
        "skill": "Easy",
        "mainstay": false,
        "servings": 4,
        "time": 20,
        "kidNote": "400°F sheet-pan oven bacon + skillet-steamed breakfast sausage links",
        "tags": [
          "Breakfast",
          "High Protein",
          "Weekend"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1iUOAoErrlPoWHb4STvE_gByAWNd8HBV8Uyl12Ine9Pg/edit",
        "ingredients": [
          {
            "qty": 8,
            "unit": "slices",
            "item": "thick-cut bacon",
            "aisle": "Meat & Protein"
          },
          {
            "qty": 8,
            "unit": "links",
            "item": "breakfast sausage links",
            "aisle": "Meat & Protein"
          }
        ],
        "notes": "• Oven Method for Bacon (Recommended for Even Crispiness): Preheat the oven to 400°F. Line a rimmed baking sheet with aluminum foil or parchment paper and lay the bacon slices flat in a single layer without overlapping. Bake for 15–20 minutes (longer for thick-cut) until browned and crisp to your liking. Transfer to a paper-towel-lined plate to drain.\n• Stovetop Method for Sausage Links or Patties: Place the sausage links or patties in a large skillet over medium heat. Add 2 tablespoons water for links and cover briefly for 3–4 minutes to cook through evenly, then uncover and brown on all sides for 6–8 minutes total (internal temperature should reach 160°F for pork/beef sausage or 165°F for poultry sausage).\n• Drain excess grease on paper towels and serve warm alongside eggs, pancakes, or toast.\nNotes / Substitutions:\n• Source: Adapted from the household breakfast list in Food items and meals (groups bacon and breakfast sausage together).\n• For faster cleanup on busy mornings, cook only bacon OR sausage as needed rather than both.\n• Save a tablespoon of bacon drippings in a heatproof jar in the fridge if you like cooking fried or scrambled eggs in it later.",
        "costPerServing": 2.95,
        "nutrition": {
          "calories": 360,
          "protein": 19,
          "carbs": 1,
          "fat": 31,
          "fiber": 0
        }
      },
      {
        "id": "gdoc-cheese-omelet",
        "name": "Cheese Omelet",
        "mealType": "Breakfast",
        "skill": "Easy",
        "mainstay": false,
        "servings": 1,
        "time": 7,
        "kidNote": "Fluffy 3-egg folded omelet with melted shredded cheddar",
        "tags": [
          "Quick",
          "High Protein",
          "Kid-Friendly"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/19rBZ3z1Bihae6f6KlMagpCkhzuWb5bx4XvI6KhbI0TI/edit",
        "ingredients": [
          {
            "qty": 3,
            "unit": "each",
            "item": "eggs",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "milk",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 0.33,
            "unit": "cup",
            "item": "sharp cheddar cheese (block)",
            "aisle": "Dairy & Eggs"
          }
        ],
        "notes": "• Whisk the eggs, milk or water, salt, and black pepper together in a bowl until completely smooth and slightly frothy.\n• Melt the butter in an 8-inch nonstick skillet over medium-low heat until it coats the pan and begins to foam gently.\n• Pour the egg mixture into the skillet. As the edges start to set, gently push them inward with a rubber spatula while tilting the pan so raw egg fills the gaps.\n• Once the bottom is set and the top surface is still slightly glossy (about 2–3 minutes), stop stirring and sprinkle the shredded cheese evenly down the center.\n• Cover the skillet for 30 seconds if needed to help the cheese melt, then use a spatula to fold the omelet in half or into thirds.\n• Slide onto a warm plate and serve immediately.\nNotes / Substitutions:\n• Source: Adapted from the household breakfast list in Food items and meals.\n• Freshly grated block cheese melts more smoothly than pre-shredded bagged cheese.\n• Add finely chopped chives or a pinch of paprika on top before serving if desired.",
        "costPerServing": 1.85,
        "nutrition": {
          "calories": 465,
          "protein": 28,
          "carbs": 2,
          "fat": 38,
          "fiber": 0
        }
      },
      {
        "id": "gdoc-classic-pancakes",
        "name": "Classic Pancakes (From Scratch)",
        "mealType": "Breakfast",
        "skill": "Easy",
        "mainstay": true,
        "servings": 4,
        "time": 25,
        "kidNote": "Makes ~12 fluffy homemade pancakes — Zoe & Clara weekend classic!",
        "tags": [
          "Kid-Friendly",
          "Weekend",
          "Breakfast"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1R2zyHQlzacvt9SdKd2ovZy8YH-Fx3vUVkiNUWFAk_z4/edit",
        "ingredients": [
          {
            "qty": 1.5,
            "unit": "cup",
            "item": "all-purpose flour",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 3.5,
            "unit": "tsp",
            "item": "baking powder",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "granulated sugar",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 1.25,
            "unit": "cup",
            "item": "milk",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "each",
            "item": "eggs",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 3,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "tsp",
            "item": "vanilla extract",
            "aisle": "Baking & Spices"
          }
        ],
        "notes": "• In a large bowl, whisk together the flour, baking powder, sugar, and salt.\n• In a separate bowl or measuring cup, whisk together the milk, egg, melted butter, and optional vanilla extract.\n• Pour the wet ingredients into the dry ingredients and gently stir with a spatula just until combined. A few small lumps are fine—do not overmix. Let the batter rest for 5 minutes while heating the griddle.\n• Heat a griddle or large nonstick skillet over medium-low heat and lightly grease with butter.\n• Scoop 1/4 cup of batter per pancake onto the griddle. Cook for 2–3 minutes until bubbles form across the surface and the edges look set.\n• Flip gently and cook the second side for 1–2 minutes until golden brown and cooked through.\n• Serve immediately with butter and maple syrup, or keep finished pancakes warm on a baking sheet in a 200°F oven.\nNotes / Substitutions:\n• Source: Adapted from the household breakfast list in Food items and meals.\n• Stir in 1/2 cup mini chocolate chips or fresh blueberries right after pouring batter onto the griddle for easy variations.\n• Cooked pancakes refrigerate well for up to 3 days or freeze for up to 2 months; reheat in the toaster.",
        "costPerServing": 1.15,
        "nutrition": {
          "calories": 325,
          "protein": 9,
          "carbs": 47,
          "fat": 11,
          "fiber": 2
        }
      },
      {
        "id": "gdoc-everyday-oatmeal",
        "name": "Everyday Oatmeal (Walnuts & Granola)",
        "mealType": "Breakfast",
        "skill": "Easy",
        "mainstay": true,
        "servings": 1,
        "time": 8,
        "kidNote": "Quick stovetop or microwave oats topped with fresh berries, honey, walnuts & Michele's granola",
        "tags": [
          "Quick",
          "High Fiber",
          "Kid-Friendly"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/13TqBt3gb0Hhj2W9SmS6gGH-j6AxwD_5BhGTcEDfzNKs/edit",
        "ingredients": [
          {
            "qty": 0.5,
            "unit": "cup",
            "item": "rolled oats",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 0.5,
            "unit": "cup",
            "item": "milk",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 0.5,
            "unit": "cup",
            "item": "fresh berries",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "tsp",
            "item": "honey",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "chopped walnuts",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 2.5,
            "unit": "tbsp",
            "item": "granola",
            "aisle": "Pantry & Dry Goods"
          }
        ],
        "notes": "• Stovetop Method: Combine oats, water/milk, pinch of salt, and optional cinnamon in a small saucepan over medium heat. Bring to a gentle boil, then reduce heat to low and simmer uncovered for 5–6 minutes, stirring occasionally, until creamy and most of the liquid is absorbed. Remove from heat and let stand 1 minute to thicken.\n• Microwave Method: Combine oats, water/milk, pinch of salt, and optional cinnamon in a tall microwave-safe bowl (leave plenty of headroom so it doesn't boil over). Microwave on high for 2 minutes, stir, then microwave an additional 30–60 seconds until tender and creamy. Let stand 1 minute.\n• Spoon into a serving bowl and top with fresh fruit, a drizzle of honey, chopped walnuts, and a crunchy handful of Michele's almond granola or chocolate chip granola right before eating.\nNotes / Variations:\n• Add a dollop of Fage 0% Greek yogurt on top for extra protein and creamy tang.\n• For extra flavor without extra sugar, cook sliced apple or mashed ripe banana directly into the oats while simmering.\n• Original Household List Reference: Complements the yogurt/granola/nut staples from Food items and meals.",
        "costPerServing": 1.9,
        "nutrition": {
          "calories": 420,
          "protein": 13,
          "carbs": 62,
          "fat": 14,
          "fiber": 8
        }
      },
      {
        "id": "gdoc-french-toast",
        "name": "French Toast (Challah)",
        "mealType": "Breakfast",
        "skill": "Easy",
        "mainstay": true,
        "servings": 4,
        "time": 20,
        "kidNote": "Thick-sliced challah dipped in cinnamon-vanilla custard — pair with oven bacon!",
        "tags": [
          "Kid-Friendly",
          "Weekend",
          "Quick"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1_oB-NkpxbEvaW0ILW1p-iF7KfjGcFEh_eXV1BHp4itk/edit",
        "ingredients": [
          {
            "qty": 1,
            "unit": "loaf",
            "item": "challah bread",
            "aisle": "Bakery & Bread"
          },
          {
            "qty": 4,
            "unit": "each",
            "item": "eggs",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 0.25,
            "unit": "cup",
            "item": "milk",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "granulated sugar",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 1,
            "unit": "tsp",
            "item": "ground cinnamon",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 0.5,
            "unit": "tsp",
            "item": "vanilla extract",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 4,
            "unit": "tbsp",
            "item": "maple syrup",
            "aisle": "Pantry & Dry Goods"
          }
        ],
        "notes": "• If making Sunday bacon alongside the French toast, preheat the oven to 425°F first. Arrange Oscar Mayer bacon slices in a single layer on a lined rimmed baking sheet and bake for 15 minutes until browned and crisp. Drain on paper towels while you cook the French toast.\n• In a shallow dish or wide bowl, whisk together the 4 eggs, 1/4 cup milk, 2 tablespoons sugar, 1 teaspoon cinnamon, 1/2 teaspoon vanilla extract, and 1/4 teaspoon ground nutmeg until smooth and well combined.\n• Heat a large griddle or nonstick skillet over medium heat and melt butter to coat the surface.\n• Dip each thick slice of challah bread into the egg mixture, soaking briefly on both sides so it absorbs the custard evenly without getting soggy.\n• Place the soaked slices on the buttered griddle and cook for 2–3 minutes per side until puffed, golden brown, and cooked through in the center. Add a little fresh butter between batches as needed.\n• Serve warm right away with your favorite toppings and Sunday sides.",
        "costPerServing": 2.65,
        "nutrition": {
          "calories": 490,
          "protein": 16,
          "carbs": 74,
          "fat": 15,
          "fiber": 2
        }
      },
      {
        "id": "gdoc-fried-egg-butter",
        "name": "Fried Egg with Butter",
        "mealType": "Breakfast",
        "skill": "Easy",
        "mainstay": false,
        "servings": 1,
        "time": 5,
        "kidNote": "5-minute sunny-side up or over-easy eggs cooked gently in butter",
        "tags": [
          "Quick",
          "High Protein",
          "Breakfast"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1CS_fNAoxd8tl5hbSSbaMWbFeWuljhCCuhpYVMOnZtVE/edit",
        "ingredients": [
          {
            "qty": 2,
            "unit": "each",
            "item": "eggs",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          }
        ],
        "notes": "• Heat a small nonstick or cast-iron skillet over medium-low heat. Add 1 tablespoon butter and swirl until melted and just beginning to foam, without browning.\n• Crack the eggs individually into a small bowl (to prevent broken yolks or shells) and gently slide them into the skillet.\n• Cook undisturbed for 2–3 minutes until the egg whites are completely set and opaque around the edges.\n• For sunny-side up, optionally spoon warm melted butter over the whites or cover the pan briefly for 30 seconds to set the top. For over-easy, gently flip the eggs with a thin spatula and cook 30–45 seconds longer.\n• Transfer to a plate, season with salt and black pepper, and serve immediately.\nNotes / Substitutions:\n• Source: Adapted from the household breakfast list in Food items and meals.\n• For crispy, lacy edges, raise the heat slightly to medium and add an extra 1/2 tablespoon of butter.\n• Pair with buttered whole grain toast or a toasted bagel if desired.",
        "costPerServing": 0.95,
        "nutrition": {
          "calories": 245,
          "protein": 13,
          "carbs": 1,
          "fat": 21,
          "fiber": 0
        }
      },
      {
        "id": "gdoc-greek-yogurt-walnut-bowl",
        "name": "Greek Yogurt, Honey, Walnut & Granola Bowl",
        "mealType": "Breakfast",
        "skill": "Easy",
        "mainstay": true,
        "servings": 1,
        "time": 3,
        "kidNote": "Fage 0% + Michele's almond granola + walnuts + honey — 3-min weekday staple!",
        "tags": [
          "Quick",
          "No-Cook",
          "High Protein"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1Qp9bbsm2VqzVaqJI1Szc6SlrhLQrbIUNdXxCUkgBAv8/edit",
        "ingredients": [
          {
            "qty": 0.75,
            "unit": "cup",
            "item": "Greek yogurt",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 0.33,
            "unit": "cup",
            "item": "granola",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "chopped walnuts",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "honey",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 0.5,
            "unit": "cup",
            "item": "fresh berries",
            "aisle": "Produce"
          }
        ],
        "notes": "• Spoon the Fage 0% Greek yogurt into a breakfast bowl.\n• Drizzle the honey evenly over the yogurt.\n• Sprinkle the chopped walnuts and granola (plus optional fresh fruit) across the top right before eating so the granola stays crunchy.\n• Serve immediately.\nNotes / Substitutions:\n• Source: Adapted from the household breakfast list in Food items and meals (groups Fage 0% Greek yogurt, honey, walnuts, Michele's almond granola, and chocolate chip granola).\n• Swap Michele's almond granola and chocolate chip granola depending on preference or mix half-and-half.\n• If packing ahead for work or school, keep the granola and walnuts in a separate small container so they stay crisp until ready to eat.",
        "costPerServing": 2.45,
        "nutrition": {
          "calories": 410,
          "protein": 24,
          "carbs": 47,
          "fat": 15,
          "fiber": 5
        }
      },
      {
        "id": "gdoc-ham-cheese-omelet",
        "name": "Ham and Cheese Omelet",
        "mealType": "Breakfast",
        "skill": "Easy",
        "mainstay": false,
        "servings": 1,
        "time": 10,
        "kidNote": "Protein-packed 3-egg omelet with warmed diced ham and melted cheddar",
        "tags": [
          "Quick",
          "High Protein",
          "Breakfast"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1lUBCJ1f3jNvQjFpqSlh4vKvflf08y9OYTIxwelUasVI/edit",
        "ingredients": [
          {
            "qty": 3,
            "unit": "each",
            "item": "eggs",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "milk",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 0.33,
            "unit": "cup",
            "item": "cooked chopped ham",
            "aisle": "Meat & Protein"
          },
          {
            "qty": 0.33,
            "unit": "cup",
            "item": "sharp cheddar cheese (block)",
            "aisle": "Dairy & Eggs"
          }
        ],
        "notes": "• Whisk the eggs, milk or water, salt, and black pepper in a bowl until well blended.\n• In an 8-inch nonstick skillet over medium heat, melt 1 teaspoon butter (optional) and lightly warm the diced ham for 1 minute until heated through. Remove ham to a small plate.\n• Reduce heat to medium-low and melt 1 tablespoon butter in the skillet until foaming gently.\n• Pour in the egg mixture. Gently pull cooked edges inward with a rubber spatula while tilting the pan so liquid egg runs underneath.\n• When the omelet is mostly set on the bottom with a slightly moist surface (about 2–3 minutes), scatter the warm diced ham and shredded cheese over one half.\n• Cook 30–60 seconds until the cheese begins to melt, then fold the plain half over the filling.\n• Slide onto a plate and serve immediately.\nNotes / Substitutions:\n• Source: Adapted from the household breakfast list in Food items and meals.\n• Deli ham (chopped) or leftover holiday ham both work well.\n• To make two smaller kid-sized omelets, divide the mixture and cook sequentially in a 6-inch skillet.",
        "costPerServing": 2.45,
        "nutrition": {
          "calories": 530,
          "protein": 38,
          "carbs": 3,
          "fat": 40,
          "fiber": 0
        }
      },
      {
        "id": "gdoc-hard-boiled-eggs",
        "name": "Hard-Boiled Eggs",
        "mealType": "Breakfast",
        "skill": "Easy",
        "mainstay": false,
        "servings": 6,
        "time": 20,
        "kidNote": "Easy-peel ice-bath method — great for meal prep breakfasts or Zoe & Clara snack boxes",
        "tags": [
          "Make Ahead",
          "High Protein",
          "Snack"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1mKfK8Msg1PY_MEufcMoCKk-_uKZKf_8fWIYxyWPerhU/edit",
        "ingredients": [
          {
            "qty": 6,
            "unit": "each",
            "item": "eggs",
            "aisle": "Dairy & Eggs"
          }
        ],
        "notes": "• Place the eggs in a single layer in a medium saucepan and cover with cold water by about 1 inch.\n• Set the saucepan over high heat and bring the water to a full, rolling boil.\n• As soon as the water boils, turn off the heat, cover the pot tightly with a lid, and remove it from the burner.\n• Let the eggs sit covered for 10 minutes (slightly jammy yolks) to 12 minutes (firm classic hard-boiled yolks).\n• Prepare a bowl with cold water and ice cubes. Using a slotted spoon, transfer the eggs straight from the hot water into the ice bath.\n• Chill for at least 5–10 minutes until cool enough to handle. Gently tap each egg on the counter and peel under cool running water (or refrigerate unpeeled for up to 1 week).\nNotes / Substitutions:\n• Source: Adapted from the household breakfast list in Food items and meals.\n• Slightly older eggs (7–10 days past purchase) peel much more easily than brand-new eggs.\n• Store peeled eggs in an airtight container in the fridge for up to 4–5 days for grab-and-go breakfasts or lunches.",
        "costPerServing": 0.45,
        "nutrition": {
          "calories": 72,
          "protein": 6,
          "carbs": 0,
          "fat": 5,
          "fiber": 0
        }
      },
      {
        "id": "gdoc-scrambled-eggs-butter",
        "name": "Scrambled Eggs with Butter",
        "mealType": "Breakfast",
        "skill": "Easy",
        "mainstay": true,
        "servings": 1,
        "time": 7,
        "kidNote": "Soft, glossy low-and-slow buttered scrambled eggs (1 serving = 3 eggs; scale as needed)",
        "tags": [
          "Quick",
          "High Protein",
          "Kid-Friendly"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1Im-KTJXstqDx0LFzqQctieOe8dtqEa4BorDk8tc2PMk/edit",
        "ingredients": [
          {
            "qty": 3,
            "unit": "each",
            "item": "eggs",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "milk",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          }
        ],
        "notes": "• In a medium bowl, whisk together the eggs, optional milk or water, and salt until the yolks and whites are completely uniform.\n• Melt 1 tablespoon butter in a small nonstick skillet over medium-low heat, coating the bottom and sides.\n• Pour the egg mixture into the warm skillet. Wait 20–30 seconds until the edges begin to set.\n• Using a rubber spatula, gently push the cooked curds from the outer edges toward the center, tilting the pan so uncooked egg flows underneath.\n• Continue folding gently until the eggs form soft, glossy curds that are mostly set with a slight sheen, about 3–4 minutes total.\n• Remove the pan from the heat immediately (residual heat finishes cooking the eggs). Season with black pepper and serve right away.\nNotes / Substitutions:\n• Source: Adapted from the household breakfast list in Food items and meals.\n• For richer eggs, skip the milk and swirl in an extra 1/2 tablespoon cold butter just before taking off the heat.\n• For kids or firmer curds, cook an extra 30–60 seconds on low heat until no wet sheen remains.",
        "costPerServing": 1.3,
        "nutrition": {
          "calories": 325,
          "protein": 19,
          "carbs": 2,
          "fat": 26,
          "fiber": 0
        }
      },
      {
        "id": "gdoc-chicken-veggie-stir-fry",
        "name": "Chicken & Veggie Stir-Fry",
        "mealType": "Dinner",
        "skill": "Easy",
        "mainstay": true,
        "servings": 4,
        "time": 30,
        "kidNote": "Heavy veggie load (broccoli, bell peppers, carrots) in glossy honey-soy-ginger glaze — serve over jasmine rice!",
        "tags": [
          "Quick",
          "Weeknight",
          "High Protein",
          "Heavy Veggie"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1ZQ2uZwvP6FGbgT-AA8l_CoG0XWAiRVkbpbfMFoOL1Sk/edit",
        "ingredients": [
          {
            "qty": 1.5,
            "unit": "lb",
            "item": "chicken breasts or thighs",
            "aisle": "Meat & Protein"
          },
          {
            "qty": 3,
            "unit": "cup",
            "item": "broccoli",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "each",
            "item": "bell peppers",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "medium",
            "item": "carrots",
            "aisle": "Produce"
          },
          {
            "qty": 3,
            "unit": "cloves",
            "item": "garlic",
            "aisle": "Produce"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "fresh ginger",
            "aisle": "Produce"
          },
          {
            "qty": 0.33,
            "unit": "cup",
            "item": "soy sauce",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 0.33,
            "unit": "cup",
            "item": "chicken broth",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "honey",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "rice vinegar",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "cornstarch",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          }
        ],
        "notes": "• Whisk all stir-fry sauce ingredients together in a small bowl until the cornstarch completely dissolves. Set aside.\n• Pat the chicken pieces dry and season lightly with salt and pepper.\n• Heat 1 tablespoon oil in a large wok or 12-inch skillet over medium-high heat. Add the chicken in a single layer and cook for 5–6 minutes, stirring occasionally, until browned and cooked through (165°F internal). Transfer to a plate.\n• Add the remaining 1 tablespoon oil to the hot pan. Add the firmer veggies first (broccoli and carrots) and stir-fry for 3 minutes. Add bell peppers, snap peas, and zucchini and stir-fry another 3–4 minutes until crisp-tender.\n• Clear a small space in the center of the pan, add the garlic and ginger, and cook 30 seconds until fragrant.\n• Return the chicken to the skillet. Give the sauce a quick re-whisk and pour it over everything. Cook, tossing constantly, for 2–3 minutes until the sauce bubbles, thickens, and coats every piece of chicken and vegetable.\n• Garnish with scallions and sesame seeds and serve immediately over hot Steamed White or Jasmine Rice.\nNotes / Variations:\n• Veggie swaps: mushrooms, bok choy, green beans, cauliflower, baby corn, or frozen stir-fry blends all work great.\n• Kid-friendly adjustment: For a milder kid-friendly plate, serve plain cooked chicken and crisp steamed/stir-fried veggies with a small dipping cup of sauce before tossing the rest.\n• Prep tip: Chop veggies and whisk the sauce up to 2 days ahead for a 15-minute weeknight dinner.",
        "costPerServing": 4.25,
        "nutrition": {
          "calories": 385,
          "protein": 42,
          "carbs": 24,
          "fat": 13,
          "fiber": 5
        }
      },
      {
        "id": "gdoc-family-ground-beef-tacos",
        "name": "Family Ground Beef Tacos",
        "mealType": "Dinner",
        "skill": "Easy",
        "mainstay": true,
        "servings": 4,
        "time": 25,
        "kidNote": "Ortega flat-bottom stand-up shells so they don't tip over — huge Zoe & Clara hit!",
        "tags": [
          "Quick",
          "Kid-Friendly",
          "Mexican",
          "Weeknight"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1IIUYza574q3P1RTsoV71dp9wBzszMwMNlGS4V61CcV4/edit",
        "ingredients": [
          {
            "qty": 1,
            "unit": "lb",
            "item": "lean ground beef (80/20)",
            "aisle": "Meat & Protein"
          },
          {
            "qty": 1,
            "unit": "packet",
            "item": "taco seasoning packet",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 1,
            "unit": "box",
            "item": "taco shells",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 0.5,
            "unit": "medium",
            "item": "yellow onion",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "medium",
            "item": "tomatoes",
            "aisle": "Produce"
          },
          {
            "qty": 1,
            "unit": "cup",
            "item": "sharp cheddar cheese (block)",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 0.5,
            "unit": "cup",
            "item": "sour cream",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 0.5,
            "unit": "cup",
            "item": "salsa",
            "aisle": "Pantry & Dry Goods"
          }
        ],
        "notes": "• Preheat the oven to 350°F (or follow the warming instructions on the Ortega shell box) so the stand-up shells get warm and crisp.\n• While the oven heats, prep the toppings: chop the onion and tomato, and place them in small serving bowls alongside shredded cheese, lite sour cream, and Ortega medium taco sauce.\n• Brown the 1 lb lean ground beef in a large skillet over medium-high heat, breaking it up with a wooden spoon or spatula until fully cooked and no longer pink (about 6–8 minutes). Drain off any excess grease.\n• Stir in the packet of taco seasoning and the amount of water directed on the packet. Bring to a simmer over medium heat and cook uncovered for 4–5 minutes, stirring occasionally, until the sauce thickens and evenly coats the beef.\n• Arrange the Ortega stand-up shells upright on a baking sheet and warm in the oven for 5–6 minutes (or until crisp and fragrant).\n• Serve family-style: stand the warmed shells on plates or a platter so they stay upright while everyone builds their tacos with seasoned ground beef, shredded cheese, chopped onion, chopped tomato, lite sour cream, and Ortega medium taco sauce.",
        "costPerServing": 3.85,
        "nutrition": {
          "calories": 545,
          "protein": 32,
          "carbs": 36,
          "fat": 30,
          "fiber": 4
        }
      },
      {
        "id": "gdoc-garlic-butter-pasta",
        "name": "Garlic Butter Pasta",
        "mealType": "Dinner",
        "skill": "Easy",
        "mainstay": true,
        "servings": 4,
        "time": 20,
        "kidNote": "20-min silky Parmesan-garlic-butter noodles — awesome weeknight backup or side for grilled protein",
        "tags": [
          "Quick",
          "Kid-Friendly",
          "Pasta",
          "Weeknight"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1iD1U31y5BXbkKzCGOeBLpQKTDgVQMpr5wZAbTajV8uM/edit",
        "ingredients": [
          {
            "qty": 8,
            "unit": "oz",
            "item": "spaghetti",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 3,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 3,
            "unit": "cloves",
            "item": "garlic",
            "aisle": "Produce"
          },
          {
            "qty": 0.33,
            "unit": "cup",
            "item": "grated parmesan cheese",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "fresh parsley",
            "aisle": "Produce"
          }
        ],
        "notes": "• Bring a large pot of generously salted water to a boil. Cook the pasta until al dente according to package directions. Before draining, scoop out and reserve 1/2 cup of the starchy pasta water. Drain the pasta.\n• Return the empty pot (or use a large skillet) to medium-low heat. Add the butter and olive oil. Once melted, add the minced garlic and sauté gently for 1 minute until fragrant (do not brown).\n• Add the drained hot pasta to the pot along with a splash (about 1/4 cup) of the reserved pasta water. Toss thoroughly so the butter and starch emulsify into a silky light sauce.\n• Remove from heat and stir in the grated Parmesan, parsley (or Italian seasoning), black pepper, and salt to taste. Add additional splashes of pasta water as needed so every strand or piece is lightly coated and glossy.\n• Finish with an optional squeeze of lemon juice or pinch of red pepper flakes and serve immediately.\nNotes / Variations:\n• Kid-friendly winner: Keep the garlic light and serve extra Parmesan on the side.\n• Easy veggie boost: Fold in 2–3 handfuls of baby spinach, steamed broccoli florets, or sautéed zucchini directly into the warm pasta before serving.\n• Pairs cleanly with Grilled Chicken, Pan-Fried Salmon, or Quick Garlic Bread.",
        "costPerServing": 1.35,
        "nutrition": {
          "calories": 355,
          "protein": 11,
          "carbs": 44,
          "fat": 15,
          "fiber": 2
        }
      },
      {
        "id": "gdoc-grilled-chicken-breast",
        "name": "Grilled Chicken Breast",
        "mealType": "Dinner",
        "skill": "Easy",
        "mainstay": true,
        "servings": 4,
        "time": 22,
        "kidNote": "Lemon-garlic-herb marinade — slice thin for kids or top salads the next day!",
        "tags": [
          "Grill",
          "High Protein",
          "Weeknight",
          "Kid-Friendly"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1qmxe3iZ0PHAfWmoVRRgslrSKQG91mb-LXJiqBbTprLU/edit",
        "ingredients": [
          {
            "qty": 1.75,
            "unit": "lb",
            "item": "chicken breasts or thighs",
            "aisle": "Meat & Protein"
          },
          {
            "qty": 3,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 1,
            "unit": "each",
            "item": "lemon",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "cloves",
            "item": "garlic",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "tsp",
            "item": "dried spices & seasonings",
            "aisle": "Baking & Spices"
          }
        ],
        "notes": "• Place the chicken breasts inside a large zip-top bag or between sheets of plastic wrap and gently pound the thickest parts with a meat mallet or rolling pin to an even 3/4-inch thickness so they cook evenly.\n• In a small bowl, whisk together olive oil, lemon juice, garlic, oregano, paprika, salt, and pepper. Pour over the chicken in a bowl or zip-top bag and coat well. Marinate at room temperature for 20 minutes or refrigerate for 30 minutes to 4 hours.\n• Preheat an outdoor grill or grill pan to medium-high heat (about 400°F–425°F) and lightly oil the grates.\n• Remove the chicken from the marinade (shaking off excess) and grill undisturbed for 5–6 minutes per side until lightly charred with grill marks and an instant-read thermometer registers 165°F in the thickest part.\n• Transfer to a cutting board and let rest for 5 minutes before slicing against the grain.\nNotes / Variations:\n• Serving suggestions: Pairs easily with any of the household veggie sides (grilled, roasted, air-fried, sautéed, or steamed) and a starch (steamed rice, roasted potatoes, couscous, or pasta).\n• Quick flavor swaps: Replace lemon/oregano with lime juice + fajita seasoning, or brush with BBQ sauce during the last 2 minutes of grilling.\n• Meal prep tip: Slice leftovers for salads, wraps, or quick grain bowls throughout the week.",
        "costPerServing": 3.45,
        "nutrition": {
          "calories": 335,
          "protein": 45,
          "carbs": 2,
          "fat": 15,
          "fiber": 0
        }
      },
      {
        "id": "gdoc-grilled-chicken-thighs",
        "name": "Grilled Chicken Thighs",
        "mealType": "Dinner",
        "skill": "Easy",
        "mainstay": true,
        "servings": 4,
        "time": 24,
        "kidNote": "Juicy soy-honey-garlic marinated boneless thighs — hard to overcook on the grill!",
        "tags": [
          "Grill",
          "High Protein",
          "Weeknight",
          "Kid-Friendly"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/16aXD0HZsQ2XUWXhlrylusGHe7mEWvhVD1d9EbMIfbuA/edit",
        "ingredients": [
          {
            "qty": 2,
            "unit": "lb",
            "item": "chicken breasts or thighs",
            "aisle": "Meat & Protein"
          },
          {
            "qty": 3,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "soy sauce",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "honey",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 0.5,
            "unit": "each",
            "item": "lemon",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "cloves",
            "item": "garlic",
            "aisle": "Produce"
          },
          {
            "qty": 1.5,
            "unit": "tsp",
            "item": "dried spices & seasonings",
            "aisle": "Baking & Spices"
          }
        ],
        "notes": "• Trim any excess large fat pieces from the chicken thighs and pat dry with paper towels.\n• In a bowl or zip-top bag, whisk together olive oil, soy sauce, honey, lemon juice, garlic, paprika, thyme, salt, and pepper. Add the chicken thighs and toss until thoroughly coated. Marinate for 30 minutes at room temperature or up to 8 hours in the refrigerator.\n• Preheat an outdoor grill or grill pan to medium-high heat (about 400°F) and oil the grates lightly.\n• Place thighs smooth-side down on the grill and cook for 6–7 minutes per side, turning once, until caramelized and an instant-read thermometer reaches 170°F–175°F (thighs stay juicy and tender at this temperature).\n• Rest on a plate loosely tented with foil for 5 minutes before serving.\nNotes / Variations:\n• Bone-in option: Bone-in, skin-on thighs work too: cook over medium heat (375°F), starting skin-side up, then finish over indirect heat for 25–30 minutes total until crisp and 175°F inside.\n• Serving suggestions: Serve with a heavy side of grilled zucchini/peppers or sheet-pan roasted veggies and rice, sweet potatoes, or garlic pasta.\n• Mediterranean twist: Swap soy sauce and honey for an extra tablespoon of lemon juice, dried oregano, and a pinch of cumin.",
        "costPerServing": 3.6,
        "nutrition": {
          "calories": 425,
          "protein": 42,
          "carbs": 6,
          "fat": 25,
          "fiber": 0
        }
      },
      {
        "id": "gdoc-grilled-hot-dogs",
        "name": "Grilled Hot Dogs",
        "mealType": "Dinner",
        "skill": "Easy",
        "mainstay": false,
        "servings": 4,
        "time": 18,
        "kidNote": "Quick 15-min summer grill night with toasted buns and classic toppings bar!",
        "tags": [
          "Quick",
          "Grill",
          "Kid-Friendly",
          "Weeknight"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1Zxs02iub112HKiTilC2t9Hgoz-I9xNxKzmc8JAwznb8/edit",
        "ingredients": [
          {
            "qty": 8,
            "unit": "each",
            "item": "hot dogs",
            "aisle": "Meat & Protein"
          },
          {
            "qty": 8,
            "unit": "each",
            "item": "hot dog buns",
            "aisle": "Bakery & Bread"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          }
        ],
        "notes": "• Preheat the grill to medium heat (about 375°F–400°F) and lightly brush or spray the grates with oil.\n• Optional: lightly score shallow diagonal slits along the hot dogs (helps prevent splitting and adds crispy browned edges).\n• Place the hot dogs perpendicular to the grill grates so they don't roll through. Cook for 5–7 minutes, turning occasionally with tongs, until heated through (160°F internal) and lightly charred in spots.\n• During the last 1–2 minutes of cooking, open the hot dog buns (optionally brushed lightly with butter) and place cut-side down on the upper rack or cooler side of the grill until lightly toasted and warm.\n• Set up the toppings bar in small bowls so everyone can build their own hot dog, and serve immediately.\nNotes / Variations:\n• Kid-friendly tip: Keep plain toasted buns and simple ketchup/mustard on the side, and pair with a fresh fruit platter, raw veggies with dip, or grilled corn/zucchini.\n• Alternative methods: For quick weeknights without firing up the outdoor grill, use a stovetop cast-iron grill pan or air fryer at 390°F for 4–5 minutes.\n• Serving suggestion: Add seasoned side beans or roasted potato wedges for an easy summer cookout dinner.",
        "costPerServing": 2.4,
        "nutrition": {
          "calories": 560,
          "protein": 20,
          "carbs": 48,
          "fat": 32,
          "fiber": 2
        }
      },
      {
        "id": "gdoc-grilled-pork-chops",
        "name": "Grilled Pork Chops",
        "mealType": "Dinner",
        "skill": "Easy",
        "mainstay": true,
        "servings": 4,
        "time": 22,
        "kidNote": "Thick-cut garlic-paprika rubbed pork chops pulled at 145°F for juicy results",
        "tags": [
          "Grill",
          "High Protein",
          "Weeknight"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1Idf6OucJI5aP9igscUkp5HVxziyjLD38Rwz0mE-iRK8/edit",
        "ingredients": [
          {
            "qty": 2,
            "unit": "lb",
            "item": "pork chops (thick-cut)",
            "aisle": "Meat & Protein"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 3.5,
            "unit": "tsp",
            "item": "dried spices & seasonings",
            "aisle": "Baking & Spices"
          }
        ],
        "notes": "• Optional quick brine: Dissolve the salt and brown sugar in cool water in a large bowl. Submerge pork chops and refrigerate 30 minutes to 1 hour. Remove and pat completely dry with paper towels (if brining, reduce salt in the rub to 1/2 teaspoon).\n• Rub each pork chop evenly with olive oil. In a small bowl, mix salt, garlic powder, onion powder, paprika, thyme, and pepper, then coat all sides of the chops generously.\n• Preheat the grill to medium-high heat (about 425°F) and lightly oil the grates.\n• Sear the pork chops over direct heat for 4–5 minutes per side without moving them excessively until a crisp, browned crust forms and the internal temperature reaches 145°F in the thickest part (avoid overcooking to keep them juicy).\n• Transfer to a plate and rest for 5 minutes before serving.\nNotes / Variations:\n• Bone-in chops cook slightly more evenly and stay juicier; thinner 1/2-inch chops only need 2–3 minutes per side.\n• Pairs well with roasted sweet potatoes or baked potatoes and pan-sautéed garlic green beans or air-fried Brussels sprouts.\n• For a sweet-savory glaze, brush with a thin layer of apple cider BBQ sauce or honey mustard during the final 2 minutes of grilling.",
        "costPerServing": 3.55,
        "nutrition": {
          "calories": 385,
          "protein": 44,
          "carbs": 1,
          "fat": 22,
          "fiber": 0
        }
      },
      {
        "id": "gdoc-grilled-steak",
        "name": "Grilled Steak",
        "mealType": "Dinner",
        "skill": "Easy",
        "mainstay": true,
        "servings": 4,
        "time": 22,
        "kidNote": "NY strip or ribeye seared hot with optional garlic-herb butter finish — weekend favorite!",
        "tags": [
          "Grill",
          "High Protein",
          "Weekend"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1MxLphGqdH6bAeyd6rvnAM6-Xse7BjLhAATkP4BFffa8/edit",
        "ingredients": [
          {
            "qty": 2.25,
            "unit": "lb",
            "item": "NY strip or ribeye steak",
            "aisle": "Meat & Protein"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "clove",
            "item": "garlic",
            "aisle": "Produce"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "fresh parsley",
            "aisle": "Produce"
          }
        ],
        "notes": "• Take the steaks out of the refrigerator 20–30 minutes before grilling to take the chill off. Pat completely dry with paper towels (moisture prevents a good sear).\n• Lightly coat both sides with oil and season generously with kosher salt, black pepper, and optional garlic powder.\n• Preheat the grill to high heat (450°F–500°F) on one side for searing, keeping a slightly cooler medium zone for finishing if needed. Clean and lightly oil the grates.\n• Place steaks on the hot zone and grill undisturbed for 4–5 minutes until deeply browned and easily releasing from the grates.\n• Flip once and grill another 3–5 minutes depending on thickness and preferred doneness: 125°F–130°F for medium-rare, 135°F–140°F for medium, or 145°F–150°F for medium-well.\n• Transfer steaks to a cutting board, top with a pat of optional garlic herb butter, and rest loosely tented with foil for 7–10 minutes before slicing against the grain.\nNotes / Variations:\n• Avoid pressing down on the steaks with a spatula while grilling—it squeezes out juices.\n• Classic family pairings: roasted or baked potatoes and grilled veggies (asparagus, zucchini, bell peppers, and onions).\n• Leftover steak slices make great lunches over rice, salads, or sautéed veggies.",
        "costPerServing": 8.95,
        "nutrition": {
          "calories": 580,
          "protein": 52,
          "carbs": 0,
          "fat": 40,
          "fiber": 0
        }
      },
      {
        "id": "gdoc-pan-fried-salmon",
        "name": "Pan-Fried Salmon",
        "mealType": "Dinner",
        "skill": "Easy",
        "mainstay": true,
        "servings": 4,
        "time": 15,
        "kidNote": "15-min crispy-skin salmon with Lemon Garlic Butter OR Honey-Soy Glaze option!",
        "tags": [
          "Quick",
          "Seafood",
          "High Protein",
          "Weeknight"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1CnuLDpSn6pjEtUbUr7VikcMkphQc1A0sEfhWkCDoCC4/edit",
        "ingredients": [
          {
            "qty": 1.5,
            "unit": "lb",
            "item": "salmon fillets",
            "aisle": "Meat & Protein"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 2,
            "unit": "cloves",
            "item": "garlic",
            "aisle": "Produce"
          },
          {
            "qty": 1,
            "unit": "each",
            "item": "lemon",
            "aisle": "Produce"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "fresh parsley",
            "aisle": "Produce"
          }
        ],
        "notes": "• Pat the salmon fillets thoroughly dry on both sides with paper towels (this is the key to crispy skin). Season all over with salt and black pepper.\n• Heat the oil in a large nonstick, stainless steel, or cast-iron skillet over medium-high heat until shimmering.\n• Place salmon fillets skin-side down in the pan, gently pressing the top of each fillet with a spatula for 10 seconds so the skin stays flat against the skillet.\n• Cook undisturbed for 5–6 minutes until the skin is deeply crisp and golden and the salmon is opaque about two-thirds of the way up the side.\n• Flip gently. Reduce heat to medium and add the butter and garlic to the pan (or drizzle in the soy-glaze mixture if using that option). Tilt the pan slightly and spoon the melted garlic butter over the fillets for 2–3 minutes until the center flakes easily (125°F–135°F internal for moist medium salmon, or 145°F for fully firm).\n• Squeeze fresh lemon juice over the fish, garnish with dill or parsley, and serve immediately.\nNotes / Variations:\n• Classic pairing: serve over Steamed White or Jasmine Rice with a heavy side of steamed or roasted broccoli, asparagus, or green beans.\n• If using skinless salmon, reduce first-side searing to 3–4 minutes per side.\n• For extra veggie volume, toss a handful of baby spinach or snap peas into the pan butter right after removing the salmon.",
        "costPerServing": 5.85,
        "nutrition": {
          "calories": 420,
          "protein": 36,
          "carbs": 1,
          "fat": 29,
          "fiber": 0
        }
      },
      {
        "id": "gdoc-air-fried-crispy-veggies",
        "name": "Air-Fried Crispy Veggies",
        "mealType": "Side",
        "skill": "Easy",
        "mainstay": false,
        "servings": 4,
        "time": 20,
        "kidNote": "Crispy 390°F broccoli, Brussels sprouts, cauliflower, or asparagus with Parmesan finish",
        "tags": [
          "Quick",
          "Air Fryer",
          "Side",
          "Veggie"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1hl720HpMRxgdYuEfLTaFiWSoo1zhUPnjzZ4tdpXeKK8/edit",
        "ingredients": [
          {
            "qty": 5.5,
            "unit": "cup",
            "item": "broccoli",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "grated parmesan cheese",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 1,
            "unit": "tsp",
            "item": "dried spices & seasonings",
            "aisle": "Baking & Spices"
          }
        ],
        "notes": "• Wash and pat the vegetables completely dry with a clean kitchen towel or paper towels (dry surfaces are critical for crispiness).\n• Place veggies in a large bowl. Drizzle with oil and sprinkle with salt, garlic powder, onion powder, and black pepper. Toss thoroughly until every piece is lightly coated.\n• Preheat the air fryer to 390°F for 2–3 minutes if your model recommends preheating.\n• Arrange vegetables in the air fryer basket in a single, uncrowded layer (cook in 2 batches if needed so air circulates cleanly and veggies crisp instead of steaming).\n• Air fry, shaking the basket halfway through:\n• Asparagus: 7–9 minutes\n• Broccoli or cauliflower florets: 10–12 minutes\n• Halved Brussels sprouts: 12–15 minutes (add a splash of 1 tablespoon water to the bottom of the drawer for extra tender centers if needed)\n• Check for browned, crispy edges and tender centers. Transfer to a serving bowl and finish with optional fresh lemon juice, Parmesan, or a pinch of flaky salt.\nNotes / Variations:\n• Heavy-veggie bonus: Brussels sprouts and broccoli turn ultra-crispy in the air fryer—making them a favorite side even for picky eaters.\n• Spicy kick: Add 1/2 teaspoon smoked paprika or 1/4 teaspoon cayenne before air frying.\n• Reheating: Reheat leftover veggies at 375°F for 3–4 minutes to bring back the crisp edges.",
        "costPerServing": 1.25,
        "nutrition": {
          "calories": 125,
          "protein": 5,
          "carbs": 9,
          "fat": 8,
          "fiber": 4
        }
      },
      {
        "id": "gdoc-fluffy-quinoa",
        "name": "Fluffy Quinoa",
        "mealType": "Side",
        "skill": "Easy",
        "mainstay": false,
        "servings": 4,
        "time": 25,
        "kidNote": "1:1.75 quinoa-to-broth ratio with 5-min covered steam for light, fluffy grains",
        "tags": [
          "Side",
          "High Fiber",
          "Meal Prep"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1k9eztFxK6Blwyj4QmC_yP_rjA2ZqBp0ak9WcBR2PqOI/edit",
        "ingredients": [
          {
            "qty": 1,
            "unit": "cup",
            "item": "quinoa",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 1.75,
            "unit": "cup",
            "item": "chicken broth",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          }
        ],
        "notes": "• Measure the quinoa into a fine-mesh strainer and rinse thoroughly under cool running water for 1–2 minutes, rubbing the grains gently (this washes off the natural bitter saponin coating). Drain well.\n• Combine the rinsed quinoa, 1 3/4 cups water or broth, and salt in a medium saucepan.\n• Bring to a boil over medium-high heat, then immediately reduce heat to low, cover tightly with a lid, and simmer gently for 15 minutes until all liquid is absorbed and the tiny germ rings appear around each grain.\n• Turn off the heat and let sit covered for 5 minutes.\n• Remove the lid, fluff gently with a fork, and stir in optional olive oil/butter, lemon juice, herbs, and black pepper.\nNotes / Variations:\n• Using slightly less than the usual 2:1 water ratio (1 3/4 cups water per 1 cup quinoa) yields noticeably fluffier, less mushy quinoa.\n• Great protein-rich starch base for Grilled Chicken, Pan-Fried Salmon, and Sheet-Pan Roasted Veggies.\n• Refrigerate leftovers up to 5 days for quick work-from-home lunch bowls or easy reheating.",
        "costPerServing": 0.95,
        "nutrition": {
          "calories": 190,
          "protein": 7,
          "carbs": 28,
          "fat": 6,
          "fiber": 3
        }
      },
      {
        "id": "gdoc-grilled-veggies",
        "name": "Grilled Veggies",
        "mealType": "Side",
        "skill": "Easy",
        "mainstay": false,
        "servings": 4,
        "time": 22,
        "kidNote": "Charred zucchini, bell peppers, red onion, asparagus & mushrooms with balsamic/lemon",
        "tags": [
          "Grill",
          "Side",
          "Heavy Veggie"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/19zLXIwfUCITa-CMu2DM4-MhQzC_3MLFbZb93kPpxvd0/edit",
        "ingredients": [
          {
            "qty": 2,
            "unit": "medium",
            "item": "zucchini",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "each",
            "item": "bell peppers",
            "aisle": "Produce"
          },
          {
            "qty": 1,
            "unit": "medium",
            "item": "red onion",
            "aisle": "Produce"
          },
          {
            "qty": 1,
            "unit": "bunch",
            "item": "asparagus",
            "aisle": "Produce"
          },
          {
            "qty": 8,
            "unit": "oz",
            "item": "mushrooms",
            "aisle": "Produce"
          },
          {
            "qty": 3,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 2,
            "unit": "cloves",
            "item": "garlic",
            "aisle": "Produce"
          }
        ],
        "notes": "• Preheat the grill to medium-high heat (about 400°F–425°F) and lightly oil the grates. (If grilling smaller pieces, preheat a perforated grill basket on the grill.)\n• Toss all prepared vegetables in a large bowl with olive oil, garlic, Italian seasoning, salt, and black pepper until evenly coated.\n• Arrange veggies directly on the grill grates (perpendicular to the bars so asparagus and slices don't fall through).\n• Grill turning occasionally until lightly charred and tender-crisp:\n• Asparagus: 5–7 minutes\n• Zucchini & yellow squash: 6–8 minutes (3–4 mins per side)\n• Bell peppers & mushrooms: 8–10 minutes\n• Red onion rounds: 10–12 minutes\n• Transfer to a serving platter as each vegetable finishes. Drizzle lightly with balsamic glaze or fresh lemon juice and serve warm or at room temperature.\nNotes / Variations:\n• Cut veggies thick so they get smoky grill marks before softening too much.\n• Easy add-ons: sprinkle with crumbled feta or shaved Parmesan right off the grill, or serve leftover grilled veggies chopped into grain bowls and omelets.\n• Pairs effortlessly with Grilled Chicken, Pork Chops, or Steak.",
        "costPerServing": 2.35,
        "nutrition": {
          "calories": 165,
          "protein": 5,
          "carbs": 15,
          "fat": 11,
          "fiber": 4
        }
      },
      {
        "id": "gdoc-lemon-herb-couscous",
        "name": "Lemon Herb Couscous",
        "mealType": "Side",
        "skill": "Easy",
        "mainstay": false,
        "servings": 4,
        "time": 13,
        "kidNote": "13-min Moroccan couscous steamed in broth with bright lemon zest & fresh herbs",
        "tags": [
          "Quick",
          "Side",
          "Weeknight"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1JwZdrtCB-yhKRz6F4erbgGSsMO2zujHG9xal_kvFyM4/edit",
        "ingredients": [
          {
            "qty": 1,
            "unit": "cup",
            "item": "couscous",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 1.25,
            "unit": "cup",
            "item": "chicken broth",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 0.5,
            "unit": "each",
            "item": "lemon",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "fresh parsley",
            "aisle": "Produce"
          }
        ],
        "notes": "• In a medium saucepan with a tight-fitting lid, combine the broth (or water), 1 tablespoon butter or olive oil, and salt. Bring to a boil over medium-high heat.\n• As soon as it boils, remove the pan from the heat. Stir in the dry couscous, cover tightly with the lid, and let stand undisturbed for 5 minutes until all liquid is absorbed.\n• Fluff the couscous thoroughly with a fork to break up any clumps.\n• Drizzle in the extra 1 tablespoon olive oil, fresh lemon zest, lemon juice, chopped herbs, and black pepper. Toss lightly with a fork and serve warm or at room temperature.\nNotes / Variations:\n• Fastest weeknight grain: Ready in about 10 minutes flat with virtually zero active cooking.\n• Veggie & Mediterranean mix-ins: Fold in diced cucumber, halved cherry tomatoes, chopped grilled zucchini, or crumbled feta cheese for a bright grain salad side.\n• Pairs beautifully with Grilled Chicken Breast, Grilled Chicken Thighs, and Pan-Fried Salmon.",
        "costPerServing": 0.9,
        "nutrition": {
          "calories": 225,
          "protein": 6,
          "carbs": 35,
          "fat": 7,
          "fiber": 2
        }
      },
      {
        "id": "gdoc-pan-sauteed-garlic-veggies",
        "name": "Pan-Sautéed Garlic Veggies",
        "mealType": "Side",
        "skill": "Easy",
        "mainstay": false,
        "servings": 4,
        "time": 18,
        "kidNote": "Quick skillet green beans, broccoli, peppers, or zucchini with sliced garlic & lemon",
        "tags": [
          "Quick",
          "Side",
          "Veggie",
          "Weeknight"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/10RyhFW_PI0ivt7lkh2hYP4M6jFSf4HVqkBIXVuBn3ko/edit",
        "ingredients": [
          {
            "qty": 5.5,
            "unit": "cup",
            "item": "green beans",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 3,
            "unit": "cloves",
            "item": "garlic",
            "aisle": "Produce"
          },
          {
            "qty": 0.5,
            "unit": "each",
            "item": "lemon",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "grated parmesan cheese",
            "aisle": "Dairy & Eggs"
          }
        ],
        "notes": "• Wash and thoroughly dry the veggies (excess water makes them steam instead of browning). Cut into uniform bite-sized pieces so everything finishes together.\n• Heat the olive oil (or oil + butter) in a large 12-inch skillet over medium-high heat until shimmering.\n• Add firmer vegetables first (such as green beans or broccoli). Season with salt and pepper and cook undisturbed for 2–3 minutes until lightly browned on one side. Stir and cook another 2–3 minutes.\n• For crisp-tender green beans or broccoli, splash in 2 tablespoons water or broth and cover for 2 minutes, then uncover so liquid evaporates.\n• Add tender veggies (zucchini, peppers, or spinach) and the minced garlic. Sauté tossing frequently for 1–2 minutes until garlic is fragrant (avoid burning the garlic) and greens are bright and wilted.\n• Remove from heat, squeeze fresh lemon juice over the top, and sprinkle with optional Parmesan or red pepper flakes before serving.\nNotes / Variations:\n• Heavy-veggie tip: Baby spinach cooks down drastically—add 4 to 5 big handfuls at the end to bulk up the pan quickly.\n• Quick Asian-inspired spin: Swap olive oil/lemon for toasted sesame oil, soy sauce, and a sprinkle of sesame seeds.\n• Pairing ideas: Pairs well with Pan-Fried Salmon, Grilled Pork Chops, or Garlic Butter Pasta.",
        "costPerServing": 1.35,
        "nutrition": {
          "calories": 120,
          "protein": 4,
          "carbs": 10,
          "fat": 8,
          "fiber": 4
        }
      },
      {
        "id": "gdoc-quick-garlic-bread",
        "name": "Quick Garlic Bread",
        "mealType": "Side",
        "skill": "Easy",
        "mainstay": false,
        "servings": 6,
        "time": 15,
        "kidNote": "15-min crisp buttery garlic bread — optional Parmesan/mozzarella upgrade!",
        "tags": [
          "Quick",
          "Side",
          "Kid-Friendly"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1TqyvDidS0MGAbGVWouu8vjf-rjrA73s2q0Ou9ouk2VA/edit",
        "ingredients": [
          {
            "qty": 1,
            "unit": "loaf",
            "item": "French or Italian bread",
            "aisle": "Bakery & Bread"
          },
          {
            "qty": 4,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 3,
            "unit": "cloves",
            "item": "garlic",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "fresh parsley",
            "aisle": "Produce"
          },
          {
            "qty": 0.33,
            "unit": "cup",
            "item": "grated parmesan cheese",
            "aisle": "Dairy & Eggs"
          }
        ],
        "notes": "• Preheat the oven to 400°F and line a baking sheet with foil or parchment paper.\n• In a small bowl, mash together the softened butter, optional olive oil, minced garlic, parsley, and salt until evenly blended into a spreadable paste.\n• Place the bread halves cut-side up on the prepared baking sheet and spread the garlic butter mixture generously from edge to edge.\n• Bake for 8–10 minutes until the edges are crisp and golden and the butter is bubbly. (For cheesy garlic bread, sprinkle Parmesan/mozzarella on during the last 3–4 minutes and broil briefly for 1–2 minutes until melted and lightly browned—watch closely so it doesn't burn.)\n• Let cool for 1–2 minutes, slice into strips or pieces, and serve warm.\nNotes / Variations:\n• Air fryer option for small batches: bake slices at 360°F for 4–5 minutes until crisp and golden.\n• Pairs effortlessly with Garlic Butter Pasta, Spaghetti and Turkey Meatballs, Chicken Cacciatore, or soups like Baked Potato Soup and Beef Stew.\n• Freeze unbaked, buttered bread halves wrapped tightly in foil; bake straight from frozen at 400°F for 15–18 minutes.",
        "costPerServing": 1.05,
        "nutrition": {
          "calories": 280,
          "protein": 8,
          "carbs": 33,
          "fat": 13,
          "fiber": 2
        }
      },
      {
        "id": "gdoc-roasted-baked-potatoes",
        "name": "Roasted or Baked Potatoes",
        "mealType": "Side",
        "skill": "Easy",
        "mainstay": false,
        "servings": 4,
        "time": 42,
        "kidNote": "Crispy garlic-rosemary roasted Yukon Golds OR classic whole baked russets",
        "tags": [
          "Side",
          "Kid-Friendly",
          "Baked"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1mAHcBsXpuIVVOkA9PyMDUBVtBL5YDKov78bL6bM7Vrs/edit",
        "ingredients": [
          {
            "qty": 2,
            "unit": "lb",
            "item": "russet potatoes",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 1.5,
            "unit": "tsp",
            "item": "dried spices & seasonings",
            "aisle": "Baking & Spices"
          }
        ],
        "notes": "• Oven-Roasted Method (Crispy Diced or Wedges): Preheat oven to 425°F and line a rimmed baking sheet with parchment paper. Scrub potatoes and cut into uniform 3/4- to 1-inch cubes (or wedges). Toss with olive oil, salt, garlic powder, rosemary, and pepper. Spread in a single layer with space between pieces and roast for 30–35 minutes, flipping halfway through, until golden and crisp outside and tender inside.\n• Classic Whole Baked Method: Preheat oven to 400°F. Scrub 4 russet potatoes and dry thoroughly. Prick each potato 5–6 times with a fork, rub with 1 tablespoon olive oil total, and sprinkle generously with kosher salt. Place directly on the oven rack (put foil on the lower rack to catch drips) and bake 50–60 minutes until a fork slides smoothly into the center. Slice open, fluff with a fork, and load with butter, sour cream, cheddar, and chives.\nNotes / Variations:\n• Extra-crispy roasted version: Parboil cut potatoes in salted boiling water for 5 minutes, drain and shake roughly in the colander to roughen the edges, then toss with oil/seasoning and roast at 425°F.\n• Easy seasoning swaps: swap rosemary for smoked paprika + onion powder, or toss hot roasted potatoes with 2 tablespoons grated Parmesan and chopped parsley.\n• Pairs cleanly with Grilled Steak, Pork Chops, Chicken, or Hot Dogs.",
        "costPerServing": 0.85,
        "nutrition": {
          "calories": 240,
          "protein": 5,
          "carbs": 40,
          "fat": 7,
          "fiber": 4
        }
      },
      {
        "id": "gdoc-roasted-sweet-potatoes",
        "name": "Roasted Sweet Potatoes",
        "mealType": "Side",
        "skill": "Easy",
        "mainstay": false,
        "servings": 4,
        "time": 38,
        "kidNote": "Caramelized garlic-paprika sweet potato cubes (optional cinnamon/maple twist!)",
        "tags": [
          "Side",
          "Kid-Friendly",
          "Veggie"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/16IdSvbG0t7C8oBdRTA9GIkGpkzzELjEYyFu_s-2GS7c/edit",
        "ingredients": [
          {
            "qty": 2,
            "unit": "lb",
            "item": "sweet potatoes",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 1.5,
            "unit": "tsp",
            "item": "dried spices & seasonings",
            "aisle": "Baking & Spices"
          }
        ],
        "notes": "• Preheat the oven to 425°F. Line a large rimmed baking sheet with parchment paper.\n• Cut the sweet potatoes into even 3/4-inch cubes so every piece roasts evenly.\n• Place cubes directly on the baking sheet, drizzle with oil, and sprinkle with salt, garlic powder, paprika, black pepper (and optional cinnamon). Toss until thoroughly coated.\n• Spread in a single even layer with space between pieces (avoid piling them up or they will steam).\n• Roast for 25–30 minutes, flipping with a spatula halfway through, until fork-tender inside and nicely browned around the edges.\n• Taste and adjust salt before serving warm.\nNotes / Variations:\n• Crisp-edge trick: Preheat the empty sheet pan in the oven for 5 minutes before adding the oiled cubes (or dust lightly with 1 teaspoon cornstarch before roasting).\n• Pairs naturally with Grilled Pork Chops, Grilled Chicken Breast/Thighs, and green veggies like broccoli or Brussels sprouts.\n• For whole baked sweet potatoes instead: scrub, prick with a fork, rub with oil/salt, and bake at 400°F for 45–55 minutes until tender.",
        "costPerServing": 1.1,
        "nutrition": {
          "calories": 255,
          "protein": 4,
          "carbs": 46,
          "fat": 7,
          "fiber": 7
        }
      },
      {
        "id": "gdoc-seasoned-side-beans",
        "name": "Seasoned Side Beans",
        "mealType": "Side",
        "skill": "Easy",
        "mainstay": false,
        "servings": 4,
        "time": 15,
        "kidNote": "15-min cumin-lime black beans OR rosemary-lemon cannellini beans — great taco or grill side",
        "tags": [
          "Quick",
          "Side",
          "High Fiber",
          "Budget"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1-ushER5hXAzJBcBPKKxMlgvTd0GZWIDDQLkm1znta8Y/edit",
        "ingredients": [
          {
            "qty": 1,
            "unit": "can",
            "item": "canned pinto or black beans",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 2,
            "unit": "cloves",
            "item": "garlic",
            "aisle": "Produce"
          },
          {
            "qty": 0.25,
            "unit": "cup",
            "item": "yellow onion",
            "aisle": "Produce"
          },
          {
            "qty": 0.25,
            "unit": "cup",
            "item": "chicken broth",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 1,
            "unit": "tsp",
            "item": "dried spices & seasonings",
            "aisle": "Baking & Spices"
          }
        ],
        "notes": "• Heat the olive oil in a small saucepan over medium heat. Add optional diced onion and cook for 2–3 minutes until softened.\n• Add the minced garlic and chosen spices/herbs, stirring constantly for 30 seconds until fragrant.\n• Add the drained beans, broth (or water), salt, and black pepper. Stir well and bring to a gentle simmer.\n• Simmer uncovered for 5–7 minutes until warmed through and the liquid slightly thickens. For creamier beans, gently mash a small spoonful of beans against the side of the pot with the back of a spoon and stir in.\n• Remove from heat, stir in fresh lime juice (black beans) or lemon juice (cannellini beans), taste, and adjust seasoning before serving.\nNotes / Variations:\n• Quick fiber & protein side that pairs easily with Grilled Chicken, Grilled Pork Chops, Grilled Hot Dogs, or Steamed Rice.\n• Black bean leftovers are also fantastic alongside ground beef tacos or scooped into burrito bowls.\n• Add a splash of hot sauce or pinch of red pepper flakes for adults who like heat.",
        "costPerServing": 0.65,
        "nutrition": {
          "calories": 145,
          "protein": 7,
          "carbs": 21,
          "fat": 4,
          "fiber": 7
        }
      },
      {
        "id": "gdoc-sheet-pan-roasted-veggies",
        "name": "Sheet-Pan Roasted Veggies",
        "mealType": "Side",
        "skill": "Easy",
        "mainstay": true,
        "servings": 4,
        "time": 32,
        "kidNote": "Heavy veggie load with 3 seasoning options: Lemon-Herb, Garlic-Parmesan, or Balsamic-Herb",
        "tags": [
          "Side",
          "Heavy Veggie",
          "Weeknight"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1Tif4wRiwapDYJgyrxWrtVdhfDzYU290K_SY-U6Pjkho/edit",
        "ingredients": [
          {
            "qty": 3,
            "unit": "cup",
            "item": "broccoli",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "each",
            "item": "bell peppers",
            "aisle": "Produce"
          },
          {
            "qty": 2,
            "unit": "medium",
            "item": "carrots",
            "aisle": "Produce"
          },
          {
            "qty": 3,
            "unit": "tbsp",
            "item": "olive oil",
            "aisle": "Baking & Spices"
          },
          {
            "qty": 0.5,
            "unit": "each",
            "item": "lemon",
            "aisle": "Produce"
          },
          {
            "qty": 1.5,
            "unit": "tsp",
            "item": "dried spices & seasonings",
            "aisle": "Baking & Spices"
          }
        ],
        "notes": "• Preheat the oven to 425°F. Line one large rimmed baking sheet (or two sheets if making a full 8 cups) with parchment paper or foil for easy cleanup.\n• Cut vegetables into uniform pieces so they finish roasting together. Firm veggies (carrots, Brussels sprouts) should be cut smaller than softer veggies (zucchini, bell peppers).\n• Toss veggies on the sheet pan with olive oil, salt, black pepper, and your chosen seasoning blend (hold lemon juice/zest or Parmesan until the end if using those options).\n• Spread vegetables out in a single layer with breathing room between pieces—overcrowding traps steam and stops browning.\n• Roast for 20–25 minutes, stirring or flipping halfway through, until tender inside with golden, caramelized edges. (For Garlic-Parmesan, sprinkle Parmesan on during the final 5 minutes; for Lemon-Herb, squeeze lemon juice and zest right off the pan.)\n• Serve warm straight from the pan.\nNotes / Variations:\n• Double-pan tip: If doubling up for extra veggies, put one sheet on the upper-middle rack and one on the lower-middle rack, swapping and rotating halfway through.\n• Make-ahead bonus: Roasted veggies keep well in the fridge for 4 days—great tossed into pasta, quinoa, omelets, or lunch bowls.\n• Pairs effortlessly with Grilled Chicken Breast, Grilled Pork Chops, or Pan-Fried Salmon.",
        "costPerServing": 1.65,
        "nutrition": {
          "calories": 175,
          "protein": 5,
          "carbs": 16,
          "fat": 11,
          "fiber": 5
        }
      },
      {
        "id": "gdoc-steamed-veggies-herb-butter",
        "name": "Steamed Veggies with Herb Butter or Lemon",
        "mealType": "Side",
        "skill": "Easy",
        "mainstay": false,
        "servings": 4,
        "time": 12,
        "kidNote": "12-min crisp-tender steamed broccoli, green beans, carrots, or snap peas tossed in lemon-herb butter",
        "tags": [
          "Quick",
          "Side",
          "Veggie",
          "Kid-Friendly"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/13a028KsqG2ADcdcXd1chAyCc4n1RGXvj84YZMiDgpKI/edit",
        "ingredients": [
          {
            "qty": 5.5,
            "unit": "cup",
            "item": "broccoli",
            "aisle": "Produce"
          },
          {
            "qty": 1.5,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          },
          {
            "qty": 0.5,
            "unit": "each",
            "item": "lemon",
            "aisle": "Produce"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "fresh parsley",
            "aisle": "Produce"
          }
        ],
        "notes": "• Pour about 1 inch of water into a medium saucepan fitted with a steamer basket and bring to a simmer over medium-high heat.\n• Add the prepared vegetables to the steamer basket, cover tightly with a lid, and steam until bright and crisp-tender:\n• Snap peas & baby spinach: 2–3 minutes\n• Asparagus & zucchini: 3–4 minutes\n• Broccoli, cauliflower, or green beans: 4–6 minutes\n• Sliced carrots: 6–8 minutes\n• Immediately remove the steamer basket from the pot so the veggies stop cooking and stay vibrant green.\n• Transfer veggies to a warm serving bowl. Add butter (or olive oil), salt, black pepper, fresh lemon juice, and optional fresh herbs. Toss gently until coated and glossy.\n• Taste and adjust seasoning before serving.\nNotes / Variations:\n• Ultra-fast microwave option: Place veggies in a microwave-safe bowl with 2 tablespoons water, cover with a damp paper towel or plate, and microwave on high for 3–5 minutes until crisp-tender. Drain well, then toss with butter, salt, and lemon.\n• Pairing ideas: Great low-effort pairing alongside Pan-Fried Salmon, Grilled Chicken, or Steak when you want dinner on the table fast.\n• Kid-friendly tip: For kids, keep a small portion plain with just butter and a pinch of salt before adding lemon and herbs.",
        "costPerServing": 1.15,
        "nutrition": {
          "calories": 95,
          "protein": 4,
          "carbs": 9,
          "fat": 5,
          "fiber": 4
        }
      },
      {
        "id": "gdoc-steamed-white-jasmine-rice",
        "name": "Steamed White or Jasmine Rice",
        "mealType": "Side",
        "skill": "Easy",
        "mainstay": true,
        "servings": 5,
        "time": 28,
        "kidNote": "Reliable 1:1.5 jasmine rice ratio (~4.5 cups cooked) — pairs with stir-fry, salmon & grilled chicken",
        "tags": [
          "Side",
          "Kid-Friendly",
          "Weeknight",
          "Budget"
        ],
        "source": "Google Doc (Meal Recipes)",
        "sourceUrl": "https://docs.google.com/document/d/1WIJrmfIj3i3B9ewM3qLkFUE9NusSuzxTwdYgH_u9LjA/edit",
        "ingredients": [
          {
            "qty": 1.5,
            "unit": "cup",
            "item": "jasmine rice",
            "aisle": "Pantry & Dry Goods"
          },
          {
            "qty": 1,
            "unit": "tbsp",
            "item": "butter",
            "aisle": "Dairy & Eggs"
          }
        ],
        "notes": "• Place the rice in a fine-mesh strainer and rinse thoroughly under cool running water for 30–60 seconds until the water runs mostly clear (removes excess starch so the rice stays fluffy instead of gummy). Drain well.\n• Combine the rinsed rice, 2 1/4 cups water, salt, and optional butter or oil in a medium saucepan with a tight-fitting lid.\n• Bring to a boil over medium-high heat, uncovered.\n• Once boiling, stir once, reduce heat to the lowest simmer, and cover tightly with the lid. Cook undisturbed for 15 minutes (12 minutes for some jasmine brands—do not peek or lift the lid).\n• Turn off the heat and leave the pot covered on the burner for 5–10 minutes so the residual steam finishes cooking the top grains.\n• Fluff gently with a fork and serve hot.\nNotes / Variations:\n• Rice cooker method: Add rinsed rice, salt, and water up to the machine's 1.5-cup line (or 1:1.25 water ratio in most Japanese/electric cookers), press cook, and let rest 5 minutes on Keep Warm.\n• Pairs seamlessly with Chicken & Veggie Stir-Fry, Pan-Fried Salmon, Grilled Chicken, and Seasoned Side Beans.\n• Easy upgrades: swap water for chicken broth, or fold in 2 tablespoons chopped fresh cilantro + juice of 1/2 lime after fluffing.",
        "costPerServing": 0.45,
        "nutrition": {
          "calories": 225,
          "protein": 4,
          "carbs": 45,
          "fat": 3,
          "fiber": 1
        }
      }
    ];

