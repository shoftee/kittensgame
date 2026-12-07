// E2E: the toolbar pollution icon and its tooltip.
const { test, expect } = require("@playwright/test");
const { loadGame } = require("../helpers");

const icon = (page) =>
  page.locator("#headerToolbar .toolbarIcon.pollutionIcon").first();

test("pollution icon is hidden on a fresh game", async ({ page }) => {
  await loadGame(page);
  await expect(icon(page)).toHaveCount(0);
});

test("pollution icon appears once pollution tops the threshold", async ({
  page,
}) => {
  await loadGame(page);
  await page.evaluate(() => {
    game.bld.cathPollution = 200000;
    game.bld.cathPollutionPerTick = 5;
    game.render();
    game.ui.render();
  });
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
});

test("pollution tooltip reports the CO₂ ppm", async ({ page }) => {
  await loadGame(page);
  await page.evaluate(() => {
    game.science.get("ecology").researched = true;
    game.bld.cathPollution = 200000;
    game.render();
    game.ui.render();
  });
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  // (200000 / 10000000) * 100 = 2 ppm
  await icon(page).hover();
  const tooltip = page.locator("#tooltip");
  await expect(tooltip).toContainText("CO₂");
  await expect(tooltip).toContainText("2.00ppm");
});

test("higher pollution surfaces a higher CO₂ ppm", async ({ page }) => {
  await loadGame(page);
  await page.evaluate(() => {
    game.science.get("ecology").researched = true;
    game.bld.cathPollution = 5000000;
    game.render();
    game.ui.render();
  });
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  // (5000000 / 10000000) * 100 = 50 ppm
  await icon(page).hover();
  const tooltip = page.locator("#tooltip");
  await expect(tooltip).toContainText("50.00ppm");
});

test("pollution icon highlights on message change and clears on view", async ({
  page,
}) => {
  await loadGame(page);

  // Ecology researched satisfies the icon's render gate and makes the
  // tooltip show a live ppm value.
  await page.evaluate(() => {
    game.science.get("ecology").researched = true;
    game.bld.cathPollution = 50000;
    gamePage.render();
  });

  const icon = page.locator("#headerToolbar .toolbarIcon.pollutionIcon");
  await expect(icon).toBeVisible({ timeout: 15000 });

  // Transition 1: bump pollution across a getPollutionLevel boundary so the
  // tooltip message changes -> the icon must highlight. The level scale is
  // logarithmic (level = floor(log10(pollution * 10 / 1e7)), base 1e7), so a
  // small bump changes no message text; jump far enough to flip branches.
  await page.evaluate(() => {
    game.bld.cathPollution = 15000000;
    gamePage.render();
  });
  await expect(icon).toHaveClass(/energy warning/, { timeout: 15000 });

  // Transition 2: viewing the tooltip clears the highlight. The hover runs
  // the shared tooltip's htmlProvider, which hits the clear-highlight
  // path; the next ui/update render applies it to the icon class.
  await icon.hover();
  await expect(icon).not.toHaveClass(/energy warning/, { timeout: 15000 });

  // Move the pointer off the icon first: while it hovers, the shared
  // tooltip provider re-runs every tick and would clear the highlight flag
  // the moment the next message change lands.
  await page.mouse.move(0, 0);

  // And a further message change re-highlights (fresh is per-change, not
  // one-shot): drop back below the level boundary and wait for the class to
  // come back.
  await page.evaluate(() => {
    game.bld.cathPollution = 50000;
    gamePage.render();
  });
  await expect(icon).toHaveClass(/energy warning/, { timeout: 15000 });
});
