// E2E: the void-space widget (classes.ui.WVoidSpace) in the Time tab's
// void-space panel. The constructor builds the Fix Cryochamber button plus
// one stackable button per registered void-space upgrade (cryochambers);
// render emits the padded button container hosting them.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const FIX_LABEL = "Fix Cryochamber";

async function openTimeTab(page) {
  await page.evaluate(() => {
    game.science.get("calendar").researched = true;
    game.unlock({ tabs: ["time"] });
    game.render();
    game.ui.render();
  });
  await page.locator("a.tab.Time").click();
}

test.describe("Void space widget e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("renders the Fix Cryochamber button inside the padded container", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.workshop.get("chronoforge").researched = true;
      game.unlock({ tabs: ["time"] });
      // The Fix button's visibility gate: usedCryochambers != 0.
      game.time.getVSU("usedCryochambers").val = 1;
      game.render();
      game.ui.render();
    });
    await openTimeTab(page);

    const fixBtn = page
      .locator(".tabInner.Time .btn")
      .filter({ hasText: FIX_LABEL });
    await expect(fixBtn).toBeVisible();
  });

  test("adds a cryochambers stackable button once a void-space upgrade is used", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("calendar").researched = true;
      game.science.get("voidSpace").researched = true;
      game.workshop.get("chronoforge").researched = true;
      game.workshop.get("tachyonModerator").researched = true;
      game.unlock({ tabs: ["time"], voidSpace: ["cryochambers"] });
      const vsu = game.time.getVSU("cryochambers");
      vsu.val = 1;
      game.render();
      game.ui.render();
    });
    await page.locator("a.tab.Time").click();

    // The cryochambers stackable button shows its on/val counter in its name;
    // anchor at the start so "Used Cryochamber (x/y)" doesn't match:
    const cryoBtn = page
      .locator(".tabInner.Time .btn")
      .filter({ hasText: /^Cryochamber \(/ });
    await expect(cryoBtn).toBeVisible();
    await expect(cryoBtn).toHaveText(/Cryochamber \(0\/1\)/);
  });
});
