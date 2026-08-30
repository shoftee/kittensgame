// E2E: the left-column pinned trades (WPins) — one test per feature.
// WPins renders a Trade collapsible panel whose pin-links appear when a race
// is pinned. Tests pin/unpin a race via the game API first.
const { test, expect } = require("@playwright/test");
const { waitForGamePage } = require("../helpers");

const tradeCollapse = (page) =>
  page.locator(".left .link.collapse[title='Trade']").first();

const tradePin = (page, title) =>
  page
    .locator("#leftColumnViewport .pin-link", { hasText: "Trade " + title })
    .locator("a");

const loadoutPin = (page, title) =>
  page
    .locator("#leftColumnViewport .pin-link", { hasText: title })
    .locator("a");

// Read the pool values of a race's buy/sell resources.
const readTradeRes = (page, buy, sell) =>
  page.evaluate(
    ([b, s]) => ({
      buy: game.resPool.get(b).value,
      sell: game.resPool.get(s).value,
    }),
    [buy, sell],
  );

// Pin the first tradeable race (or unpin all) and return its title.
async function setPinnedRace(page, raceIdx, pinned) {
  const title = await page.evaluate(
    ([idx, p]) => {
      const races = game.diplomacy.races;
      if (!races) {
        return null;
      }
      const candidates = races.filter(
        (r) => r.buys && r.sells && r.buys.length && r.sells.length,
      );
      const race = candidates[Math.min(idx, candidates.length - 1)];
      if (!race) {
        return null;
      }
      race.pinned = p;
      gamePage.render();
      return race.title;
    },
    [raceIdx, pinned],
  );
  return title;
}

// Create a named, pinned loadout through the village's own controller.
async function setPinnedLoadout(page, title) {
  await page.evaluate((t) => {
    const ctrl = game.village.loadoutController;
    const loadout = new com.nuclearunicorn.game.village.Loadout(game);
    loadout.title = t;
    loadout.pinned = true;
    ctrl.loadouts.push(loadout);
    gamePage.render();
  }, title);
}

test.describe("pinned races", () => {
  test("pinned race renders a trade pin-link", async ({ page }) => {
    await page.goto("/");
    await waitForGamePage(page);

    const title = await setPinnedRace(page, 0, true);
    expect(title).not.toBeNull();

    const pin = tradePin(page, title);
    await expect(pin).toBeVisible({ timeout: 15000 });

    // Lizards buy minerals and sell wood; the row must be their buy icon,
    // then the arrow, then their sell icon.
    const row = await pin.locator(".trade-icons").evaluate((el) =>
      Array.from(el.children).map((c) => ({
        cls: c.className.split(" ")[0],
        mask: c.style ? c.style.mask : undefined,
      })),
    );
    expect(row).toEqual([
      {
        cls: "svg-icon",
        mask: expect.stringContaining("res/img/resources/minerals.svg"),
      },
      { cls: "trade-arrow", mask: "" },
      {
        cls: "svg-icon",
        mask: expect.stringContaining("res/img/resources/wood.svg"),
      },
    ]);
  });

  test("no pinned races renders no trade pin-links", async ({ page }) => {
    await page.goto("/");
    await waitForGamePage(page);
    await setPinnedRace(page, 0, false);

    await expect(
      page.locator("#leftColumnViewport .pin-link", { hasText: "Trade " }),
    ).toHaveCount(0);
  });

  test("collapse toggle hides the trade pins", async ({ page }) => {
    await page.goto("/");
    await waitForGamePage(page);
    const title = await setPinnedRace(page, 0, true);

    const collapse = tradeCollapse(page);
    await expect(collapse.locator(".svg-icon.down")).toHaveCount(1);

    await collapse.click();
    await expect(collapse).toHaveText(">(Trade)");
    await expect(tradePin(page, title)).toHaveCount(0);
  });

  test("clicking a pinned race trades: pays costs and gains sell resources", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForGamePage(page);

    // Fund the trade costs and capture the buy/sell pools before the trade.
    // Caps are raised naturally (barns) first: game ticks clamp values to cap.
    const before = await page.evaluate(() => {
      const races = game.diplomacy.races.filter(
        (r) => r.buys && r.sells && r.buys.length && r.sells.length,
      );
      const race = races[0];
      game.bld.get("barn").val += 50;
      game.bld.get("warehouse").val += 50;
      game.calculateAllEffects();
      game.resPool.updateMaxValueAll();
      for (const name of ["minerals", "wood", "gold", "manpower"]) {
        game.resPool.get(name).unlocked = true;
      }
      game.resPool.addResEvent("minerals", 1e6);
      game.resPool.addResEvent("gold", 1e6);
      game.resPool.addResEvent("manpower", 1e6);
      race.pinned = true;
      gamePage.render();
      return {
        title: race.title,
        buy: race.buys[0].name,
        sell: race.sells[0].name,
        buyValue: game.resPool.get(race.buys[0].name).value,
        sellValue: game.resPool.get(race.sells[0].name).value,
      };
    });

    await tradePin(page, before.title).click();

    const after = await readTradeRes(page, before.buy, before.sell);
    // tradeAll pays the buy cost and yields at least one sell resource.
    expect(after.buy).toBeLessThan(before.buyValue);
    expect(after.sell).toBeGreaterThan(before.sellValue);
  });
});

test.describe("pinned races and loadouts together", () => {
  test("mixed pins render in one panel without interacting", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForGamePage(page);
    const raceTitle = await setPinnedRace(page, 0, true);
    expect(raceTitle).not.toBeNull();
    await setPinnedLoadout(page, "Mixed Loadout");

    await expect(tradePin(page, raceTitle)).toBeVisible({ timeout: 15000 });
    await expect(loadoutPin(page, "Set loadout Mixed Loadout")).toBeVisible();

    // Both pins live inside the single Trade collapsible panel.
    const panel = page.locator("#leftColumnViewport", {
      has: tradeCollapse(page),
    });
    await expect(
      panel.locator(".pin-link", { hasText: "Trade " + raceTitle }),
    ).toHaveCount(1);
    await expect(
      panel.locator(".pin-link", { hasText: "Set loadout Mixed Loadout" }),
    ).toHaveCount(1);
  });
});

test.describe("pinned loadouts", () => {
  test("pinned loadout renders a loadout pin-link", async ({ page }) => {
    await page.goto("/");
    await waitForGamePage(page);
    await setPinnedLoadout(page, "Test Loadout");

    // left.loadout.do renders as "Set loadout <title>".
    await expect(loadoutPin(page, "Set loadout Test Loadout")).toBeVisible({
      timeout: 15000,
    });
  });

  test("clicking a pinned loadout applies it: clears leader and jobs", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForGamePage(page);

    // Give the village a leader and a job assignment to observe being cleared.
    await page.evaluate(() => {
      game.village.sim.addKitten();
      const kitten = game.village.sim.kittens[0];
      game.village.sim.assignJob("farmer", 1);
      game.village.makeLeader(kitten);
    });
    await setPinnedLoadout(page, "Empty Setup");

    await loadoutPin(page, "Set loadout Empty Setup").click();

    const state = await page.evaluate(() => ({
      leaderGone: game.village.leader === null,
      farmers: game.village.getJob("farmer").value,
    }));
    expect(state.leaderGone).toBe(true);
    expect(state.farmers).toBe(0);
  });
});
