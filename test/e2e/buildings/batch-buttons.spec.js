const { test, expect } = require("../fixtures");
const { setupBuildingsTest } = require("./helpers");
const { expectLogMessage, resAmount } = require("../helpers");

const hutButton = (page) =>
  page.locator(".bldGroupContainer .btn").filter({ hasText: /^Hut/ }).first();

async function openBonfire(page) {
  await page.locator("a.tab.Bonfire").click();
  await expect(page.locator(".tabInner.Bonfire")).toBeVisible();
}

async function populateVillage(page, count) {
  await page.evaluate((n) => {
    for (let i = 0; i < n; i++) {
      game.village.sim.addKitten();
    }
    game.render();
  }, count);
}

async function seedWallet(page, opts = {}) {
  await page.evaluate(({ batchSize }) => {
    game.resPool.get("wood").value = 1000;
    game.resPool.get("kittens").unlocked = true;
    game.opts.noConfirm = true;
    if (batchSize !== undefined) {
      game.opts.batchSize = batchSize;
    }
    game.render();
  }, opts);
}

test.describe("Building batch buttons e2e", () => {
  test.beforeEach(async ({ page }) => {
    await setupBuildingsTest(page);
  });

  test("ctrl click builds the configured batch size", async ({ page }) => {
    await seedWallet(page, { batchSize: 4 });
    await openBonfire(page);
    await populateVillage(page, 4);
    await hutButton(page).click({ modifiers: ["Control"] });

    await expect(hutButton(page).locator(".btnTitle .amt")).toHaveText("(4)");
    await expectLogMessage(page, "Hut x4 constructed.");
    await expect(resAmount(page, "wood")).toHaveText("873.13");
  });

  test("shift click builds every hut the wallet can afford", async ({
    page,
  }) => {
    await seedWallet(page);
    await openBonfire(page);
    await populateVillage(page, 18);

    await hutButton(page).click({ modifiers: ["Shift"] });

    await expect(hutButton(page).locator(".btnTitle .amt")).toHaveText("(6)");
    await expectLogMessage(page, "Hut x6 constructed.");
    await expect(resAmount(page, "wood")).toHaveText("189.53");
  });
});
