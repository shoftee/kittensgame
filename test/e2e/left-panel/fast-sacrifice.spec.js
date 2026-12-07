// E2E: the left column's "fast sacrifice" link (WLeftPanel). The count and the
// click both go through SacrificeUnicornBtnController, so this covers the
// controller's getCanAfford/transform wiring as well as the link itself.
const { test, expect } = require("../fixtures");
const { expectLogMessage, loadGame, resAmount } = require("../helpers");

const fastSacrifice = (page) => page.locator("#fastSacrificeContainer a");

async function unlockSacrifice(page) {
  await page.evaluate(() => {
    // getHasUnlockedUnicornSacrifice needs faith > 0 for the tab to be
    // reachable, plus a built ziggurat to convert unicorns at all.
    game.resPool.get("faith").value = 1;
    const ziggurat = game.bld.get("ziggurat");
    ziggurat.unlocked = true;
    ziggurat.on = 4;
    ziggurat.val = 4;
    game.resPool.addResEvent("unicorns", 25000);
    game.resPool.get("unicorns").unlocked = true;
    game.opts.noConfirm = true;
    game.render();
  });

  const religionTab = page.locator("a.tab.Religion");
  await religionTab.waitFor({ state: "visible" });
  await religionTab.click();
}

test.describe("Left panel fast sacrifice", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
    await unlockSacrifice(page);
  });

  test("counts how many unicorn sacrifices the current stock affords", async ({
    page,
  }) => {
    // 25000 unicorns at 2500 apiece. Tears are uncapped outside the Unicorn
    // Tears Challenge, so nothing clamps the count: 10 batches.
    await expect(fastSacrifice(page)).toHaveText(/10\s+times/);
  });

  test("sacrifices every affordable batch for tears", async ({ page }) => {
    await fastSacrifice(page).click();

    // 10 sacrifices x 4 tears each
    await expectLogMessage(
      page,
      "25K unicorns have been sacrificed. You've got 40 unicorn tears!",
    );
    await expect(resAmount(page, "unicorns")).toHaveText("0");
    await expect(resAmount(page, "tears")).toHaveText("40");
  });

  test("does not navigate away from the page", async ({ page }) => {
    const urlBefore = page.url();
    await fastSacrifice(page).click();
    expect(page.url()).toBe(urlBefore);
  });
});
