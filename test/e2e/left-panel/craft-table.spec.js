// E2E: the left-column craft table (WCraftTable) — one test per feature.
// WCraftTable returns null until a workshop exists, and its rows only render
// once a craftable resource and its recipe are unlocked. Tests set up that
// state via the game API first.
const { test, expect } = require("@playwright/test");
const { loadGame, setupCraft } = require("../helpers");

// The craft table's collapse toggle is the second .res-toolbar.left; the
// resource table's is first.
const craftToggle = (page) =>
  page.locator(".res-toolbar.left .link.collapse").nth(1);
const craftGear = (page) => page.locator(".res-toolbar.right .link").nth(1);

test("craft table renders craft rows once a resource is unlocked", async ({
  page,
}) => {
  await loadGame(page);
  await setupCraft(page, "wood");

  const woodRow = page
    .locator(".res-table.craftTable .res-row.craft", { hasText: "wood" })
    .first();
  await expect(woodRow).toBeVisible({ timeout: 15000 });
  await expect(woodRow.locator(".resource-name")).toHaveText("wood");

  // Craft shortcut cells (1pc / 5pc / 10pc / all) are present.
  for (const cls of ["craft-1pc", "craft-5pc", "craft-10pc", "all"]) {
    await expect(woodRow.locator(".craft-link." + cls)).toHaveCount(1);
  }
});

test("craft table collapse toggle hides the craft rows", async ({ page }) => {
  await loadGame(page);
  await setupCraft(page, "wood");

  const toggle = craftToggle(page);
  await expect(toggle.locator(".svg-icon.down")).toHaveCount(1);

  await toggle.click();
  await expect(toggle).toHaveText(/^>\(/);
  await expect(toggle.locator(".svg-icon.down")).toHaveCount(0);
  await expect(page.locator(".res-table.craftTable .res-row")).toHaveCount(0);

  await toggle.click();
  await expect(toggle.locator(".svg-icon.down")).toHaveCount(1);
  await expect(page.locator(".res-table.craftTable .res-row")).not.toHaveCount(
    0,
  );
});

test("craft edit toggle reveals per-row visibility checkboxes", async ({
  page,
}) => {
  await loadGame(page);
  await setupCraft(page, "wood");

  const gear = craftGear(page);
  await expect(gear).not.toHaveClass(/toggled/);
  await expect(
    page.locator(".res-table.craftTable .res-row input[type='checkbox']"),
  ).toHaveCount(0);

  await gear.click();
  await expect(gear).toHaveClass(/toggled/);
  await expect(
    page.locator(".res-table.craftTable .res-row input[type='checkbox']"),
  ).toHaveCount(1);
});
