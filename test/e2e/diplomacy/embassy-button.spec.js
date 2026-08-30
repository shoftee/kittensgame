// E2E: the diplomacy embassy button's pin indicator.
const { test, expect } = require("@playwright/test");
const {
  setupDiplomacyTest,
  openTradeTab,
  waitForTradeRaceElement,
  unlockRace,
  expectNoRealErrors,
} = require("./helpers");

// The embassy button is the .modern in .trade-race .right that is NOT the
// trade button (which has the extra .trade class). Its pin link carries the
// star glyph and shows [ ] / [v].
const embassyBtn = (page) =>
  page.locator(".trade-race .right .modern:not(.trade)").first();
const pinLink = (page) => embassyBtn(page).locator("a").first();

test.describe("Diplomacy embassy button e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupDiplomacyTest(page);
  });

  async function openEmbassyForLizards(page, options = {}) {
    // writing must be researched for the embassy button to be visible.
    await page.evaluate(() => {
      game.science.get("writing").researched = true;
    });
    await unlockRace(page, "lizards", {
      embassyLevel: 3,
      resources: { culture: 5000 },
      ...options,
    });
    await openTradeTab(page);
    await waitForTradeRaceElement(page, ".modern");
    return embassyBtn(page);
  }

  test("shows an unpinned indicator when the race is not pinned", async ({
    page,
  }) => {
    await openEmbassyForLizards(page, { pinned: false });
    await expect(pinLink(page)).toBeVisible();
    await expect(pinLink(page)).toHaveText("[ ]");
    await expect(pinLink(page)).toHaveAttribute("title", "Unpinned");
  });

  test("shows a pinned indicator when the race is pinned", async ({ page }) => {
    await openEmbassyForLizards(page, { pinned: true });
    await expect(pinLink(page)).toBeVisible();
    await expect(pinLink(page)).toHaveText("[v]");
    await expect(pinLink(page)).toHaveAttribute("title", "Pinned");
  });

  test("clicking the pin link toggles the pin state", async ({ page }) => {
    await openEmbassyForLizards(page, { pinned: false });
    await pinLink(page).click();
    await expect(pinLink(page)).toHaveText("[v]");
    expect(
      await page.evaluate(() => game.diplomacy.get("lizards").pinned),
    ).toBe(true);

    await pinLink(page).click();
    await expect(pinLink(page)).toHaveText("[ ]");
    expect(
      await page.evaluate(() => game.diplomacy.get("lizards").pinned),
    ).toBe(false);
  });

  test("does not pin a race with zero embassies", async ({ page }) => {
    await openEmbassyForLizards(page, { pinned: false, embassyLevel: 0 });
    await pinLink(page).click();
    expect(
      await page.evaluate(() => game.diplomacy.get("lizards").pinned),
    ).toBe(false);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
