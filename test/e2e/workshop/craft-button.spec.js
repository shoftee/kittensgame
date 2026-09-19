// E2E tests for the workshop craft button (CraftButtonController + CraftButton).
const { test, expect } = require("@playwright/test");
const { setupWorkshopTest, openWorkshopTab } = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

const woodenBeamButton = (page) =>
  page
    .locator(".btn.nosel.modern")
    .filter({ hasText: /^Wooden Beam/ })
    .first();

test.describe("Workshop craft button", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupWorkshopTest(page);
    await openWorkshopTab(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("renders a craft button once the workshop is built", async ({
    page,
  }) => {
    const button = woodenBeamButton(page);
    await expect(button).toBeVisible({ timeout: 15000 });
    await expect(button).toContainText(/Wooden Beam/);
  });

  test("flags a craft as disabled when it cannot be afforded", async ({
    page,
  }) => {
    // With no resources, the button is enabled=false → the `.disabled` class
    // is applied by the base button update path (which setEnabled hooks into).
    const button = woodenBeamButton(page);
    await expect(button).toHaveClass(/disabled/, { timeout: 15000 });
  });

  test("shows assign and unassign engineer links once mechanization is researched", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("mechanization").researched = true;
      game.render();
    });

    const links = woodenBeamButton(page).locator("a[href='#']");
    await expect(links).toHaveCount(2, { timeout: 15000 });
    await expect(links.nth(0)).toHaveText("[-]");
    await expect(links.nth(1)).toHaveText("[+]");
  });
});
