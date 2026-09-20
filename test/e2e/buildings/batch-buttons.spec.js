const { test, expect } = require("@playwright/test");
const { setupBuildingsTest } = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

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
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupBuildingsTest(page);
  });

  test("ctrl click builds the configured batch size", async ({ page }) => {
    await seedWallet(page, { batchSize: 4 });
    await openBonfire(page);
    await populateVillage(page, 4);
    await hutButton(page).click({ modifiers: ["Control"] });

    const result = await page.evaluate(() => ({
      huts: game.bld.get("hut").val,
      wood: game.resPool.get("wood").value,
      message: game.console.messages.at(-2).text,
    }));
    expect(result.huts).toBe(4);
    expect(result.message).toBe("Hut x4 constructed.");
    expect(result.wood).toBeCloseTo(873.125, 6);
  });

  test("shift click builds every hut the wallet can afford", async ({
    page,
  }) => {
    await seedWallet(page);
    await openBonfire(page);
    await populateVillage(page, 18);

    await hutButton(page).click({ modifiers: ["Shift"] });

    const result = await page.evaluate(() => ({
      huts: game.bld.get("hut").val,
      wood: game.resPool.get("wood").value,
      message: game.console.messages.at(-2).text,
    }));
    expect(result.huts).toBe(6);
    expect(result.message).toBe("Hut x6 constructed.");
    expect(result.wood).toBe(189.53125);
    expect(result.wood).toBeGreaterThan(0);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
