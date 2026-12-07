// E2E: the "Pay the debt" button in the Pacts panel. It is the way out of a
// necrocorn deficit, and it is not a pact: it has no slot cost, no upkeep and
// no effects. It shows up only while a deficit is owed, charges the deficit
// (rounded up) in necrocorns, refuses the purchase when the store cannot cover
// it, and clears the debt when paid. The debt comes from running pacts: each
// pact level adds 0.5 necrocorn of debt up front.
const { test, expect } = require("../fixtures");
const { loadGame, tick, tooltipPriceLines } = require("../helpers");
const {
  pactButton,
  payDebtButton,
  pactDeficitText,
  resourceAmount,
  undoButton,
  openPactsPanel,
} = require("./helpers");

const CLEANSING = "Pact of Cleansing";
// Five levels (the slot budget a Ctrl-click batch buys) at 0.5 each.
const DEBT = 2.5;
const PRICE = "3";

// Buy the five pacts the slot budget allows: the batch is a Ctrl-click, which
// is how the button builds more than one level at a time.
async function runFivePacts(page) {
  await pactButton(page, CLEANSING).click({ modifiers: ["Control"] });
  await page.evaluate(tick);
}

test.describe("Pay the debt button", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
  });

  test("stays hidden while no deficit is owed", async ({ page }) => {
    await openPactsPanel(page, { pactsAvailable: 5, necrocornValue: 10 });

    await expect(payDebtButton(page)).toBeHidden();
  });

  test("appears with the debt as its price once pacts run up a deficit", async ({
    page,
  }) => {
    await openPactsPanel(page, { pactsAvailable: 5, necrocornValue: 10 });
    await runFivePacts(page);

    await expect(payDebtButton(page)).toBeVisible();
    await payDebtButton(page).hover();
    await expect
      .poll(() => tooltipPriceLines(page))
      .toEqual([{ name: "necrocorns", value: PRICE }]);
    await expect(pactDeficitText(page)).toHaveText(
      new RegExp(`^Necrocorn deficit: ${DEBT}\\.`),
    );
  });

  test("refuses to pay when the necrocorn store cannot cover the debt", async ({
    page,
  }) => {
    await openPactsPanel(page, { pactsAvailable: 5, necrocornValue: 0 });
    await runFivePacts(page);

    await expect(payDebtButton(page)).toBeVisible();
    await expect(payDebtButton(page)).toHaveClass(/disabled/);
    await payDebtButton(page).hover();
    await expect
      .poll(() => tooltipPriceLines(page))
      .toEqual([
        { name: "necrocorns", value: `0 / ${PRICE}`, valueClass: "noRes" },
      ]);
  });

  test("paying the debt spends the price, clears the debt and hides the button", async ({
    page,
  }) => {
    await openPactsPanel(page, { pactsAvailable: 5, necrocornValue: 10 });
    await runFivePacts(page);
    await expect(resourceAmount(page, "necrocorn")).toHaveText("10");

    await payDebtButton(page).click();
    await page.evaluate(tick);

    await expect(resourceAmount(page, "necrocorn")).toHaveText("7");
    await expect(pactDeficitText(page)).toBeEmpty();
    await expect(payDebtButton(page)).toBeHidden();
    // The pacts themselves are untouched by settling their debt.
    await expect(pactButton(page, CLEANSING)).toContainText("(5)");
  });

  test("paying the debt registers no undo entry", async ({ page }) => {
    await openPactsPanel(page, { pactsAvailable: 5, necrocornValue: 10 });
    await runFivePacts(page);

    await payDebtButton(page).click();
    await page.evaluate(tick);

    // The pending undo is still the pact purchase: a settled debt is gone, not
    // something the player can take back.
    await undoButton(page).hover();
    await expect(page.locator("#tooltip")).toHaveText(
      "Unmake 5x Pact of Cleansing.",
    );
  });
});
