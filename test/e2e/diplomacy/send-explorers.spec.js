// E2E: the diplomacy send-explorers button.
const { test, expect } = require("@playwright/test");
const {
  setupDiplomacyTest,
  openTradeTab,
  unlockRace,
  unlockRaces,
  expectNoRealErrors,
} = require("./helpers");

const exploreBtn = (page) => page.locator(".btn.modern.explore").first();

const ALL_EXPLORER_RACES = [
  "lizards",
  "sharks",
  "griffins",
  "nagas",
  "zebras",
  "spiders",
  "dragons",
];

test.describe("Diplomacy send explorers button e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupDiplomacyTest(page);
  });

  async function openTradeForLizards(page, options = {}) {
    await unlockRace(page, "lizards", { embassyLevel: 1, ...options });
    await openTradeTab(page);
    await exploreBtn(page).waitFor();
    return exploreBtn(page);
  }

  test("renders with the exact label", async ({ page }) => {
    const btn = await openTradeForLizards(page);
    await expect(btn).toBeVisible();
    await expect(btn).toHaveText("Send explorers");
  });

  test("is disabled when manpower is below the cost", async ({ page }) => {
    const btn = await openTradeForLizards(page, {
      resources: { manpower: 999 },
    });
    await expect(btn).toHaveClass(/disabled/);
  });

  test("is enabled when manpower covers the cost", async ({ page }) => {
    const btn = await openTradeForLizards(page, {
      resources: { manpower: 1000 },
    });
    await expect(btn).not.toHaveClass(/disabled/);
  });

  test("clicking while disabled leaves manpower untouched", async ({
    page,
  }) => {
    const btn = await openTradeForLizards(page, {
      resources: { manpower: 999 },
    });
    await btn.click();
    expect(await page.evaluate(() => game.resPool.get("manpower").value)).toBe(
      999,
    );
  });

  test("tooltip marks the manpower cost unaffordable below the price", async ({
    page,
  }) => {
    await unlockRace(page, "lizards", {
      embassyLevel: 1,
      resources: { manpower: 500 },
      maxValues: { manpower: 100 },
    });
    await openTradeTab(page);
    const btn = exploreBtn(page);
    await btn.waitFor();
    await btn.hover();
    await expect(page.locator("#tooltip")).toBeVisible();

    const manpowerLine = page
      .locator("#tooltip .price-block")
      .filter({ has: page.locator("span", { hasText: "catpower" }) });
    await expect(manpowerLine.locator(".noRes")).toHaveText("500 / 1000*");
  });

  test("clicking with 1500 culture unlocks nagas and spends the manpower", async ({
    page,
  }) => {
    const btn = await openTradeForLizards(page, {
      resources: { manpower: 1000, culture: 1500 },
    });

    await btn.click();

    expect(
      await page.evaluate(() => game.diplomacy.get("nagas").unlocked),
    ).toBe(true);
    expect(await page.evaluate(() => game.resPool.get("manpower").value)).toBe(
      0,
    );
    await expect(page.locator("#gameLog")).toContainText(
      "You've found a new civilization!",
    );
    await expect(page.locator(".trade-race")).toHaveCount(2);
  });

  test("failure with every race met refunds 950 manpower and logs the end hint", async ({
    page,
  }) => {
    await unlockRaces(page, ALL_EXPLORER_RACES, {
      resources: { manpower: 1000 },
      maxValues: { manpower: 5000 },
    });
    await openTradeTab(page);
    const btn = exploreBtn(page);
    await btn.waitFor();

    await btn.click();

    expect(await page.evaluate(() => game.resPool.get("manpower").value)).toBe(
      950,
    );
    await expect(page.locator("#gameLog")).toContainText(
      "Your explorers failed to find anyone. *** Maybe there are no more civilizations left? ***",
    );
  });

  test("failure hints about culture when only the nagas are left", async ({
    page,
  }) => {
    await unlockRaces(page, ["lizards", "sharks", "griffins"], {
      resources: { manpower: 1000 },
      maxValues: { manpower: 5000 },
    });
    await openTradeTab(page);
    const btn = exploreBtn(page);
    await btn.waitFor();

    await btn.click();

    expect(await page.evaluate(() => game.resPool.get("manpower").value)).toBe(
      950,
    );
    await expect(page.locator("#gameLog")).toContainText(
      "Your explorers failed to find anyone. *** Maybe you are not cultural enough. ***",
    );
  });

  test("failure hints about reaching other continents when only the zebras are left", async ({
    page,
  }) => {
    await unlockRaces(page, ["lizards", "sharks", "griffins", "nagas"], {
      resources: { manpower: 1000 },
      maxValues: { manpower: 5000 },
    });
    await openTradeTab(page);
    const btn = exploreBtn(page);
    await btn.waitFor();

    await btn.click();

    expect(await page.evaluate(() => game.resPool.get("manpower").value)).toBe(
      950,
    );
    await expect(page.locator("#gameLog")).toContainText(
      "Your explorers failed to find anyone. *** Maybe you should try to reach other continents. ***",
    );
  });

  test("a ship unlocks the zebras with their caravanserai and policies", async ({
    page,
  }) => {
    await unlockRaces(page, ["lizards", "sharks", "griffins"], {
      resources: { manpower: 1000, ship: 1 },
      maxValues: { manpower: 5000 },
    });
    await openTradeTab(page);
    const btn = exploreBtn(page);
    await btn.waitFor();

    await btn.click();

    expect(
      await page.evaluate(() => game.diplomacy.get("zebras").unlocked),
    ).toBe(true);
    expect(
      await page.evaluate(() => game.workshop.get("caravanserai").unlocked),
    ).toBe(true);
    expect(
      await page.evaluate(
        () => game.science.getPolicy("zebraRelationsAppeasement").unlocked,
      ),
    ).toBe(true);
    expect(
      await page.evaluate(
        () => game.science.getPolicy("zebraRelationsBellicosity").unlocked,
      ),
    ).toBe(true);
    await expect(page.locator("#gameLog")).toContainText(
      "You've found a new civilization!",
    );
    await expect(page.locator(".trade-race")).toHaveCount(4);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
