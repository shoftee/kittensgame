const { test, expect } = require("../fixtures");
const { loadGame, resAmount } = require("../helpers");
const { openSpaceTab, gcMissionButton } = require("./helpers");

const MOON_PRICES = {
  titanium: 5000,
  oil: 45000,
  science: 125000,
  starchart: 500,
};
const ORBITAL_PRICES = {
  oil: 15000,
  manpower: 5000,
  science: 100000,
  starchart: 250,
};
const RORSCHACH_PRICES = {
  titanium: 80000,
  science: 500000,
  starchart: 15000,
  kerosene: 25000,
};

test.describe("Space mission lifecycle e2e", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
  });

  test("buying a mission pays its price, enters the in-progress state, and unlocks the next missions", async ({
    page,
  }) => {
    await page.evaluate((prices) => {
      for (const [name, val] of Object.entries(prices)) {
        game.resPool.get(name).value = val;
        game.resPool.get(name).unlocked = true;
      }
      game.space.getProgram("moonMission").unlocked = true;
      game.opts.paused = true;
      game.isPaused = true;
      game.render();
    }, MOON_PRICES);
    await openSpaceTab(page);

    const moonMission = gcMissionButton(page, "Moon Mission");
    await expect(moonMission.locator(".btnTitle")).toHaveText("Moon Mission");
    await expect(moonMission).not.toHaveClass(/disabled/);

    await moonMission.click();

    await expect(moonMission.locator(".btnTitle")).toHaveText(
      "Moon Mission (in progress)",
    );
    await expect(moonMission).toHaveClass(/disabled/);

    for (const name of Object.keys(MOON_PRICES)) {
      await expect(resAmount(page, name)).toHaveText("0");
    }
    await expect(gcMissionButton(page, "Dune Mission")).toBeVisible();
    await expect(gcMissionButton(page, "Piscine Mission")).toBeVisible();

    await expect(
      page
        .locator(".tabInner.Space .panelContainer > .title")
        .filter({ hasText: "Redmoon" }),
    ).toHaveText("Redmoon | ETA: 30d");
  });

  test("an in-flight mission refuses a second purchase", async ({ page }) => {
    await page.evaluate((prices) => {
      for (const [name, val] of Object.entries(prices)) {
        game.resPool.get(name).value = val;
        game.resPool.get(name).unlocked = true;
      }
      const mission = game.space.getProgram("moonMission");
      mission.unlocked = true;
      mission.val = 1;
      mission.on = 0;
      game.opts.paused = true;
      game.isPaused = true;
      game.render();
    }, MOON_PRICES);
    await openSpaceTab(page);

    const moonMission = gcMissionButton(page, "Moon Mission");
    await expect(moonMission.locator(".btnTitle")).toHaveText(
      "Moon Mission (in progress)",
    );
    await expect(moonMission).toHaveClass(/disabled/);

    await moonMission.click();

    await expect(moonMission.locator(".btnTitle")).toHaveText(
      "Moon Mission (in progress)",
    );
    await expect(resAmount(page, "titanium")).toHaveText("5000");
    await expect(resAmount(page, "oil")).toHaveText("45K");
    await expect(resAmount(page, "science")).toHaveText("125K");
    await expect(resAmount(page, "starchart")).toHaveText("500");
  });

  test("buying Orbital Launch reveals Cath and completes the mission upon arrival", async ({
    page,
  }) => {
    await page.evaluate((prices) => {
      for (const [name, val] of Object.entries(prices)) {
        game.resPool.get(name).value = val;
        game.resPool.get(name).unlocked = true;
      }
      game.opts.paused = true;
      game.isPaused = true;
      game.render();
    }, ORBITAL_PRICES);
    await openSpaceTab(page);

    const orbitalLaunch = gcMissionButton(page, "Orbital Launch");
    await expect(orbitalLaunch.locator(".btnTitle")).toHaveText(
      "Orbital Launch",
    );

    await orbitalLaunch.click();

    await expect(orbitalLaunch.locator(".btnTitle")).toHaveText(
      "Orbital Launch (in progress)",
    );
    await expect(
      page
        .locator(".tabInner.Space .panelContainer > .title")
        .filter({ hasText: "Cath" }),
    ).toHaveText("Cath");

    await page.evaluate(() => {
      game.opts.paused = false;
      game.isPaused = false;
    });

    await expect(orbitalLaunch.locator(".btnTitle")).toHaveText(
      "Orbital Launch (complete)",
    );

    await expect(
      page
        .locator("#gameLog .msg.type_important")
        .filter({ hasText: "You've reached a new planet!" }),
    ).toHaveCount(1);
  });

  test("buying the Rorschach mission completes it instantly and reveals the faction panel", async ({
    page,
  }) => {
    await page.evaluate((prices) => {
      for (const [name, val] of Object.entries(prices)) {
        game.resPool.get(name).value = val;
        game.resPool.get(name).unlocked = true;
      }
      game.space.getProgram("rorschachMission").unlocked = true;
      game.opts.paused = true;
      game.isPaused = true;
      game.render();
    }, RORSCHACH_PRICES);
    await openSpaceTab(page);

    const rorschach = gcMissionButton(page, "Rorschach");
    await expect(rorschach.locator(".btnTitle")).toHaveText("Rorschach");

    await rorschach.click();

    await expect(rorschach.locator(".btnTitle")).toHaveText(
      "Rorschach (complete)",
    );
    await expect(
      page.locator("#gameLog .msg.type_important").filter({
        hasText: "Rorschach is impenetrable but you see farther now.",
      }),
    ).toHaveCount(1);

    await expect(
      page
        .locator(".tabInner.Space .panelContainer")
        .filter({ has: page.locator(".title", { hasText: "Rorschach" }) }),
    ).toBeVisible();
  });
});
