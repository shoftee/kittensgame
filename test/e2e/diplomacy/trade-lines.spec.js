// E2E: the diplomacy tab's buys/sells trade lines.
const { test, expect } = require("@playwright/test");
const {
  setupDiplomacyTest,
  openTradeTab,
  unlockRace,
  expectNoRealErrors,
} = require("./helpers");

const leftColumn = (page, raceTitle) =>
  page
    .locator(".panelContainer")
    .filter({ has: page.locator(".title", { hasText: raceTitle }) })
    .locator(".trade-race .left");

const tradeLines = (page, raceTitle) =>
  leftColumn(page, raceTitle).locator("> div");

test.describe("Diplomacy trade lines e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupDiplomacyTest(page);
  });

  async function openTradeInSpring(page, raceName, options = {}) {
    await unlockRace(page, raceName, options);
    await page.evaluate(() => {
      game.calendar.season = 0;
      game.render();
    });
    await openTradeTab(page);
  }

  test("renders the buys line with the trade volume", async ({ page }) => {
    await openTradeInSpring(page, "lizards", { embassyLevel: 1 });

    await expect(tradeLines(page, "Lizards").nth(0)).toHaveText(
      "Buys: minerals 1000",
    );
  });

  test("renders the sells range shifted by the season", async ({ page }) => {
    await openTradeInSpring(page, "lizards", {
      embassyLevel: 1,
      resources: { wood: 0 },
    });

    await expect(tradeLines(page, "Lizards").nth(1)).toHaveText(
      "Sells: wood 456 - 494",
    );
  });

  test("hides sells trades gated by the embassy level", async ({ page }) => {
    await openTradeInSpring(page, "lizards", {
      embassyLevel: 1,
      resources: { wood: 0 },
    });

    await expect(tradeLines(page, "Lizards")).toHaveCount(2);
  });

  test("shows newly eligible sells at a higher embassy level", async ({
    page,
  }) => {
    await openTradeInSpring(page, "lizards", {
      embassyLevel: 5,
      resources: { wood: 0, beam: 0 },
    });

    await expect(tradeLines(page, "Lizards").nth(2)).toHaveText("beam 8 - 9");
  });

  test("renders the zebra titanium line", async ({ page }) => {
    await openTradeInSpring(page, "zebras", {
      embassyLevel: 1,
      resources: { iron: 0 },
    });

    await expect(tradeLines(page, "Zebras")).toHaveCount(3);
    await expect(tradeLines(page, "Zebras").nth(0)).toHaveText("Buys: slab 50");
    await expect(tradeLines(page, "Zebras").nth(1)).toHaveText(
      "Sells: iron 288 - 312",
    );
    await expect(tradeLines(page, "Zebras").nth(2)).toHaveText(
      "titanium 2 - 2",
    );
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
