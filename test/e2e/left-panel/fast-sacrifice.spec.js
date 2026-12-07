// E2E: the left column's "fast sacrifice" link (WLeftPanel). The count and the
// click both go through SacrificeUnicornBtnController, so this covers the
// controller's getCanAfford/transform wiring as well as the link itself.
const { test, expect } = require("../fixtures");
const { loadGame } = require("../helpers");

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

  test("sacrifices every affordable batch and credits the stat", async ({
    page,
  }) => {
    const tearsBefore = await page.evaluate(
      () => game.resPool.get("tears").value,
    );

    await fastSacrifice(page).click();

    const after = await page.evaluate(() => ({
      unicorns: game.resPool.get("unicorns").value,
      tears: game.resPool.get("tears").value,
      sacrificed: game.stats.getStat("unicornsSacrificed").val,
    }));

    expect(after.unicorns).toBe(25000 - 10 * 2500);
    // 10 sacrifices x 4 tears each
    expect(after.tears).toBeCloseTo(tearsBefore + 40);
    expect(after.sacrificed).toBe(10 * 2500);
  });

  test("does not navigate away from the page", async ({ page }) => {
    const urlBefore = page.url();
    await fastSacrifice(page).click();
    expect(page.url()).toBe(urlBefore);
  });
});
