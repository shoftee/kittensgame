// E2E: the workshop craft-button tooltip's unrolled raw-resource price lists.
const { test, expect } = require("../fixtures");
const { setupWorkshopTest, openWorkshopTab } = require("./helpers");
const { tooltipInner, tooltipPriceLines } = require("../helpers");

async function hoverCraftButton(page, label) {
  const button = page
    .locator(".btn.nosel.modern")
    .filter({ hasText: new RegExp("^" + label + "$") })
    .first();
  await expect(button).toBeVisible();
  await button.hover();
  await expect(page.locator("#tooltip")).toBeVisible();
}

test.describe("craft button tooltip", () => {
  test.beforeEach(async ({ page }) => {
    await setupWorkshopTest(page);
    await openWorkshopTab(page);
  });

  test("concrete: unrolls slab and steel into their raw components", async ({
    page,
  }) => {
    await page.evaluate(() => {
      for (const craft of ["slab", "steel", "concrate"]) {
        game.workshop.getCraft(craft).unlocked = true;
      }
      game.render();
    });

    await hoverCraftButton(page, "Concrete");

    const inner = tooltipInner(page);
    expect(await inner.locator(".desc").innerHTML()).toBe(
      "A block of reinforced concrete.",
    );

    await expect
      .poll(() => tooltipPriceLines(page))
      .toEqual([
        // The workshop's craft ratio (1.06) feeds the component rounding.
        { name: "+ slab", value: "0 / 2500", valueClass: "noRes" },
        {
          name: "&nbsp;&nbsp;&nbsp;minerals",
          value: "0 / 589.75K",
          nameClass: "rawRes",
          valueClass: "noRes",
        },
        { name: "+ steel", value: "0 / 25", valueClass: "noRes" },

        // Coal and iron have storage below the component base (100), so both
        // raw lines carry the limit asterisk.
        {
          name: "&nbsp;&nbsp;&nbsp;coal",
          value: "0 / 2400*",
          nameClass: "rawRes",
          valueClass: "noRes",
        },
        {
          name: "&nbsp;&nbsp;&nbsp;iron",
          value: "0 / 2400*",
          nameClass: "rawRes",
          valueClass: "noRes",
        },
      ]);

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
      game.render();
    });

    await hoverCraftButton(page, "Eludium");

    const inner = tooltipInner(page);
    expect(await inner.locator(".desc").innerHTML()).toBe(
      "Extremely rare and expensive alloy of unobtanium and titanium.",
    );

    await expect
      .poll(() => tooltipPriceLines(page))
      .toEqual([
        // Unobtainium is a raw top-level price whose demand exceeds the cap.
        { name: "unobtainium", value: "0 / 1000*", valueClass: "noRes" },

        // Level 1: alloy unrolls into titanium (raw) and steel (craftable, so
        // it keeps the "+ " prefix while already being a raw component).
        { name: "+ alloy", value: "0 / 2500", valueClass: "noRes" },
        {
          name: "&nbsp;&nbsp;&nbsp;titanium",
          value: "0 / 23.59K*",
          nameClass: "rawRes",
          valueClass: "noRes",
        },
        {
          name: "&nbsp;&nbsp;&nbsp;+ steel",
          value: "0 / 176.93K",
          nameClass: "rawRes",
          valueClass: "noRes",
        },

        // Level 2: steel's coal/iron components, indented twice and marked raw.
        {
          name: "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;coal",
          value: "0 / 16.69M*",
          nameClass: "rawRes",
          valueClass: "noRes",
        },
        {
          name: "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;iron",
          value: "0 / 16.69M*",
          nameClass: "rawRes",
          valueClass: "noRes",
        },
      ]);
  });
});
