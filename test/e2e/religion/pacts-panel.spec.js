// E2E: the Pacts panel on the Religion tab. One stackable button per pact,
// the debt-payment button, and the panel-text spans. Visibility requires the
// MAUSOLEUM_PACTS feature flag, a built blackPyramid, and the mausoleum TU
// (tier 23) or the Radical Xenophobia policy; the panel goes away again while
// Fractured is researched.
const { test, expect } = require("../fixtures");
const { loadGame, tick, tooltipPriceLines } = require("../helpers");
const {
  PACT_LABELS,
  PAY_THE_DEBT,
  FRACTURED,
  pactsPanel,
  pactButton,
  payDebtButton,
  pactSumText,
  pactDeficitText,
  resourceAmount,
  undoButton,
  standUpPacts,
  openPactsPanel,
} = require("./helpers");

test.describe("Pacts panel e2e", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
  });

  test("hidden on a fresh game (no black pyramid, no mausoleum)", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.unlock({ tabs: ["religion"] });
      game.render();
    });
    await page.locator("a.tab.Religion").click();

    await expect(pactsPanel(page)).toBeHidden();
  });

  test("hidden while the black pyramid stands without the mausoleum", async ({
    page,
  }) => {
    await standUpPacts(page, { mausoleum: false, unlockPacts: false });

    await page.locator("a.tab.Religion").click();

    await expect(pactsPanel(page)).toBeHidden();
  });

  test("hidden while the Fractured pact is researched", async ({ page }) => {
    await openPactsPanel(page);
    await page.evaluate(() => {
      game.religion.getPact("fractured").researched = true;
      game.render();
    });

    await expect(pactsPanel(page)).toBeHidden();
  });

  test("revealed once the black pyramid and mausoleum are in place, with a pact button", async ({
    page,
  }) => {
    await openPactsPanel(page);

    await expect(pactsPanel(page)).toBeVisible();
    await expect(pactSumText(page)).not.toBeEmpty();
    await expect(pactButton(page, "Pact of Cleansing")).toBeVisible();
  });

  test("renders one button per pact, plus the debt payment and Fractured", async ({
    page,
  }) => {
    await openPactsPanel(page);

    const rendered = await pactsPanel(page)
      .locator(".btn.modern")
      .allTextContents();

    expect(rendered).toEqual([...PACT_LABELS, PAY_THE_DEBT, FRACTURED]);
    // Fractured is only reachable through fracturing, and the debt payment
    // only while a deficit is owed: both render hidden for now.
    await expect(pactButton(page, FRACTURED)).toBeHidden();
    await expect(payDebtButton(page)).toBeHidden();
  });

  test("every pact costs 100 relics", async ({ page }) => {
    await openPactsPanel(page);

    for (const label of PACT_LABELS) {
      await pactButton(page, label).hover();
      await expect
        .poll(() => tooltipPriceLines(page))
        .toEqual([{ name: "relic", value: "100" }]);
    }
  });

  test("buying a pact spends 100 relics and runs up a necrocorn deficit", async ({
    page,
  }) => {
    await openPactsPanel(page);
    await expect(resourceAmount(page, "relic")).toHaveText("1000");

    await pactButton(page, "Pact of Cleansing").click();
    await page.evaluate(tick);

    await expect(resourceAmount(page, "relic")).toHaveText("900");
    await expect(pactButton(page, "Pact of Cleansing")).toContainText("(1)");
    // Each pact level adds 0.5 necrocorn of debt up front.
    await expect(pactDeficitText(page)).toHaveText(
      /^Necrocorn deficit: 0\.5\./,
    );
    await expect(payDebtButton(page)).toBeVisible();
  });

  test("the mausoleum's single pact slot disables every pact once spent", async ({
    page,
  }) => {
    await openPactsPanel(page);
    await pactButton(page, "Pact of Cleansing").click();
    await page.evaluate(tick);

    for (const label of PACT_LABELS) {
      await expect(pactButton(page, label)).toHaveClass(/disabled/);
    }
  });

  test("unmaking a pact refunds it and clears the debt it ran up", async ({
    page,
  }) => {
    await openPactsPanel(page);
    await pactButton(page, "Pact of Cleansing").click();
    await page.evaluate(tick);
    await undoButton(page).hover();
    await expect(page.locator("#tooltip")).toHaveText(
      "Unmake 1x Pact of Cleansing.",
    );

    await undoButton(page).click();
    await page.evaluate(tick);

    await expect(resourceAmount(page, "relic")).toHaveText("1000");
    await expect(pactButton(page, "Pact of Cleansing")).not.toContainText(
      "(1)",
    );
    await expect(pactDeficitText(page)).toBeEmpty();
    await expect(payDebtButton(page)).toBeHidden();
    await expect(undoButton(page)).toBeHidden();
  });
});
