// E2E: the almostLimited "* building *" title marker. The autocracy policy
// flags population buildings whose next copy's price would exceed the storage
// cap (science.js autocracy calculateEffects), and the stackable building
// button renders the flag as a "* name *" title.
const { test, expect } = require("@playwright/test");
const { setupBuildingsTest } = require("./helpers");
const { expectNoRealErrors, overrideGameEffects } = require("../helpers");

const hutButton = (page) =>
  page.locator(".bldGroupContainer .btn").filter({ hasText: "Hut" }).first();

test.describe("building almostLimited title marker e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupBuildingsTest(page);
    // At hut val 5 the current price is 5 * 2.5^5 wood and the next copy
    // costs 5 * 2.5^6: a cap of 800 fits between them, so the current price
    // is affordable-in-principle while the next copy is storage-locked:
    await page.evaluate(overrideGameEffects, { woodMax: 800 });
    await page.evaluate(() => {
      game.resPool.get("kittens").unlocked = true;
      const hut = game.bld.get("hut");
      hut.unlockable = true;
      hut.unlocked = true;
      hut.val = 5;
      hut.on = 5;
      game.resPool.updateMaxValueAll();
      game.render();
    });
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();
  });

  test("the autocracy policy stars buildings one copy from the storage cap", async ({
    page,
  }) => {
    // Without autocracy no marker is computed at all:
    await expect(hutButton(page).locator(".btnTitle")).toHaveText("Hut(5)");

    // Researching autocracy runs the policy's calculateEffects, which flags
    // the hut and the button title re-renders with the star marker:
    await page.evaluate(() => {
      game.science.getPolicy("authocracy").researched = true;
      game.upgrade({ policies: ["authocracy"] });
      game.render();
    });

    await expect(hutButton(page).locator(".btnTitle")).toHaveText("* Hut(5) *");
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
