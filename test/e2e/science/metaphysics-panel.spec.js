const { test, expect } = require("../fixtures");
const {
  setupScienceTest,
  openScienceTab,
  metaphysicsPanel,
  panelBtn,
} = require("./helpers");
const { expectConfirmDialog } = require("../helpers");

const TURN_OFF_HG_BTN = "Turn off HG";
const TURN_OFF_HG_CONFIRM_MSG =
  "Are you sure you want to turn off Holy Genocide for this and future runs?";
const BURN_PARAGON_BTN = "Burn your paragon";
const BURN_PARAGON_CONFIRM_MSG =
  "Are you sure that you want to discard all your paragon points? This action cannot be undone.";

test.describe("Science metaphysics panel", () => {
  test.beforeEach(async ({ page }) => {
    await setupScienceTest(page);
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
    await expect(panelBtn(page, panel, BURN_PARAGON_BTN)).toBeVisible();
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
    await expect(panelBtn(page, panel, BURN_PARAGON_BTN)).toBeHidden();
  });

  test("accepting the burn paragon confirmation hides the button again", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("metaphysics").researched = true;
      game.resPool.get("paragon").value = 50;
    });
    await openScienceTab(page);

    const button = panelBtn(page, metaphysicsPanel(page), BURN_PARAGON_BTN);
    await expect(button).toBeVisible();

    expectConfirmDialog(page, BURN_PARAGON_CONFIRM_MSG);
    await button.click();

    await expect(button).toBeHidden();
  });

  test("turn off HG button is hidden while no holy genocide is running", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("metaphysics").researched = true;
      game.resPool.get("paragon").value = 100;
    });
    await openScienceTab(page);

    const panel = metaphysicsPanel(page);
    await expect(panel).toBeVisible();
    const button = panelBtn(page, panel, TURN_OFF_HG_BTN);
    await expect(button).toHaveCount(1);
    await expect(button).toBeHidden();
  });

  test("turn off HG button appears while the holy genocide upgrade is toggled on", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("metaphysics").researched = true;
      game.resPool.get("paragon").value = 100;
      game.religion.getTU("holyGenocide").on = 1;
    });
    await openScienceTab(page);

    await expect(
      panelBtn(page, metaphysicsPanel(page), TURN_OFF_HG_BTN),
    ).toBeVisible();
  });

  test("turn off HG button appears while a holy genocide carries over from a save", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("metaphysics").researched = true;
      game.resPool.get("paragon").value = 100;
      game.religion.activeHolyGenocide = 1;
    });
    await openScienceTab(page);

    await expect(
      panelBtn(page, metaphysicsPanel(page), TURN_OFF_HG_BTN),
    ).toBeVisible();
  });

  test("accepting the turn off HG confirmation hides the button again", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("metaphysics").researched = true;
      game.resPool.get("paragon").value = 100;
      game.religion.getTU("holyGenocide").on = 1;
    });
    await openScienceTab(page);

    const button = panelBtn(page, metaphysicsPanel(page), TURN_OFF_HG_BTN);
    await expect(button).toBeVisible();

    expectConfirmDialog(page, TURN_OFF_HG_CONFIRM_MSG);
    await button.click();

    await expect(button).toBeHidden();
  });

  test("declining the turn off HG confirmation keeps the button visible until it is accepted", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("metaphysics").researched = true;
      game.resPool.get("paragon").value = 100;
      game.religion.getTU("holyGenocide").on = 1;
    });
    await openScienceTab(page);

    const button = panelBtn(page, metaphysicsPanel(page), TURN_OFF_HG_BTN);
    await expect(button).toBeVisible();

    expectConfirmDialog(page, TURN_OFF_HG_CONFIRM_MSG, { accept: false });
    await button.click();

    await expect(button).toBeVisible();

    expectConfirmDialog(page, TURN_OFF_HG_CONFIRM_MSG);
    await button.click();

    await expect(button).toBeHidden();
  });
});
