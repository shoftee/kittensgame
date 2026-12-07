// E2E: the time-control widget (classes.ui.WTimeControl) at the top of the
// Time tab. It renders the temporal flux readout (value/max plus the seconds
// remaining), and once the chronoforge is researched, the heat readout.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const TIME_TAB_HEADER = "Time";
const FLUX_LABEL = "Temporal Flux";
const HEAT_LABEL = "Heat";

// The time panel is the tab's main panel; its title is the tab name.
const timePanel = (page) =>
  page
    .locator(".tabInner.Time .panelContainer")
    .filter({ has: page.locator(".title", { hasText: TIME_TAB_HEADER }) });

async function openTimeTab(page) {
  await page.evaluate(() => {
    game.science.get("calendar").researched = true;
    game.unlock({ tabs: ["time"] });
    game.render();
    game.ui.render();
  });
  await page.locator("a.tab.Time").click();
}

test.describe("Time control widget e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("renders the temporal flux readout", async ({ page }) => {
    await page.evaluate(() => {
      const flux = game.resPool.get("temporalFlux");
      flux.value = 300;
      flux.maxValue = 1000;
    });
    await openTimeTab(page);

    const panel = timePanel(page);
    await expect(panel).toBeVisible();
    await expect(panel).toContainText(FLUX_LABEL);
    // 300 flux at 2 ticks/sec is 150s remaining, against the 1500s maximum
    // (the game recomputes maxValue to 3000 on the tick):
    await expect(panel).toContainText("300 / 3000");
    await expect(panel).toContainText("(1m / 10m)");
  });

  test("adds the heat readout once the chronoforge is researched", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.workshop.get("chronoforge").researched = true;
      game.workshop.get("tachyonModerator").researched = true;
      game.time.heat = 0;
      game.unlock({ tabs: ["time"] });
      game.render();
      game.ui.render();
    });
    await openTimeTab(page);

    const panel = timePanel(page);
    await expect(panel).toBeVisible();
    await expect(panel).toContainText(HEAT_LABEL);
  });
});
