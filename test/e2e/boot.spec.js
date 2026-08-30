// E2E boot smoke test: loads the game through SystemJS + dojo and asserts
// the real UI mounts (left/mid/toolbar React roots + key DOM ids).
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  interceptCoinGecko,
  waitForGame,
  observeErrors,
  expectNoRealErrors,
} = require("./helpers");

test("game boots and UI mounts", async ({ page }) => {
  await interceptCoinGecko(page);
  const consoleErrors = observeErrors(page);

  await loadGame(page);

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

  await waitForGame(page);

  expectNoRealErrors(consoleErrors);
});
