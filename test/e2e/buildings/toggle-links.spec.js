const { test, expect } = require("../fixtures");
const { setupBuildingsTest } = require("./helpers");

const smelterButton = (page) =>
  page
    .locator(".bldGroupContainer .btn")
    .filter({ hasText: /^Smelter/ })
    .first();
const smelterRootLink = (page, label) =>
  smelterButton(page)
    .locator("a")
    .filter({ hasText: new RegExp(`^${label}$`) })
    .first();

test.describe("Building toggle links e2e", () => {
  test.beforeEach(async ({ page }) => {
    await setupBuildingsTest(page);
  });

  test("a running togglable building exposes one and batch controls", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("kittens").unlocked = true;
      const smelter = game.bld.get("smelter");
      smelter.unlockable = true;
      smelter.unlocked = true;
      smelter.val = 3;
      smelter.on = 3;
      game.render();
    });

    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();

    await expect(smelterButton(page)).toBeVisible();
    await expect(smelterRootLink(page, "\\+")).toBeAttached();
    await expect(smelterRootLink(page, "\\-")).toBeAttached();
    await expect(smelterButton(page).locator(".btnTitle .amt")).toHaveText(
      "(3)",
    );
  });

  test("batch toggle links clamp at built and running limits", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("kittens").unlocked = true;
      const smelter = game.bld.get("smelter");
      smelter.unlockable = true;
      smelter.unlocked = true;
      smelter.val = 3;
      smelter.on = 1;
      game.render();
    });
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();

    const addList = smelterButton(page).locator("a.dropdown-link");
    await expect(addList.filter({ hasText: /^\+25$/ })).toHaveCount(1);
    await smelterButton(page).locator("a.add1Link").hover();
    await addList.filter({ hasText: /^\+all$/ }).click();

    await expect(smelterButton(page).locator(".btnTitle .amt")).toHaveText(
      "(3)",
    );

    await smelterButton(page).locator("a.off1Link").hover();
    await smelterButton(page)
      .locator("a.dropdown-link")
      .filter({ hasText: /^-25$/ })
      .click();

    await expect(smelterButton(page).locator(".btnTitle .amt")).toHaveText(
      "(0/3)",
    );
    await expect(smelterButton(page)).not.toHaveClass(/bldEnabled/);
  });

  test("on/off switch flips a Steamworks without changing its count", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("kittens").unlocked = true;
      const steamworks = game.bld.get("steamworks");
      steamworks.unlockable = true;
      steamworks.unlocked = true;
      steamworks.val = 1;
      steamworks.on = 1;
      game.render();
    });
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();

    const steamworksButton = page
      .locator(".bldGroupContainer .btn")
      .filter({ hasText: /^Steamworks/ })
      .first();
    const toggleLink = steamworksButton
      .locator("a")
      .filter({ hasText: /^(on|off)$/ })
      .first();

    await expect(steamworksButton.locator(".btnTitle .amt")).toHaveText("(1)");
    await toggleLink.click();

    await expect(steamworksButton).not.toHaveClass(
      /bldEnabled|bldlackResConvert/,
    );
    await expect(steamworksButton.locator(".btnTitle .amt")).toHaveText("(1)");
  });
});
