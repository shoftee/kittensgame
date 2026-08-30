// E2E: the Fix Cryochamber button (classes.ui.time.FixCryochamberBtnController)
// and the shift-click / ctrl-click buy-count modifiers, including the global
// `buyType` flow from core.js's buyItem.
const { test, expect } = require("@playwright/test");
const { waitForGamePage, observeErrors } = require("../helpers");

const FIX_BTN = ".tabInner.Time .btn";
const FIX_LABEL = "Fix Cryochamber";

async function loadGame(page) {
  await page.goto("/");
  await waitForGamePage(page);
}

// Put the game into a state where the Fix Cryochamber button renders and can
// actually fix: Time tab visible, timeCrystals unlocked, usedCryochambers > 0,
// fix resources stocked.
async function setupCryochambers(page, { used = 3 } = {}) {
  await page.evaluate((usedCount) => {
    // The Time tab is gated on the `calendar` tech; the Fix button itself on
    // the `chronoforge` workshop upgrade.
    game.science.get("calendar").researched = true;
    game.workshop.get("chronoforge").researched = true;
    game.unlock({ tabs: ["time"] });

    const tc = game.resPool.get("timeCrystal");
    tc.unlocked = true;
    tc.value = 100000;
    game.resPool.get("void").value = 100000;
    game.resPool.get("temporalFlux").value = 1000000;

    const vsu = game.time.getVSU("usedCryochambers");
    vsu.val = usedCount;
    vsu.unlocked = true;

    game.render();
    game.ui.render();
  }, used);
  // Open the Time tab.
  await page.locator("a.tab.Time").click();
  await expect(page.locator(".tabInner.Time")).toBeVisible();
}

// The Fix Cryochamber button in the rendered Time tab.
const fixButton = (page) =>
  page.locator(FIX_BTN).filter({ hasText: FIX_LABEL });

test.describe("Fix Cryochamber button", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    // Block the hodl bitcoin price request to avoid CORS noise.
    await page.route(
      (url) =>
        url.hostname === "api.coingecko.com" &&
        url.pathname === "/api/v3/simple/price",
      (route) =>
        route.fulfill({
          contentType: "application/json",
          body: JSON.stringify({ bitcoin: { usd: 63918 } }),
        }),
    );

    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("button is hidden when the chronoforge upgrade is not researched", async ({
    page,
  }) => {
    // Tab unlocked, cryochambers used, resources stocked — but chronoforge
    // (the button's own gate in updateVisible) not researched.
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.unlock({ tabs: ["time"] });
      const tc = game.resPool.get("timeCrystal");
      tc.unlocked = true;
      tc.value = 100000;
      const vsu = game.time.getVSU("usedCryochambers");
      vsu.val = 3;
      vsu.unlocked = true;
      game.render();
      game.ui.render();
    });
    await page.locator("a.tab.Time").click();
    await expect(page.locator(".tabInner.Time")).toBeVisible();

    await expect(fixButton(page)).not.toBeVisible();
  });

  test("plain click fixes exactly one cryochamber", async ({ page }) => {
    await setupCryochambers(page, { used: 3 });

    await expect(fixButton(page)).toBeVisible();
    await fixButton(page).click();

    const used = await page.evaluate(
      () => game.time.getVSU("usedCryochambers").val,
    );
    expect(used).toBe(2);
  });

  test("shift-click fixes all remaining cryochambers", async ({ page }) => {
    await setupCryochambers(page, { used: 5 });

    await expect(fixButton(page)).toBeVisible();
    await fixButton(page).click({ modifiers: ["Shift"] });

    const used = await page.evaluate(
      () => game.time.getVSU("usedCryochambers").val,
    );
    expect(used).toBe(0);
  });

  test("ctrl-click fixes a batch of 10 (clamped to remaining)", async ({
    page,
  }) => {
    await setupCryochambers(page, { used: 4 });

    await expect(fixButton(page)).toBeVisible();
    await fixButton(page).click({ modifiers: ["Control"] });

    const used = await page.evaluate(
      () => game.time.getVSU("usedCryochambers").val,
    );
    expect(used).toBe(0);
  });

  test("global buyType leaked from a prior buyItem does not trigger buy-all", async ({
    page,
  }) => {
    // core.js's buyItem sets the GLOBAL `buyType = "all"` on shift-click.
    // FixCryochamber's own buyItem shadows it with `var buyType;` and must
    // not observe the leaked value — a plain click must fix exactly one even
    // after a shift-click polluted the global.
    await setupCryochambers(page, { used: 3 });

    // Pollute the global the same way core.js does.
    await page.evaluate(() => {
      window.buyType = "all";
    });

    await expect(fixButton(page)).toBeVisible();
    await fixButton(page).click(); // plain click, no modifiers

    const used = await page.evaluate(
      () => game.time.getVSU("usedCryochambers").val,
    );
    expect(used).toBe(2);
  });

  test("button disappears once every cryochamber is fixed", async ({
    page,
  }) => {
    await setupCryochambers(page, { used: 1 });

    await expect(fixButton(page)).toBeVisible();
    await fixButton(page).click();

    await expect(fixButton(page)).not.toBeVisible();
  });

  test.afterEach(async () => {
    // No shared benign-error filter list exists at this replay stage; filter
    // inline. Noise: React 18 warnings, the blocked coingecko fetch, and the
    // KGNet server (localhost:7780) that isn't running in tests.
    const realErrors = consoleErrors.filter(
      (e) =>
        !e.includes("Warning:") &&
        !e.includes("coingecko") &&
        !e.includes("KGNet request failed") &&
        !e.includes("ERR_CONNECTION_REFUSED"),
    );
    expect(realErrors).toEqual([]);
  });
});
