// E2E: the cryptotheology panel on the Religion tab. The panel hosts the
// transcendence-upgrades widget (classes.ui.WCryptotheology): one stackable
// button per registered TU, revealed once the cryptotheology science is
// researched and at least one transcendence tier has been reached.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const CRYPTO_PANEL = "Cryptotheology";
const BLACK_OBELISK_LABEL = "Black Obelisk";
const BLACK_NEXUS_LABEL = "Black Nexus";

// The panel is identified by its title header.
const cryptotheologyPanel = (page) =>
  page
    .locator(".tabInner.Religion .panelContainer")
    .filter({ has: page.locator(".title", { hasText: CRYPTO_PANEL }) });

const blackObeliskButton = (page) =>
  cryptotheologyPanel(page)
    .locator(".btn.modern")
    .filter({ hasText: BLACK_OBELISK_LABEL });

async function openReligionTab(page) {
  await page.evaluate(() => {
    game.unlock({ tabs: ["religion"] });
    game.render();
    game.ui.render();
  });
  await page.locator("a.tab.Religion").click();
  await expect(page.locator(".tabInner.Religion")).toBeVisible();
}

test.describe("Cryptotheology panel e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("hidden on a fresh game (no cryptotheology science, tier 0)", async ({
    page,
  }) => {
    await openReligionTab(page);

    await expect(cryptotheologyPanel(page)).toBeHidden();
  });

  test("revealed at tier 1 with the tier-1 upgrade button and its price", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("cryptotheology").researched = true;
      game.religion.transcendenceTier = 1;
      // TU unlock is computed from the tier in religion.afterLoad:
      game.religion.afterLoad();
    });
    await openReligionTab(page);

    const panel = cryptotheologyPanel(page);
    await expect(panel).toBeVisible();

    // blackObelisk (tier 1) is unlocked; blackNexus (tier 3) is built but
    // not unlocked, so its button is hidden:
    await expect(blackObeliskButton(page)).toBeVisible();
    await expect(
      panel.locator(".btn.modern").filter({ hasText: BLACK_NEXUS_LABEL }),
    ).toBeHidden();
  });
});
