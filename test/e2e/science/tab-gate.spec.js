const { test, expect } = require("../fixtures");
const { setupScienceTest } = require("./helpers");

test.describe("Science tab gate", () => {
  test.beforeEach(async ({ page }) => {
    await setupScienceTest(page);
  });

  test("tab is hidden on a fresh game", async ({ page }) => {
    await expect(page.locator("a.tab.Science")).toHaveCount(0);
  });

  test("tab appears once the science tab unlock is applied", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.unlock({ tabs: ["science"] });
      game.render();
    });
    const tab = page.locator("a.tab.Science");
    await expect(tab).toBeVisible();
    await tab.click();
    await expect(page.locator(".tabInner.Science")).toBeVisible();
  });
});
