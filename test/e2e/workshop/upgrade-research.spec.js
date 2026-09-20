const { test, expect } = require("@playwright/test");
const {
  setupWorkshopTest,
  pauseGame,
  openWorkshopTab,
  craftButton,
  panelByTitle,
} = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

const mineralHoes = (page) => craftButton(page, "Mineral Hoes");
const ironHoes = (page) => craftButton(page, "Iron Hoes");

test.describe("Workshop upgrades", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupWorkshopTest(page);
    await openWorkshopTab(page);
    await pauseGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("researching an upgrade pays its price, completes the button, and applies its effect", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("minerals").value = 275;
      game.resPool.get("science").value = 100;
      game.render();
    });

    const button = mineralHoes(page);
    await expect(button).toBeVisible();
    await expect(button).not.toHaveClass(/disabled/);
    await button.click();

    await expect(button).toContainText("(Complete)");
    await expect(button).toHaveClass(/disabled/);

    const after = await page.evaluate(() => ({
      researched: game.workshop.get("mineralHoes").researched,
      minerals: game.resPool.get("minerals").value,
      science: game.resPool.get("science").value,
    }));
    expect(after).toEqual({
      researched: true,
      minerals: 0,
      science: 0,
    });

    await page.evaluate(() => game.updateCaches());
    expect(
      await page.evaluate(() => game.getEffect("catnipJobRatio")),
    ).toBeCloseTo(0.5, 9);
  });

  test("researched upgrade cannot be researched twice", async ({ page }) => {
    await page.evaluate(() => {
      game.resPool.get("minerals").value = 275;
      game.resPool.get("science").value = 200;
      game.workshop.get("mineralHoes").researched = true;
      game.render();
    });

    await mineralHoes(page).click();

    expect(await page.evaluate(() => game.resPool.get("science").value)).toBe(
      200,
    );
  });

  test("researching an upgrade unlocks its dependent upgrade", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.workshop.get("ironHoes").unlocked = false;
      game.resPool.get("minerals").value = 275;
      game.resPool.get("science").value = 100;
      game.render();
    });

    await expect(ironHoes(page)).toBeHidden();
    await mineralHoes(page).click();

    await expect(ironHoes(page)).toBeVisible();
    expect(
      await page.evaluate(() => game.workshop.get("ironHoes").unlocked),
    ).toBe(true);
  });

  test("hide researched upgrades toggle filters researched upgrades", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.workshop.get("mineralHoes").researched = true;
      game.render();
    });

    const checkbox = page.locator("#toggleResearched");
    await expect(checkbox).toBeVisible();
    await expect(checkbox).not.toBeChecked();

    await checkbox.check();
    await expect(mineralHoes(page)).toBeHidden();
    await expect(ironHoes(page)).toBeVisible();

    await checkbox.uncheck();
    await expect(mineralHoes(page)).toBeVisible();
    await expect(ironHoes(page)).toBeVisible();
  });

  test("zebra upgrades panel appears only with a zebra workshop", async ({
    page,
  }) => {
    const zebraPanel = panelByTitle(page, "Zebra Upgrades");
    await expect(zebraPanel).toBeHidden();

    await page.evaluate(() => {
      game.bld.getBuildingExt("zebraWorkshop").meta.val = 1;
      game.render();
    });
    await expect(zebraPanel).toBeVisible();
  });
});
