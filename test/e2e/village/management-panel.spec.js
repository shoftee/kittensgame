// E2E: the Village tab's Management panel — its 5-kitten visibility gate and
// the happiness readout, including the festival duration line while a
// festival runs.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  interceptCoinGecko,
  observeErrors,
  expectNoRealErrors,
  overrideGameEffects,
  tick,
} = require("../helpers");
const { addKittens, openVillageTab, villagePanel } = require("./helpers");

const managementPanel = (page) => villagePanel(page, "Management");

test.describe("Management panel e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("hidden while the village has fewer than 5 kittens", async ({
    page,
  }) => {
    await openVillageTab(page);

    await expect(managementPanel(page)).toBeHidden();
  });

  test("reveals the happiness readout at 5 kittens", async ({ page }) => {
    // Pin happiness at 62% through the effect system so the tick cannot
    // recompute it mid-assertion (5 kittens incur no population penalty).
    await page.evaluate(overrideGameEffects, { happiness: -38 });
    await page.evaluate(tick);
    await addKittens(page, 5);
    await openVillageTab(page);

    await expect(managementPanel(page)).toBeVisible();
    await expect(
      managementPanel(page).locator("td", { hasText: "Happiness" }),
    ).toHaveText("Happiness:  62%");
  });

  test("shows the festival duration line while a festival runs", async ({
    page,
  }) => {
    await addKittens(page, 5);
    await page.evaluate(() => {
      game.calendar.festivalDays = 400;
    });
    await openVillageTab(page);

    await expect(managementPanel(page)).toContainText("Festival duration 1y");
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
