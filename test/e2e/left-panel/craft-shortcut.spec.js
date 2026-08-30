// E2E: the craft shortcut cells (WCraftShortcut) — browser-only wiring.
// Pure rendering and the craft-amount math are unit-tested in
// test/w-craft-shortcut.test.js; what needs a real browser here is the
// shared #tooltip hover wiring and the end-to-end craft transaction.
const { test, expect } = require("@playwright/test");
const { loadGame, setupCraft } = require("../helpers");

// Grant catnip so the craft shortcuts are affordable (wood costs 100 catnip).
async function grantCatnip(page) {
  await page.evaluate(() => {
    const catnip = window.gamePage.resPool.get("catnip");
    if (catnip) {
      catnip.value = 100000;
    }
    window.gamePage.render();
  });
}

async function tooltipHtml(page) {
  return page.evaluate(() => {
    const t = document.getElementById("tooltip");
    return t ? t.innerHTML : "";
  });
}

test("clicking the 1% craft shortcut crafts a fraction of all", async ({
  page,
}) => {
  await loadGame(page);
  await setupCraft(page, "wood");
  await grantCatnip(page);
  const woodRow = page.locator(".res-row.craft.resource_wood").first();
  await expect(woodRow).toBeVisible({ timeout: 15000 });

  const before = await page.evaluate(() => ({
    wood: game.resPool.get("wood").value,
    catnip: game.resPool.get("catnip").value,
  }));
  await woodRow.locator(".craft-link.craft-1pc").click();
  await page.waitForFunction(
    (prev) => {
      const w = game.resPool.get("wood").value;
      return w > prev;
    },
    before.wood,
    { timeout: 15000 },
  );
  const after = await page.evaluate(() => ({
    wood: game.resPool.get("wood").value,
    catnip: game.resPool.get("catnip").value,
  }));

  // 1% of allCount (1000) = 10 wood; cost 1000 catnip.
  expect(after.wood).toBe(before.wood + 10);
  expect(after.catnip).toBe(before.catnip - 1000);
});

test("craft shortcut tooltip shows the recipe price rows", async ({ page }) => {
  await loadGame(page);

  // Steel needs coal + iron: hovering its shortcut lists both prices.
  await setupCraft(page, "steel");
  const steelRow = page.locator(".res-row.craft.resource_steel").first();
  await expect(steelRow).toBeVisible({ timeout: 15000 });
  await steelRow.locator(".craft-link.craft-1pc").hover();
  await expect.poll(() => tooltipHtml(page)).toContain("coal");
  await expect.poll(() => tooltipHtml(page)).toContain("iron");
});

test("craftAll shortcut has no price tooltip", async ({ page }) => {
  await loadGame(page);

  await setupCraft(page, "wood");
  await grantCatnip(page);
  const woodRow = page.locator(".res-row.craft.resource_wood").first();
  await expect(woodRow).toBeVisible({ timeout: 15000 });

  // A price tooltip was left by an earlier hover? The craftAll cell must
  // not attach one of its own: hover it and the tooltip stays empty.
  await woodRow.locator(".craft-link.all").hover();
  await expect.poll(() => tooltipHtml(page)).not.toContain("catnip");
});

test("craft shortcut tooltip changes when switching resource", async ({
  page,
}) => {
  await loadGame(page);

  // Steel tooltip: coal + iron rows.
  await setupCraft(page, "steel");
  const steelRow = page.locator(".res-row.craft.resource_steel").first();
  await expect(steelRow).toBeVisible({ timeout: 15000 });
  await steelRow.locator(".craft-link.craft-1pc").hover();
  await expect.poll(() => tooltipHtml(page)).toContain("coal");

  // Wood tooltip: only a catnip row.
  await setupCraft(page, "wood");
  await grantCatnip(page);
  const woodRow = page.locator(".res-row.craft.resource_wood").first();
  await expect(woodRow).toBeVisible({ timeout: 15000 });
  await woodRow.locator(".craft-link.craft-1pc").hover();
  await expect.poll(() => tooltipHtml(page)).toContain("catnip");
  await expect.poll(() => tooltipHtml(page)).not.toContain("coal");
});
