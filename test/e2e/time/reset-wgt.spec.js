// E2E: the reset panel on the Time tab (classes.ui.WReset). The panel hosts
// the Reset button and an instructional breakdown of the karma/paragon a
// reset would currently grant.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const RESET_PANEL = "Reset";
const RESET_INSTRUCTIONAL =
  "Resetting the timeline will start the game from the scratch.";

// The panel is identified by its title header.
const resetPanel = (page) =>
  page
    .locator(".tabInner.Time .panelContainer")
    .filter({ has: page.locator(".title", { hasText: RESET_PANEL }) });

async function openTimeTab(page) {
  await page.evaluate(() => {
    game.science.get("calendar").researched = true;
    game.unlock({ tabs: ["time"] });
    game.render();
    game.ui.render();
  });
  await page.locator("a.tab.Time").click();
}

test.describe("Reset panel e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("renders the Reset button and the instructional breakdown", async ({
    page,
  }) => {
    await openTimeTab(page);

    const panel = resetPanel(page);
    await expect(panel).toBeVisible();

    const resetBtn = panel
      .locator(".btn.modern")
      .filter({ hasText: /^Reset$/ });
    await expect(resetBtn).toBeVisible();

    await expect(panel).toContainText(RESET_INSTRUCTIONAL);
    // The breakdown lines are appended on update:
    await expect(panel).toContainText("Karma points");
    await expect(panel).toContainText("Paragon points");
  });
});
