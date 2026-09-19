// E2E: the two transform buttons of the Ziggurats panel (TransformBtnController
// + MultiLinkBtn). Sacrifice Alicorns converts 25 alicorns into a time
// crystal and applies the alicorn-scaled ziggurat upgrades; Refine TCs
// converts 25 time crystals into a relic. Both stay hidden while their input
// resource is absent.
const { test, expect } = require("@playwright/test");
const {
  setupReligionTest,
  openReligionTab,
  zigguratPanel,
  panelButton,
} = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

const SACRIFICE_ALICORNS = "Sacrifice Alicorns";
const REFINE_TCS = "Refine TCs";

async function buildZiggurat(page) {
  await page.evaluate(() => {
    const ziggurat = game.bld.get("ziggurat");
    ziggurat.unlocked = true;
    ziggurat.on = 1;
    ziggurat.val = 1;
    game.render();
  });
}

test.describe("Ziggurat transform buttons", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupReligionTest(page);
    await buildZiggurat(page);
    await openReligionTab(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("hides the alicorn sacrifice while there are no alicorns", async ({
    page,
  }) => {
    await expect(
      panelButton(page, zigguratPanel, SACRIFICE_ALICORNS),
    ).toBeHidden();
  });

  test("sacrificing alicorns yields a time crystal", async ({ page }) => {
    await page.evaluate(() => {
      game.resPool.get("alicorn").value = 100;
      game.resPool.get("timeCrystal").unlocked = true;
      game.render();
    });

    const sacrificeBtn = panelButton(page, zigguratPanel, SACRIFICE_ALICORNS);
    await expect(sacrificeBtn).toBeVisible();
    await sacrificeBtn.click();

    expect(await page.evaluate(() => game.resPool.get("alicorn").value)).toBe(
      75,
    );
    expect(
      await page.evaluate(() => game.resPool.get("timeCrystal").value),
    ).toBe(1);
  });

  test("hides TC refining without time crystals", async ({ page }) => {
    await expect(panelButton(page, zigguratPanel, REFINE_TCS)).toBeHidden();
  });

  test("refining time crystals yields relics", async ({ page }) => {
    await page.evaluate(() => {
      game.resPool.get("timeCrystal").value = 100;
      game.render();
    });

    const refineBtn = panelButton(page, zigguratPanel, REFINE_TCS);
    await expect(refineBtn).toBeVisible();
    await refineBtn.click();

    expect(
      await page.evaluate(() => game.resPool.get("timeCrystal").value),
    ).toBe(75);
    expect(await page.evaluate(() => game.resPool.get("relic").value)).toBe(1);
  });
});
