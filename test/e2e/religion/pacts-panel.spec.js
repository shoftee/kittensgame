// E2E: the pacts panel on the Religion tab. The panel hosts the pacts widget
// (classes.ui.WPacts): one stackable button per registered pact, plus the
// pact-text spans. Visibility requires the MAUSOLEUM_PACTS feature flag, the
// blackPyramid ziggurat upgrade, and the mausoleum TU (tier 23).
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const PACTS_PANEL = "Pacts";
const PACT_OF_CLEANSING = "Pact of Cleansing";

// The panel is identified by its title header.
const pactsPanel = (page) =>
  page
    .locator(".tabInner.Religion .panelContainer")
    .filter({ has: page.locator(".title", { hasText: PACTS_PANEL }) });

const pactOfCleansingButton = (page) =>
  pactsPanel(page)
    .locator(".btn.modern")
    .filter({ hasText: PACT_OF_CLEANSING });

// State-only setup: no rendering assertions here. Callers open the tab and
// assert visibility themselves.
async function unlockPacts(page) {
  await page.evaluate(() => {
    const zu = game.religion.getZU("blackPyramid");
    zu.val = 1;
    zu.on = 1;
    const tu = game.religion.getTU("mausoleum");
    tu.val = 1;
    tu.on = 1;
    game.religion.getPact("pactOfCleansing").unlocked = true;
    game.unlock({ tabs: ["religion"] });
    game.render();
    game.ui.render();
  });
  await page.locator("a.tab.Religion").click();
}

test.describe("Pacts panel e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("hidden on a fresh game (no black pyramid, no mausoleum)", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.unlock({ tabs: ["religion"] });
      game.render();
      game.ui.render();
    });
    await page.locator("a.tab.Religion").click();

    await expect(pactsPanel(page)).toBeHidden();
  });

  test("revealed once the black pyramid and mausoleum are in place, with a pact button", async ({
    page,
  }) => {
    await unlockPacts(page);

    const panel = pactsPanel(page);
    await expect(panel).toBeVisible();

    // The widget renders the pact-info span and a button per registered pact:
    await expect(panel.locator("#pactsTextSum")).not.toBeEmpty();
    await expect(pactOfCleansingButton(page)).toBeVisible();
  });
});
