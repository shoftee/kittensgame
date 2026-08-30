// E2E: the craft row (WCraftRow) — clicking a craft shortcut crafts the
// resource, consuming its recipe price components. Steel (coal + iron) is the
// multi-ingredient craft used here.
const { test, expect } = require("@playwright/test");
const { loadGame, round3 } = require("../helpers");

// Build a workshop, unlock steel + its recipe, and grant coal/iron so the
// steel craft row is visible and its shortcuts affordable.
async function setupSteel(page) {
  await page.evaluate(() => {
    const ws = window.gamePage.bld.get("workshop");
    if (ws) {
      ws.on = 1;
    }
    const steel = window.gamePage.resPool.get("steel");
    if (steel) {
      steel.unlocked = true;
      steel.visible = true;
      steel.value = 0;
    }
    const c = window.gamePage.workshop.getCraft("steel");
    if (c) {
      c.unlocked = true;
    }
    const coal = window.gamePage.resPool.get("coal");
    if (coal) {
      coal.unlocked = true;
      coal.value = 100000;
    }
    const iron = window.gamePage.resPool.get("iron");
    if (iron) {
      iron.unlocked = true;
      iron.value = 100000;
    }
    window.game.calculateAllEffects();
    window.gamePage.render();
  });
}

async function values(page) {
  return page.evaluate(() => ({
    steel: game.resPool.get("steel").value,
    coal: game.resPool.get("coal").value,
    iron: game.resPool.get("iron").value,
  }));
}

test("clicking a steel craft shortcut consumes its price components", async ({
  page,
}) => {
  await loadGame(page);
  await setupSteel(page);

  const steelRow = page.locator(".res-row.craft.resource_steel").first();
  await expect(steelRow).toBeVisible({ timeout: 15000 });

  const before = await values(page);
  await steelRow.locator(".craft-link.craft-1pc").click();
  await page.waitForFunction(
    (prev) => {
      const s = game.resPool.get("steel").value;
      return s > prev;
    },
    before.steel,
    { timeout: 15000 },
  );
  const after = await values(page);

  // 1% of all (floor(100000/100)=1000) = 10 steel
  // (+6% because of craftRatio bonus from 1 workship)
  expect(round3(after.steel)).toBe(before.steel + 10.6);
  expect(after.coal).toBe(before.coal - 1000);
  expect(after.iron).toBe(before.iron - 1000);
});
