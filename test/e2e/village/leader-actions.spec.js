// E2E: the leader-only actions in the Village tab's Management panel —
// Manage Jobs (optimizeJobs) and Promote kittens. Both are gated on having a
// leader and the register upgrade (canHaveLeaderOrPromote), and both hide
// under the anarchy challenge.
const { test, expect } = require("../fixtures");
const { loadGame, tick, resAmount } = require("../helpers");
const {
  addKittens,
  jobTitle,
  openVillageTab,
  villagePanel,
} = require("./helpers");

const manageButton = (page) =>
  page
    .locator(".tabInner.Village .btn.modern")
    .filter({ hasText: "Manage Jobs" });

const promoteButton = (page) =>
  page
    .locator(".tabInner.Village .btn.modern")
    .filter({ hasText: "Promote kittens" });

async function setupLeaderActions(page, { register = true } = {}) {
  await page.evaluate((withRegister) => {
    if (withRegister) {
      game.workshop.get("register").researched = true;
    }
  }, register);
  await addKittens(page, 5);
  await page.evaluate(() => {
    game.village.makeLeader(game.village.sim.kittens[0]);
  });
  await openVillageTab(page);
}

test.describe("Leader actions e2e", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
  });

  test("hidden while the village has no leader", async ({ page }) => {
    await addKittens(page, 5);
    await openVillageTab(page);

    await expect(manageButton(page)).toBeHidden();
    await expect(promoteButton(page)).toBeHidden();
  });

  test("hidden with a leader but without the register upgrade", async ({
    page,
  }) => {
    await setupLeaderActions(page, { register: false });

    await expect(manageButton(page)).toBeHidden();
    await expect(promoteButton(page)).toBeHidden();
  });

  test("hidden while anarchy is active", async ({ page }) => {
    await page.evaluate(() => {
      const anarchy = game.challenges.getChallenge("anarchy");
      anarchy.active = true;
      anarchy.calculateEffects(anarchy, game);
    });
    await page.evaluate(tick);
    await setupLeaderActions(page);

    await expect(manageButton(page)).toBeHidden();
    await expect(promoteButton(page)).toBeHidden();
  });

  test("revealed with a leader and the register upgrade", async ({ page }) => {
    await setupLeaderActions(page);

    await expect(manageButton(page)).toBeVisible();
    await expect(promoteButton(page)).toBeVisible();
  });

  test("Promote kittens raises the leader's rank for gold", async ({
    page,
  }) => {
    await setupLeaderActions(page);
    await page.evaluate(() => {
      game.village.leader.exp = 1000;
      game.resPool.get("gold").value = 100;
      game.resPool.get("gold").unlocked = true;
      game.science.get("civil").researched = true;
      game.render();
    });

    await promoteButton(page).click();

    await expect(
      villagePanel(page, "Census").locator(".currentGovernment"),
    ).toContainText("[rank 1]");
    await expect(resAmount(page, "gold")).toHaveText("75");
  });

  test("Manage Jobs keeps every job assignment in place", async ({ page }) => {
    await setupLeaderActions(page);
    await page.evaluate(() => {
      game.village.getJob("farmer").unlocked = true;
      game.village.assignJob({ name: "woodcutter" }, 2);
      game.village.assignJob({ name: "farmer" }, 1);
    });

    await manageButton(page).click();

    await expect(jobTitle(page, "Woodcutter")).toHaveText("Woodcutter (2)");
    await expect(jobTitle(page, "Farmer")).toHaveText("Farmer (1)");
  });
});
