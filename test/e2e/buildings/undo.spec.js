const { test, expect } = require("@playwright/test");
const { setupBuildingsTest } = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

const hutButton = (page) =>
  page.locator(".bldGroupContainer .btn").filter({ hasText: /^Hut/ }).first();
const hutSellLink = (page) =>
  hutButton(page).locator("a").filter({ hasText: "sell" });

test.describe("Building undo e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupBuildingsTest(page);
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

    const afterBuild = await page.evaluate(() => ({
      val: game.bld.get("hut").val,
      wood: game.resPool.get("wood").value,
      undoEvent: game.undoChange.events[0].description,
    }));
    expect(afterBuild).toEqual({
      val: 1,
      wood: 25,
      undoEvent: "Undo building 1x Hut.",
    });

    await page.locator("#undoBtn").hover();
    await expect(page.locator("#tooltip")).toHaveText("Undo building 1x Hut.");
    await page.locator("#undoBtn").click();

    const afterUndo = await page.evaluate(() => ({
      val: game.bld.get("hut").val,
      wood: game.resPool.get("wood").value,
      pendingUndo: game.undoChange,
    }));
    expect(afterUndo).toEqual({
      val: 0,
      wood: 30,
      pendingUndo: null,
    });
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

    const afterSell = await page.evaluate(() => ({
      val: game.bld.get("hut").val,
      wood: game.resPool.get("wood").value,
      undoEvent: game.undoChange.events[0].description,
    }));
    expect(afterSell).toEqual({
      val: 1,
      wood: 18.75,
      undoEvent: "Undo selling 1x Hut.",
    });

    await page.locator("#undoBtn").click();

    const afterUndo = await page.evaluate(() => ({
      val: game.bld.get("hut").val,
      wood: game.resPool.get("wood").value,
      pendingUndo: game.undoChange,
    }));
    expect(afterUndo).toEqual({
      val: 2,
      wood: 12.5,
      pendingUndo: null,
    });
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
