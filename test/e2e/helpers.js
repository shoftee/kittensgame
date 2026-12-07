// Shared e2e helpers for the kittens-game boot sequence and game-state setup.
// These mutate game state via the game API (no assertions).

// Build a workshop so the craft table renders (its gate).
async function buildWorkshop(page) {
  await page.evaluate(() => {
    const ws = game.bld.get("workshop");
    if (ws) {
      ws.on = 1;
      game.render();
    }
  });
}

// Unlock a craftable resource + its recipe so a craft row renders.
async function unlockCraft(page, resName) {
  await page.evaluate((r) => {
    const res = game.resPool.get(r);
    if (res) {
      res.unlocked = true;
      res.visible = true;
      res.value = 0;
    }
    const c = game.workshop.getCraft(r);
    if (c) {
      c.unlocked = true;
    }
    game.render();
  }, resName);
}

async function setupCraft(page, resName) {
  await buildWorkshop(page);
  await unlockCraft(page, resName);
}

// Unlock catnip (set unlocked + maxValue) so its resource row renders.
async function unlockCatnip(page) {
  await page.evaluate(() => {
    const c = game.resPool.get("catnip");
    c.unlocked = true;
    c.maxValue = 100;
    gamePage.render();
  });
}

// Round a number to 3 decimal places, for asserting game values that pick
// up float error during production/consumption math (e.g. 10.600000000000001).
function round3(n) {
  return Math.round(n * 1000) / 1000;
}

// Assert that `value` is approximately `expected` (i.e. within ±tolerance of it).
function expectApprox(value, expected, tolerance) {
  const { expect } = require("@playwright/test");
  const min = expected * (1 - tolerance);
  const max = expected * (1 + tolerance);
  expect(value).toBeGreaterThanOrEqual(min);
  expect(value).toBeLessThanOrEqual(max);
}

function observeErrors(page) {
  const consoleErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" || msg.type() === "warning") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) =>
    consoleErrors.push("pageerror: " + err.message),
  );
  return consoleErrors;
}

async function loadGame(page) {
  await page.goto("/");
  await waitForGame(page);
}

// Load the game in the given page with a specific save blob seeded into
// localStorage before any page script runs (so game.load() picks it up at
// boot). Pass a fixture from test/res/, e.g. loadSavedGame(page, save2).
async function loadSavedGame(page, saveBlob) {
  await page.addInitScript((blob) => {
    window.localStorage.setItem("com.nuclearunicorn.kittengame.savedata", blob);
  }, saveBlob);
  await page.goto("/");
  await waitForGame(page);
}

async function waitForGame(page) {
  await page.waitForFunction(
    () => game && game.calendar && typeof game.calendar.day === "number",
    null,
  );
}

// Block the hodl bitcoin price request (fires on boot; CORS-blocked from the
// test browser and noisy in the console-error assertions).
async function interceptCoinGecko(page) {
  await page.route(
    (url) =>
      url.hostname === "api.coingecko.com" &&
      url.pathname === "/api/v3/simple/price",
    (route) =>
      route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({ bitcoin: { usd: 63918 } }),
      }),
  );
}

// Filter known-benign console noise out of captured errors. At this replay
// stage there is noKGNet backend and React 18 emits transition warnings.
const BENIGN_ERRORS = [
  "X-Frame-Options",
  "google.com",
  "CoinGecko",
  "ERR_CONNECTION_REFUSED",
  "KGNet request failed: GET /user/ status: 0 error",
];

function expectNoRealErrors(consoleErrors) {
  const { expect } = require("@playwright/test");
  const realErrors = consoleErrors.filter(
    (e) => !BENIGN_ERRORS.some((b) => e.includes(b)),
  );
  expect(realErrors).toEqual([]);
}

// Handle the next window.confirm opened by `page`: assert its type and exact
// message, then accept or dismiss it. Must be registered BEFORE the action
// that triggers the dialog.
function expectConfirmDialog(page, expectedMessage, { accept = true } = {}) {
  const { expect } = require("@playwright/test");
  page.once("dialog", async (dialog) => {
    expect(dialog.type()).toBe("confirm");
    expect(dialog.message()).toBe(expectedMessage);
    if (accept) {
      await dialog.accept();
    } else {
      await dialog.dismiss();
    }
  });
}

// Assert that a message with the exact given text shows up in the game log.
function expectLogMessage(page, expectedText) {
  const { expect } = require("@playwright/test");
  return expect(
    page
      .locator("#gameLog .msg")
      .filter({ hasText: new RegExp(`^${RegExp.escape(expectedText)}$`) })
      .first(),
  ).toBeVisible();
}

// Unlock arbitrary tabs by tabId (case-insensitive, see GamePage.getTab) and
// repaint.
async function unlockTab(page, tabIds) {
  await page.evaluate((ids) => {
    game.unlock({ tabs: ids });
    game.render();
  }, tabIds);
}

// Unlock the Village tab with its job panel. The tab's evaluateLocks
// (village.js) needs an unlock signal — unlocking the kittens resource is
// the cheapest; fresh games boot iron-willed and the job panel is hidden in
// iron-will games, so ironWill is cleared too.
async function unlockVillageTab(page) {
  await page.evaluate(() => {
    game.resPool.get("kittens").unlocked = true;
    game.ironWill = false;
    game.unlock({ tabs: ["village"] });
    game.render();
  });
}

// INTENDED FOR page.evaluate — call as:
//   await page.evaluate(overrideGameEffects, { blsLimit: 1000 });
// It runs in the page against the global `game`. overrides:
// { effectName: value, ... }; other effects pass through. The wrapper
// replaces any previous one; each test gets a fresh page.
function overrideGameEffects(effectOverrides) {
  const realGetEffect = game.getEffect.bind(game);
  game.getEffect = (name) =>
    Object.prototype.hasOwnProperty.call(effectOverrides, name)
      ? effectOverrides[name]
      : realGetEffect(name);
}

function tick() {
  game.updateCaches();
  game.update();
  game.render();
}

const tooltipInner = (page) => page.locator("#tooltip .tooltip-inner");

const resAmount = (page, name) =>
  page.locator(`.res-row.resource_${name} .resAmount`);

const DISPLAY_SUFFIXES = { K: 1e3, M: 1e6, G: 1e9 };

async function expectResAmountApprox(page, name, expected, tolerance) {
  const { expect } = require("@playwright/test");
  await expect(async () => {
    const text = await resAmount(page, name).textContent();
    const [, number, suffix] = text.match(/^([\d.]+)([KMG]?)$/);
    expectApprox(
      Number(number) * (DISPLAY_SUFFIXES[suffix] ?? 1),
      expected,
      tolerance,
    );
  }).toPass();
}

async function expectUndoTooltip(page, text) {
  const { expect } = require("@playwright/test");
  await page.locator("#undoBtn").hover();
  await expect(page.locator("#tooltip")).toHaveText(text);
}

async function tooltipPriceLines(page) {
  return page.locator("#tooltip .price-block").evaluateAll((blocks) =>
    blocks.map((block) => {
      const [name, value] = block.querySelectorAll("span");
      const line = { name: name.innerHTML, value: value.textContent.trim() };
      if (name.className) {
        line.nameClass = name.className;
      }
      if (value.className) {
        line.valueClass = value.className;
      }
      return line;
    }),
  );
}

// Collect every module request URL (search string starting with ?rev_=)
// made by `page` from this point on. Returns the live array; read it after
// the boot completes.
function collectModuleUrls(page) {
  const urls = [];
  page.on("request", (req) => {
    const url = new URL(req.url());
    if (url.search.startsWith("?rev_=")) {
      urls.push(req.url());
    }
  });
  return urls;
}

module.exports = {
  observeErrors,
  loadGame,
  loadSavedGame,
  waitForGame,
  interceptCoinGecko,
  collectModuleUrls,
  BENIGN_ERRORS,
  expectNoRealErrors,
  round3,
  expectApprox,
  expectConfirmDialog,
  expectLogMessage,
  buildWorkshop,
  unlockCraft,
  setupCraft,
  unlockCatnip,
  unlockTab,
  unlockVillageTab,
  overrideGameEffects,
  tick,
  tooltipInner,
  resAmount,
  expectResAmountApprox,
  expectUndoTooltip,
  tooltipPriceLines,
};
