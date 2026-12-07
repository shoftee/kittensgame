// E2E: the resource-row hover tooltip (game.attachResourceTooltip on the
// per-tick cell). The catnip row only becomes visible after the first gather,
// so this also pins the attach for rows rendered invisible at boot.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  interceptCoinGecko,
  observeErrors,
  expectNoRealErrors,
} = require("../helpers");

test.describe("resource row production tooltip", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("shows the production tooltip when hovering the field's production cell", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const gatherButton = page
      .locator(".btn")
      .filter({ hasText: "Gather catnip" })
      .first();
    const catnipRow = page.locator(".res-row.resource_catnip").first();
    const productionCell = catnipRow.locator(".res-cell.resPerTick");

    // Fresh game: catnip is not unlocked yet, so the row does not exist.
    await expect(catnipRow).toHaveCount(0);

    for (let i = 0; i < 10; i++) {
      await gatherButton.click();
    }
    await expect(catnipRow).toBeVisible({ timeout: 15000 });

    // The first field costs exactly 10 catnip; wait for the tick that
    // re-enables the button, then buy it.
    const fieldButton = page
      .locator(".btn")
      .filter({ hasText: "Catnip Field" })
      .first();
    await expect(fieldButton).not.toHaveClass(/disabled/, { timeout: 15000 });
    await fieldButton.click();
    await page.waitForFunction(() => game.bld.get("field").val === 1, null, {
      timeout: 15000,
    });
    await page.waitForFunction(
      () => game.getEffect("catnipPerTickBase") > 0,
      null,
      { timeout: 15000 },
    );
    await page.waitForFunction(
      () =>
        (
          document.querySelector(".res-row.resource_catnip .resPerTick") || {
            textContent: "",
          }
        ).textContent !== "",
      null,
      { timeout: 15000 },
    );

    await productionCell.hover();
    await expect(page.locator("#tooltip")).toBeVisible();
    await expect(page.locator("#tooltip > div > div").nth(0)).toHaveText(
      "+0.63/sec",
    );
    await expect(page.locator("#tooltip > div > div").nth(1)).toHaveText(
      "+50%",
    );
  });
});
