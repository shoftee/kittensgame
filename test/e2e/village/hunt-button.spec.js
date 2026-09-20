// E2E: the Send hunters button in the Village tab's Management panel
// (classes.village.ui.HuntBtn). Gated on archery and the pacifism challenge;
// the button spends 100 catpower per squad and the [all] link sends every
// affordable squad at once.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  interceptCoinGecko,
  observeErrors,
  expectNoRealErrors,
  tick,
} = require("../helpers");
const { addKittens, openVillageTab } = require("./helpers");

const HUNT_BTN = "Send hunters";

const huntButton = (page) =>
  page.locator(".tabInner.Village .btn.modern").filter({ hasText: HUNT_BTN });

// Enable archery and seed catpower, then open the tab. Manpower is seeded
// past any cap on purpose — hunting spends it regardless.
async function setupHunters(page, manpower) {
  await page.evaluate((catpower) => {
    game.science.get("archery").researched = true;
    game.resPool.get("manpower").value = catpower;
  }, manpower);
  await addKittens(page, 5);
  await openVillageTab(page);
}

test.describe("Hunt button e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("hidden without archery", async ({ page }) => {
    await addKittens(page, 5);
    await openVillageTab(page);

    await expect(huntButton(page)).toBeHidden();
  });

  test("hidden while the pacifism challenge is active", async ({ page }) => {
    await page.evaluate(() => {
      const pacifism = game.challenges.getChallenge("pacifism");
      pacifism.active = true;
      pacifism.calculateEffects(pacifism, game);
    });
    await page.evaluate(tick);
    await setupHunters(page, 1050);

    await expect(huntButton(page)).toBeHidden();
  });

  test("clicking sends one squad and spends 100 catpower", async ({ page }) => {
    await setupHunters(page, 1050);
    await expect(huntButton(page)).toBeVisible();

    await huntButton(page).click();

    await expect
      .poll(() => page.evaluate(() => game.resPool.get("manpower").value))
      .toBe(950);
    const furs = await page.evaluate(() => game.resPool.get("furs").value);
    expect(furs).toBeGreaterThan(0);
  });

  test("clicking without catpower changes nothing", async ({ page }) => {
    await setupHunters(page, 0);
    await expect(huntButton(page)).toBeVisible();

    await huntButton(page).click();

    expect(await page.evaluate(() => game.resPool.get("manpower").value)).toBe(
      0,
    );
    expect(await page.evaluate(() => game.resPool.get("furs").value)).toBe(0);
  });

  test("the [all] link sends every affordable squad", async ({ page }) => {
    await setupHunters(page, 1050);

    await huntButton(page).locator("a").filter({ hasText: /^all$/ }).click();

    // 10 squads at 100 catpower each leaves 50:
    await expect
      .poll(() => page.evaluate(() => game.resPool.get("manpower").value))
      .toBe(50);
    const furs = await page.evaluate(() => game.resPool.get("furs").value);
    expect(furs).toBeGreaterThan(0);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
