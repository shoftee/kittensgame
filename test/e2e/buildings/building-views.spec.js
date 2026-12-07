// E2E: the building button views in real tabs. BuildingStackableBtn is the
// view behind stackable building buttons (Bonfire tab); BuildingResearchBtn
// is the view behind policy buttons (Library tab). Both were converted to ES
// classes; these specs exercise the click flows end-to-end.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

async function setupBonfire(page) {
  await page.evaluate(() => {
    // Wood for huts; the Village tab gate needs a kitten signal:
    game.resPool.get("wood").value = 500;
    game.resPool.get("kittens").unlocked = true;
    game.render();
    game.ui.render();
  });
}

const hutButton = (page) =>
  page.locator(".bldGroupContainer .btn").filter({ hasText: /^Hut/ }).first();

test.describe("Building button views e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("stackable button click builds a hut and re-renders the page", async ({
    page,
  }) => {
    await setupBonfire(page);

    await expect(hutButton(page)).toBeVisible();

    await hutButton(page).click();

    // The click went through the controller (price paid) and the view's
    // onClick re-rendered the page with the new count:
    expect(await page.evaluate(() => game.bld.get("hut").val)).toBe(1);
    const [woodAfter, hutPrice] = await page.evaluate(() => [
      game.resPool.get("wood").value,
      game.bld.get("hut").prices.find((p) => p.name === "wood").val,
    ]);
    expect(woodAfter).toBe(500 - hutPrice);
  });

  test("policy button click researches the policy", async ({ page }) => {
    await page.evaluate(() => {
      game.resPool.get("culture").value = 10000;
      game.resPool.get("kittens").unlocked = true;
      game.ironWill = false;
      // Skip the policy purchase confirmation dialog:
      game.opts.noConfirm = true;
      // Policies are only unlocked once their tech's unlock signal fires;
      // flip Liberty the way the tech unlock would:
      game.science.getPolicy("liberty").unlocked = true;
      game.unlock({ tabs: ["science"] });
      game.render();
      game.ui.render();
    });

    await page.locator("a.tab.Science").click();
    await expect(page.locator(".tabInner.Science")).toBeVisible();

    const libertyButton = page
      .locator(".tabInner.Science .btn")
      .filter({ hasText: "Liberty" })
      .first();
    await expect(libertyButton).toBeVisible();

    await libertyButton.click();

    const researched = await page.evaluate(
      () => game.science.getPolicy("liberty").researched,
    );
    expect(researched).toBe(true);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
