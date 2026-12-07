// E2E: the praise flow in the Order of the Sun panel (ReligionTab +
// PraiseBtnController). Praise the sun converts the stored faith resource
// into worship (religion.faith); the worship span shows the pool and the
// Solar Revolution production bonus, and the button label shows the
// apocrypha conversion progress once epiphany has been earned.
const { test, expect } = require("@playwright/test");
const {
  setupReligionTest,
  openReligionTab,
  orderOfTheSunPanel,
  panelButton,
} = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

const PRAISE_BTN = "Praise the sun!";

function worshipSpan(page) {
  return orderOfTheSunPanel(page)
    .locator("span")
    .filter({ hasText: /^Worship:/ });
}

test.describe("Praise the sun button", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupReligionTest(page);
    await openReligionTab(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("renders the praise button with an empty worship counter", async ({
    page,
  }) => {
    const panel = orderOfTheSunPanel(page);
    await expect(panel).toBeVisible();
    await expect(
      panelButton(page, orderOfTheSunPanel, PRAISE_BTN),
    ).toBeVisible();
    await expect(worshipSpan(page)).toHaveCount(0);
    await expect(panel).not.toContainText("Worship:");
  });

  test("praising converts stored faith into worship and drains the faith pool", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("faith").value = 1000;
      game.render();
    });

    await panelButton(page, orderOfTheSunPanel, PRAISE_BTN).click();

    expect(await page.evaluate(() => game.religion.faith)).toBe(1000);
    expect(await page.evaluate(() => game.resPool.get("faith").value)).toBe(
      0.0001,
    );
  });

  test("shows the worship pool with the solar revolution bonus once earned", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const solarRevolution = game.religion.getRU("solarRevolution");
      solarRevolution.unlocked = true;
      solarRevolution.on = 1;
      solarRevolution.val = 1;
      game.religion.faith = 100000;
      game.render();
    });

    const expectedText = await page.evaluate(() => {
      const pool = $I("religion.faithCount.pool", [
        game.getDisplayValueExt(game.religion.faith),
      ]);
      const bonus = game.religion.getSolarRevolutionRatio();
      return (
        pool +
        " (+" +
        game.getDisplayValueExt(100 * bonus) +
        "% " +
        $I("religion.faithCount.bonus") +
        ")"
      );
    });

    await expect(worshipSpan(page)).toHaveText(expectedText);
  });

  test("shows the apocrypha conversion progress on the button once epiphany is earned", async ({
    page,
  }) => {
    const praiseBtn = panelButton(page, orderOfTheSunPanel, PRAISE_BTN);
    await expect(praiseBtn).toHaveText(PRAISE_BTN);

    await page.evaluate(() => {
      game.religion.faithRatio = 1;
      game.render();
    });

    const expectedProgress = await page.evaluate(() =>
      game.getDisplayValueExt(
        game.religion.getApocryphaBonus() * 100,
        true,
        false,
        3,
      ),
    );
    await expect(praiseBtn).toContainText(`[${expectedProgress}%]`);
  });
});
