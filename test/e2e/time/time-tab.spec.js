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

const mark = (page) =>
  page.evaluate(() => {
    const btn = document.querySelector(".tabInner.Time .btn.modern");
    const panelContainer = document.querySelector(
      ".tabInner.Time .panelContainer",
    );
    btn.__probeNode = true;
    panelContainer.__probeNode = true;
  });

const nodesSurvive = (page) =>
  page.evaluate(() => {
    const btn = document.querySelector(".tabInner.Time .btn.modern");
    const panelContainer = document.querySelector(
      ".tabInner.Time .panelContainer",
    );
    return {
      btnSurvived: !!btn.__probeNode && btn.isConnected,
      panelSurvived: !!panelContainer.__probeNode && panelContainer.isConnected,
    };
  });

test("keeps the tab DOM alive across renders and ticks", async ({ page }) => {
  await openTimeTab(page);

  await mark(page);
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => game.render());
    await page.waitForTimeout(250);
  }

  const result = await nodesSurvive(page);
  expect(result.btnSurvived).toBe(true);
  expect(result.panelSurvived).toBe(true);
});

test("keeps the tab DOM alive across a dirty-tab round trip", async ({
  page,
}) => {
  await openTimeTab(page);

  await mark(page);
  await page.locator("a.tab.Bonfire").click();
  await page.evaluate(() => game.render());
  await page.locator("a.tab.Time").click();

  const result = await nodesSurvive(page);
  expect(result.btnSurvived).toBe(true);
  expect(result.panelSurvived).toBe(true);
});
