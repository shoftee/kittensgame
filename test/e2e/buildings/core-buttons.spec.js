// E2E: the Gather catnip and Refine catnip core buttons on the Bonfire tab.
// Gather is a free click (one catnip); refine pays 100 catnip for 1 wood and
// registers an undo event, with the price halved once advancedRefinement is
// researched.
const { test, expect } = require("@playwright/test");
const { setupBuildingsTest } = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

const gatherButton = (page) =>
  page.locator(".tabInner.Bonfire .btn").filter({ hasText: "Gather catnip" });
const refineButton = (page) =>
  page.locator(".tabInner.Bonfire .btn").filter({ hasText: "Refine catnip" });

async function openBonfire(page) {
  await page.locator("a.tab.Bonfire").click();
  await expect(page.locator(".tabInner.Bonfire")).toBeVisible();
}

test.describe("Bonfire core catnip buttons e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupBuildingsTest(page);
  });

  test("a gather click adds exactly one catnip", async ({ page }) => {
    await openBonfire(page);

    const before = await page.evaluate(() => game.resPool.get("catnip").value);
    await gatherButton(page).click();
    const after = await page.evaluate(() => game.resPool.get("catnip").value);

    expect(after).toBe(before + 1);
  });

  test("a refine click trades 100 catnip for 1 wood and registers an undo", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("catnip").value = 150;
      game.render();
    });
    await openBonfire(page);

    await refineButton(page).click();

    const result = await page.evaluate(() => ({
      catnip: game.resPool.get("catnip").value,
      wood: game.resPool.get("wood").value,
      undo: game.undoChange.events[0].description,
    }));
    expect(result).toEqual({
      catnip: 50,
      wood: 1,
      undo: "Undo crafting 1 wood.",
    });
  });

  test("advanced refinement halves the refine price", async ({ page }) => {
    await page.evaluate(() => {
      game.workshop.get("advancedRefinement").researched = true;
      game.resPool.get("catnip").value = 150;
      game.render();
    });
    await openBonfire(page);

    await refineButton(page).click();

    const result = await page.evaluate(() => ({
      catnip: game.resPool.get("catnip").value,
      spent: game.undoChange.events[0].data.resSpent,
    }));
    expect(result).toEqual({
      catnip: 100,
      spent: [{ name: "catnip", val: 50 }],
    });
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
