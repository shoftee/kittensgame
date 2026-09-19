const { test, expect } = require("@playwright/test");
const {
  setupDiplomacyTest,
  openTradeTab,
  waitForTradeRaceElement,
  unlockRace,
  expectNoRealErrors,
} = require("./helpers");

const embassyBtn = (page) =>
  page.locator(".trade-race .right .modern:not(.trade)").first();

test.describe("Diplomacy embassy building e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupDiplomacyTest(page);
  });

  async function openEmbassyForLizards(page, options = {}) {
    if (!options.skipWriting) {
      await page.evaluate(() => {
        game.science.get("writing").researched = true;
      });
    }
    await unlockRace(page, "lizards", {
      embassyLevel: 0,
      resources: { culture: 5000 },
      maxValues: { culture: 10000 },
      ...options,
    });
    await openTradeTab(page);
    await waitForTradeRaceElement(page, ".modern");
    return embassyBtn(page);
  }

  test("building an embassy spends culture and bumps the race embassy level", async ({
    page,
  }) => {
    const btn = await openEmbassyForLizards(page);
    await expect(btn.locator(".btnTitle .label-content")).toHaveText("Embassy");

    await btn.click();

    expect(
      await page.evaluate(() => game.diplomacy.get("lizards").embassyLevel),
    ).toBe(1);
    expect(await page.evaluate(() => game.resPool.get("culture").value)).toBe(
      4900,
    );
    await expect(btn.locator(".btnTitle .amt")).toHaveText("(1)");
  });

  test("each embassy costs 1.15x the previous one", async ({ page }) => {
    const btn = await openEmbassyForLizards(page, { embassyLevel: 2 });

    await btn.click();

    expect(
      await page.evaluate(() => game.diplomacy.get("lizards").embassyLevel),
    ).toBe(3);
    expect(
      await page.evaluate(() => game.resPool.get("culture").value),
    ).toBeCloseTo(5000 - 100 * Math.pow(1.15, 2), 8);
  });

  test("the embassy button is disabled when culture cannot cover the price", async ({
    page,
  }) => {
    const btn = await openEmbassyForLizards(page, {
      resources: { culture: 99 },
    });

    await expect(btn).toHaveClass(/disabled/);
  });

  test("the embassy button is hidden before writing is researched", async ({
    page,
  }) => {
    const btn = await openEmbassyForLizards(page, { skipWriting: true });

    await expect(btn).toBeHidden();
  });

  test("undoing an embassy build refunds the full price and removes the level", async ({
    page,
  }) => {
    const btn = await openEmbassyForLizards(page);
    await btn.click();
    expect(
      await page.evaluate(() => game.diplomacy.get("lizards").embassyLevel),
    ).toBe(1);

    await page.locator("#undoBtn").hover();
    await expect(page.locator("#tooltip")).toHaveText(
      "Undo building an Embassy (Lizards).",
    );

    await page.locator("#undoBtn").click();

    expect(
      await page.evaluate(() => game.diplomacy.get("lizards").embassyLevel),
    ).toBe(0);
    expect(await page.evaluate(() => game.resPool.get("culture").value)).toBe(
      5000,
    );
    await expect(page.locator("#undoBtn")).toBeHidden();
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
