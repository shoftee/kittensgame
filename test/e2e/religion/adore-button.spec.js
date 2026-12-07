// E2E: the adore flow in the Order of the Sun panel (ResetFaithBtnController +
// religion.resetFaith). The button is gated on the Apocrypha religion
// upgrade; adoring converts all worship into epiphany (religion.faithRatio),
// and (by default) asks for confirmation.
const { test, expect } = require("@playwright/test");
const {
  setupReligionTest,
  openReligionTab,
  orderOfTheSunPanel,
  panelButton,
} = require("./helpers");
const { expectNoRealErrors, expectConfirmDialog } = require("../helpers");

const ADORE_BTN = "Adore the galaxy";
const ADORE_CONFIRM_MSG =
  "Are you sure you want to convert all worship to epiphany?\n\n" +
  "You will get a bonus to faith conversion (Praise the sun) based on your " +
  "total amount of epiphany.\n\nEpiphany and this bonus will carry over " +
  "through resets.\n\nCLICKING THIS BUTTON WILL ERASE ALL WORSHIP AND RESET " +
  "SOLAR REVOLUTION PRODUCTION BONUS.";

test.describe("Adore the galaxy button", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupReligionTest(page);
    await openReligionTab(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("hidden until the apocrypha upgrade is bought", async ({ page }) => {
    await expect(panelButton(page, orderOfTheSunPanel, ADORE_BTN)).toBeHidden();
  });

  test("reveals once apocrypha is bought and converts worship to epiphany", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const apocrypha = game.religion.getRU("apocripha");
      apocrypha.unlocked = true;
      apocrypha.on = 1;
      apocrypha.val = 1;
      game.opts.noConfirm = true;
      game.religion.faith = 1000000;
      game.religion.faithRatio = 0;
      game.render();
    });

    const adoreBtn = panelButton(page, orderOfTheSunPanel, ADORE_BTN);
    await expect(adoreBtn).toBeVisible();

    await adoreBtn.click();

    expect(await page.evaluate(() => game.religion.faithRatio)).toBeCloseTo(
      1.01,
    );
    expect(await page.evaluate(() => game.religion.faith)).toBe(0.01);
  });

  test("adoring asks for confirmation and declining keeps the worship pool", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const apocrypha = game.religion.getRU("apocripha");
      apocrypha.unlocked = true;
      apocrypha.on = 1;
      apocrypha.val = 1;
      game.religion.faith = 1000000;
      game.render();
    });

    const adoreBtn = panelButton(page, orderOfTheSunPanel, ADORE_BTN);
    await expect(adoreBtn).toBeVisible();

    expectConfirmDialog(page, ADORE_CONFIRM_MSG, { accept: false });
    await adoreBtn.click();

    expect(await page.evaluate(() => game.religion.faithRatio)).toBeCloseTo(0);
    expect(await page.evaluate(() => game.religion.faith)).toBe(1000000);
  });

  test("shows the transcendence multiplier on the label once transcendence is bought", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const apocrypha = game.religion.getRU("apocripha");
      apocrypha.unlocked = true;
      apocrypha.on = 1;
      apocrypha.val = 1;
      const transcendence = game.religion.getRU("transcendence");
      transcendence.unlocked = true;
      transcendence.on = 1;
      transcendence.val = 1;
      game.religion.transcendenceTier = 2;
      game.render();
    });

    await expect(
      panelButton(page, orderOfTheSunPanel, ADORE_BTN),
    ).toContainText("[×9]");
  });
});
