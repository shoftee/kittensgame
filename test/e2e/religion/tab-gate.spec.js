// E2E: the Religion tab gate. ReligionManager#update flips
// game.religionTab.visible once stored faith exists (or a ziggurat stands in
// an atheism game), so the tab appears only after faith is produced.
const { test, expect } = require("@playwright/test");
const { setupReligionTest } = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

test.describe("Religion tab gate", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupReligionTest(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("tab is hidden on a fresh game (no faith yet)", async ({ page }) => {
    await expect(page.locator("a.tab.Religion")).toHaveCount(0);
  });

  test("tab appears once faith is produced and opens the tab", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("faith").value = 1;
      game.religion.update();
      game.render();
    });

    const tab = page.locator("a.tab.Religion");
    await expect(tab).toBeVisible();
    await tab.click();
    await expect(page.locator(".tabInner.Religion")).toBeVisible();
  });
});
