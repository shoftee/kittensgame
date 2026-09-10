// E2E coverage for the Stats tab's browser-only surface: the tab appears
// once math is researched, and both group headers render with their real
// i18n titles. The stat rows themselves are covered by the WStatsPanel and
// StatsTab unit tests.
const { expect, test } = require("@playwright/test");
const { loadGame } = require("../helpers");

async function openStatsTab(page) {
  await page.evaluate(() => {
    game.science.get("math").researched = true;
    game.unlock({ tabs: ["stats"] });
    game.updateModel();
    game.render();
    game.ui.render();
  });

  await page.locator("a.tab.Stats").click();
}

test.describe("Stats tab", () => {
  test("hidden on a fresh game", async ({ page }) => {
    await loadGame(page);
    await expect(page.locator("a.tab.Stats")).toHaveCount(0);
  });

  test("researching math makes the tab appear", async ({ page }) => {
    await loadGame(page);
    await expect(page.locator("a.tab.Stats")).toHaveCount(0);

    await page.evaluate(() => {
      game.science.get("math").researched = true;
      game.unlock({ tabs: ["stats"] });
      game.render();
      game.ui.render();
    });
    await expect(page.locator("a.tab.Stats")).toBeVisible();
  });

  test("renders the all-time group header", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    const headers = await page.evaluate(() =>
      Array.from(document.querySelectorAll(".tabInner.Stats h1")).map(
        (h) => h.textContent,
      ),
    );
    expect(headers[0]).toBe("All-Time Stats");
  });

  test("renders the current-game group header", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    const headers = await page.evaluate(() =>
      Array.from(document.querySelectorAll(".tabInner.Stats h1")).map(
        (h) => h.textContent,
      ),
    );
    expect(headers[1]).toBe("Current Game Stats");
  });
});
