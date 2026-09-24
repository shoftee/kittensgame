// E2E: the atheism challenge rewires the Religion tab. With the challenge
// active the whole Order of the Sun panel (praise, adore, transcend, and the
// religion upgrades) is skipped at render time; the tab itself becomes
// visible once a ziggurat stands, and the Ziggurats panel keeps rendering.
const { test, expect } = require("../fixtures");
const {
  setupReligionTest,
  openReligionTab,
  orderOfTheSunPanel,
  zigguratPanel,
  panelButton,
} = require("./helpers");

const PRAISE_BTN = "Praise the sun!";

test.describe("Atheism challenge on the Religion tab", () => {
  test.beforeEach(async ({ page }) => {
    await setupReligionTest(page);
  });

  test("hides the order of the sun panel while the ziggurat panel keeps rendering", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.challenges.getChallenge("atheism").active = true;
      const ziggurat = game.bld.get("ziggurat");
      ziggurat.unlocked = true;
      ziggurat.on = 1;
      ziggurat.val = 1;
      game.render();
    });
    await openReligionTab(page);

    await expect(orderOfTheSunPanel(page)).toHaveCount(0);
    await expect(panelButton(page, orderOfTheSunPanel, PRAISE_BTN)).toHaveCount(
      0,
    );
    await expect(zigguratPanel(page)).toBeVisible();
  });
});
