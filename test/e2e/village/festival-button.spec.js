// E2E: the Hold Festival button in the Village tab's Management panel
// (classes.village.ui.FestivalButton). Gated on the drama tech; clicking
// starts a one-year festival and spends its resources.
const { test, expect } = require("../fixtures");
const { loadGame, tick } = require("../helpers");
const { addKittens, openVillageTab, villagePanel } = require("./helpers");

const FESTIVAL_BTN = "Hold Festival";

const festivalButton = (page) =>
  page
    .locator(".tabInner.Village .btn.modern")
    .filter({ hasText: FESTIVAL_BTN });

const managementPanel = (page) => villagePanel(page, "Management");

const resourceAmount = (page, name) =>
  page.locator(".res-row.resource_" + name + " .resAmount");

async function setupFestival(page, resources) {
  await page.evaluate((seed) => {
    game.science.get("drama").researched = true;
    for (const [name, value] of Object.entries(seed)) {
      const res = game.resPool.get(name);
      res.value = value;
      res.unlocked = true;
      res.visible = true;
    }
  }, resources);
  await page.evaluate(tick);
  await addKittens(page, 5);
  await openVillageTab(page);
}

test.describe("Festival button e2e", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
  });

  test("hidden without drama", async ({ page }) => {
    await addKittens(page, 5);
    await openVillageTab(page);

    await expect(festivalButton(page)).toBeHidden();
  });

  test("clicking holds a one-year festival and spends its price", async ({
    page,
  }) => {
    await setupFestival(page, {
      manpower: 2000,
      culture: 6000,
      parchment: 3500,
    });
    await expect(festivalButton(page)).toBeVisible();

    await festivalButton(page).click();

    await expect(managementPanel(page)).toContainText("Festival duration 1y");
    await expect(resourceAmount(page, "manpower")).toHaveText("500");
    await expect(resourceAmount(page, "culture")).toHaveText("1000");
    await expect(resourceAmount(page, "parchment")).toHaveText("1000");
  });
});
