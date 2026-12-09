const { test, expect } = require("../fixtures");
const { loadGame } = require("../helpers");

async function openOptions(page) {
  await page.locator("#options-link").click();
  await expect(page.locator("#optionsDiv")).toBeVisible();
}

test.describe("Options dialog", () => {
  test("renders a labelled checkbox per setting", async ({ page }) => {
    await loadGame(page);
    await openOptions(page);

    await expect(
      page.locator("#booleanOptionsNormal #useWorkersI"),
    ).toBeChecked();
    await expect(
      page.locator("#booleanOptionsNormal #hideBGImageI"),
    ).not.toBeChecked();
    await expect(page.locator("#hideBGImageL")).toHaveText(
      "Hide background image (for color schemes where applicable)",
    );
    await expect(page.locator("#hideBGImageL")).toHaveAttribute(
      "for",
      "hideBGImageI",
    );
  });

  test("clicking a label toggles its setting and applies it to the page", async ({
    page,
  }) => {
    await loadGame(page);
    await openOptions(page);
    await expect(page.locator("body")).toHaveClass(/with_background_image/);

    await page.locator("#hideBGImageL").click();

    await expect(page.locator("#hideBGImageI")).toBeChecked();
    await expect(page.locator("body")).not.toHaveClass(/with_background_image/);
  });

  test("the (?) hint shows the setting's tooltip", async ({ page }) => {
    await loadGame(page);
    await openOptions(page);

    await page.locator("#useWorkersL + span").hover();

    await expect(page.locator("#tooltip .option-tooltip")).toContainText(
      "You need to refresh the browser page for this setting to take effect.",
    );
  });
});
