// E2E: the toolbar sorrow icon and its tooltip.
const { test, expect } = require("@playwright/test");
const { loadGame } = require("../helpers");

const icon = (page) =>
  page.locator("#headerToolbar .toolbarIcon.sorrow").first();

async function setSorrow(page, value) {
  await page.evaluate((v) => {
    const res = game.resPool.get("sorrow");
    res.value = v;
    res.maxValue = 100;
    game.render();
    game.ui.render();
  }, value);
}

test("sorrow icon is hidden on a fresh game", async ({ page }) => {
  await loadGame(page);
  await expect(icon(page)).toHaveCount(0);
});

test("sorrow icon shows the percentage once sorrow is held", async ({
  page,
}) => {
  await loadGame(page);
  await setSorrow(page, 5);
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await expect(icon(page)).toContainText("5%");
});

test("sorrow icon marks full sorrow at max", async ({ page }) => {
  await loadGame(page);
  await setSorrow(page, 100);
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await expect(icon(page)).toHaveClass(/max/);
});

test("sorrow tooltip explains the resource", async ({ page }) => {
  await loadGame(page);
  await setSorrow(page, 5);
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await icon(page).hover();
  await expect(page.locator("#tooltip")).toContainText("liquid sorrow");
});
