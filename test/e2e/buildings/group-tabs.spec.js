// E2E: the building-group tab strip on the Bonfire tab (BuildingsModern
// render). Each group header is a link with a dojo.partial onclick that sets
// activeGroup and re-renders — the callback previously lost its `this` (the
// fixed buildings.js bug), so these specs exercise the click path that
// depends on the capture.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const groupTabs = (page) =>
  page.locator(".tabInner.Bonfire .bldTopContainer > a");

test.describe("Bonfire building group tabs e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
    await page.evaluate(() => {
      game.resPool.get("kittens").unlocked = true;
      // Unlock buildings across three groups so the group headers are visible:
      game.bld.get("field").unlocked = true;
      game.bld.get("hut").unlocked = true;
      game.bld.get("library").unlocked = true;
      game.bld.get("barn").unlocked = true;
      game.render();
      game.ui.render();
    });
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();
  });

  test("all groups are visible on a fresh game and 'all' is active", async ({
    page,
  }) => {
    // Fresh game is in Iron Will mode, so the "iw" filter is present too.
    await expect(groupTabs(page).filter({ hasText: "All" })).toHaveClass(
      /activeTab/,
    );
    await expect(
      groupTabs(page).filter({ hasText: "Food Production" }),
    ).toBeVisible();
    await expect(
      groupTabs(page).filter({ hasText: "Population" }),
    ).toBeVisible();
    await expect(groupTabs(page).filter({ hasText: "Science" })).toBeVisible();
  });

  test("clicking a group header shows only that group's buildings", async ({
    page,
  }) => {
    await groupTabs(page).filter({ hasText: "Population" }).click();

    // The click captured `this` correctly: activeGroup changed and the
    // re-render lists exactly the population group's buildings.
    const populationTab = page
      .locator(".tabInner.Bonfire .bldTopContainer > a")
      .filter({ hasText: "Population" });
    await expect(populationTab).toHaveClass(/activeTab/);

    await expect(
      page
        .locator(".tabInner.Bonfire .bldGroupContainer .btn")
        .filter({ hasText: /^Hut/ }),
    ).toBeVisible();
    await expect(
      page
        .locator(".tabInner.Bonfire .bldGroupContainer .btn")
        .filter({ hasText: /^Catnip Field/ }),
    ).toBeHidden();
    await expect(
      page
        .locator(".tabInner.Bonfire .bldGroupContainer .btn")
        .filter({ hasText: /^Library/ }),
    ).toBeHidden();
  });

  test("clicking 'All' returns to the aggregate listing", async ({ page }) => {
    await groupTabs(page).filter({ hasText: "Population" }).click();
    await groupTabs(page).filter({ hasText: /^All$/ }).first().click();

    const allTab = page
      .locator(".tabInner.Bonfire .bldTopContainer > a")
      .filter({ hasText: /^All$/ })
      .first();
    await expect(allTab).toHaveClass(/activeTab/);

    // Aggregate view shows all three unlocked buildings again:
    await expect(
      page
        .locator(".tabInner.Bonfire .bldGroupContainer .btn")
        .filter({ hasText: /^Hut/ }),
    ).toBeVisible();
    await expect(
      page
        .locator(".tabInner.Bonfire .bldGroupContainer .btn")
        .filter({ hasText: /^Library/ }),
    ).toBeVisible();
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
