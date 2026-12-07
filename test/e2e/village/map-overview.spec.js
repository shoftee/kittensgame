// E2E: the map overview panel on the Village tab (classes.village.ui.WMapOverview).
// Gated on the VILLAGE_MAP feature flag and the archery tech; renders the
// upgrade-HQ button, the map selector, the biome buttons, and the explorer HUD.
const { test, expect } = require("../fixtures");
const { loadGame, unlockVillageTab, resAmount } = require("../helpers");

const MAP_PANEL = "Map";
const UPGRADE_HQ = "Upgrade HQ";

const mapPanel = (page) =>
  page
    .locator(".tabInner.Village .panelContainer")
    .filter({ has: page.locator(".title", { hasText: MAP_PANEL }) });

async function openVillageTabWithMap(page) {
  await unlockVillageTab(page);
  await page.evaluate(() => {
    // The map selector only renders once a map aggregation is unlocked:
    game.village.map.getMap("cath").unlocked = true;
    game.science.get("archery").researched = true;
    game.render();
  });
  await page.locator("a.tab.Village").click();
}

test.describe("Map overview panel e2e", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
  });

  test("hidden on a fresh game (no archery)", async ({ page }) => {
    await unlockVillageTab(page);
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

  test("buying the HQ spends manpower and raises the HQ level", async ({
    page,
  }) => {
    await openVillageTabWithMap(page);

    await page.evaluate(() => {
      game.resPool.get("manpower").value = 1000;
      game.resPool.get("manpower").unlocked = true;
      game.render();
    });

    const panel = mapPanel(page);
    const hqButton = panel
      .locator(".btn.modern")
      .filter({ hasText: UPGRADE_HQ });
    await expect(hqButton).toBeVisible();
    await hqButton.click();

    await expect(hqButton.locator(".btnTitle .amt")).toHaveText("(1)");
    await expect(resAmount(page, "manpower")).toHaveText("750");
  });

  test("the HQ button is disabled when manpower cannot cover the price", async ({
    page,
  }) => {
    await openVillageTabWithMap(page);

    await page.evaluate(() => {
      game.resPool.get("manpower").value = 100;
      game.render();
    });

    const hqButton = mapPanel(page)
      .locator(".btn.modern")
      .filter({ hasText: UPGRADE_HQ });

    await expect(hqButton).toHaveClass(/disabled/);
  });
});
