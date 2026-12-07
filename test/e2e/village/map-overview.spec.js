// E2E: the map overview panel on the Village tab (classes.village.ui.WMapOverview).
// Gated on the VILLAGE_MAP feature flag and the archery tech; renders the
// upgrade-HQ button, the map selector, the biome buttons, and the explorer HUD.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const MAP_PANEL = "Map";
const UPGRADE_HQ = "Upgrade HQ";

const mapPanel = (page) =>
  page
    .locator(".tabInner.Village .panelContainer")
    .filter({ has: page.locator(".title", { hasText: MAP_PANEL }) });

async function openVillageTabWithMap(page) {
  await page.evaluate(() => {
    // The Village tab's evaluateLocks requires a kitten signal:
    game.resPool.get("kittens").unlocked = true;
    game.ironWill = false;
    game.science.get("archery").researched = true;
    // The map selector only renders once a map aggregation is unlocked:
    game.village.map.getMap("cath").unlocked = true;
    game.unlock({ tabs: ["village"] });
    game.render();
    game.ui.render();
  });
  await page.locator("a.tab.Village").click();
}

test.describe("Map overview panel e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("hidden on a fresh game (no archery)", async ({ page }) => {
    await page.evaluate(() => {
      game.resPool.get("kittens").unlocked = true;
      game.ironWill = false;
      game.unlock({ tabs: ["village"] });
      game.render();
      game.ui.render();
    });
    await page.locator("a.tab.Village").click();

    await expect(mapPanel(page)).toBeHidden();
  });

  test("revealed with archery: HQ button, map selector, and explorer HUD", async ({
    page,
  }) => {
    await openVillageTabWithMap(page);

    const panel = mapPanel(page);
    await expect(panel).toBeVisible();

    await expect(
      panel.locator(".btn.modern").filter({ hasText: UPGRADE_HQ }),
    ).toBeVisible();

    // The map selector lists the unlocked maps of the active aggregation:
    await expect(panel.locator("select").first()).toBeVisible();

    // Explorer HUD: HP/stamina/ATK-DEF-AGI-STR readouts and the squad section.
    await expect(panel).toContainText("Explorers: Supplies []");
    await expect(panel).toContainText("Explorers:");
    await expect(panel).toContainText("ATK:");
    await expect(panel).toContainText("Stamina:");
  });
});
