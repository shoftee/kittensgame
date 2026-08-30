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
    { timeout: 30000 },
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

module.exports = { waitForGamePage, observeErrors };
