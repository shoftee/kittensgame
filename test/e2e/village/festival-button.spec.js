// E2E: the Hold Festival button in the Village tab's Management panel
// (classes.village.ui.FestivalButton). Gated on the drama tech; clicking
// starts a one-year festival and spends its resources.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  interceptCoinGecko,
  observeErrors,
  expectNoRealErrors,
} = require("../helpers");
const { addKittens, openVillageTab } = require("./helpers");

const FESTIVAL_BTN = "Hold Festival";

const festivalButton = (page) =>
  page
    .locator(".tabInner.Village .btn.modern")
    .filter({ hasText: FESTIVAL_BTN });

async function setupFestival(page, resources) {
  await page.evaluate((seed) => {
    game.science.get("drama").researched = true;
    for (const [name, value] of Object.entries(seed)) {
      game.resPool.get(name).value = value;
    }
  }, resources);
  await addKittens(page, 5);
  await openVillageTab(page);
}

test.describe("Festival button e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("hidden without drama", async ({ page }) => {
    await addKittens(page, 5);
    await openVillageTab(page);

    await expect(festivalButton(page)).toBeHidden();
  });

  test("clicking holds a one-year festival and spends its price", async ({
    page,
  }) => {
    await setupFestival(page, {
      manpower: 2000,
      culture: 6000,
      parchment: 3500,
    });
    await expect(festivalButton(page)).toBeVisible();

    await festivalButton(page).click();

    await expect
      .poll(() => page.evaluate(() => game.calendar.festivalDays))
      .toBe(400);
    expect(await page.evaluate(() => game.resPool.get("manpower").value)).toBe(
      500,
    );
    expect(await page.evaluate(() => game.resPool.get("culture").value)).toBe(
      1000,
    );
    expect(await page.evaluate(() => game.resPool.get("parchment").value)).toBe(
      1000,
    );
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
