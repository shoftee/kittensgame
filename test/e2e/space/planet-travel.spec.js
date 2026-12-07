const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
  overrideGameEffects,
} = require("../helpers");
const { openSpaceTab, gcMissionButton } = require("./helpers");

const moonTitle = (page) =>
  page
    .locator(".tabInner.Space .panelContainer > .title")
    .filter({ hasText: "Redmoon" });

test.describe("Space planet travel e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("an unlocked planet in flight shows its route ETA on the panel title", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const moon = game.space.getPlanet("moon");
      moon.unlocked = true;
      moon.routeDays = 30;
      game.opts.paused = true;
      game.isPaused = true;
      game.render();
    });
    await openSpaceTab(page);

    await expect(moonTitle(page)).toHaveText("Redmoon | ETA: 30d");
  });

  test("the route ETA divides by the route speed effect", async ({ page }) => {
    await page.evaluate(() => {
      const moon = game.space.getPlanet("moon");
      moon.unlocked = true;
      moon.routeDays = 30;
      game.opts.paused = true;
      game.isPaused = true;
    });
    await page.evaluate(overrideGameEffects, { routeSpeed: 2 });
    await openSpaceTab(page);

    await expect(moonTitle(page)).toHaveText("Redmoon | ETA: 15d");
  });

  test("arrival clears the ETA, logs the planet, and completes the in-flight mission", async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.evaluate(() => {
      const moon = game.space.getPlanet("moon");
      moon.unlocked = true;
      moon.routeDays = 1;
      const mission = game.space.getProgram("moonMission");
      mission.unlocked = true;
      mission.val = 1;
      mission.on = 0;
    });
    await openSpaceTab(page);

    await expect(moonTitle(page)).toHaveText("Redmoon | ETA: 1d");

    const moonMission = gcMissionButton(page, "Moon Mission");
    await expect(moonMission.locator(".btnTitle")).toHaveText(
      "Moon Mission (in progress)",
    );
    await expect(moonMission).toHaveClass(/disabled/);

    await page.waitForFunction(() => game.space.getPlanet("moon").reached);

    await expect(moonTitle(page)).toHaveText("Redmoon");
    await expect(moonMission.locator(".btnTitle")).toHaveText(
      "Moon Mission (complete)",
    );
    await expect(
      page
        .locator("#gameLog .msg.type_important")
        .filter({ hasText: "You've reached a new planet!" }),
    ).toHaveCount(1);
  });
});
