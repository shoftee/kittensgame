const { test, expect } = require("@playwright/test");
const {
  setupWorkshopTest,
  pauseGame,
  openWorkshopTab,
  craftButton,
  panelByTitle,
} = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

const beamButton = (page) => craftButton(page, "Wooden Beam");

const stuffTable = (page) =>
  page
    .locator(".tabInner.Workshop td.craftStuffPanel")
    .filter({ hasText: "Stuff" });

test.describe("Workshop crafting", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupWorkshopTest(page);
    await openWorkshopTab(page);
    await pauseGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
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

    const afterCraft = await page.evaluate(() => ({
      wood: game.resPool.get("wood").value,
      beam: game.resPool.get("beam").value,
      undoDesc: game.undoChange ? game.undoChange.events[0].description : null,
    }));
    expect(afterCraft.wood).toBe(175);
    expect(afterCraft.beam).toBeCloseTo(1.06, 9);
    expect(afterCraft.undoDesc).toBe("Undo crafting 1.06 beam.");

    const beamRow = stuffTable(page).locator("tr").filter({ hasText: "beam" });
    await expect(beamRow.locator("td").nth(1)).toHaveText("1.06");
    const woodRow = stuffTable(page).locator("tr").filter({ hasText: /^wood/ });
    await expect(woodRow.locator("td").nth(1)).toHaveText("175");
  });

  test("clicking an unaffordable craft changes nothing", async ({ page }) => {
    await beamButton(page).click();

    const after = await page.evaluate(() => ({
      wood: game.resPool.get("wood").value,
      beam: game.resPool.get("beam").value,
      undoChange: game.undoChange,
      totalCrafts: game.stats.getStat("totalCrafts").val,
    }));
    expect(after.wood).toBe(0);
    expect(after.beam).toBe(0);
    expect(after.undoChange).toBe(null);
    expect(after.totalCrafts).toBe(0);
  });

  test("a craft offers an undo that refunds the price and takes back the output", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("wood").value = 350;
      game.updateCaches();
      game.render();
    });

    await beamButton(page).click();
    await expect(page.locator("#undoBtn")).toBeVisible();

    await page.locator("#undoBtn").hover();
    await expect(page.locator("#tooltip")).toHaveText(
      "Undo crafting 1.06 beam.",
    );

    await page.locator("#undoBtn").click();

    const afterUndo = await page.evaluate(() => ({
      wood: game.resPool.get("wood").value,
      beam: game.resPool.get("beam").value,
    }));
    expect(afterUndo.wood).toBe(350);
    expect(afterUndo.beam).toBe(0);
    await expect(page.locator("#undoBtn")).toBeHidden();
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
