// E2E: the pollution toolbar icon's freshMessage highlight. When the tooltip
// message changes, the icon gains the "energy warning" class; hovering the
// icon (viewing the tooltip) clears it until the message changes again.
// The game's tick loop keeps mutating the pollution message, so every
// assertion below is a transition check with a bounded wait, never a
// moment-in-time snapshot.
const { test, expect } = require("@playwright/test");
const { waitForGamePage } = require("./helpers");

test("pollution icon highlights on message change and clears on view", async ({
  page,
}) => {
  await page.goto("/");
  await waitForGamePage(page);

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
  // the shared tooltip's htmlProvider, which hits the clear-freshMessage
  // path; the next ui/update render applies it to the icon class.
  await icon.hover();
  await expect(icon).not.toHaveClass(/energy warning/, { timeout: 15000 });

  // Move the pointer off the icon first: while it hovers, the shared
  // tooltip provider re-runs every tick and would clear the fresh flag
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
