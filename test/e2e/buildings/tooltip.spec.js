// E2E: the classic modern-button tooltip structure built by
// ButtonModernHelper.getTooltipHTML — description, price blocks with
// unrolled raw-resource components, the effect list and the flavor line.
// These pin the exact DOM the React port of the helper must reproduce.
const { test, expect } = require("@playwright/test");
const { setupBuildingsTest } = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

const tooltipInner = (page) => page.locator("#tooltip .tooltip-inner");

// A price block is a name span followed by a value span; the value carries
// noRes when the stash cannot pay, and raw component lines are marked rawRes
// with an nbsp indent inside the name.
async function expectPriceBlock(
  block,
  nameHtml,
  nameClass,
  valueText,
  valueClass,
) {
  const nameSpan = block.locator("span").nth(0);
  expect(await nameSpan.innerHTML()).toBe(nameHtml);
  await expect(nameSpan).toHaveClass(nameClass);
  const valueSpan = block.locator("span").nth(1);
  await expect(valueSpan).toHaveText(valueText);
  await expect(valueSpan).toHaveClass(valueClass);
}

test.describe("building button tooltip", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupBuildingsTest(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("hut: description, single price, effects and flavor", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const hut = game.bld.get("hut");
      hut.unlockable = true;
      hut.unlocked = true;
      game.resPool.get("wood").value = 2;
      gamePage.render();
      game.ui.render();
    });

    const hutButton = page
      .locator(".btn.nosel.modern")
      .filter({ hasText: /^Hut$/ })
      .first();
    await expect(hutButton).toBeVisible({ timeout: 15000 });
    await hutButton.hover();
    await expect(page.locator("#tooltip")).toBeVisible();

    const inner = tooltipInner(page);
    expect(await inner.locator(".desc").innerHTML()).toBe(
      "Build a hut (each has a space for 2 kittens). Kittens need catnip to eat, or they will die.<br>Every kitten consumes about 4 catnip/s",
    );

    const blocks = inner.locator(".price-block");
    await expect(blocks).toHaveCount(1);
    await expectPriceBlock(blocks.nth(0), "wood", "", "2 / 5", "noRes");

    await expect(inner.locator(".tooltip-divider")).toHaveCount(1);
    await expect(inner.locator(".tooltip-divider")).toHaveText("Effects:");
    await expect(inner.locator(".effectName")).toHaveCount(1);
    await expect(inner.locator(".effectName")).toHaveText("Kittens: 2");
    await expect(inner.locator(".flavor")).toHaveText("The Nation of Two");
  });

  test("mansion: affordable and unrolled craft prices in one list", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const mansion = game.bld.get("mansion");
      mansion.unlockable = true;
      mansion.unlocked = true;
      for (const craft of ["slab", "steel"]) {
        game.workshop.getCraft(craft).unlocked = true;
      }
      game.resPool.get("titanium").value = 30;
      gamePage.render();
      game.ui.render();
    });

    const mansionButton = page
      .locator(".btn.nosel.modern")
      .filter({ hasText: /^Mansion$/ })
      .first();
    await expect(mansionButton).toBeVisible({ timeout: 15000 });
    await mansionButton.hover();
    await expect(page.locator("#tooltip")).toBeVisible();

    const inner = tooltipInner(page);
    expect(await inner.locator(".desc").innerHTML()).toBe(
      "A spacy mansion (each has a space for 1 kitten)",
    );

    const blocks = inner.locator(".price-block");
    await expect(blocks).toHaveCount(6);

    // Affordable titanium: plain price, no stash ratio, no unroll (not
    // craftable).
    await expectPriceBlock(blocks.nth(0), "titanium", "", "25", "");

    // Unaffordable slab unrolls into its raw mineral component: the "+ "
    // prefix on the craft row, the 3-nbsp indent and rawRes on the raw line.
    await expectPriceBlock(blocks.nth(1), "+ slab", "", "0 / 185", "noRes");
    await expectPriceBlock(
      blocks.nth(2),
      "&nbsp;&nbsp;&nbsp;minerals",
      "rawRes",
      "0 / 46.25K",
      "noRes",
    );

    // Steel is craftable and unlocked too, so it unrolls into coal/iron.
    // Neither has storage on a fresh game, so no limit asterisks.
    await expectPriceBlock(blocks.nth(3), "+ steel", "", "0 / 75", "noRes");
    await expectPriceBlock(
      blocks.nth(4),
      "&nbsp;&nbsp;&nbsp;coal",
      "rawRes",
      "0 / 7500",
      "noRes",
    );
    await expectPriceBlock(
      blocks.nth(5),
      "&nbsp;&nbsp;&nbsp;iron",
      "rawRes",
      "0 / 7500",
      "noRes",
    );

    await expect(inner.locator(".effectName")).toHaveText("Kittens: 1");
    await expect(inner.locator(".flavor")).toHaveText(
      "The best shipping container available",
    );
  });
});
