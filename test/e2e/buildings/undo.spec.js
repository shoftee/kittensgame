const { test, expect } = require("../fixtures");
const { setupBuildingsTest } = require("./helpers");
const { expectUndoTooltip, resAmount } = require("../helpers");

const hutButton = (page) =>
  page.locator(".bldGroupContainer .btn").filter({ hasText: /^Hut/ }).first();
const hutSellLink = (page) =>
  hutButton(page).locator("a").filter({ hasText: "sell" });

test.describe("Building undo e2e", () => {
  test.beforeEach(async ({ page }) => {
    await setupBuildingsTest(page);
  });

  test("undoing a build refunds the full price and removes the hut", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("wood").value = 30;
      game.resPool.get("kittens").unlocked = true;
      game.render();
    });
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();

    await hutButton(page).click();

    await expect(hutButton(page).locator(".btnTitle .amt")).toHaveText("(1)");
    await expect(resAmount(page, "wood")).toHaveText("25");
    await expectUndoTooltip(page, "Undo building 1x Hut.");
    await page.locator("#undoBtn").click();

    await expect(hutButton(page).locator(".btnTitle .amt")).toHaveCount(0);
    await expect(resAmount(page, "wood")).toHaveText("30");
    await expect(page.locator("#undoBtn")).toBeHidden();
  });

  test("undoing a sell recharges its refund and restores the hut", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("wood").value = 30;
      game.resPool.get("kittens").unlocked = true;
      game.render();
    });
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();

    await hutButton(page).click();
    await hutButton(page).click();
    await hutSellLink(page).click();

    await expect(hutButton(page).locator(".btnTitle .amt")).toHaveText("(1)");
    await expect(resAmount(page, "wood")).toHaveText("18.75");
    await expectUndoTooltip(page, "Undo selling 1x Hut.");

    await page.locator("#undoBtn").click();

    await expect(hutButton(page).locator(".btnTitle .amt")).toHaveText("(2)");
    await expect(resAmount(page, "wood")).toHaveText("12.50");
    await expect(page.locator("#undoBtn")).toBeHidden();
  });
});
