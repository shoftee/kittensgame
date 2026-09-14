// E2E: panel collapse in the Challenges tab. The tab's shells register
// through useRegisteredPanel (TabManager.registerPanel) on mount; toggling
// must collapse/restore the shell and persist across a tab re-render.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const challengesPanel = (page) =>
  page
    .locator(".tabInner.Challenges .panelContainer")
    .filter({ has: page.locator(".title", { hasText: "Challenges" }) });

const reservesPanel = (page) =>
  page
    .locator(".tabInner.Challenges .panelContainer")
    .filter({ has: page.locator(".title", { hasText: "Reserves" }) });

async function openChallengesTab(page) {
  await page.evaluate(() => {
    game.unlock({ tabs: ["challenges"] });
    game.ui.render();
  });
  await page.locator("a.tab.Challenges").click();
  await expect(page.locator(".tabInner.Challenges")).toBeVisible();
}

test.describe("Challenges panel collapse e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("toggling collapses and restores the shell", async ({ page }) => {
    await openChallengesTab(page);

    const toggle = challengesPanel(page).locator(".toggle");
    const container = challengesPanel(page).locator(".container");

    await toggle.click();
    await expect(toggle).toHaveText("+");
    await expect(toggle).toHaveClass(/collapsed/);
    await expect(container).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveText("-");
    await expect(toggle).not.toHaveClass(/collapsed/);
    await expect(container).toBeVisible();
  });

  test("collapse state survives a tab re-render", async ({ page }) => {
    await page.evaluate(() => {
      // The reserves panel only renders when reserves exist (or
      // chronophysics is researched); seed some the way the reserves specs do.
      game.challenges.reserves.reserveResources = { catnip: 10 };
    });
    await openChallengesTab(page);

    await challengesPanel(page).locator(".toggle").click();
    await reservesPanel(page).locator(".toggle").click();
    await expect(challengesPanel(page).locator(".toggle")).toHaveText("+");
    await expect(reservesPanel(page).locator(".toggle")).toHaveText("+");

    // A full re-render remounts the tab; both panels must restore their
    // collapse state from challenges.panelData.
    await page.evaluate(() => {
      game.challenges.reserves.reserveResources = { catnip: 10 };
      game.render();
      game.ui.render();
    });

    await expect(challengesPanel(page).locator(".toggle")).toHaveText("+");
    await expect(challengesPanel(page).locator(".container")).toBeHidden();
    await expect(reservesPanel(page).locator(".toggle")).toHaveText("+");
    await expect(reservesPanel(page).locator(".container")).toBeHidden();
  });
});
