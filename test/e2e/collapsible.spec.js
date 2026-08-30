// E2E: the left column's Trade collapsible panel (WCollapsiblePanel) toggles.
// WCollapsiblePanel shows a .svg-icon.down collapse toggle while expanded;
// clicking it collapses the panel body and the toggle flips to ">(title)".
const { test, expect } = require("@playwright/test");
const { waitForGamePage } = require("./helpers");

test("left column collapsible panel toggles collapse", async ({ page }) => {
  await page.goto("/");
  await waitForGamePage(page);

  // The Trade collapsible panel lives in the left column.
  const collapse = page.locator(".left .link.collapse").first();
  await expect(collapse).toBeVisible({ timeout: 15000 });

  // Initially expanded: the toggle shows the .svg-icon.down icon (no text).
  await expect(collapse.locator(".svg-icon.down")).toHaveCount(1);

  // Click it: the panel collapses and the toggle flips to ">(title)" text.
  await collapse.click();
  await expect(collapse).toHaveText(/^>\(/);
  await expect(collapse.locator(".svg-icon.down")).toHaveCount(0);
});
