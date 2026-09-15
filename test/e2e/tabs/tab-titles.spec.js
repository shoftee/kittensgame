// E2E: the tab links render each tab's dynamic title — the Village and
// Workshop links append a free-kittens / free-engineers badge, recomputed by
// the tab's updateTab and rendered by WTabBar from tab.tabName.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  interceptCoinGecko,
  observeErrors,
  expectNoRealErrors,
  unlockTab,
  unlockVillageTab,
} = require("../helpers");

const link = (page, tabId) => page.locator(`a.tab.${tabId}`);

async function addKittens(page, amount) {
  await page.evaluate((n) => {
    for (let i = 0; i < n; i++) {
      game.village.sim.addKitten();
    }
    game.ui.render();
  }, amount);
}

test.describe("Dynamic tab titles e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
    await unlockVillageTab(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("village link shows the free-kittens badge", async ({ page }) => {
    await addKittens(page, 3);

    await expect(link(page, "Village")).toContainText("Small Village (3)");
  });

  test("village link drops the badge when kittens are assigned jobs", async ({
    page,
  }) => {
    await addKittens(page, 3);

    await page.evaluate(() => {
      // Assign one kitten to a job so it is no longer free.
      game.village.assignJob(game.village.getJob("scholar"), 1);
      game.ui.render();
    });

    await expect(link(page, "Village")).toContainText("Small Village (2)");
  });

  test("village link shows no badge with no free kittens", async ({ page }) => {
    await page.evaluate(() => {
      game.village.sim.addKitten();
      game.village.assignJob(game.village.getJob("scholar"), 1);
      game.ui.render();
    });

    await expect(link(page, "Village")).toHaveText("Small Village");
  });

  test("workshop link shows the free-engineers badge", async ({ page }) => {
    await unlockTab(page, ["workshop"]);

    await page.evaluate(() => {
      // Seed a factory (no materials) so the engineer job has a slot, unlock
      // the job, and assign one engineer with no crafts running.
      const factory = game.bld.get("factory");
      factory.unlocked = true;
      factory.on = 1;
      factory.val = 1;
      game.village.getJob("engineer").unlocked = true;
      game.village.sim.addKitten();
      game.village.assignJob(game.village.getJob("engineer"), 1);
      game.ui.render();
    });

    await expect(link(page, "Workshop")).toContainText("Workshop (1)");
  });
});
