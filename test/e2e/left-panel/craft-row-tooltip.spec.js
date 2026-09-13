// E2E: the craft-table row resource tooltip (WCraftRow's attach on the value
// cell). The slab row only appears once its craft is unlocked, so this pins
// the attach for rows that are mounted while invisible.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  interceptCoinGecko,
  observeErrors,
  expectNoRealErrors,
} = require("../helpers");

test.describe("craft row resource tooltip", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("attaches the resource tooltip to a craft row unlocked after boot", async ({
    page,
  }) => {
    test.setTimeout(60000);

    const slabRow = page.locator(".res-row.craft.resource_slab").first();

    // The craft table only exists once a workshop is built.
    await page.evaluate(() => {
      const workshop = game.bld.get("workshop");
      workshop.val = 1;
      workshop.on = 1;
      gamePage.render();
    });
    await expect(slabRow).toHaveCount(0);

    await page.evaluate(() => {
      game.workshop.getCraft("slab").unlocked = true;
      const slab = game.resPool.get("slab");
      slab.unlocked = true;
      slab.value = 10;
      gamePage.render();
    });

    const valueCell = slabRow.locator(".res-cell.resource-value");
    await valueCell.waitFor({ state: "visible", timeout: 15000 });
    await valueCell.hover();

    // attachResourceTooltip bolds the attached cell while hovered; without
    // the attach the hover is inert.
    await expect(valueCell).toHaveAttribute("style", /font-weight:\s*bold/, {
      timeout: 15000,
    });
  });
});
