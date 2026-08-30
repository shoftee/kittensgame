// E2E tests for Achievements & Badges panels.
// These exercise the REAL DOM rendering paths: AchievementsPanel, BadgesPanel, and AchTab.
// Pure game-state logic tests belong in test/achievements.test.js (unit tests).
const { test, expect } = require("@playwright/test");
const { loadGame, observeErrors } = require("./helpers");

// Unlock an achievement to make the Achievements tab visible.
async function unlockAchievement(page) {
  await page.evaluate(() => {
    window.gamePage.resPool.get("unicorns").value = 1;
    window.gamePage.achievements.update();
    window.gamePage.ui.render();
  });
}

// Wait for the Achievements tab to appear in the DOM.
async function waitForAchievementsTab(page) {
  await page.waitForFunction(
    () => document.querySelector("a.tab.Achievements") !== null,
    null,
    { timeout: 10000 },
  );
}

// Click the Achievements tab and verify it becomes active.
async function activateAchievementsTab(page) {
  const achTabBtn = page.locator("a.tab.Achievements");
  await expect(achTabBtn).toBeVisible();
  await achTabBtn.click();
  await expect(achTabBtn).toHaveClass(/activeTab/);
  const activeTabId = await page.evaluate(() => window.gamePage.ui.activeTabId);
  expect(activeTabId).toBe("Achievements");
  return achTabBtn;
}

// Full setup: unlock achievement, wait for tab, activate it.
async function setupAchievementsTab(page) {
  await unlockAchievement(page);
  await waitForAchievementsTab(page);
  return activateAchievementsTab(page);
}

// Unlock a badge (lotus requires 50 total resets) and the achievement tab.
async function unlockBadgeAndTab(page) {
  await page.evaluate(() => {
    window.gamePage.resPool.get("unicorns").value = 1;
    window.gamePage.stats.getStat("totalResets").val = 50;
    window.gamePage.achievements.update();
    window.gamePage.ui.render();
  });
  await waitForAchievementsTab(page);
  return activateAchievementsTab(page);
}

test.describe("Achievements e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    // Block the hodl bitcoin price request to avoid CORS noise.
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

    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("Achievements tab button appears after unlocking an achievement", async ({
    page,
  }) => {
    await unlockAchievement(page);
    await waitForAchievementsTab(page);

    const achTabBtn = page.locator("a.tab.Achievements");
    await expect(achTabBtn).toBeVisible();
  });

  test("Achievements tab becomes active when clicked", async ({ page }) => {
    await setupAchievementsTab(page);
  });

  test("Achievements panel renders content when tab is active", async ({
    page,
  }) => {
    await setupAchievementsTab(page);

    // Check if panel content renders (AchievementsPanel.render should be called)
    const panelContent = await page.locator(".tabInner.Achievements").count();
    expect(panelContent).toBeGreaterThan(0);
  });

  test("Badges panel renders content when tab is active", async ({ page }) => {
    await unlockBadgeAndTab(page);

    // Check if badges panel content renders (BadgesPanel.render should be called)
    const badgesContainer = await page.locator(".badges-container").count();
    expect(badgesContainer).toBeGreaterThan(0);
  });

  test("Achievements header shows correct counts", async ({ page }) => {
    await setupAchievementsTab(page);

    // Check achievements header exists and shows count (first panelContainer)
    const header = page.locator(
      ".tabInner.Achievements .panelContainer:first-child .achievement-header",
    );
    await expect(header).toBeVisible();

    // Header should show "1 out of 26" (1 unlocked, 26 total ethical achievements)
    await expect(header).toContainText("1 out of 26");
  });

  test.afterEach(() => {
    const { expectNoRealErrors } = require("./helpers");
    expectNoRealErrors(consoleErrors);
  });
});
