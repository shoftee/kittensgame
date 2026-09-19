// E2E: the mid-column panel (WMidPanel) and its WHoverHelp — the question-mark
// icon explaining the building buy/sell modifiers.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const tooltipIcon = (page) =>
  page.locator("#midColumnViewport .svg-icon.question-mark");
const tooltipContent = (page) =>
  page.locator("#midColumnViewport .tooltip-block .tooltip-content");

test.describe("mid panel tooltip", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("mid panel renders the question-mark icon", async ({ page }) => {
    await expect(tooltipIcon(page)).toHaveCount(1);
  });

  test("tooltip is hidden until hovered", async ({ page }) => {
    await expect(tooltipContent(page)).toHaveCount(0);
  });

  test("hovering the icon shows the buy-modifier help text", async ({
    page,
  }) => {
    await tooltipIcon(page).hover();

    const content = tooltipContent(page);
    await expect(content).toBeVisible();
    expect(await content.innerHTML()).toBe(
      "<span>Ctrl+click to buy/sell multiple buildings (meta+click on macOS). " +
        "Shift+click to buy/sell all buildings.<br>You can set the batch size " +
        "for ctrl+click in the game options.<br><br>Hold shift to see total " +
        "effects of all buildings.<br><br>Use `Tab` to select building, " +
        "`Enter` to buy it and `Space` to see detailed tooltip.</span>",
    );
  });

  test("moving the mouse away hides the tooltip again", async ({ page }) => {
    await tooltipIcon(page).hover();
    await expect(tooltipContent(page)).toBeVisible();

    await page.locator("#game").hover({ position: { x: 10, y: 10 } });
    await expect(tooltipContent(page)).toHaveCount(0);
  });

  test("tooltip opens on Enter while the tooltip block is focused", async ({
    page,
  }) => {
    // The icon div is not focusable; focus the tooltip block itself.
    const block = page.locator("#midColumnViewport .tooltip-block");
    await block.focus();
    await page.keyboard.press("Enter");
    await expect(tooltipContent(page)).toBeVisible();

    await page.keyboard.press("Enter");
    await expect(tooltipContent(page)).toHaveCount(0);
  });

  test.afterEach(async () => {
    expectNoRealErrors(consoleErrors);
  });
});
