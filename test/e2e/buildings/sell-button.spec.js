// E2E: the sell link on stackable building buttons (Bonfire tab). The link
// is a renderLink on the building button (core.js renderLinks, title from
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

  test("sell link tooltip states the refund percentage and marks non-refundable costs", async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();

    await hutButton(page).click();
    await hutButton(page).click();
    await hutSellLink(page).hover();
    await expect(page.locator("#tooltip")).toBeVisible();
    // The default refundPercentage is 0.5:
    await expect(page.locator("#tooltip")).toHaveText(
      "Sell to recover 50% of its cost.",
    );

    // Calciner costs oil, which is isNotRefundable -> warning line.
    await page.evaluate(() => {
      const calciner = game.bld.get("calciner");
      calciner.unlockable = true;
      calciner.unlocked = true;
      calciner.val = 1;
      calciner.on = 1;
      for (const name of ["oil", "titanium", "steel", "blueprint"]) {
        game.resPool.get(name).unlocked = true;
      }
      game.render();
    });
    const calcinerSellLink = page
      .locator(".bldGroupContainer .btn")
      .filter({ hasText: /^Calciner/ })
      .first()
      .locator("a")
      .filter({ hasText: "sell" });
    await calcinerSellLink.hover();
    const inner = page.locator("#tooltip .tooltip-inner");
    // ".desc" alone would strict-match both the refund line and the
    // smaller non-refundable note below it.
    await expect(inner.locator(".desc:not(.small)")).toHaveText(
      "Sell to recover 50% of its cost.",
    );
    await expect(inner.locator(".desc.small")).toHaveText(
      "(oil cannot be refunded)",
    );
  });

  test("ctrl-click sells the configured batch size", async ({ page }) => {
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();

    await page.evaluate(() => {
      game.bld.get("hut").val = 5;
      game.bld.get("hut").on = 5;
      game.opts.batchSize = 3;
      game.render();
    });

    await expect(hutSellLink(page)).toBeVisible();
    await hutSellLink(page).click({ modifiers: ["Control"] });

    const result = await page.evaluate(() => ({
      val: game.bld.get("hut").val,
      undoEvent: game.undoChange.events[0].description,
    }));
    expect(result).toEqual({
      val: 2,
      undoEvent: "Undo selling 3x Hut.",
    });
  });

  test("shift-click sells every hut the player owns", async ({ page }) => {
    await page.evaluate(() => {
      game.opts.noConfirm = true;
      game.render();
    });
    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();

    await page.evaluate(() => {
      game.bld.get("hut").val = 5;
      game.bld.get("hut").on = 5;
      game.render();
    });

    await expect(hutSellLink(page)).toBeVisible();
    await hutSellLink(page).click({ modifiers: ["Shift"] });

    const result = await page.evaluate(() => ({
      val: game.bld.get("hut").val,
      undoEvent: game.undoChange.events[0].description,
    }));
    expect(result).toEqual({
      val: 0,
      undoEvent: "Undo selling 5x Hut.",
    });
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
