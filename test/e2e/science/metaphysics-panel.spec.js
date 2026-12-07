const { test, expect } = require("@playwright/test");
const {
  setupScienceTest,
  openScienceTab,
  metaphysicsPanel,
  panelBtn,
} = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

test.describe("Science metaphysics panel", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupScienceTest(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("metaphysics panel is not rendered on a fresh tab", async ({ page }) => {
    await openScienceTab(page);

    await expect(metaphysicsPanel(page)).toHaveCount(0);
  });

  test("metaphysics panel appears once metaphysics is researched and paragon is earned", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("metaphysics").researched = true;
      game.resPool.get("paragon").value = 100;
    });
    await openScienceTab(page);

    const panel = metaphysicsPanel(page);
    await expect(panel).toBeVisible();
    await expect(panel.locator(".title")).toHaveText("Metaphysics");
    await expect(panel.locator("#prestigeHideResearched")).toBeAttached();
    await expect(panelBtn(page, panel, "Chronomancy")).toBeVisible();
    await expect(panelBtn(page, panel, "Burn your paragon")).toBeVisible();
  });

  test("perk button researches with paragon and shows the complete marker", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("metaphysics").researched = true;
      game.resPool.get("paragon").value = 50;
    });
    await openScienceTab(page);

    const chronomancy = panelBtn(page, metaphysicsPanel(page), "Chronomancy");
    await expect(chronomancy).toBeVisible();

    await chronomancy.click();

    expect(
      await page.evaluate(
        () => game.prestige.getPerk("chronomancy").researched,
      ),
    ).toBe(true);
    expect(await page.evaluate(() => game.resPool.get("paragon").value)).toBe(
      25,
    );
    await expect(chronomancy).toContainText("(Complete)");
  });

  test("metaphysics panel appears once any perk is researched", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.prestige.getPerk("diplomacy").researched = true;
    });
    await openScienceTab(page);

    const panel = metaphysicsPanel(page);
    await expect(panel).toBeVisible();
    await expect(panelBtn(page, panel, "Diplomacy")).toBeVisible();
    await expect(panelBtn(page, panel, "Chronomancy")).toBeHidden();
    await expect(panelBtn(page, panel, "Burn your paragon")).toBeHidden();
  });
});
