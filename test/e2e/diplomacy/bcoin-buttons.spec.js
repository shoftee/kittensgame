// E2E: the blackcoin trade buttons in the leviathans panel.
const { test, expect } = require("../fixtures");
const { setupDiplomacyTest, openTradeTab, unlockRace } = require("./helpers");
const { expectConfirmDialog, resAmount } = require("../helpers");

const cryptoTrade = (page) => page.locator(".crypto-trade");
const elderPanel = (page) =>
  page
    .locator(".panelContainer")
    .filter({ has: page.locator(".title", { hasText: "Leviathans" }) });
const bcoinPrice = (page) =>
  elderPanel(page).locator("span").filter({ hasText: /R$/ });
const crashBtn = (page) =>
  page.locator("div[aria-description='Force blackcoin market crash']");

function stockTimeCrystals(page) {
  return page.evaluate(() => {
    game.resPool.get("timeCrystal").value = 32;
    game.render();
  });
}

test.describe("Diplomacy bcoin buttons e2e", () => {
  test.beforeEach(async ({ page }) => {
    await setupDiplomacyTest(page);
  });

  async function openTradeForLeviathans(page, options = {}) {
    await unlockRace(page, "leviathans", { duration: 410, ...options });
    await openTradeTab(page);
    await elderPanel(page).waitFor();
  }

  function unlockBcoinResearch(page) {
    return page.evaluate(() => {
      game.science.get("blackchain").researched = true;
      game.render();
    });
  }

  function unlockCrashResearch(page, { hodl = false } = {}) {
    return page.evaluate((hodl) => {
      game.opts.hodl = hodl;
      game.science.get("antimatter").researched = true;
      game.workshop.get("invisibleBlackHand").researched = true;
      game.render();
    }, hodl);
  }

  test("renders the buy and sell bcoin buttons with blackchain researched", async ({
    page,
  }) => {
    await openTradeForLeviathans(page);
    await unlockBcoinResearch(page);

    await expect(cryptoTrade(page).locator(".btn.modern")).toHaveCount(2);
    await expect(cryptoTrade(page).locator(".btn.modern").nth(0)).toHaveText(
      "Buy bcoin",
    );
    await expect(cryptoTrade(page).locator(".btn.modern").nth(1)).toHaveText(
      "Sell bcoin",
    );
  });

  test("buy bcoin exchanges all relics at the market price", async ({
    page,
  }) => {
    await openTradeForLeviathans(page);
    await unlockBcoinResearch(page);
    await page.evaluate(() => {
      game.opts.hodl = false;
      game.calendar.cryptoPrice = 0.5;
      game.resPool.get("relic").value = 1000;
      game.resPool.get("relic").unlocked = true;
      game.render();
    });

    await cryptoTrade(page).locator(".btn.modern").nth(0).click();

    await expect(resAmount(page, "blackcoin")).toHaveText("2000");
    await expect(resAmount(page, "relic")).toHaveText("0");
    await expect(page.locator("#gameLog")).toContainText(
      "You've bought 2000 blackcoins",
    );
  });

  test("sell bcoin converts all blackcoins at the market price", async ({
    page,
  }) => {
    await openTradeForLeviathans(page);
    await unlockBcoinResearch(page);
    await page.evaluate(() => {
      game.opts.hodl = false;
      game.calendar.cryptoPrice = 0.5;
      game.resPool.get("blackcoin").value = 4;
      game.resPool.get("blackcoin").unlocked = true;
      game.render();
    });

    await cryptoTrade(page).locator(".btn.modern").nth(1).click();

    await expect(resAmount(page, "relic")).toHaveText("2");
    await expect(resAmount(page, "blackcoin")).toHaveText("0");
    await expect(page.locator("#gameLog")).toContainText("You've got 2 relics");
  });

  test("hides the crash button without its research gates", async ({
    page,
  }) => {
    await openTradeForLeviathans(page);

    await expect(crashBtn(page)).toHaveCount(0);
  });

  test("hides the crash button in HODL mode", async ({ page }) => {
    await openTradeForLeviathans(page);
    await unlockCrashResearch(page, { hodl: true });

    await expect(crashBtn(page)).toHaveCount(0);
  });

  test("disables the crash button at the price threshold", async ({ page }) => {
    await openTradeForLeviathans(page);
    await unlockCrashResearch(page);
    await stockTimeCrystals(page);
    await page.evaluate(() => {
      game.isPaused = true;
      game.calendar.cryptoPrice = 550;
      game.render();
    });

    await expect(crashBtn(page)).toHaveClass(/disabled/);
  });

  test("enables the crash button above the price threshold", async ({
    page,
  }) => {
    await openTradeForLeviathans(page);
    await unlockCrashResearch(page);
    await stockTimeCrystals(page);
    await page.evaluate(() => {
      game.isPaused = true;
      game.calendar.cryptoPrice = 551;
      game.render();
    });

    await expect(crashBtn(page)).not.toHaveClass(/disabled/);
  });

  test("crashes the market price with confirmations off", async ({ page }) => {
    await openTradeForLeviathans(page);
    await unlockCrashResearch(page);
    await page.evaluate(() => {
      game.opts.noConfirm = true;
      game.isPaused = true;
      game.calendar.cryptoPrice = 1000;
      game.resPool.get("timeCrystal").value = 32;
      game.resPool.get("timeCrystal").unlocked = true;
      game.render();
    });

    await crashBtn(page).click();

    await expect(bcoinPrice(page)).toHaveText(/^7\d\d(\.\d+)?R$/);
    await expect(resAmount(page, "timeCrystal")).toHaveText("0");
  });

  test("asks for confirmation with blackcoins held and dismisses it", async ({
    page,
  }) => {
    await openTradeForLeviathans(page);
    await unlockCrashResearch(page);
    await page.evaluate(() => {
      game.isPaused = true;
      game.calendar.cryptoPrice = 1000;
      game.resPool.get("blackcoin").value = 3;
      game.resPool.get("timeCrystal").value = 32;
      game.resPool.get("timeCrystal").unlocked = true;
      game.render();
    });
    expectConfirmDialog(
      page,
      "You currently have 3 blackcoins, the value of which will be affected " +
        "significantly if you crash the market." +
        "\nThis operation will consume a significant fraction of your time " +
        "crystals. Are you sure?",
      { accept: false },
    );

    await crashBtn(page).click();

    await expect(resAmount(page, "timeCrystal")).toHaveText("0");
    await expect(bcoinPrice(page)).toHaveText("1000R");
  });
});
