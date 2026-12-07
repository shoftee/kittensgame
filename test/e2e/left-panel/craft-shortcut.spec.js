// E2E: the craft shortcut cells (WCraftShortcut) — browser-only wiring.
// Pure rendering and the craft-amount math are unit-tested in
// test/integration/w-craft-shortcut.test.js; what needs a real browser here is the
// shared #tooltip hover wiring and the end-to-end craft transaction.
const { test, expect } = require("../fixtures");
const { loadGame, resAmount, setupCraft, tick } = require("../helpers");

// Grant catnip so the craft shortcuts are affordable (wood costs 100 catnip).
async function grantCatnip(page) {
  await page.evaluate(() => {
    const catnip = game.resPool.get("catnip");
    if (catnip) {
      catnip.value = 100000;
    }
    game.render();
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
  await page.evaluate(tick);
  const woodRow = page.locator(".res-row.craft.resource_wood").first();
  await expect(woodRow).toBeVisible();

  await expect(woodRow.locator(".resource-value")).toHaveText("0");
  await expect(resAmount(page, "catnip")).toHaveText("100K");

  await woodRow.locator(".craft-link.craft-1pc").click();

  // 1% of allCount (1000) = 10 wood; cost 1000 catnip.
  await expect(woodRow.locator(".resource-value")).toHaveText("10");
  await expect(resAmount(page, "catnip")).toHaveText("99K");
});

test("craft shortcut tooltip shows the recipe price rows", async ({ page }) => {
  await loadGame(page);

  // Steel needs coal + iron: hovering its shortcut lists both prices.
  await setupCraft(page, "steel");
  const steelRow = page.locator(".res-row.craft.resource_steel").first();
  await expect(steelRow).toBeVisible();
  await steelRow.locator(".craft-link.craft-1pc").hover();
  await expect.poll(() => tooltipHtml(page)).toContain("coal");
  await expect.poll(() => tooltipHtml(page)).toContain("iron");
});

test("craftAll shortcut has no price tooltip", async ({ page }) => {
  await loadGame(page);

  await setupCraft(page, "wood");
  await grantCatnip(page);
  const woodRow = page.locator(".res-row.craft.resource_wood").first();
  await expect(woodRow).toBeVisible();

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
  await expect(steelRow).toBeVisible();
  await steelRow.locator(".craft-link.craft-1pc").hover();
  await expect.poll(() => tooltipHtml(page)).toContain("coal");

  // Wood tooltip: only a catnip row.
  await setupCraft(page, "wood");
  await grantCatnip(page);
  const woodRow = page.locator(".res-row.craft.resource_wood").first();
  await expect(woodRow).toBeVisible();
  await woodRow.locator(".craft-link.craft-1pc").hover();
  await expect.poll(() => tooltipHtml(page)).toContain("catnip");
  await expect.poll(() => tooltipHtml(page)).not.toContain("coal");
});
