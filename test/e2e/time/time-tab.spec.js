// E2E: the Time tab's panel structure — which of the four panels (Time,
// Reset, Chronoforge, Void Space) are visible on a fresh tab. Panel internals
// live in the per-panel specs (time-panel, reset-panel, chronoforge-panel,
// void-space-panel).
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");
const { panel, openTimeTab } = require("./helpers");

let consoleErrors;

test.beforeEach(async ({ page }) => {
  await interceptCoinGecko(page);
  consoleErrors = observeErrors(page);
  await loadGame(page);
});

test.afterEach(() => {
  expectNoRealErrors(consoleErrors);
});

test("a fresh tab shows only the Time and Reset panels", async ({ page }) => {
  await openTimeTab(page);

  // All four panels stay in the DOM; the gated ones are display:none.
  await expect(panel(page, "Time")).toBeVisible();
  await expect(panel(page, "Reset")).toBeVisible();
  await expect(panel(page, "Chronoforge")).toBeHidden();
  await expect(panel(page, "Void Space")).toBeHidden();
});
