// E2E: the toolbar sorrow icon and its tooltip.
const { test, expect } = require("@playwright/test");
const { loadGame, overrideGameEffects } = require("../helpers");

const icon = (page) =>
  page.locator("#headerToolbar .toolbarIcon.sorrow").first();

// Set sorrow to `value` with a blsLimit of `cap` (a lower bound on the cap,
// so the tick can never clamp the store below the value the test sets).
async function setSorrow(page, { value, cap }) {
  await page.evaluate(overrideGameEffects, { blsLimit: cap });
  await page.evaluate((v) => {
    game.resPool.get("sorrow").value = v;
    game.render();
    game.ui.render();
  }, value);
}

test("sorrow icon is hidden on a fresh game", async ({ page }) => {
  await loadGame(page);
  await expect(icon(page)).toHaveCount(0);
});

test("sorrow icon shows the percentage once sorrow is held", async ({
  page,
}) => {
  await loadGame(page);
  // 5 sorrow on a 200 cap: the icon shows the raw value with a % suffix.
  await setSorrow(page, { value: 5, cap: 200 });
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await expect(icon(page)).toContainText("5%");
});

test("sorrow icon marks full sorrow at max", async ({ page }) => {
  await loadGame(page);
  // value above the blsLimit floor: the tick clamps it to the cap, so the
  // store ends up exactly full.
  await setSorrow(page, { value: 500, cap: 300 });
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await expect(icon(page)).toHaveClass(/max/);
});

test("sorrow tooltip explains the resource", async ({ page }) => {
  await loadGame(page);
  await setSorrow(page, { value: 5, cap: 200 });
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await icon(page).hover();
  await expect(page.locator("#tooltip")).toContainText("liquid sorrow");
});
