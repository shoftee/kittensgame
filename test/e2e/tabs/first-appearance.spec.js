// Repro: in a fresh game, a tab that unlocks during play shows its link the
// moment game.unlock sets visible=true, but its content div is only created
// by ui.render(). With the modern buy path no render runs, so clicking the
// new tab throws in ui.switchTab and the tab's content div never shows.
const { test, expect } = require("../fixtures");
const { loadGame } = require("../helpers");

const tabLink = (page, id) => page.locator(`a.tab.${id}`);
const tabContent = (page, id) => page.locator(`.tabInner.${id}`);

test.describe("tab first appearance", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
  });

  test("Village tab content shows when it first appears", async ({ page }) => {
    await page.evaluate(() => {
      game.resPool.get("kittens").unlocked = true;
      game.unlock({ tabs: ["village"] });
    });

    await expect(tabLink(page, "Village")).toBeVisible();
    await tabLink(page, "Village").click();
    await expect(tabContent(page, "Village")).toBeVisible();
  });

  test("Science tab content shows when it first appears", async ({ page }) => {
    await page.evaluate(() => {
      game.unlock({ tabs: ["science"] });
    });

    await expect(tabLink(page, "Science")).toBeVisible();
    await tabLink(page, "Science").click();
    await expect(tabContent(page, "Science")).toBeVisible();
  });

  test("Workshop tab content shows when it first appears", async ({ page }) => {
    await page.evaluate(() => {
      game.unlock({ tabs: ["workshop"] });
    });

    await expect(tabLink(page, "Workshop")).toBeVisible();
    await tabLink(page, "Workshop").click();
    await expect(tabContent(page, "Workshop")).toBeVisible();
  });
});
