// E2E: the planet panels on the Space tab. Under the numerology perk each
// planet title is prefixed with its cycle's glyph; planets without a matching
// cycle (centaurusSystem, furthestRing) render the bare label.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");
const { openSpaceTab } = require("./helpers");

// planet id -> exact rendered title (cycle glyph + space + i18n label).
// The moon planet maps to the "redmoon" cycle.
const CYCLE_PLANET_TITLES = [
  ["cath", "Cath", "⌾ Cath"],
  ["moon", "Redmoon", "⍜ Redmoon"],
  ["dune", "Dune", "⍫ Dune"],
  ["piscine", "Piscine", "⎈ Piscine"],
  ["helios", "Helios", "⌒ Helios"],
  ["terminus", "T-Minus", "⍝ T-Minus"],
  ["kairo", "Kairo", "℣ Kairo"],
  ["yarn", "Yarn", "⍧ Yarn"],
  ["umbra", "Umbra", "⍦ Umbra"],
  ["charon", "Charon", "⍙ Charon"],
];

const UNPREFIXED_PLANET_LABELS = [
  ["centaurusSystem", "Centaurus System"],
  ["furthestRing", "Furthest Ring"],
];

async function unlockAndReach(page, planetName) {
  await page.evaluate((name) => {
    game.prestige.getPerk("numerology").researched = true;
    const planet = game.space.getPlanet(name);
    planet.unlocked = true;
    planet.reached = true;
  }, planetName);
}

test.describe("Planet panel glyphs", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  for (const [planet, label, expectedTitle] of CYCLE_PLANET_TITLES) {
    test(`prefixes the ${planet} title with its cycle glyph`, async ({
      page,
    }) => {
      await unlockAndReach(page, planet);
      await openSpaceTab(page);

      const title = page
        .locator(".tabInner.Space .panelContainer > .title")
        .filter({ hasText: label });
      await expect(title).toHaveText(expectedTitle);
    });
  }

  test("renders titles of planets without a matching cycle unprefixed", async ({
    page,
  }) => {
    for (const [planet] of UNPREFIXED_PLANET_LABELS) {
      await unlockAndReach(page, planet);
    }
    await openSpaceTab(page);

    const titles = page.locator(".tabInner.Space .panelContainer > .title");
    for (const [, label] of UNPREFIXED_PLANET_LABELS) {
      await expect(titles.filter({ hasText: label })).toHaveText(label);
    }
  });
});
