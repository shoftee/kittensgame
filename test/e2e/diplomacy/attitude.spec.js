const { test, expect } = require("@playwright/test");
const {
  setupDiplomacyTest,
  openTradeTab,
  unlockRace,
  expectNoRealErrors,
} = require("./helpers");
const { overrideGameEffects } = require("../helpers");

const attitude = (page, raceTitle) =>
  page
    .locator(".panelContainer")
    .filter({ has: page.locator(".title", { hasText: raceTitle }) })
    .locator(".title .attitude");

test.describe("Diplomacy attitude markers e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupDiplomacyTest(page);
  });

  test("marks a standing-negative race hostile", async ({ page }) => {
    await unlockRace(page, "griffins", { embassyLevel: 1 });
    await openTradeTab(page);

    await expect(attitude(page, "Griffins")).toHaveText("hostile");
  });

  test("marks a pacified hostile race now neutral", async ({ page }) => {
    await page.evaluate(overrideGameEffects, { standingRatio: 0.3 });
    await unlockRace(page, "griffins", { embassyLevel: 1 });
    await openTradeTab(page);

    await expect(attitude(page, "Griffins")).toHaveText("now neutral");
  });

  test("marks a neutral race won over by lizard diplomats now friendly past the embassy threshold", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.getPolicy("lizardRelationsDiplomats").researched = true;
    });
    await page.evaluate(overrideGameEffects, {
      neutralRaceEmbassyStanding: 0.1,
    });
    await unlockRace(page, "sharks", { embassyLevel: 2 });
    await openTradeTab(page);

    await expect(attitude(page, "Sharks")).toHaveText("neutral");

    await page.evaluate(() => {
      game.diplomacy.get("sharks").embassyLevel = 3;
      game.render();
    });
    await expect(attitude(page, "Sharks")).toHaveText("now friendly");
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
