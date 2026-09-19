// E2E: the ziggurat upgrade (ZU) buttons in the Ziggurats panel
// (ZigguratBtnController). The tomb is unlocked from the start; buying it
// pays ivory + tears, shows the level count, and unlocks the ivory tower.
// The marker button decorates its label with the corruption progress.
const { test, expect } = require("@playwright/test");
const {
  setupReligionTest,
  openReligionTab,
  zigguratPanel,
  panelButton,
} = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

const UNICORN_TOMB = "Unicorn Tomb";
const IVORY_TOWER = "Ivory Tower";
const MARKER = "Marker";

async function buildZiggurat(page) {
  await page.evaluate(() => {
    const ziggurat = game.bld.get("ziggurat");
    ziggurat.unlocked = true;
    ziggurat.on = 1;
    ziggurat.val = 1;
    game.render();
  });
}

test.describe("Ziggurat upgrades", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupReligionTest(page);
    await buildZiggurat(page);
    await openReligionTab(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("renders the unicorn tomb in the ziggurat panel", async ({ page }) => {
    await expect(panelButton(page, zigguratPanel, UNICORN_TOMB)).toBeVisible();
  });

  test("buying the unicorn tomb spends ivory and tears and unlocks the ivory tower", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("ivory").value = 500;
      game.resPool.get("tears").value = 5;
      game.render();
    });

    const tomb = panelButton(page, zigguratPanel, UNICORN_TOMB);
    await expect(tomb).toBeVisible();
    await tomb.click();

    expect(await page.evaluate(() => game.resPool.get("ivory").value)).toBe(0);
    expect(await page.evaluate(() => game.resPool.get("tears").value)).toBe(0);
    const tombMeta = await page.evaluate(() =>
      game.religion.getZU("unicornTomb"),
    );
    expect(tombMeta.val).toBe(1);
    expect(tombMeta.on).toBe(1);
    await expect(tomb).toContainText("(1)");

    expect(
      await page.evaluate(() => game.religion.getZU("ivoryTower").unlocked),
    ).toBe(true);
    await expect(panelButton(page, zigguratPanel, IVORY_TOWER)).toBeVisible();
  });

  test("marker button shows its corruption progress next to the level", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const marker = game.religion.getZU("marker");
      marker.unlocked = true;
      marker.val = 1;
      marker.on = 1;
      game.religion.corruption = 0.05;
      game.render();
    });

    const expectedProgress = await page.evaluate(() =>
      game.toDisplayPercentage(game.religion.corruption, 0, true),
    );

    await expect(panelButton(page, zigguratPanel, MARKER)).toContainText(
      `[${expectedProgress}%] (1)`,
    );
  });
});
