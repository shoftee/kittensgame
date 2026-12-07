// E2E: the two transform buttons of the Ziggurats panel (TransformBtnController
// + MultiLinkBtn). Sacrifice Alicorns converts 25 alicorns into a time
// crystal and applies the alicorn-scaled ziggurat upgrades; Refine TCs
// converts 25 time crystals into a relic. Both stay hidden while their input
// resource is absent.
const { test, expect } = require("../fixtures");
const {
  setupReligionTest,
  openReligionTab,
  zigguratPanel,
  panelButton,
  resourceAmount,
} = require("./helpers");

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
  test.beforeEach(async ({ page }) => {
    await setupReligionTest(page);
    await buildZiggurat(page);
    await openReligionTab(page);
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
      game.resPool.get("alicorn").unlocked = true;
      game.resPool.get("timeCrystal").unlocked = true;
      game.render();
    });

    const sacrificeBtn = panelButton(page, zigguratPanel, SACRIFICE_ALICORNS);
    await expect(sacrificeBtn).toBeVisible();
    await sacrificeBtn.click();

    await expect(resourceAmount(page, "alicorn")).toHaveText("75");
    await expect(resourceAmount(page, "timeCrystal")).toHaveText("1");
  });

  test("hides TC refining without time crystals", async ({ page }) => {
    await expect(panelButton(page, zigguratPanel, REFINE_TCS)).toBeHidden();
  });

  test("refining time crystals yields relics", async ({ page }) => {
    await page.evaluate(() => {
      game.resPool.get("timeCrystal").value = 100;
      game.resPool.get("timeCrystal").unlocked = true;
      game.resPool.get("relic").unlocked = true;
      game.render();
    });

    const refineBtn = panelButton(page, zigguratPanel, REFINE_TCS);
    await expect(refineBtn).toBeVisible();
    await refineBtn.click();

    await expect(resourceAmount(page, "timeCrystal")).toHaveText("75");
    await expect(resourceAmount(page, "relic")).toHaveText("1");
  });
});
