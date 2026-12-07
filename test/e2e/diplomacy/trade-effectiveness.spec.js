// E2E: the diplomacy tab's trade effectiveness bar.
const { test, expect } = require("@playwright/test");
const {
  setupDiplomacyTest,
  openTradeTab,
  unlockRace,
  expectNoRealErrors,
} = require("./helpers");
const { overrideGameEffects } = require("../helpers");

const topBar = (page) => page.locator(".expandAllBar").first();
const topBarSpan = (page, index) => topBar(page).locator("span").nth(index);

test.describe("Diplomacy trade effectiveness bar e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupDiplomacyTest(page);
  });

  async function openTradeForLizards(page, options = {}) {
    await unlockRace(page, "lizards", { embassyLevel: 1, ...options });
    await openTradeTab(page);
    await topBar(page).waitFor();
  }

  test("renders only the effectiveness line at +0% without bonuses", async ({
    page,
  }) => {
    await openTradeForLizards(page);

    await expect(topBarSpan(page, 0)).toHaveText("Trade effectiveness: +0%");
    await expect(topBar(page).locator("span")).toHaveCount(1);
  });

  test("reflects the tradeRatio effect in the effectiveness line", async ({
    page,
  }) => {
    await page.evaluate(overrideGameEffects, { tradeRatio: 0.25 });
    await openTradeForLizards(page);

    await expect(topBarSpan(page, 0)).toHaveText("Trade effectiveness: +25%");
  });

  test("renders the shark merchants line with the policy researched", async ({
    page,
  }) => {
    await openTradeForLizards(page);
    await page.evaluate(() => {
      game.science.getPolicy("sharkRelationsMerchants").researched = true;
      game.diplomacy.calculateTradeBonusFromPolicies("sharks", game);
      game.render();
    });

    await expect(topBar(page).locator("span")).toHaveCount(2);
    await expect(topBarSpan(page, 1)).toHaveText(
      "Shark Relations: Merchants provides +3%",
    );
    await expect(topBarSpan(page, 0)).toHaveText("Trade effectiveness: +0%");
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
