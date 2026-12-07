// E2E: the Send hunters button in the Village tab's Management panel
// (classes.village.ui.HuntBtn). Gated on archery and the pacifism challenge;
// the button spends 100 catpower per squad and the [all] link sends every
// affordable squad at once.
const { test, expect } = require("../fixtures");
const { loadGame, tick, resAmount } = require("../helpers");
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
    game.resPool.get("manpower").unlocked = true;
    game.resPool.get("furs").unlocked = true;
  }, manpower);
  await addKittens(page, 5);
  await openVillageTab(page);
}

test.describe("Hunt button e2e", () => {
  test.beforeEach(async ({ page }) => {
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

    await expect(resAmount(page, "manpower")).toHaveText("950");
    await expect(resAmount(page, "furs")).not.toHaveText("0");
  });

  test("clicking without catpower changes nothing", async ({ page }) => {
    await setupHunters(page, 0);
    await expect(huntButton(page)).toBeVisible();

    await huntButton(page).click();

    await expect(resAmount(page, "manpower")).toHaveText("0");
    await expect(resAmount(page, "furs")).toHaveText("0");
  });

  test("the [all] link sends every affordable squad", async ({ page }) => {
    await setupHunters(page, 1050);

    await huntButton(page).locator("a").filter({ hasText: /^all$/ }).click();

    // 10 squads at 100 catpower each leaves 50:
    await expect(resAmount(page, "manpower")).toHaveText("50");
    await expect(resAmount(page, "furs")).not.toHaveText("0");
  });
});
