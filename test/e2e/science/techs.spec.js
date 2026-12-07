const { test, expect } = require("../fixtures");
const { setupScienceTest, openScienceTab, techBtn } = require("./helpers");
const { resAmount } = require("../helpers");

test.describe("Science tech list", () => {
  test.beforeEach(async ({ page }) => {
    await setupScienceTest(page);
    await page.evaluate(() => {
      game.resPool.get("science").unlocked = true;
    });
  });

  test("fresh tab shows only the unlocked tech", async ({ page }) => {
    await openScienceTab(page);

    const calendar = techBtn(page, "Calendar");
    await expect(calendar).toBeVisible();
    await expect(calendar.locator(".label-content")).toHaveText("Calendar");
    await expect(techBtn(page, "Agriculture")).toBeHidden();
  });

  test("tech button is disabled without enough science and does not research", async ({
    page,
  }) => {
    await openScienceTab(page);

    const calendar = techBtn(page, "Calendar");
    await expect(calendar).toBeVisible();
    await calendar.click();

    await expect(calendar).toHaveClass(/disabled/);
    await expect(calendar).not.toContainText("(Complete)");
    await expect(resAmount(page, "science")).toHaveText("0");
  });

  test("researching a tech pays its price and unlocks its dependents", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("science").value = 100;
    });
    await openScienceTab(page);

    const calendar = techBtn(page, "Calendar");
    await expect(calendar).toBeVisible();
    await expect(calendar).not.toHaveClass(/disabled/);

    await calendar.click();

    await expect(calendar).toContainText("(Complete)");
    await expect(resAmount(page, "science")).toHaveText("70");
    await expect(page.locator("a.tab.Time")).toBeVisible();
    await expect(techBtn(page, "Agriculture")).toBeVisible();
  });

  test("researched tech button is disabled and cannot be researched twice", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("science").value = 100;
    });
    await openScienceTab(page);

    const calendar = techBtn(page, "Calendar");
    await expect(calendar).toBeVisible();
    await calendar.click();
    await expect(calendar).toContainText("(Complete)");

    await page.evaluate(() => {
      game.resPool.get("science").value = 100;
    });
    await calendar.click();

    await expect(calendar).toHaveClass(/disabled/);
    await expect(resAmount(page, "science")).toHaveText("100");
  });

  test("hide researched techs toggle is hidden before Civil Service", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
    });
    await openScienceTab(page);

    await expect(page.locator("#toggleResearched")).toBeHidden();
    await expect(page.getByText("Hide researched techs")).toBeHidden();
  });

  test("hide researched techs toggle filters researched techs", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("civil").researched = true;
      game.science.get("calendar").researched = true;
      game.science.get("agriculture").unlocked = true;
    });
    await openScienceTab(page);

    const checkbox = page.locator("#toggleResearched");
    await expect(checkbox).toBeVisible();
    await expect(checkbox).not.toBeChecked();

    await checkbox.check();
    await expect(techBtn(page, "Calendar")).toBeHidden();
    await expect(techBtn(page, "Agriculture")).toBeVisible();

    await checkbox.uncheck();
    await expect(techBtn(page, "Calendar")).toBeVisible();
    await expect(techBtn(page, "Agriculture")).toBeVisible();
  });
});
