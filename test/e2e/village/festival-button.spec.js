// E2E: the Hold Festival button in the Village tab's Management panel
// (classes.village.ui.FestivalButton). Gated on the drama tech; clicking
// starts a one-year festival and spends its resources.
const { test, expect } = require("../fixtures");
const { loadGame, overrideGameEffects, tick } = require("../helpers");
const { addKittens, openVillageTab, villagePanel } = require("./helpers");

const FESTIVAL_BTN = "Hold Festival";

const festivalButton = (page) =>
  page
    .locator(".tabInner.Village .btn.modern")
    .filter({ hasText: FESTIVAL_BTN });

const festivalLink = (page, title) =>
  festivalButton(page).locator("a", { hasText: new RegExp("^" + title + "$") });

const managementPanel = (page) => villagePanel(page, "Management");

const resourceAmount = (page, name) =>
  page.locator(".res-row.resource_" + name + " .resAmount").first();

async function setupFestival(page, resources, carnivals = false) {
  await page.evaluate(overrideGameEffects, {
    manpowerMax: 1e9,
    cultureMax: 1e9,
    parchmentMax: 1e9,
  });
  await page.evaluate(
    ({ seed, carnivals }) => {
      game.science.get("drama").researched = true;
      game.prestige.getPerk("carnivals").researched = carnivals;
      for (const [name, value] of Object.entries(seed)) {
        const res = game.resPool.get(name);
        res.value = value;
        res.unlocked = true;
        res.visible = true;
      }
    },
    { seed: resources, carnivals },
  );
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

  test("the x10 link holds ten festivals and spends ten prices", async ({
    page,
  }) => {
    await setupFestival(
      page,
      {
        manpower: 20000,
        culture: 60000,
        parchment: 30000,
      },
      true,
    );

    const x10Link = festivalLink(page, "x10");
    await expect(x10Link).toBeVisible();

    await x10Link.click();

    await expect(managementPanel(page)).toContainText("Festival duration 10y");
    await expect(resourceAmount(page, "manpower")).toHaveText("5000");
    await expect(resourceAmount(page, "culture")).toHaveText("10K");
    await expect(resourceAmount(page, "parchment")).toHaveText("5000");
  });

  test("the x10 link does nothing when the village cannot pay", async ({
    page,
  }) => {
    await setupFestival(
      page,
      {
        manpower: 100,
        culture: 100,
        parchment: 100,
      },
      true,
    );
    await page.evaluate(() => {
      game.opts.showNonApplicableButtons = true;
    });
    await page.evaluate(tick);

    const x10Link = festivalLink(page, "x10");
    await expect(x10Link).toBeVisible();

    await x10Link.click();

    await expect(managementPanel(page)).not.toContainText(
      "Festival duration 10y",
    );
    await expect(resourceAmount(page, "manpower")).toHaveText("100");
  });
});
