// E2E: the craft row (WCraftRow) — clicking a craft shortcut crafts the
// resource, consuming its recipe price components. Steel (coal + iron) is the
// multi-ingredient craft used here.
const { test, expect } = require("../fixtures");
const { loadGame, resAmount, tick } = require("../helpers");

// Build a workshop, unlock steel + its recipe, and grant coal/iron so the
// steel craft row is visible and its shortcuts affordable.
async function setupSteel(page) {
  await page.evaluate(() => {
    const ws = game.bld.get("workshop");
    if (ws) {
      ws.on = 1;
    }
    const steel = game.resPool.get("steel");
    if (steel) {
      steel.unlocked = true;
      steel.visible = true;
      steel.value = 0;
    }
    const c = game.workshop.getCraft("steel");
    if (c) {
      c.unlocked = true;
    }
    const coal = game.resPool.get("coal");
    if (coal) {
      coal.unlocked = true;
      coal.value = 100000;
    }
    const iron = game.resPool.get("iron");
    if (iron) {
      iron.unlocked = true;
      iron.value = 100000;
    }
    window.game.calculateAllEffects();
    game.render();
  });
}

test("clicking a steel craft shortcut consumes its price components", async ({
  page,
}) => {
  await loadGame(page);
  await setupSteel(page);
  await page.evaluate(tick);

  const steelRow = page.locator(".res-row.craft.resource_steel").first();
  await expect(steelRow).toBeVisible();

  await expect(steelRow.locator(".resource-value")).toHaveText("0");
  await steelRow.locator(".craft-link.craft-1pc").click();

  // 1% of all (floor(100000/100)=1000) = 10 steel
  // (+6% because of craftRatio bonus from 1 workship)
  await expect(steelRow.locator(".resource-value")).toHaveText("10.60");
  await expect(resAmount(page, "coal")).toHaveText("99K");
  await expect(resAmount(page, "iron")).toHaveText("99K");
});
