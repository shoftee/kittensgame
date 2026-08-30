// E2E: the craft shortcut cells (WCraftShortcut) — browser-only wiring.
// Pure rendering and the craft-amount math are unit-tested in
// test/w-craft-shortcut.test.js; what needs a real browser here is the
// shared #tooltip hover wiring and the end-to-end craft transaction.
const { test, expect } = require("@playwright/test");
const { waitForGamePage } = require("../helpers");

// Build a workshop and unlock/recipe-unlock the given craftable resource so
// its craft row renders with its four shortcut cells.
async function setupCraft(page, resName) {
  await page.evaluate((r) => {
    const ws = window.gamePage.bld.get("workshop");
    if (ws) {
      ws.on = 1;
    }
    const res = window.gamePage.resPool.get(r);
    if (res) {
      res.unlocked = true;
      res.visible = true;
      res.value = 0;
    }
    const c = window.gamePage.workshop.getCraft(r);
    if (c) {
      c.unlocked = true;
    }
    window.gamePage.render();
  }, resName);
}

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
  await page.goto("/");
  await waitForGamePage(page);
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

test("hovering a percent shortcut fills the shared tooltip with prices", async ({
  page,
}) => {
  await page.goto("/");
  await waitForGamePage(page);

  // Steel needs coal + iron: hovering its shortcut lists both prices.
  await setupCraft(page, "steel");
  const steelRow = page.locator(".res-row.craft.resource_steel").first();
  await expect(steelRow).toBeVisible({ timeout: 15000 });
  await steelRow.locator(".craft-link.craft-1pc").hover();
  await expect.poll(() => tooltipHtml(page)).toContain("coal");
  await expect.poll(() => tooltipHtml(page)).toContain("iron");
});

test("the craftAll shortcut attaches no price tooltip", async ({ page }) => {
  await page.goto("/");
  await waitForGamePage(page);
  await setupCraft(page, "wood");
  await grantCatnip(page);
  const woodRow = page.locator(".res-row.craft.resource_wood").first();
  await expect(woodRow).toBeVisible({ timeout: 15000 });

  // A price tooltip was left by an earlier hover? The craftAll cell must
  // not attach one of its own: hover it and the tooltip stays empty.
  await woodRow.locator(".craft-link.all").hover();
  await expect.poll(() => tooltipHtml(page)).not.toContain("catnip");
});
