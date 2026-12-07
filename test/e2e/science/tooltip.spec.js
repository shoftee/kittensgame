const { test, expect } = require("@playwright/test");
const { setupScienceTest, openScienceTab, techBtn } = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

const tooltipInner = (page) => page.locator("#tooltip .tooltip-inner");

test.describe("Science tech tooltip", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupScienceTest(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("unresearched tech tooltip shows name, description, price and flavor", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("science").value = 100;
    });
    await openScienceTab(page);

    await techBtn(page, "Calendar").hover();
    await expect(page.locator("#tooltip")).toBeVisible();

    const inner = tooltipInner(page);
    expect(
      await inner.locator(".tooltip-divider .label-content").textContent(),
    ).toBe("Calendar");
    expect(await inner.locator(".desc").innerHTML()).toBe(
      "Develops the ability to predict when the seasons will change. This ability is essential for advanced agriculture.",
    );

    const blocks = inner.locator(".price-block");
    await expect(blocks).toHaveCount(1);
    expect(await blocks.locator("span").nth(0).textContent()).toBe("science");
    await expect(blocks.locator("span").nth(1)).toHaveText("30");

    await expect(inner.locator(".flavor")).toHaveText("What day is it again?");
  });

  test("researched tech tooltip shows the effect line", async ({ page }) => {
    await page.evaluate(() => {
      game.resPool.get("science").value = 100;
      game.science.get("calendar").researched = true;
    });
    await openScienceTab(page);

    await techBtn(page, "Calendar").hover();
    await expect(page.locator("#tooltip")).toBeVisible();

    const inner = tooltipInner(page);
    expect(await inner.locator(".desc").innerHTML()).toBe(
      "Develops the ability to predict when the seasons will change. This ability is essential for advanced agriculture.<br>Effect: Calendar provides a way of more precise time tracking",
    );
    await expect(inner.locator(".tooltip-divider")).toContainText("(Complete)");
  });
});
