// E2E: the leader's trait decorates the corresponding tab link with the
// traitLeaderBonus class. Mirrors the mapping that used to live in ui.js
// updateTabs and now lives in WTabBar's TRAIT_TABS.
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

// Trait -> tab it highlights, matching WTabBar's TRAIT_TABS.
const TRAIT_TABS = {
  engineer: "Workshop",
  metallurgist: "Workshop",
  chemist: "Workshop",
  merchant: "Trade",
  manager: "Village",
  scientist: "Science",
  wise: "Religion",
};

// Add a kitten, force its trait, and make it the village leader.
async function makeLeader(page, trait) {
  await page.evaluate((traitName) => {
    game.village.sim.addKitten();
    const kitten =
      game.village.sim.kittens[game.village.sim.kittens.length - 1];
    kitten.trait = { name: traitName };
    game.village.makeLeader(kitten);
    game.ui.render();
  }, trait);
}

test.describe("Leader trait tab highlight e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
    // Surface every tab a trait can decorate so all target links exist.
    await unlockVillageTab(page);
    await unlockTab(page, ["workshop", "trade", "science", "religion"]);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  for (const [trait, tabId] of Object.entries(TRAIT_TABS)) {
    test(`${trait} leader highlights the ${tabId} tab`, async ({ page }) => {
      await makeLeader(page, trait);

      await expect(link(page, tabId)).toHaveClass(
        new RegExp(`traitLeaderBonus ${trait}`),
      );
    });
  }

  test("a new leader moves the highlight off the old tab", async ({ page }) => {
    await makeLeader(page, "engineer");
    await expect(link(page, "Workshop")).toHaveClass(
      /traitLeaderBonus engineer/,
    );

    await makeLeader(page, "merchant");
    await expect(link(page, "Workshop")).not.toHaveClass(/traitLeaderBonus/);
    await expect(link(page, "Trade")).toHaveClass(/traitLeaderBonus merchant/);
  });

  test("no leader leaves no trait highlight", async ({ page }) => {
    await expect(link(page, "Workshop")).not.toHaveClass(/traitLeaderBonus/);
    await expect(link(page, "Trade")).not.toHaveClass(/traitLeaderBonus/);
  });
});
