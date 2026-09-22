// E2E: the Bonfire two-row layout classes. The All/IW views render buttons
// with the twoRow class, which the stylesheet uses to center each button in
// its half-width table column; single-column group views leave the class off.
const { test, expect } = require("@playwright/test");
const { setupBuildingsTest } = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

const groupTabs = (page) =>
  page.locator(".tabInner.Bonfire .bldTopContainer > a");

const hutButton = (page) =>
  page
    .locator(".tabInner.Bonfire .bldGroupContainer .btn")
    .filter({ hasText: /^Hut/ })
    .first();

test.describe("Bonfire two-row layout e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupBuildingsTest(page);
    await page.evaluate(() => {
      game.bld.get("field").unlocked = true;
      const hut = game.bld.get("hut");
      hut.unlockable = true;
      hut.unlocked = true;
      game.render();
    });
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();
  });

  test("two-row All view buttons carry the twoRow class", async ({ page }) => {
    await expect(hutButton(page)).toHaveClass(/twoRow/);
  });

  test("single-column group view buttons do not", async ({ page }) => {
    await groupTabs(page).filter({ hasText: "Population" }).click();
    await expect(hutButton(page)).toBeVisible();
    await expect(hutButton(page)).not.toHaveClass(/twoRow/);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
