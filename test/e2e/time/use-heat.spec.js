// E2E: the use-heat button (classes.ui.time.UseHeatBtn) in the Time tab's
// chronoforge panel. The button's "use all" link shatters stored chronoheat:
// each 100 heat is one shatter, advancing the calendar by a year.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const USE_HEAT_BTN = /use temporal energy/i;

// Unlock the Time tab, research the chronoforge and the tachyon moderator
// (the button's visibility gate), and stock chronoheat + time crystals.
async function setupChronoforge(page) {
  await page.evaluate(() => {
    game.science.get("calendar").researched = true;
    game.workshop.get("chronoforge").researched = true;
    game.workshop.get("tachyonModerator").researched = true;
    game.unlock({ tabs: ["time"] });
    game.resPool.get("timeCrystal").unlocked = true;
    game.resPool.get("timeCrystal").value = 0;
    // The link sizes from the blast furnace's stored heat (100/shatter):
    game.time.getCFU("blastFurnace").heat = 500; // 5 shatters' worth
    game.render();
    game.ui.render();
  });
  await page.locator("a.tab.Time").click();
  await expect(page.locator(".tabInner.Time")).toBeVisible();
}

const useHeatButton = (page) =>
  page.locator(".tabInner.Time .btn").filter({ hasText: USE_HEAT_BTN }).first();

test.describe("Use heat button e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("renders a use-all link sized to the stored heat", async ({ page }) => {
    await setupChronoforge(page);

    await expect(useHeatButton(page)).toBeVisible();
    // 500 heat / 100 per shatter = 5:
    await expect(
      useHeatButton(page).locator("a.rightestLink").filter({ hasText: /x5/ }),
    ).toBeVisible();
  });

  test("clicking use-all shatters the stored heat and empties it", async ({
    page,
  }) => {
    await setupChronoforge(page);

    const yearBefore = await page.evaluate(() => game.calendar.year);

    await useHeatButton(page)
      .locator("a.rightestLink")
      .filter({ hasText: /x5/ })
      .click();

    // 5 shatters = 5 years pass:
    await expect
      .poll(() => page.evaluate(() => game.calendar.year))
      .toBe(yearBefore + 5);
    // All the stored heat was spent:
    expect(
      await page.evaluate(() => game.time.getCFU("blastFurnace").heat),
    ).toBe(0);
  });

  test("no use-all link renders without stored heat", async ({ page }) => {
    await setupChronoforge(page);
    await page.evaluate(() => {
      game.time.getCFU("blastFurnace").heat = 0;
      game.render();
      game.ui.render();
    });

    await expect(useHeatButton(page)).toBeVisible();
    // The link element still renders but is styled hidden when the furnace
    // can't afford it:
    const allLink = useHeatButton(page)
      .locator("a.rightestLink")
      .filter({ hasText: /x\d+/ });
    await expect(allLink).toBeHidden();
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
