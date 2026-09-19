// Shared helpers for diplomacy e2e tests.
const { expect } = require("@playwright/test");
const {
  interceptCoinGecko,
  observeErrors,
  loadGame,
  expectNoRealErrors,
  overrideGameEffects,
} = require("../helpers");

const tradeBtn = (page) => page.locator(".trade-race .right .trade").first();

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

async function unlockRaces(page, raceNames, options = {}) {
  // Stabilize the requested caps through the effect system before setting
  // them (see overrideGameEffects).
  if (options.maxValues) {
    await page.evaluate(
      overrideGameEffects,
      Object.fromEntries(
        Object.entries(options.maxValues).map(([resName, value]) => [
          resName + "Max",
          value,
        ]),
      ),
    );
  }
  await page.evaluate(
    ({ raceNames, options }) => {
      for (const raceName of raceNames) {
        const race = game.diplomacy.get(raceName);
        race.unlocked = true;
        if (options.embassyLevel !== undefined) {
          race.embassyLevel = options.embassyLevel;
        }
        if (options.duration !== undefined) {
          race.duration = options.duration;
        }
        if (options.standing !== undefined) {
          race.standing = options.standing;
        }
        if (options.energy !== undefined) {
          race.energy = options.energy;
        }
        if (options.pinned !== undefined) {
          race.pinned = options.pinned;
        }
        if (options.autoPinned !== undefined) {
          race.autoPinned = options.autoPinned;
        }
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
      }
      game.diplomacyTab.visible = true;
      game.render();
    },
    { raceNames, options },
  );
}

async function unlockRace(page, raceName, options = {}) {
  await unlockRaces(page, [raceName], options);
}

module.exports = {
  setupDiplomacyTest,
  openTradeTab,
  waitForTradeRaceElement,
  unlockRaces,
  unlockRace,
  expectNoRealErrors,
  tradeBtn,
};
