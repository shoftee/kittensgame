// Shared helpers for the Time tab panel specs.
const { expect } = require("@playwright/test");

const panel = (page, title) =>
  page
    .locator(".tabInner.Time .panelContainer")
    .filter({ has: page.locator(".title", { hasText: title }) });

const timePanel = (page) => panel(page, "Time");

const FLUX_LABEL = "Temporal Flux";

const fluxParagraph = (page) =>
  timePanel(page).locator("p", { hasText: FLUX_LABEL });

const heatParagraph = (page) =>
  timePanel(page).locator("p", { hasText: "Heat" });

// Anchor the label on .btnTitle: the button's own text node. Stackable
// buttons embed -/+/* job links as SIBLINGS of .btnTitle, so their whole
// textContent is e.g. "Chronocontrol-+" and a whole-button match fails.
const upgradeButton = (page, panelTitle, label) =>
  panel(page, panelTitle)
    .locator(".btn.modern")
    .filter({
      has: page.locator(".btnTitle", { hasText: new RegExp(`^${label}$`) }),
    });

const resetBreakdown = (page) =>
  panel(page, "Reset").locator(".resetInstructions");

// Exact per-element assertions for one readout paragraph: name, then the
// .abs WProgress (amount / max amount) and the .time WProgress (remaining /
// maximum duration).
async function expectReadout(
  page,
  paragraph,
  name,
  current,
  maximum,
  time,
  maxTime,
) {
  await expect(paragraph.locator(".name")).toHaveText(name);
  await expect(paragraph.locator(".abs .currentValue")).toHaveText(current);
  await expect(paragraph.locator(".abs .maximumValue")).toHaveText(maximum);
  await expect(paragraph.locator(".time .currentValue")).toHaveText(time);
  await expect(paragraph.locator(".time .maximumValue")).toHaveText(maxTime);
}

async function openTimeTab(page) {
  await page.evaluate(() => {
    game.science.get("calendar").researched = true;
    game.unlock({ tabs: ["time"] });
    game.render();
  });
  await page.locator("a.tab.Time").click();
}

// A wallet fat enough to afford every CFU/VSU price in one shot, with the
// panels' own gates opened. Paused so nothing drifts while asserting.
async function seedUpgrades(page) {
  await page.evaluate(() => {
    game.isPaused = true;
    game.opts.paused = true;
    game.workshop.get("chronoforge").researched = true;
    game.science.get("voidSpace").researched = true;
    const wallet = {
      timeCrystal: 100000,
      void: 100000,
      relic: 100000,
      karma: 1000,
      antimatter: 100000,
      gear: 1000,
      temporalFlux: 3000,
    };
    for (const [name, value] of Object.entries(wallet)) {
      const res = game.resPool.get(name);
      res.unlocked = true;
      res.value = value;
    }
  });
}

// Unlock the Time tab. stockFlux (when given) also unlocks the temporal
// flux resource and stocks it — for the acceleration toggle tests.
async function setupTimeTab(page, { stockFlux } = {}) {
  await page.evaluate((fluxStock) => {
    game.science.get("calendar").researched = true;
    game.unlock({ tabs: ["time"] });
    if (fluxStock !== undefined) {
      const flux = game.resPool.get("temporalFlux");
      flux.unlocked = true;
      flux.value = fluxStock;
    }
    game.render();
  }, stockFlux);
  await page.locator("a.tab.Time").click();
  await expect(page.locator(".tabInner.Time")).toBeVisible();
}

// Unlock the Time tab, research the chronoforge and the tachyon moderator
// (the use-heat button's visibility gate), and stock chronoheat.
async function setupChronoforge(page, { furnaceHeat = 500 } = {}) {
  await page.evaluate((heat) => {
    game.science.get("calendar").researched = true;
    game.workshop.get("chronoforge").researched = true;
    game.workshop.get("tachyonModerator").researched = true;
    game.unlock({ tabs: ["time"] });
    game.resPool.get("timeCrystal").unlocked = true;
    game.resPool.get("timeCrystal").value = 0;
    // The use-all link sizes itself from the blast furnace's stored heat
    // (100 heat per shatter).
    game.time.getCFU("blastFurnace").heat = heat;
    game.render();
  }, furnaceHeat);
  await page.locator("a.tab.Time").click();
  await expect(page.locator(".tabInner.Time")).toBeVisible();
}

// Put the game into a state where the Fix Cryochamber button renders and
// can actually fix: Time tab visible, timeCrystals unlocked, used
// cryochambers on hand, fix resources stocked.
async function setupCryochambers(page, { used = 3 } = {}) {
  await page.evaluate((usedCount) => {
    game.science.get("calendar").researched = true;
    game.workshop.get("chronoforge").researched = true;
    game.unlock({ tabs: ["time"] });

    const tc = game.resPool.get("timeCrystal");
    tc.unlocked = true;
    tc.value = 100000;
    game.resPool.get("void").value = 100000;
    game.resPool.get("temporalFlux").value = 1000000;

    const vsu = game.time.getVSU("usedCryochambers");
    vsu.val = usedCount;
    vsu.unlocked = true;

    game.render();
  }, used);
  await page.locator("a.tab.Time").click();
  await expect(page.locator(".tabInner.Time")).toBeVisible();
}

module.exports = {
  FLUX_LABEL,
  panel,
  timePanel,
  fluxParagraph,
  heatParagraph,
  upgradeButton,
  resetBreakdown,
  expectReadout,
  openTimeTab,
  seedUpgrades,
  setupTimeTab,
  setupChronoforge,
  setupCryochambers,
};
