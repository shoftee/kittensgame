const { test, expect } = require("../fixtures");
const { loadGame } = require("../helpers");

const entries = (page) => page.locator("#gameLog > span");

test("the newest message renders right below the date header", async ({
  page,
}) => {
  await loadGame(page);
  await page.evaluate(() => {
    game.msg("older message");
    game.msg("newest message");
  });

  await expect(entries(page).nth(0)).toHaveClass("msg type_date");
  await expect(entries(page).nth(1)).toHaveText("newest message");
  await expect(entries(page).nth(2)).toHaveText("older message");
});

test("the log is trimmed to the console's message cap", async ({ page }) => {
  await loadGame(page);
  await page.evaluate(() => {
    for (let i = 0; i < 100; i++) {
      game.msg("message " + i);
    }
  });

  await expect(entries(page)).toHaveCount(40);
  await expect(entries(page).nth(1)).toHaveText("message 99");
});

test("a tagged message reveals its filter checkbox", async ({ page }) => {
  await loadGame(page);
  await page.evaluate(() => game.msg("a hunt", null, "hunt"));

  await expect(page.locator("#logFiltersBlock")).toBeVisible();
  await expect(page.locator("#filter-hunt")).toBeChecked();
});

test("unchecking a filter suppresses its messages", async ({ page }) => {
  await loadGame(page);
  await page.evaluate(() => game.msg("first hunt", null, "hunt"));
  await page.locator("#logFiltersBlockText").click();
  await page.locator("#filter-hunt").uncheck();
  await page.evaluate(() => game.msg("second hunt", null, "hunt"));

  await expect(entries(page).filter({ hasText: "first hunt" })).toHaveCount(1);
  await expect(entries(page).filter({ hasText: "second hunt" })).toHaveCount(0);
});
