// E2E: the Unwrap present box button in the Village tab's Management panel.
// It appears only when an elder box is held outside the Eldermass season;
// clicking asks for confirmation, then redeems the gift.
const { test, expect } = require("../fixtures");
const { loadGame, expectConfirmDialog, resAmount } = require("../helpers");
const { addKittens, openVillageTab } = require("./helpers");

const UNWRAP_BTN = "Unwrap present box";
const UNWRAP_CONFIRM =
  "Are you sure that you want to unwrap your present box right now? Maybe you can have a better gift by waiting a bit!";

const unwrapButton = (page) =>
  page.locator(".tabInner.Village .btn.modern").filter({ hasText: UNWRAP_BTN });

// The Eldermass gate depends on the real-world date; pin it so the spec is
// deterministic year-round.
async function pinEldermass(page, isEldermass) {
  await page.evaluate((pinned) => {
    game.isEldermass = () => pinned;
  }, isEldermass);
}

test.describe("Present box e2e", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
    await pinEldermass(page, false);
  });

  test("hidden without an elder box", async ({ page }) => {
    await addKittens(page, 5);
    await openVillageTab(page);

    await expect(unwrapButton(page)).toBeHidden();
  });

  test("hidden during Eldermass even with an elder box", async ({ page }) => {
    await pinEldermass(page, true);
    await page.evaluate(() => {
      game.resPool.get("elderBox").value = 1;
    });
    await addKittens(page, 5);
    await openVillageTab(page);

    await expect(unwrapButton(page)).toBeHidden();
  });

  test("revealed with an elder box", async ({ page }) => {
    await page.evaluate(() => {
      game.resPool.get("elderBox").value = 1;
    });
    await addKittens(page, 5);
    await openVillageTab(page);

    await expect(unwrapButton(page)).toBeVisible();
  });

  test("unwrapping after confirmation redeems the gift", async ({ page }) => {
    await page.evaluate(() => {
      game.resPool.get("elderBox").value = 1;
      game.resPool.get("elderBox").unlocked = true;
      game.resPool.get("wrappingPaper").unlocked = true;
    });
    await addKittens(page, 5);
    await openVillageTab(page);

    expectConfirmDialog(page, UNWRAP_CONFIRM);
    await unwrapButton(page).click();

    await expect(page.locator(".res-row.resource_elderBox")).toBeHidden();
    await expect(resAmount(page, "wrappingPaper")).toHaveText("1");
  });
});
