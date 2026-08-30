// E2E: the diplomacy auto-pinned button for leviathans.
const { test, expect } = require("@playwright/test");
const {
  setupDiplomacyTest,
  openTradeTab,
  waitForTradeRaceElement,
  unlockRace,
  expectNoRealErrors,
  autoPinnedBtn,
} = require("./helpers");

const getRace = (page, prop) =>
  page.evaluate((p) => game.diplomacy.get("leviathans")[p], prop);

test.describe("Diplomacy auto-pinned button e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupDiplomacyTest(page);
  });

  async function openTradeForLeviathans(page, options) {
    await unlockRace(page, "leviathans", { duration: 10000, ...options });
    await openTradeTab(page);
    await waitForTradeRaceElement(page, ".modern");
    return autoPinnedBtn(page);
  }

  test("auto-pinned button renders when leviathans is unlocked", async ({
    page,
  }) => {
    const link = (await openTradeForLeviathans(page)).locator("a");
    await expect(link).toHaveText("[ ]");
  });

  test("clicking auto-pinned button toggles the state", async ({ page }) => {
    const btn = await openTradeForLeviathans(page, { autoPinned: false });
    const link = btn.locator("a");
    await expect(link).toHaveText("[ ]");

    await btn.click();
    expect(await getRace(page, "autoPinned")).toBe(true);

    await btn.click();
    expect(await getRace(page, "autoPinned")).toBe(false);
  });

  test("auto-pinned button tooltip shows correct text", async ({ page }) => {
    const link = (
      await openTradeForLeviathans(page, { autoPinned: false })
    ).locator("a");
    await link.hover();
    await expect(page.locator("#tooltip")).toContainText(
      "Turning auto-pin on and off. When it is on, leviathans get pinned as soon as they arrive",
    );
  });

  test("clicking star link toggles manual pin state", async ({ page }) => {
    const link = (
      await openTradeForLeviathans(page, { pinned: false })
    ).locator("a");
    await expect(link).toHaveText("[ ]");

    await link.click();
    await expect(link).toHaveText("[v]");
    expect(await getRace(page, "pinned")).toBe(true);

    await link.click();
    await expect(link).toHaveText("[ ]");
    expect(await getRace(page, "pinned")).toBe(false);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
