// E2E: the religion upgrades (RU) buttons in the Order of the Sun panel
// (ReligionBtnController). Buttons stay hidden until enough worship
// (religion.faith) has been accumulated for their unlock threshold; buying
// one pays its resource price and, while transcendence is off, marks the
// upgrade complete (non-stackable).
const { test, expect } = require("@playwright/test");
const {
  setupReligionTest,
  openReligionTab,
  orderOfTheSunPanel,
  panelButton,
} = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

const SOLAR_CHANT = "Solar Chant";

test.describe("Religion upgrades", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupReligionTest(page);
    await openReligionTab(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("stays hidden until the worship threshold is reached", async ({
    page,
  }) => {
    // Solar Chant unlocks at 150 total worship (religion.js ru.solarchant).
    await page.evaluate(() => {
      game.religion.faith = 100;
      game.render();
    });
    await expect(
      panelButton(page, orderOfTheSunPanel, SOLAR_CHANT),
    ).toBeHidden();
  });

  test("reveals once enough worship is accumulated and buying spends faith", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.religion.faith = 150;
      game.resPool.get("faith").value = 100;
      game.render();
    });

    const solarChant = panelButton(page, orderOfTheSunPanel, SOLAR_CHANT);
    await expect(solarChant).toBeVisible();

    await solarChant.click();

    expect(await page.evaluate(() => game.resPool.get("faith").value)).toBe(0);
    const chant = await page.evaluate(() => game.religion.getRU("solarchant"));
    expect(chant.val).toBe(1);
    expect(chant.on).toBe(1);
    await expect(solarChant).toContainText("(complete)");
  });
});
