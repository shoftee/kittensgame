// E2E: the religion tab's multi-link views. MultiLinkBtn renders the unicorn
// sacrifice button's fifth/half/all links; RefineBtn renders the refine-tears
// button's x5/x25/x100 links. Both were converted to ES classes; these specs
// exercise their real click flows in the rendered tab.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
  overrideGameEffects,
} = require("../helpers");

const SACRIFICE_BTN = "Sacrifice Unicorns";
const REFINE_BTN = "Refine Tears";

// Unlock the Religion tab (it gates on the unicorns resource existing) and
// stock the economy the buttons need: a ziggurat for the sacrifice panel and
// enough unicorns/tears for the link math.
async function setupReligion(page) {
  await page.evaluate(() => {
    game.resPool.get("unicorns").unlocked = true;
    game.resPool.get("unicorns").value = 100000;
    game.resPool.get("tears").unlocked = true;
    game.resPool.get("tears").value = 0;
    game.resPool.get("sorrow").unlocked = true;
    game.bld.get("ziggurat").on = 1;
    game.unlock({ tabs: ["religion"] });
    game.render();
    game.ui.render();
  });
  await page.locator("a.tab.Religion").click();
  await expect(page.locator(".tabInner.Religion")).toBeVisible();
}

const sacrificeButton = (page) =>
  page
    .locator(".tabInner.Religion .btn")
    .filter({ hasText: SACRIFICE_BTN })
    .first();

const refineButton = (page) =>
  page
    .locator(".tabInner.Religion .btn")
    .filter({ hasText: REFINE_BTN })
    .first();

test.describe("Religion multi-link views e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("sacrifice button renders the all link and a sized x-link", async ({
    page,
  }) => {
    await setupReligion(page);

    await expect(sacrificeButton(page)).toBeVisible();
    // 100000 unicorns / 2500 per sacrifice = 40 -> x40 on the fifth link;
    // the "all" link shows the i18n glyph:
    await expect(
      sacrificeButton(page).locator("a").filter({ hasText: /^all$/ }),
    ).toHaveCount(1);
    await expect(
      sacrificeButton(page)
        .locator("a")
        .filter({ hasText: /^x\d+$/ })
        .first(),
    ).toBeVisible();
  });

  test("clicking the sacrifice all link spends unicorns for tears", async ({
    page,
  }) => {
    await setupReligion(page);

    const unicornsBefore = await page.evaluate(
      () => game.resPool.get("unicorns").value,
    );
    const sacrificedBefore = await page.evaluate(
      () => game.stats.getStat("unicornsSacrificed").val,
    );

    await sacrificeButton(page)
      .locator("a")
      .filter({ hasText: /^all$/ })
      .click();

    await expect
      .poll(() =>
        page.evaluate(() => game.stats.getStat("unicornsSacrificed").val),
      )
      .toBeGreaterThan(sacrificedBefore);

    const unicornsAfter = await page.evaluate(
      () => game.resPool.get("unicorns").value,
    );
    expect(unicornsAfter).toBeLessThan(unicornsBefore);
    // Sacrificing unicorns produces tears:
    expect(
      await page.evaluate(() => game.resPool.get("tears").value),
    ).toBeGreaterThan(0);
  });

  test("refine tears button renders sized links and converts tears to sorrow", async ({
    page,
  }) => {
    await setupReligion(page);
    // The x100 link needs sorrow headroom (sorrow.value <= maxValue - 100);
    // the cap is recomputed every tick from blsLimit, so raise it via the
    // effect system:
    await page.evaluate(overrideGameEffects, { blsLimit: 1000 });
    await page.evaluate(() => {
      // Refine tears is gated on the blackPyramid ziggurat upgrade:
      game.religion.getZU("blackPyramid").unlocked = true;
      // Enough tears for the x100 link (100 x 10k) to render and survive
      // the tick's re-check:
      game.resPool.get("tears").value = 2000000;
      game.render();
      game.ui.render();
    });

    await expect(refineButton(page)).toBeVisible();
    await expect(
      refineButton(page)
        .locator("a")
        .filter({ hasText: /^x100$/ }),
    ).toBeVisible();

    const tearsBefore = await page.evaluate(
      () => game.resPool.get("tears").value,
    );

    await refineButton(page)
      .locator("a")
      .filter({ hasText: /^x100$/ })
      .click();

    await expect
      .poll(() => page.evaluate(() => game.resPool.get("tears").value))
      .toBeLessThan(tearsBefore);
    // Refining tears produces sorrow:
    expect(
      await page.evaluate(() => game.resPool.get("sorrow").value),
    ).toBeGreaterThan(0);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
