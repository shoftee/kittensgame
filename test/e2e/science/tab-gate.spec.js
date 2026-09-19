const { test, expect } = require("@playwright/test");
const { setupScienceTest } = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

test.describe("Science tab gate", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupScienceTest(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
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
