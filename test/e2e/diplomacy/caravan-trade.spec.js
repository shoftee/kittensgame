const { test, expect } = require("@playwright/test");
const { expectApprox, overrideGameEffects } = require("../helpers");
const {
  setupDiplomacyTest,
  openTradeTab,
  waitForTradeRaceElement,
  unlockRace,
  expectNoRealErrors,
  tradeBtn,
} = require("./helpers");

const LIZARD_WALLET = {
  resources: { gold: 10000, manpower: 10000, minerals: 10000, wood: 0 },
  maxValues: { wood: 100000, minerals: 100000 },
};

test.describe("Diplomacy caravan trade e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupDiplomacyTest(page);
  });

  async function openCaravanTrade(page, raceName, options = {}) {
    await unlockRace(page, raceName, { embassyLevel: 1, ...options });
    await page.evaluate(() => {
      game.calendar.season = 0;
      game.render();
    });
    await openTradeTab(page);
    await waitForTradeRaceElement(page, ".trade");
    return tradeBtn(page);
  }

  async function clickCaravanButton(btn) {
    await btn.click({ position: { x: 20, y: 15 } });
  }

  test("renders the Send caravan label on the trade button", async ({
    page,
  }) => {
    const btn = await openCaravanTrade(page, "lizards", LIZARD_WALLET);

    await expect(btn.locator(".btnTitle")).toHaveText("Send caravan");
  });

  test("sending a caravan pays the base costs and lands the spring wood range", async ({
    page,
  }) => {
    const btn = await openCaravanTrade(page, "lizards", {
      ...LIZARD_WALLET,
      standing: 0,
    });

    await clickCaravanButton(btn);

    const after = await page.evaluate(() => ({
      gold: game.resPool.get("gold").value,
      manpower: game.resPool.get("manpower").value,
      minerals: game.resPool.get("minerals").value,
      wood: game.resPool.get("wood").value,
    }));
    expect(after.gold).toBe(9985);
    expect(after.manpower).toBe(9950);
    expect(after.minerals).toBe(9000);
    expectApprox(after.wood, 475, 0.04);
    await expect(page.locator("#gameLog")).toContainText(
      "You have sent 1 trade caravan(s)",
    );
  });

  test("a forced-fail trade pays the costs, yields nothing, and consumes the non-random penalty", async ({
    page,
  }) => {
    const btn = await openCaravanTrade(page, "zebras", {
      resources: { gold: 10000, manpower: 10000, slab: 10000 },
    });
    await page.evaluate(() => {
      game.diplomacy.nonRandomTrades = 1;
      game.diplomacy.nonRandomResetDays = 45;
    });

    await clickCaravanButton(btn);

    const after = await page.evaluate(() => ({
      gold: game.resPool.get("gold").value,
      manpower: game.resPool.get("manpower").value,
      slab: game.resPool.get("slab").value,
      iron: game.resPool.get("iron").value,
      nonRandomTrades: game.diplomacy.nonRandomTrades,
    }));
    expect(after.gold).toBe(9985);
    expect(after.manpower).toBe(9950);
    expect(after.slab).toBe(9950);
    expect(after.iron).toBe(0);
    expect(after.nonRandomTrades).toBe(0);
    await expect(page.locator("#gameLog")).toContainText(
      "Zebras hate you for no reason",
    );
  });

  test("a max-standing trade always lands as a bonus caravan", async ({
    page,
  }) => {
    await page.evaluate(overrideGameEffects, { standingRatio: 1.5 });
    const btn = await openCaravanTrade(page, "lizards", LIZARD_WALLET);

    await clickCaravanButton(btn);

    const wood = await page.evaluate(() => game.resPool.get("wood").value);
    expectApprox(wood, 593.75, 0.04);
    await expect(page.locator("#gameLog")).toContainText(
      "Lizards think your kittens are adorable",
    );
  });

  test("undoing a trade refunds the caravan costs and takes back the yield", async ({
    page,
  }) => {
    const btn = await openCaravanTrade(page, "lizards", {
      ...LIZARD_WALLET,
      maxValues: {
        ...LIZARD_WALLET.maxValues,
        manpower: 20000,
        gold: 20000,
      },
    });

    await clickCaravanButton(btn);
    expect(
      await page.evaluate(() => game.undoChange.events[0].description),
    ).toBe("Undo trade x1 with the Lizards.");

    await page.locator("#undoBtn").hover();
    await expect(page.locator("#tooltip")).toHaveText(
      "Undo trade x1 with the Lizards.",
    );

    await page.locator("#undoBtn").click();

    const after = await page.evaluate(() => ({
      gold: game.resPool.get("gold").value,
      manpower: game.resPool.get("manpower").value,
      minerals: game.resPool.get("minerals").value,
      wood: game.resPool.get("wood").value,
    }));
    expect(after).toEqual({
      gold: 10000,
      manpower: 10000,
      minerals: 10000,
      wood: 0,
    });
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
