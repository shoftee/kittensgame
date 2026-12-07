// E2E: the Gather catnip and Refine catnip core buttons on the Bonfire tab.
// Gather is a free click (one catnip); refine pays 100 catnip for 1 wood and
// registers an undo event, with the price halved once advancedRefinement is
// researched.
const { test, expect } = require("../fixtures");
const {
  expectUndoTooltip,
  overrideGameEffects,
  resAmount,
  tick,
} = require("../helpers");
const { setupBuildingsTest } = require("./helpers");

const gatherButton = (page) =>
  page.locator(".tabInner.Bonfire .btn").filter({ hasText: "Gather catnip" });
const refineButton = (page) =>
  page.locator(".tabInner.Bonfire .btn").filter({ hasText: "Refine catnip" });
const refineX100Link = (page) =>
  refineButton(page).locator("a").filter({ hasText: "x100" });

async function openBonfire(page) {
  await page.locator("a.tab.Bonfire").click();
  await expect(page.locator(".tabInner.Bonfire")).toBeVisible();
}

test.describe("Bonfire core catnip buttons e2e", () => {
  test.beforeEach(async ({ page }) => {
    await setupBuildingsTest(page);
  });

  test("a gather click adds exactly one catnip", async ({ page }) => {
    await openBonfire(page);

    await gatherButton(page).click();

    await expect(resAmount(page, "catnip")).toHaveText("1");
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

    await expect(resAmount(page, "catnip")).toHaveText("50");
    await expect(resAmount(page, "wood")).toHaveText("1");
    await expectUndoTooltip(page, "Undo crafting 1 wood.");
  });

  test("advanced refinement halves the refine price", async ({ page }) => {
    await page.evaluate(() => {
      game.workshop.get("advancedRefinement").researched = true;
      game.resPool.get("catnip").value = 150;
      game.render();
    });
    await openBonfire(page);

    await refineButton(page).click();

    await expect(resAmount(page, "catnip")).toHaveText("100");
  });

  test("the x100 link appears only when 100x the refine cost is affordable", async ({
    page,
  }) => {
    await openBonfire(page);

    await page.evaluate(() => {
      game.opts.paused = true;
      game.isPaused = true;
      game.resPool.get("catnip").value = 500;
      game.render();
    });
    await expect(refineX100Link(page)).toBeHidden();

    await page.evaluate(overrideGameEffects, { catnipMax: 20000 });
    await page.evaluate(() => {
      game.resPool.get("catnip").value = 10000;
    });
    await page.evaluate(tick);
    await expect(refineX100Link(page)).toBeVisible();
  });

  test("an x100 refine spends 100x the cost and gains the wood", async ({
    page,
  }) => {
    await page.evaluate(overrideGameEffects, { catnipMax: 20000 });
    await page.evaluate(() => {
      game.opts.paused = true;
      game.isPaused = true;
      game.resPool.get("catnip").value = 10000;
      game.resPool.get("wood").unlocked = true;
    });
    await page.evaluate(tick);
    await openBonfire(page);

    await refineX100Link(page).click();

    await expect(resAmount(page, "catnip")).toHaveText("0");
    await expect(resAmount(page, "wood")).toHaveText("100");
  });
});
