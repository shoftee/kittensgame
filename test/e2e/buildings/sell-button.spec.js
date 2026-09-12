// E2E: the sell link on stackable building buttons (Bonfire tab). The link
// is a ButtonModern renderLink (core.js renderLinks, title from
// btn.sell.minor) that calls controller.sell -> sellInternal: decrements
// metadata.val, refunds prices at model.refundPercentage, re-renders.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const hutButton = (page) =>
  page.locator(".bldGroupContainer .btn").filter({ hasText: /^Hut/ }).first();
const hutSellLink = (page) =>
  hutButton(page).locator("a").filter({ hasText: "sell" });

test.describe("Building sell button e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
    await page.evaluate(() => {
      // Two huts cost 5 + 12.5 wood; the base wood cap is 200, plenty of
      // headroom for the sell refund.
      game.resPool.get("wood").value = 30;
      game.resPool.get("kittens").unlocked = true;
      game.render();
      game.ui.render();
    });
  });

  test("sell link is hidden while no huts are built", async ({ page }) => {
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();

    await expect(hutButton(page)).toBeVisible();
    // showSellLink requires metadata.val, which is 0 before the first build:
    await expect(hutSellLink(page)).toBeHidden();
  });

  test("sell link is hidden game-wide by the hide-sell option", async ({
    page,
  }) => {
    // js/settings.js checkbox "hideSell": hasSellLink (buildings.js:3905)
    // reads opts.hideSell, so every building loses its sell link.
    await page.evaluate(() => {
      game.opts.hideSell = true;
      game.render();
      game.ui.render();
    });
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();

    await hutButton(page).click();

    await expect(hutSellLink(page)).toBeHidden();
  });

  test("sell link click sells one hut and refunds half its price", async ({
    page,
  }) => {
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();

    // Buy 2 huts by clicking the button, paying the real price each time:
    await hutButton(page).click();
    await hutButton(page).click();

    await expect(hutSellLink(page)).toBeVisible();

    const woodBefore = await page.evaluate(
      () => game.resPool.get("wood").value,
    );

    await hutSellLink(page).click();

    const [hutVal, woodAfter, priceAtOne] = await page.evaluate(() => [
      game.bld.get("hut").val,
      game.resPool.get("wood").value,
      game.bld.getPrices("hut").find((p) => p.name === "wood").val,
    ]);
    // One sell click = one hut down (decrementValue), refund of the price at
    // the decremented val (2 huts -> val 1) at the default 50%
    // refundPercentage. getPrices after the sell reads the post-decrement
    // price, which is what the refund used:
    expect(hutVal).toBe(1);
    expect(woodAfter).toBe(woodBefore + priceAtOne * 0.5);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
