// E2E: the transcend flow in the Order of the Sun panel (TranscendBtnController
// + religion.transcend). The button is gated on the Transcendence religion
// upgrade, shows the current tier in its label, and consumes epiphany
// (faithRatio) one tier at a time — always behind a confirmation dialog.
const { test, expect } = require("@playwright/test");
const {
  setupReligionTest,
  openReligionTab,
  orderOfTheSunPanel,
  panelButton,
} = require("./helpers");
const { expectNoRealErrors, expectConfirmDialog } = require("../helpers");

// "Transcendence" (the RU button) also renders here, so match the
// transcend button's label as a whole word.
const TRANSCEND_BTN = /^Transcend\b/;
const TRANSCEND_CONFIRM_MSG =
  "Are you sure you want to discard part of your epiphany?\n\n" +
  "You can reach special transcendence tiers by sacrificing part of your " +
  "epiphany.\n\nEach tier will boost the effectiveness of worship conversion " +
  "(Adore the galaxy).\n\nEvery level requires proportionally more epiphany " +
  "to be sacrificed.\n\nThis bonus will stack and carry over through " +
  "resets.\n\nCLICKING THIS BUTTON WILL ERASE PART OF YOUR EPIPHANY AND " +
  "PRAISING EFFICIENCY.";

function unlockTranscendence(page) {
  return page.evaluate(() => {
    const transcendence = game.religion.getRU("transcendence");
    transcendence.unlocked = true;
    transcendence.on = 1;
    transcendence.val = 1;
    game.render();
  });
}

test.describe("Transcend button", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupReligionTest(page);
    await openReligionTab(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("hidden until the transcendence upgrade is bought", async ({ page }) => {
    await expect(
      panelButton(page, orderOfTheSunPanel, TRANSCEND_BTN),
    ).toBeHidden();
  });

  test("reveals once transcendence is bought and shows the current tier", async ({
    page,
  }) => {
    await unlockTranscendence(page);
    await page.evaluate(() => {
      game.religion.transcendenceTier = 2;
      game.render();
    });

    await expect(
      panelButton(page, orderOfTheSunPanel, TRANSCEND_BTN),
    ).toContainText("Transcend [2]");
  });

  test("transcending consumes epiphany, raises the tier, and unlocks tier-gated upgrades", async ({
    page,
  }) => {
    await unlockTranscendence(page);
    await page.evaluate(() => {
      game.religion.faithRatio = 1;
      game.render();
    });
    const nextPrice = await page.evaluate(() =>
      game.religion._getTranscendNextPrice(),
    );

    const transcendBtn = panelButton(page, orderOfTheSunPanel, TRANSCEND_BTN);
    await expect(transcendBtn).toBeVisible();

    expectConfirmDialog(page, TRANSCEND_CONFIRM_MSG);
    await transcendBtn.click();

    expect(await page.evaluate(() => game.religion.transcendenceTier)).toBe(1);
    expect(await page.evaluate(() => game.religion.faithRatio)).toBeCloseTo(
      1 - nextPrice,
    );
    expect(
      await page.evaluate(() => game.religion.getTU("blackObelisk").unlocked),
    ).toBe(true);
    expect(
      await page.evaluate(() => game.religion.getTU("blackNexus").unlocked),
    ).toBe(false);
  });

  test("transcending without enough epiphany keeps the tier", async ({
    page,
  }) => {
    await unlockTranscendence(page);
    await page.evaluate(() => {
      game.religion.faithRatio = 0;
      game.render();
    });

    const transcendBtn = panelButton(page, orderOfTheSunPanel, TRANSCEND_BTN);
    await expect(transcendBtn).toBeVisible();

    expectConfirmDialog(page, TRANSCEND_CONFIRM_MSG);
    await transcendBtn.click();

    expect(await page.evaluate(() => game.religion.transcendenceTier)).toBe(0);
  });
});
