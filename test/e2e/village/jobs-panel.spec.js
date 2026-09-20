// E2E: the Village tab's Jobs panel — the free-kitten header, the Clear
// button (with and without the confirmation dialog), and the Iron Will gate
// that hides the whole panel while the settlement has no kittens.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  interceptCoinGecko,
  observeErrors,
  expectNoRealErrors,
  expectConfirmDialog,
  unlockVillageTab,
} = require("../helpers");
const { addKittens, openVillageTab, villagePanel } = require("./helpers");

const jobsPanel = (page) => villagePanel(page, "Jobs");
const freeKittensLabel = (page) =>
  jobsPanel(page).locator("td", { hasText: "Free kittens" });
const clearButton = (page) =>
  page.locator(".tabInner.Village .btn.modern").filter({ hasText: "Clear" });

test.describe("Jobs panel e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("shows the free kitten count in the header", async ({ page }) => {
    await addKittens(page, 3);
    await openVillageTab(page);

    await expect(freeKittensLabel(page)).toHaveText("Free kittens: 3 / 3");

    await page.evaluate(() => {
      game.village.assignJob({ name: "woodcutter" }, 1);
      game.render();
    });
    await expect(freeKittensLabel(page)).toHaveText("Free kittens: 2 / 3");
  });

  test("Clear asks for confirmation and empties every job", async ({
    page,
  }) => {
    await addKittens(page, 5);
    await openVillageTab(page);
    await page.evaluate(() => {
      game.village.getJob("farmer").unlocked = true;
      game.village.assignJob({ name: "woodcutter" }, 2);
      game.village.assignJob({ name: "farmer" }, 2);
    });

    expectConfirmDialog(page, "Are you sure?");
    await clearButton(page).click();

    await expect
      .poll(() => page.evaluate(() => game.village.getJob("woodcutter").value))
      .toBe(0);
    expect(await page.evaluate(() => game.village.getJob("farmer").value)).toBe(
      0,
    );
  });

  test("Clear skips the dialog when confirmations are disabled", async ({
    page,
  }) => {
    await addKittens(page, 5);
    await openVillageTab(page);
    await page.evaluate(() => {
      game.opts.noConfirm = true;
      game.village.assignJob({ name: "woodcutter" }, 2);
    });

    await clearButton(page).click();

    await expect
      .poll(() => page.evaluate(() => game.village.getJob("woodcutter").value))
      .toBe(0);
  });

  test("hidden in Iron Will while the settlement has no kittens", async ({
    page,
  }) => {
    await unlockVillageTab(page);
    await page.evaluate(() => {
      game.ironWill = true;
      game.render();
    });
    await page.locator("a.tab.Village").click();
    await expect(page.locator(".tabInner.Village")).toBeVisible();

    await expect(jobsPanel(page)).toBeHidden();
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
