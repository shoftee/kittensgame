// E2E: the craft-button tooltip's unrolled raw-resource price lists (classic
// ButtonModernHelper.getTooltipHTML on CraftButton). Concrate exercises the
// single-level unroll; eludium exercises the deep recursion (alloy -> steel ->
// raw), including a child that is itself craftable and therefore both raw and
// prefixed. These pin the exact DOM the React port must reproduce.
const { test, expect } = require("@playwright/test");
const { setupWorkshopTest, openWorkshopTab } = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

const tooltipInner = (page) => page.locator("#tooltip .tooltip-inner");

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

async function hoverCraftButton(page, label) {
  const button = page
    .locator(".btn.nosel.modern")
    .filter({ hasText: new RegExp("^" + label + "$") })
    .first();
  await expect(button).toBeVisible({ timeout: 15000 });
  await button.hover();
  await expect(page.locator("#tooltip")).toBeVisible();
}

test.describe("craft button tooltip", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupWorkshopTest(page);
    await openWorkshopTab(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("concrate: unrolls slab and steel into their raw components", async ({
    page,
  }) => {
    await page.evaluate(() => {
      for (const craft of ["slab", "steel", "concrate"]) {
        game.workshop.getCraft(craft).unlocked = true;
      }
      gamePage.render();
    });

    await hoverCraftButton(page, "^Concrete$");

    const inner = tooltipInner(page);
    expect(await inner.locator(".desc").innerHTML()).toBe(
      "A block of reinforced concrete.",
    );

    const blocks = inner.locator(".price-block");
    await expect(blocks).toHaveCount(5);

    // The workshop's craft ratio (1.06) feeds the component rounding.
    await expectPriceBlock(blocks.nth(0), "+ slab", "", "0 / 2500", "noRes");
    await expectPriceBlock(
      blocks.nth(1),
      "&nbsp;&nbsp;&nbsp;minerals",
      "rawRes",
      "0 / 589.75K",
      "noRes",
    );
    await expectPriceBlock(blocks.nth(2), "+ steel", "", "0 / 25", "noRes");

    // Coal and iron have storage below the component base (100), so both raw
    // lines carry the limit asterisk.
    await expectPriceBlock(
      blocks.nth(3),
      "&nbsp;&nbsp;&nbsp;coal",
      "rawRes",
      "0 / 2400*",
      "noRes",
    );
    await expectPriceBlock(
      blocks.nth(4),
      "&nbsp;&nbsp;&nbsp;iron",
      "rawRes",
      "0 / 2400*",
      "noRes",
    );

    await expect(inner.locator(".tooltip-divider")).toHaveCount(0);
    await expect(inner.locator(".effectName")).toHaveCount(0);
    await expect(inner.locator(".flavor")).toHaveCount(0);
  });

  test("eludium: deep recursive unroll through alloy and steel", async ({
    page,
  }) => {
    await page.evaluate(() => {
      for (const craft of ["eludium", "alloy", "steel"]) {
        game.workshop.getCraft(craft).unlocked = true;
      }
      gamePage.render();
    });

    await hoverCraftButton(page, "^Eludium$");

    const inner = tooltipInner(page);
    expect(await inner.locator(".desc").innerHTML()).toBe(
      "Extremely rare and expensive alloy of unobtanium and titanium.",
    );

    const blocks = inner.locator(".price-block");
    await expect(blocks).toHaveCount(6);

    // Unobtainium is a raw top-level price whose demand exceeds the cap.
    await expectPriceBlock(
      blocks.nth(0),
      "unobtainium",
      "",
      "0 / 1000*",
      "noRes",
    );

    // Level 1: alloy unrolls into titanium (raw) and steel (craftable, so it
    // keeps the "+ " prefix while already being a raw component).
    await expectPriceBlock(blocks.nth(1), "+ alloy", "", "0 / 2500", "noRes");
    await expectPriceBlock(
      blocks.nth(2),
      "&nbsp;&nbsp;&nbsp;titanium",
      "rawRes",
      "0 / 23.59K*",
      "noRes",
    );
    await expectPriceBlock(
      blocks.nth(3),
      "&nbsp;&nbsp;&nbsp;+ steel",
      "rawRes",
      "0 / 176.93K",
      "noRes",
    );

    // Level 2: steel's coal/iron components, indented twice and marked raw.
    await expectPriceBlock(
      blocks.nth(4),
      "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;coal",
      "rawRes",
      "0 / 16.69M*",
      "noRes",
    );
    await expectPriceBlock(
      blocks.nth(5),
      "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;iron",
      "rawRes",
      "0 / 16.69M*",
      "noRes",
    );
  });
});
