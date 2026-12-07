// Shared helpers for diplomacy e2e tests.
const { expect } = require("@playwright/test");
const {
  interceptCoinGecko,
  observeErrors,
  loadGame,
  expectNoRealErrors,
} = require("../helpers");

const tradeBtn = (page) => page.locator(".trade-race .right .trade").first();

const autoPinnedBtn = (page) =>
  page
    .locator(
      ".trade-race .right .modern:has-text('Turn on auto-pin'), .trade-race .right .modern:has-text('Turn off auto-pin')",
    )
    .first();

async function setupDiplomacyTest(page) {
  await interceptCoinGecko(page);
  const consoleErrors = observeErrors(page);
  await loadGame(page);
  return consoleErrors;
}

async function openTradeTab(page) {
  const tradeTab = page.locator("a.tab.Trade");
  await expect(tradeTab).toBeVisible({ timeout: 15000 });
  await tradeTab.click();
  return tradeTab;
}

async function waitForTradeRaceElement(page, selector) {
  await page.waitForFunction(
    (sel) => document.querySelector(`.trade-race ${sel}`) !== null,
    selector,
    { timeout: 10000 },
  );
}

async function unlockRace(page, raceName, options = {}) {
  await page.evaluate(
    ({ raceName, options }) => {
      const race = game.diplomacy.get(raceName);
      race.unlocked = true;
      if (options.embassyLevel !== undefined) {
        race.embassyLevel = options.embassyLevel;
      }
      if (options.duration !== undefined) {
        race.duration = options.duration;
      }
      if (options.pinned !== undefined) {
        race.pinned = options.pinned;
      }
      if (options.autoPinned !== undefined) {
        race.autoPinned = options.autoPinned;
      }
      if (options.resources) {
        for (const [resName, value] of Object.entries(options.resources)) {
          const res = game.resPool.get(resName);
          res.unlocked = true;
          res.visible = true;
          res.value = value;
        }
      }
      if (options.maxValues) {
        for (const [resName, value] of Object.entries(options.maxValues)) {
          game.resPool.get(resName).maxValue = value;
        }
        // The resource cap is recomputed every tick via
        // game.getEffect("<res>Max") in resPool.updateMaxValue, which would
        // clobber the manual set above on the next tick. Keep the cap stable by
        // also making getEffect(<res>Max) return the requested value, so every
        // tick recomputes to the same cap. Other effects are left untouched.
        const realGetEffect = game.getEffect.bind(game);
        game.getEffect = (name) => {
          for (const resName in options.maxValues) {
            if (name === resName + "Max") {
              return options.maxValues[resName];
            }
          }
          return realGetEffect(name);
        };
      }
      game.diplomacyTab.visible = true;
      game.render();
      game.ui.render();
    },
    { raceName, options },
  );
}

module.exports = {
  setupDiplomacyTest,
  openTradeTab,
  waitForTradeRaceElement,
  unlockRace,
  expectNoRealErrors,
  tradeBtn,
  autoPinnedBtn,
};
