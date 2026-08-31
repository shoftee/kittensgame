// E2E boot smoke test: loads the game through SystemJS + dojo and asserts
// the real UI mounts (left/mid/toolbar React roots + key DOM ids).
const { test, expect } = require("@playwright/test");
const { waitForGamePage } = require("./helpers");

test("game boots and UI mounts", async ({ page }) => {
  const consoleErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) =>
    consoleErrors.push("pageerror: " + err.message),
  );

  await page.goto("/");

  // Boot completes when the game core is live (gamePage exists and the tick
  // loop is running).
  await waitForGamePage(page);

  // The React mounts happened (ui.js render()).
  await expect(page.locator("#leftColumnViewport")).not.toBeEmpty();
  await expect(page.locator("#headerToolbar")).not.toBeEmpty();

  // The mid panel renders its question-mark tooltip icon.
  await expect(
    page.locator("#midColumnViewport .svg-icon.question-mark"),
  ).toHaveCount(1, { timeout: 10000 });

  // The Bonfire (main) panel renders the two starting game buttons:
  // Gather catnip and Refine catnip.
  await expect(
    page.locator(".tabInner.Bonfire .btn", { hasText: "Gather catnip" }),
  ).toHaveCount(1, { timeout: 10000 });
  await expect(
    page.locator(".tabInner.Bonfire .btn", { hasText: "Refine catnip" }),
  ).toHaveCount(1, { timeout: 10000 });

  // Key DOM ids the code relies on are present.
  for (const id of [
    "gameContainerId",
    "versionLink",
    "loadingProgressBar",
    "calendarDiv",
    "tooltip",
    "gameLog",
    "pauseBtn",
    "saveTooltip",
  ]) {
    await expect(page.locator("#" + id)).toHaveCount(1, { timeout: 5000 });
  }

  // The game object is alive: calendar advances past day 1.
  await page.waitForFunction(
    () =>
      window.gamePage &&
      window.gamePage.calendar &&
      window.gamePage.calendar.day > 1,
    null,
    { timeout: 10000 },
  );

  // Tolerate known-benign console noise: external embeds blocked by the browser
  // (google frame, connection refused to external endpoints), a theme-timing
  // getBoundingClientRect null, and React 18 migration warnings (the app still
  // runs legacy React code through the compat shim). Anything else is a real
  // game error.
  const benign = [
    "X-Frame-Options",
    "google.com",
    "ERR_CONNECTION_REFUSED",
    "getBoundingClientRect",
    "KGNet request failed", // known network failure in tests
    "Warning:",
  ];
  const realErrors = consoleErrors.filter(
    (e) => !benign.some((b) => e.includes(b)),
  );
  expect(realErrors).toEqual([]);
});
