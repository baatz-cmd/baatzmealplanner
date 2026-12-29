# Baatz Meal Planner — Cart Filler (Chrome Extension)

Semi-automatic grocery cart filler for **Brendon & Alex** across your 4 primary Potomac (`20854`) stores:
- **Amazon Grocery Delivery** (`amazon.com` Fresh)
- **Costco Delivery** (`sameday.costco.com`)
- **Wegmans Pickup** (`www.wegmans.com/shop` — make sure top bar is set to **Curbside Pickup**, not "In Store")
- **Giant #106** (`giantfood.com`)

**Safety guarantees:**
- Runs 100% locally in your own Chrome browser (stores **no** passwords — uses your already-signed-in store tabs).
- **Never checks out or places an order** — stops at your cart so you always review quantities, substitutions, delivery/pickup slots, and checkout yourself.
- Pauses cleanly if a store asks you to sign in or verify, or if an item isn't a confident match.

---

## 1-Minute Install (For Both Brendon & Alex — No Coding Required)

1. **Download the folder:**
   - **Easiest (from Google Drive):** Open your **`Meal Planner`** Drive folder, download **`baatz-cart-filler.zip`**, and double-click to unzip it into a folder you keep (e.g., `Documents/baatz-cart-filler`).
   - *(Or from GitHub: use the `extensions/baatz-cart-filler` folder from `baatz-cmd/baatzmealplanner`.)*
2. Open Google Chrome and go to: **`chrome://extensions`**
3. Turn ON **Developer mode** (toggle switch in the top-right corner).
4. Click **Load unpacked** (top-left) and select the unzipped **`baatz-cart-filler`** folder.
5. Click the puzzle-piece icon in Chrome's toolbar and **pin** **Baatz Cart Filler** (green cart icon) for 1-click access!

---

## How to Use It Each Week

1. Sign into the store(s) you're ordering from in Chrome (**Amazon**, **Costco Same-Day**, **Wegmans**, or **Giant** — make sure Wegmans is set to **Pickup** and Potomac/Rockville store!).
2. Open your bookmarked **Baatz Family Meal Planner** tab, set your active shopping days (`From Wed`, `Thu–Sun`, or `All 7d`), and click **`⚡ Optimize Stores`**.
3. Click the **Baatz Cart Filler** extension icon in Chrome's toolbar and click **`⟳ Pull from Tab`** (it grabs all 4 stores' active unchecked lists in 1 click—or you can upload/paste a **Cart JSON** file from `Shop / Export ↗`).
4. Pick a store tab (**Amazon**, **Costco**, **Wegmans**, or **Giant**), confirm **⚡ Semi-Auto** mode, and click **`▶ Start Semi-Auto`**.
   - **Confident matches** are highlighted green and added to your cart automatically.
   - **Ambiguous / out-of-stock items** pause with a floating bar in the bottom-right corner—pick the item you want, click Add to Cart on the store page, and tap **`✓ Added — Next →`** (or **`⏭ Skip`**).
5. When finished, click **`🛒 Open [Store] Cart ↗`** to review quantities, adjust multi-pack sizes if needed, pick your delivery/pickup window, and check out!
