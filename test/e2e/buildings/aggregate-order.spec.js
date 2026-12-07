const { test, expect } = require("../fixtures");
const { loadGame } = require("../helpers");

const UNLOCKED = [
  "field",
  "hut",
  "library",
  "barn",
  "mine",
  "smelter",
  "chronosphere",
  "ziggurat",
];

test.describe("Bonfire aggregate listing order e2e", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
    await page.evaluate((names) => {
      game.resPool.get("kittens").unlocked = true;
      for (const name of names) {
        const bld = game.bld.get(name);
        bld.unlockable = true;
        bld.unlocked = true;
      }
      game.render();
    }, UNLOCKED);
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();
  });

  test("the All view splits buildings into two columns in canonical order", async ({
    page,
  }) => {
    const columns = page.locator(".bldGroupContainer table td");
    await expect(columns.nth(0).locator(".btnTitle")).toHaveText([
      "Gather catnip",
      "Catnip Field",
      "Library",
      "Mine",
      "Chronosphere",
    ]);
    await expect(columns.nth(1).locator(".btnTitle")).toHaveText([
      "Refine catnip",
      "Hut",
      "Barn",
      "Smelter",
      "Ziggurat",
    ]);
  });

  test("the All view lists a building that belongs to two groups exactly once", async ({
    page,
  }) => {
    await expect(
      page.locator(".bldGroupContainer .btn").filter({ hasText: "Ziggurat" }),
    ).toHaveCount(1);
  });
});
