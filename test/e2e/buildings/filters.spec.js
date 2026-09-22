const { test, expect } = require("@playwright/test");
const { setupBuildingsTest } = require("./helpers");
const { expectNoRealErrors, overrideGameEffects, tick } = require("../helpers");

const groupTabs = (page) =>
  page.locator(".tabInner.Bonfire .bldTopContainer > a");
const buttons = (page) =>
  page.locator(".tabInner.Bonfire .bldGroupContainer .btn");
const hutButton = (page) => buttons(page).filter({ hasText: /^Hut/ });
const smelterButton = (page) => buttons(page).filter({ hasText: /^Smelter/ });

test.describe("Bonfire building filter views e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupBuildingsTest(page);
    // Fresh storage effects are all zero, so nothing is ever storage-limited
    // on a fresh game; pin the wood cap instead of assuming one:
    await page.evaluate(overrideGameEffects, { woodMax: 150 });
    await page.evaluate(() => {
      game.resPool.get("kittens").unlocked = true;
      game.resPool.get("minerals").value = 300;
      const hut = game.bld.get("hut");
      hut.unlockable = true;
      hut.unlocked = true;
      hut.val = 6;
      hut.on = 6;
      game.resPool.updateMaxValueAll();
      const smelter = game.bld.get("smelter");
      smelter.unlockable = true;
      smelter.unlocked = true;
      game.render();
    });
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();
  });

  test("togglable filter shows only togglable buildings", async ({ page }) => {
    await groupTabs(page).filter({ hasText: "Togglable" }).click();

    await expect(groupTabs(page).filter({ hasText: "Togglable" })).toHaveClass(
      /activeTab/,
    );
    await expect(smelterButton(page)).toBeVisible();
    await expect(hutButton(page)).toBeHidden();
  });

  test("enabled filter shows only affordable buildings", async ({ page }) => {
    // 6 huts raised the next hut's wood price to 5 * 2.5^6, far above the
    // pinned wood cap of 150, so the hut is unaffordable while the smelter's
    // 200 minerals are in reach:
    await groupTabs(page).filter({ hasText: "Enabled" }).click();

    await expect(groupTabs(page).filter({ hasText: "Enabled" })).toHaveClass(
      /activeTab/,
    );
    await expect(smelterButton(page)).toBeVisible();
    await expect(hutButton(page)).toBeHidden();
  });

  test("available filter drops storage-limited buildings unless highlighting is disabled", async ({
    page,
  }) => {
    await groupTabs(page).filter({ hasText: "Available" }).click();

    // The highlight option defaults to on, so the price-locked hut drops out:
    await expect(groupTabs(page).filter({ hasText: "Available" })).toHaveClass(
      /activeTab/,
    );
    await expect(hutButton(page)).toBeHidden();
    await expect(smelterButton(page)).toBeVisible();

    // Without the option, resourceIsLimited stays empty and the hut lists:
    await page.evaluate(() => {
      game.opts.highlightUnavailable = false;
      game.render();
    });
    await groupTabs(page).filter({ hasText: "Available" }).click();

    await expect(hutButton(page)).toBeVisible();
  });

  test("raising the storage cap clears the button's storage-limited highlight", async ({
    page,
  }) => {
    // On the plain All view the 1220 wood price exceeds the 150 cap, so the
    // affordable-flagged button carries the limited highlight:
    await expect(hutButton(page)).toBeVisible();
    await expect(hutButton(page)).toHaveClass(/limited/);

    // A barn-sized cap above the price ends the storage limit: the same hut
    // is now merely unaffordable, with the limited highlight gone.
    await page.evaluate(overrideGameEffects, { woodMax: 5000 });
    await page.evaluate(tick);

    await expect(hutButton(page)).toBeVisible();
    await expect(hutButton(page)).not.toHaveClass(/limited/);
    await expect(hutButton(page)).toHaveClass(/disabled/);
  });
  test("a storage-limited building joins the Available listing once its cap rises", async ({
    page,
  }) => {
    await groupTabs(page).filter({ hasText: "Available" }).click();
    await expect(hutButton(page)).toBeHidden();

    // Raising the cap above the 1220 wood price makes the hut available and
    // the filter lists it again:
    await page.evaluate(overrideGameEffects, { woodMax: 5000 });
    await page.evaluate(tick);
    await groupTabs(page).filter({ hasText: "Available" }).click();

    await expect(hutButton(page)).toBeVisible();
  });

  test("IW filter drops the population group", async ({ page }) => {
    // The IW filter header only renders under Iron Will once the Library
    // tab is visible:
    await page.evaluate(() => {
      game.ironWill = true;
      game.scienceTab.visible = true;
      game.render();
    });
    await groupTabs(page).filter({ hasText: "IW" }).click();

    await expect(groupTabs(page).filter({ hasText: "IW" })).toHaveClass(
      /activeTab/,
    );
    await expect(hutButton(page)).toBeHidden();
    await expect(smelterButton(page)).toBeVisible();
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
