// Shared e2e helpers for the kittens-game boot sequence.

// Wait for the game core to be booted: the global `gamePage` exists and its
// tick loop is live (the calendar has been initialized). Returns the resolved
// gamePage handle.
async function waitForGamePage(page) {
  await page.waitForFunction(
    () =>
      window.gamePage &&
      window.gamePage.calendar &&
      typeof window.gamePage.calendar.day === "number",
    null,
    {
      timeout: 30000,
    },
  );
}

// Collect console errors + page errors for the lifetime of the test.
function observeErrors(page) {
  const consoleErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) =>
    consoleErrors.push("pageerror: " + err.message),
  );
  return consoleErrors;
}

// Load the game fresh in the given page.
async function loadGame(page) {
  await page.goto("/");
  await waitForGamePage(page);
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

// Round a number to 3 decimal places, for asserting game values that pick
// up float error during production/consumption math (e.g. 10.600000000000001).
function round3(n) {
  return Math.round(n * 1000) / 1000;
}

// Filter known-benign console noise out of captured errors. At this replay
// stage there is noKGNet backend and React 18 emits transition warnings.
const BENIGN_ERRORS = [
  "Warning:",
  "coingecko",
  "KGNet request failed",
  "ERR_CONNECTION_REFUSED",
];

// Assert that only benign errors occurred in the captured console errors.
function expectNoRealErrors(consoleErrors) {
  const { expect } = require("@playwright/test");
  const realErrors = consoleErrors.filter(
    (e) => !BENIGN_ERRORS.some((b) => e.includes(b)),
  );
  expect(realErrors).toEqual([]);
}

module.exports = {
  waitForGamePage,
  observeErrors,
  loadGame,
  interceptCoinGecko,
  BENIGN_ERRORS,
  expectNoRealErrors,
  round3,
};
