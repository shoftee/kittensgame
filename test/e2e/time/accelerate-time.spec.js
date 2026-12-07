// E2E: the Tempus Fugit button (classes.ui.time.AccelerateTimeBtn) in the
// Time tab's time-control widget. The button and its on/off toggle link both
// route through AccelerateTimeBtnController.buyItem, which flips
// game.time.isAccelerated (and refuses to accelerate without temporal flux).
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const ACCEL_BTN = ".tabInner.Time .btn";
const ACCEL_LABEL = /tempus fugit/i;

// Unlock the Time tab and stock temporal flux so acceleration can be toggled.
async function setupTimeTab(page) {
  await page.evaluate(() => {
    game.science.get("calendar").researched = true;
    game.unlock({ tabs: ["time"] });
    const flux = game.resPool.get("temporalFlux");
    flux.unlocked = true;
    flux.value = 1000;
    game.render();
    game.ui.render();
  });
  await page.locator("a.tab.Time").click();
  await expect(page.locator(".tabInner.Time")).toBeVisible();
}

const accelerateButton = (page) =>
  page.locator(ACCEL_BTN).filter({ hasText: ACCEL_LABEL }).first();

const toggleLink = (page) =>
  accelerateButton(page).locator("a[href='#']").first();

test.describe("Tempus Fugit button e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("renders an off-state toggle when time is not accelerated", async ({
    page,
  }) => {
    await setupTimeTab(page);

    await expect(accelerateButton(page)).toBeVisible();
    await expect(toggleLink(page)).toHaveText("off");
    expect(await page.evaluate(() => game.time.isAccelerated)).toBe(false);
  });

  test("clicking the toggle accelerates time and flips the label to on", async ({
    page,
  }) => {
    await setupTimeTab(page);

    await expect(toggleLink(page)).toHaveText("off");
    await toggleLink(page).click();

    await expect(toggleLink(page)).toHaveText("on");
    expect(await page.evaluate(() => game.time.isAccelerated)).toBe(true);
  });

  test("clicking the toggle again returns to the off state", async ({
    page,
  }) => {
    await setupTimeTab(page);

    await toggleLink(page).click();
    await expect(toggleLink(page)).toHaveText("on");
    await toggleLink(page).click();

    await expect(toggleLink(page)).toHaveText("off");
    expect(await page.evaluate(() => game.time.isAccelerated)).toBe(false);
  });

  test("toggling consumes temporal flux while accelerated", async ({
    page,
  }) => {
    await setupTimeTab(page);

    const fluxBefore = await page.evaluate(
      () => game.resPool.get("temporalFlux").value,
    );
    await toggleLink(page).click();
    await expect(toggleLink(page)).toHaveText("on");

    // The accelerated tick drains 1 flux per tick (5/s); wait long enough for
    // at least one tick to elapse and confirm the stock is shrinking.
    await page.waitForTimeout(600);
    const fluxAfter = await page.evaluate(
      () => game.resPool.get("temporalFlux").value,
    );
    expect(fluxAfter).toBeLessThan(fluxBefore);
  });

  test("without flux the toggle stays off", async ({ page }) => {
    await setupTimeTab(page);
    await page.evaluate(() => {
      game.resPool.get("temporalFlux").value = 0;
    });

    await toggleLink(page).click();

    // buyItem resets isAccelerated to false when flux is exhausted:
    expect(await page.evaluate(() => game.time.isAccelerated)).toBe(false);
    await expect(toggleLink(page)).toHaveText("off");
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
