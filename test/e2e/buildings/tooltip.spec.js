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
const { test, expect } = require("@playwright/test");
const { setupBuildingsTest } = require("./helpers");
const { expectNoRealErrors } = require("../helpers");

const tooltipInner = (page) => page.locator("#tooltip .tooltip-inner");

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

const hutWoodValue = (page) =>
  page
    .locator("#tooltip .price-block")
    .filter({ has: page.locator("span", { hasText: "wood" }) })
    .locator("span")
    .nth(1);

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

  async function openHutTooltip(page) {
    const hutButton = page
      .locator(".btn.nosel.modern")
      .filter({ hasText: /^Hut$/ })
      .first();
    await expect(hutButton).toBeVisible({ timeout: 15000 });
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
      gamePage.render();
      game.ui.render();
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
      gamePage.render();
      game.ui.render();
    });

    await openHutTooltip(page);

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
      // The raw-component limit asterisks depend on maxValue, which starts at
      // 0 on a fresh game and is only recomputed by the tick loop. Settle the
      // limits here so the asterisks below are deterministic, not a race with
      // the first in-flight tick.
      game.resPool.updateMaxValueAll();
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
    // On a fresh game both raw components' per-craft amounts (100 each) exceed
    // their settled storage caps (coal 60, iron 50), so the limit asterisk
    // pins on the required total.
    await expectPriceBlock(blocks.nth(3), "+ steel", "", "0 / 75", "noRes");
    await expectPriceBlock(
      blocks.nth(4),
      "&nbsp;&nbsp;&nbsp;coal",
      "rawRes",
      "0 / 7500*",
      "noRes",
    );
    await expectPriceBlock(
      blocks.nth(5),
      "&nbsp;&nbsp;&nbsp;iron",
      "rawRes",
      "0 / 7500*",
      "noRes",
    );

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
    await expect(hutWoodValue(page)).toHaveText(/2 \/ 5/);
    await expect(hutWoodValue(page)).not.toContainText("(");

    // Gather the shortfall (the paused game leaves the value in place) and
    // drive the same recompute the 5-tick tooltip refresh performs.
    await page.evaluate(() => {
      game.resPool.get("wood").value = 5;
    });
    await refreshRates(page);
    await expect(hutWoodValue(page)).toHaveText("5");
    await expect(hutWoodValue(page)).not.toHaveClass(/noRes/);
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
      gamePage.render();
    });
    // Cache refresh: exactly what a tick does before the UI update.
    await refreshRates(page);
    await openHutTooltip(page);

    // deficit 3 / (0.036 wood per tick * 5 ticks per second) = 16.67s.
    await expect(hutWoodValue(page)).toHaveText("2 / 5 (16s)");

    // A third woodcutter raises production to 0.054/tick:
    // deficit 3 / (0.054 * 5) = 11.11s.
    await page.evaluate(() => {
      game.village.sim.addKitten();
      game.village.assignJob({ name: "woodcutter" }, 1);
    });
    await refreshRates(page);
    await expect(hutWoodValue(page)).toHaveText("2 / 5 (11s)");
  });
});
