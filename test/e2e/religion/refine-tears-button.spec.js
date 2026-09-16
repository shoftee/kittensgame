// E2E tests for the Refine Tears button (RefineTearsBtnController + RefineBtn).
const { test, expect } = require("@playwright/test");
const {
  setupReligionTest,
  openReligionTabWithRefineBtn,
  refineTearsButton,
  refineLinks,
  setStores,
  defaultAndCtrlBatchCases,
} = require("./helpers");
const { expectNoRealErrors, overrideGameEffects } = require("../helpers");

test.describe("Refine Tears button", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupReligionTest(page);
    await openReligionTabWithRefineBtn(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("renders the button and its quantity links once tears can be refined", async ({
    page,
  }) => {
    const button = refineTearsButton(page);
    await expect(button).toBeVisible({ timeout: 15000 });
    await expect(button).toContainText(/^Refine Tears/);

    const links = refineLinks(page);
    await expect(links).toHaveCount(3);
    // Links render right-float, so DOM order is x100, x25, x5.
    await expect(links.nth(0)).toHaveText("x100");
    await expect(links.nth(1)).toHaveText("x25");
    await expect(links.nth(2)).toHaveText("x5");
  });

  test("refines tears into sorrow when a quantity link is clicked", async ({
    page,
  }) => {
    // Lift the BLS cap via the effect system so sorrow can hold 100: the
    // tick recomputes maxValue = 17 + blsLimit every tick, and the wrapped
    // getEffect keeps the recomputed cap high (and weep none of it away).
    // Refining x100 pays 10000 tears × 100 = 1,000,000 tears.
    await page.evaluate(overrideGameEffects, { blsLimit: 1000 });
    await page.evaluate(() => {
      game.resPool.get("tears").value = 2000000;
      game.resPool.get("sorrow").value = 0;
      game.render();
    });

    const links = refineLinks(page);
    await expect(links.nth(0)).toBeVisible({ timeout: 15000 });
    await links.nth(0).click(); // x100 (links render right-float, x100 first)

    const sorrowAfter = await page.evaluate(
      () => game.resPool.get("sorrow").value,
    );
    expect(sorrowAfter).toBe(100);
  });

  // A direct click on the button body (not a quantity link) falls through to
  // the controller buyItem: plain click refines 1, Ctrl-click refines
  // game.opts.batchSize. Sorrow is the observable quantity.
  for (const batchCase of defaultAndCtrlBatchCases("refines by button click")) {
    test(batchCase.name, async ({ page }) => {
      await page.evaluate(() => {
        game.resPool.get("sorrow").value = 0;
        game.render();
      });
      await batchCase.click(refineTearsButton(page));
      expect(await page.evaluate(() => game.resPool.get("sorrow").value)).toBe(
        await batchCase.expected(page),
      );
    });
  }

  test("hides the quantity links when sorrow is full", async ({ page }) => {
    await setStores(page, {
      sorrowValue: 1000,
      sorrowMax: 1000,
      tearsValue: 100000,
    });

    // The premise of this test: the sorrow store is genuinely at its cap.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const sorrow = game.resPool.get("sorrow");
          return { value: sorrow.value, max: sorrow.maxValue };
        }),
      )
      .toEqual({ value: 1000, max: 1000 });

    await expect(refineTearsButton(page)).toBeVisible({ timeout: 15000 });
    // The links stay in the DOM but are hidden (display:none) by update().
    for (const link of await refineLinks(page).all()) {
      await expect(link).not.toBeVisible();
    }
  });
});
