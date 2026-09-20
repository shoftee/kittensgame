// E2E: the tab links render each tab's dynamic title as the exact legacy
// markup — the Village and Workshop links append a free-count badge span,
// the Trade link the leviathans warning span.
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

// The old classic link was built with innerHTML: tab.tabName; exact innerHTML
// is what must survive the React conversion.
const htmlOf = (page, tabId) =>
  link(page, tabId).evaluate((el) => el.innerHTML);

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

  test("village link shows the free-kittens badge span", async ({ page }) => {
    await addKittens(page, 3);

    expect(await htmlOf(page, "Village")).toBe(
      'Small Village <span class="genericWarning">(3)</span>',
    );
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

    expect(await htmlOf(page, "Village")).toBe(
      'Small Village <span class="genericWarning">(2)</span>',
    );
  });

  test("village link shows no badge with no free kittens", async ({ page }) => {
    await page.evaluate(() => {
      game.village.sim.addKitten();
      game.village.assignJob(game.village.getJob("scholar"), 1);
      game.ui.render();
    });

    expect(await htmlOf(page, "Village")).toBe("Small Village");
  });

  test("village link shows Outpost with no kittens", async ({ page }) => {
    expect(await htmlOf(page, "Village")).toBe("Outpost");
  });

  test("village link renames to Village at 16 kittens", async ({ page }) => {
    await addKittens(page, 16);

    expect(await htmlOf(page, "Village")).toBe(
      'Village <span class="genericWarning">(16)</span>',
    );
  });

  test("village link renames to Settlement at 31 kittens", async ({ page }) => {
    await addKittens(page, 31);

    expect(await htmlOf(page, "Village")).toBe(
      'Settlement <span class="genericWarning">(31)</span>',
    );
  });

  test("workshop link shows the free-engineers badge span", async ({
    page,
  }) => {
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

    expect(await htmlOf(page, "Workshop")).toBe(
      'Workshop <span class="genericWarning">(1)</span>',
    );
  });

  test("trade link renders plain while leviathans are locked", async ({
    page,
  }) => {
    await unlockTab(page, ["trade"]);

    expect(await htmlOf(page, "Trade")).toBe("Trade");
  });

  test("trade link shows the leviathans warning span once unlocked", async ({
    page,
  }) => {
    await unlockTab(page, ["trade"]);

    await page.evaluate(() => {
      game.diplomacy.get("leviathans").unlocked = true;
      game.ui.render();
    });

    expect(await htmlOf(page, "Trade")).toBe(
      'Trade<span class="genericWarning">(!)</span>',
    );
  });
});
