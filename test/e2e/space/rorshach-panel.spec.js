// E2E: the Rorshach panel on the Space tab. The panel hosts the faction
// dashboard widget (classes.ui.WRorshach) and is revealed by the tab's update
// once the rorschachMission program is running ("Astronomicon 1").
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const RORSCHACH_PANEL = "Rorschach";

// The panel is identified by its title header (the GC panel also contains
// the string "Rorschach" — it hosts the mission's launch button).
const rorshachPanel = (page) =>
  page
    .locator(".tabInner.Space .panelContainer")
    .filter({ has: page.locator(".title", { hasText: RORSCHACH_PANEL }) });

async function openSpaceTab(page) {
  await page.evaluate(() => {
    game.unlock({ tabs: ["space"] });
    game.render();
    game.ui.render();
  });
  await page.locator("a.tab.Space").click();
  await expect(page.locator(".tabInner.Space")).toBeVisible();
}

test.describe("Rorshach panel e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("hidden while the rorschach mission is inactive", async ({ page }) => {
    await openSpaceTab(page);

    await expect(rorshachPanel(page)).toBeHidden();
  });

  test("revealed once the rorschach mission is running, with an empty faction dashboard", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.space.getProgram("rorschachMission").on = true;
    });
    await openSpaceTab(page);

    const panel = rorshachPanel(page);
    await expect(panel).toBeVisible();

    // The widget renders a title-less div holding a single empty span (the
    // faction dashboard is currently blanked on every update).
    const dashboard = panel.locator("div > span");
    await expect(dashboard).toHaveCount(1);
    await expect(dashboard).toHaveText("");
  });
});
