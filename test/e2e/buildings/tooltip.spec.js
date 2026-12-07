// E2E: the classic modern-button tooltip structure built by
// ButtonModernHelper.getTooltipHTML — description, price blocks with
// unrolled raw-resource components, the effect list and the flavor line.
// These pin the exact DOM the React port of the helper must reproduce.
//
// The ETA tests pause the game so the tooltip is a stable view: no tick
// advances, and wood's per-tick rate is itself a cache (res.perTickCached)
// normally refreshed by the tick loop, so each internal poke runs
// game.updateCaches() + game.updateResources() first — the recompute chain a
// tick performs, without ticking — and then re-invokes the tooltip refresh
// hook the paused game's ui.update() also drives.
const { test, expect } = require("../fixtures");
const { setupBuildingsTest } = require("./helpers");
const { tooltipInner, tooltipPriceLines } = require("../helpers");

// Recompute the production caches exactly as one game tick would, without
// advancing the clock. Assigning jobs mutates the production map, but the
// per-tick rate the ETA math reads is cached until this runs. The tooltip
// refresh hook only exists while a tooltip is shown, so it is optional here.
function refreshRates(page) {
  return page.evaluate(() => {
    game.updateCaches();
    game.updateResources();
    if (typeof game.ui.tooltipUpdateFunc === "function") {
      game.ui.tooltipUpdateFunc();
    }
  });
}

test.describe("building button tooltip", () => {
  test.beforeEach(async ({ page }) => {
    await setupBuildingsTest(page);
  });

  async function openHutTooltip(page) {
    const hutButton = page
      .locator(".btn.nosel.modern")
      .filter({ hasText: /^Hut$/ })
      .first();
    await expect(hutButton).toBeVisible();
    await hutButton.hover();
    await expect(page.locator("#tooltip")).toBeVisible();
  }

  async function pausedHutSetup(page) {
    await page.evaluate(() => {
      const hut = game.bld.get("hut");
      hut.unlockable = true;
      hut.unlocked = true;
      game.resPool.get("wood").value = 2;
      game.opts.paused = true;
      game.isPaused = true;
      game.render();
    });
  }

  test("hut: description, single price, effects and flavor", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const hut = game.bld.get("hut");
      hut.unlockable = true;
      hut.unlocked = true;
      game.resPool.get("wood").value = 2;
      game.render();
    });

    await openHutTooltip(page);

    const inner = tooltipInner(page);
    expect(await inner.locator(".desc").innerHTML()).toBe(
      "Build a hut (each has a space for 2 kittens). Kittens need catnip to eat, or they will die.<br>Every kitten consumes about 4 catnip/s",
    );

    await expect
      .poll(() => tooltipPriceLines(page))
      .toEqual([{ name: "wood", value: "2 / 5", valueClass: "noRes" }]);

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
      game.resPool.updateMaxValueAll();
      game.render();
    });

    const mansionButton = page
      .locator(".btn.nosel.modern")
      .filter({ hasText: /^Mansion$/ })
      .first();
    await expect(mansionButton).toBeVisible();
    await mansionButton.hover();
    await expect(page.locator("#tooltip")).toBeVisible();

    const inner = tooltipInner(page);
    expect(await inner.locator(".desc").innerHTML()).toBe(
      "A spacy mansion (each has a space for 1 kitten)",
    );

    await expect
      .poll(() => tooltipPriceLines(page))
      .toEqual([
        // Affordable titanium: plain price, no stash ratio, no unroll (not
        // craftable).
        { name: "titanium", value: "25" },

        // Unaffordable slab unrolls into its raw mineral component: the "+ "
        // prefix on the craft row, the 3-nbsp indent and rawRes on the raw line.
        { name: "+ slab", value: "0 / 185", valueClass: "noRes" },
        {
          name: "&nbsp;&nbsp;&nbsp;minerals",
          value: "0 / 46.25K",
          nameClass: "rawRes",
          valueClass: "noRes",
        },

        // Steel is craftable and unlocked too, so it unrolls into coal/iron.
        // On a fresh game both raw components' per-craft amounts (100 each)
        // exceed their settled storage caps (coal 60, iron 50), so the limit
        // asterisk pins on the required total.
        { name: "+ steel", value: "0 / 75", valueClass: "noRes" },
        {
          name: "&nbsp;&nbsp;&nbsp;coal",
          value: "0 / 7500*",
          nameClass: "rawRes",
          valueClass: "noRes",
        },
        {
          name: "&nbsp;&nbsp;&nbsp;iron",
          value: "0 / 7500*",
          nameClass: "rawRes",
          valueClass: "noRes",
        },
      ]);

    await expect(inner.locator(".effectName")).toHaveText("Kittens: 1");
    await expect(inner.locator(".flavor")).toHaveText(
      "The best shipping container available",
    );
  });

  test("a price line with no production shows no ETA and recovers when affordable", async ({
    page,
  }) => {
    test.setTimeout(60000);
    await pausedHutSetup(page);
    await openHutTooltip(page);

    // 2 of 5 wood, no production: deficit line without an ETA.
    await expect
      .poll(() => tooltipPriceLines(page))
      .toEqual([{ name: "wood", value: "2 / 5", valueClass: "noRes" }]);

    // Gather the shortfall (the paused game leaves the value in place) and
    // drive the same recompute the 5-tick tooltip refresh performs.
    await page.evaluate(() => {
      game.resPool.get("wood").value = 5;
    });
    await refreshRates(page);
    await expect
      .poll(() => tooltipPriceLines(page))
      .toEqual([{ name: "wood", value: "5" }]);
  });

  test("a price line's ETA freezes with the paused game and recomputes on production changes", async ({
    page,
  }) => {
    test.setTimeout(60000);
    await pausedHutSetup(page);
    await page.evaluate(() => {
      game.village.sim.addKitten();
      game.village.sim.addKitten();
      game.village.assignJob({ name: "woodcutter" }, 2);
      game.render();
    });
    // Cache refresh: exactly what a tick does before the UI update.
    await refreshRates(page);
    await openHutTooltip(page);

    // deficit 3 / (0.036 wood per tick * 5 ticks per second) = 16.67s.
    await expect
      .poll(() => tooltipPriceLines(page))
      .toEqual([{ name: "wood", value: "2 / 5 (16s)", valueClass: "noRes" }]);

    // A third woodcutter raises production to 0.054/tick:
    // deficit 3 / (0.054 * 5) = 11.11s.
    await page.evaluate(() => {
      game.village.sim.addKitten();
      game.village.assignJob({ name: "woodcutter" }, 1);
    });
    await refreshRates(page);
    await expect
      .poll(() => tooltipPriceLines(page))
      .toEqual([{ name: "wood", value: "2 / 5 (11s)", valueClass: "noRes" }]);
  });
});
