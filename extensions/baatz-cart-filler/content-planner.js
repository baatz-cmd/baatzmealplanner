/**
 * Lightweight read-only bridge injected on Baatz Family Meal Planner tabs.
 * Reads the live #baatz-cart-bridge JSON element (which always reflects the
 * user's active partial-week days, hide-on-hand setting, and store assignments).
 */
(() => {
  if (window.__BAATZ_PLANNER_BRIDGE_LOADED__) return;
  window.__BAATZ_PLANNER_BRIDGE_LOADED__ = true;

  function readBridgePayload() {
    const el = document.getElementById('baatz-cart-bridge');
    if (el && el.textContent && el.textContent.trim()) {
      try {
        return JSON.parse(el.textContent);
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg && msg.type === 'READ_MEAL_PLANNER_CART') {
      const payload = readBridgePayload();
      if (payload) {
        sendResponse({ ok: true, payload });
      } else {
        sendResponse({ ok: false, error: 'Open the Baatz Meal Planner tab (refresh once after updating) so the shopping list bridge is ready.' });
      }
      return true;
    }
  });
})();
