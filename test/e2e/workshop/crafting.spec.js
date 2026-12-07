const { test, expect } = require("../fixtures");
const { expectUndoTooltip, overrideGameEffects, tick } = require("../helpers");
const {
  setupWorkshopTest,
  pauseGame,
  openWorkshopTab,
  craftButton,
  panelByTitle,
  stuffTable,
  stuffValue,
} = require("./helpers");

const beamButton = (page) => craftButton(page, "Wooden Beam");

test.describe("Workshop crafting", () => {
  test.beforeEach(async ({ page }) => {
    await setupWorkshopTest(page);
    await openWorkshopTab(page);
    await pauseGame(page);
  });

  test("craft button pays its price and produces the craft bonus output", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("wood").value = 350;
      game.updateCaches();
      game.render();
    });

    await beamButton(page).click();

    await expect(stuffValue(page, "beam")).toHaveText("1.06");
    await expect(stuffValue(page, /^wood/)).toHaveText("175");
    await expectUndoTooltip(page, "Undo crafting 1.06 beam.");
  });

  test("clicking an unaffordable craft changes nothing", async ({ page }) => {
    await beamButton(page).click();

    await expect(beamButton(page)).toHaveClass(/disabled/);
    await expect(stuffTable(page).locator("tr")).toHaveCount(0);
    await expect(page.locator("#undoBtn")).toBeHidden();
  });

  test("a craft offers an undo that refunds the price and takes back the output", async ({
    page,
  }) => {
    await page.evaluate(overrideGameEffects, { woodMax: 1000 });
    await page.evaluate(() => {
      game.resPool.get("wood").value = 350;
    });
    await page.evaluate(tick);

    await beamButton(page).click();
    await expect(page.locator("#undoBtn")).toBeVisible();

    await expectUndoTooltip(page, "Undo crafting 1.06 beam.");

    await page.locator("#undoBtn").click();

    await expect(page.locator("#undoBtn")).toBeHidden();
    await expect(stuffValue(page, /^wood/)).toHaveText("350");
    await expect(
      stuffTable(page).locator("tr").filter({ hasText: "beam" }),
    ).toHaveCount(0);
  });

  test("craft effectiveness readout reflects the workshop craft bonus", async ({
    page,
  }) => {
    const effectiveness = page
      .locator(".tabInner.Workshop span")
      .filter({ hasText: "Craft effectiveness" });

    await page.evaluate(() => {
      game.updateCaches();
      game.render();
    });
    await expect(effectiveness).toHaveText("Craft effectiveness: +6%");

    await page.evaluate(() => {
      game.bld.get("workshop").val = 2;
      game.bld.get("workshop").on = 2;
      game.updateCaches();
      game.render();
    });
    await expect(effectiveness).toHaveText("Craft effectiveness: +12%");
  });

  test("crafting panel is hidden until construction is researched", async ({
    page,
  }) => {
    const craftingPanel = panelByTitle(page, "Crafting");
    await expect(craftingPanel).toBeVisible();

    await page.evaluate(() => {
      game.science.get("construction").researched = false;
      game.render();
    });
    await expect(craftingPanel).toBeHidden();
    await expect(panelByTitle(page, "Upgrades")).toBeVisible();

    await page.evaluate(() => {
      game.science.get("construction").researched = true;
      game.render();
    });
    await expect(craftingPanel).toBeVisible();
  });
});
