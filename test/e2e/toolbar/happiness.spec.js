// E2E: the toolbar happiness icon and its breakdown tooltip.
const { test, expect } = require("@playwright/test");
const { loadGame } = require("../helpers");

const icon = (page) =>
  page.locator("#headerToolbar .toolbarIcon.happiness").first();
const text = (page) =>
  page.locator("#headerToolbar .toolbarIcon.happiness .happinessText");

// Grant the running game N kittens via the sim so getKittens() reflects them.
async function grantKittens(page, n) {
  await page.evaluate((count) => {
    for (let i = 0; i < count; i++) {
      game.village.sim.addKitten();
    }
    game.village.happiness = 0.62;
    game.render();
    game.ui.render();
  }, n);
}

test("happiness icon appears once kittens exceed 5", async ({ page }) => {
  await loadGame(page);
  await grantKittens(page, 10);
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await expect(text(page)).toHaveText("62%");
});

test("a fresh game has no happiness icon", async ({ page }) => {
  await loadGame(page);
  await expect(icon(page)).toHaveCount(0);
});

test("happiness icon stays hidden at the 5-kitten boundary", async ({
  page,
}) => {
  await loadGame(page);
  await grantKittens(page, 5);
  await expect(icon(page)).toHaveCount(0);
});

test("happiness tooltip lists karma when karma is positive", async ({
  page,
}) => {
  await loadGame(page);
  await grantKittens(page, 10);
  await page.evaluate(() => {
    game.village.getHappinessFromKarma = () => 25;
    game.render();
    game.ui.render();
  });
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await icon(page).hover();
  await expect(page.locator("#tooltip")).toContainText("Karma: +25%");
});

test("happiness tooltip lists festival days during a festival", async ({
  page,
}) => {
  await loadGame(page);
  await grantKittens(page, 10);
  await page.evaluate(() => {
    game.calendar.festivalDays = 3;
    game.render();
    game.ui.render();
  });
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await icon(page).hover();
  await expect(page.locator("#tooltip")).toContainText("Festival: +30%");
});

test("happiness tooltip lists rare resources once one is held", async ({
  page,
}) => {
  await loadGame(page);
  await grantKittens(page, 10);
  await page.evaluate(() => {
    game.resPool.get("titanium").value = 5;
    game.render();
    game.ui.render();
  });
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await icon(page).hover();
  await expect(page.locator("#tooltip")).toContainText("Rare resources");
});

test("happiness tooltip accounts for overpopulation", async ({ page }) => {
  await loadGame(page);
  await grantKittens(page, 10);
  await page.evaluate(() => {
    game.village.getOverpopulation = () => 2;
    game.render();
    game.ui.render();
  });
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await icon(page).hover();
  await expect(page.locator("#tooltip")).toContainText("Homelessness");
});
