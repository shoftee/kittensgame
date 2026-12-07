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
    // Key phrases from the mid.buildings.tip i18n string.
    await expect(content).toContainText("Ctrl+click");
    await expect(content).toContainText("Shift+click to buy/sell all");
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
    // The classic onKeyDown toggles on Enter, but only when the tooltip-block
    // itself is the focused element (the icon div inside is not focusable).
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
