// E2E: the left-column resource table (WResourceTable) — one test per feature.
// The table only renders rows for unlocked, visible resources, so each test
// unlocks a resource via the game API first.
const { test, expect } = require("@playwright/test");
const { loadGame, unlockCatnip } = require("../helpers");

const resToggle = (page) =>
  page.locator(".res-toolbar.left .link.collapse").first();
const gearToggle = (page) => page.locator(".res-toolbar.right .link").first();

test("resource table renders unlocked resource rows", async ({ page }) => {
  await loadGame(page);
  await unlockCatnip(page);

  const catnipRow = page
    .locator(".res-table [role='row']", { hasText: "catnip" })
    .first();
  await expect(catnipRow.locator(".resource-name")).toHaveText("catnip");
  await expect(catnipRow.locator(".resAmount")).not.toBeEmpty();
});

test("collapse toggle hides the resource rows", async ({ page }) => {
  await loadGame(page);
  await unlockCatnip(page);

  const toggle = resToggle(page);
  await expect(toggle.locator(".svg-icon.down")).toHaveCount(1);

  await toggle.click();
  await expect(toggle).toHaveText(/^>\(/);
  await expect(toggle.locator(".svg-icon.down")).toHaveCount(0);
  await expect(page.locator(".res-table [role='row']")).toHaveCount(0);

  // Expanding restores the rows.
  await toggle.click();
  await expect(toggle.locator(".svg-icon.down")).toHaveCount(1);
  await expect(page.locator(".res-table [role='row']")).not.toHaveCount(0);
});

test("edit toggle reveals the resource settings", async ({ page }) => {
  await loadGame(page);

  const gear = gearToggle(page);
  await expect(gear).not.toHaveClass(/toggled/);
  await expect(page.locator(".res-toggle-hidden")).toHaveCount(0);
  await expect(page.locator("a.link", { hasText: "font+" })).toHaveCount(0);

  await gear.click();
  await expect(gear).toHaveClass(/toggled/);
  await expect(page.locator(".res-toggle-hidden")).toHaveCount(1);
  await expect(page.locator("a.link", { hasText: "font+" })).toHaveCount(1);
  await expect(page.locator("a.link", { hasText: "font-" })).toHaveCount(1);
});

test("hidden-resources checkbox reveals hidden resource rows", async ({
  page,
}) => {
  await loadGame(page);
  await unlockCatnip(page);
  await page.evaluate(() => {
    game.resPool.get("catnip").visible = false;
    game.render();
  });

  const catnipRow = page
    .locator(".res-table [role='row']", { hasText: "catnip" })
    .first();
  await expect(catnipRow).toHaveCount(0);

  await gearToggle(page).click();
  const checkbox = page.locator(".res-toggle-hidden input[type='checkbox']");
  await checkbox.click();
  await page.evaluate(() => game.render());

  await expect(catnipRow).toBeVisible();
  await expect(catnipRow).toHaveClass(/resHidden/);

  await checkbox.click();
  await page.evaluate(() => game.render());
  await expect(catnipRow).toHaveCount(0);
});

test("hidden-resources checkbox reveals unlocked pseudo resources", async ({
  page,
}) => {
  await loadGame(page);
  await page.evaluate(() => {
    game.religion.faith = 10;
    game.updateCaches();
    game.update();
    game.render();
  });

  const worshipRow = page
    .locator(".res-table [role='row']", { hasText: "worship" })
    .first();
  await expect(worshipRow).toHaveCount(0);

  await gearToggle(page).click();
  await page.locator(".res-toggle-hidden input[type='checkbox']").click();
  await page.evaluate(() => game.render());

  await expect(worshipRow).toBeVisible();
});

test("font size zoom buttons change the ui font size", async ({ page }) => {
  await loadGame(page);

  await gearToggle(page).click();
  const fontSize = () => page.evaluate(() => game.ui.fontSize);

  const start = await fontSize();
  await page.locator("a.link", { hasText: "font+" }).click();
  const zoomed = await fontSize();
  expect(zoomed).toBeGreaterThan(Math.max(start, 0));

  await page.locator("a.link", { hasText: "font-" }).click();
  const zoomedBack = await fontSize();
  expect(zoomedBack).toBeLessThan(zoomed);
});
