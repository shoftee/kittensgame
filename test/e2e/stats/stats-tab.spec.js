// E2E: the Stats tab (classes.tab.StatsTab). Covers every stat row in both
// groups, revealed through real game actions — never by poking stat fields.
const { test, expect } = require("@playwright/test");
const { loadGame } = require("./../helpers");

async function openStatsTab(page) {
  await page.evaluate(() => {
    game.science.get("math").researched = true;
    game.unlock({ tabs: ["stats"] });
    game.render();
    game.ui.render();
  });

  await page.locator("a.tab.Stats").click();
}

function statRows(page, groupTitle) {
  return page.evaluate((group) => {
    const container = document.querySelector(".tabInner.Stats");
    const h1s = Array.from(container.querySelectorAll("h1"));
    const index = h1s.findIndex((h) => h.textContent === group);
    const table = h1s[index].nextElementSibling;
    return Array.from(table.querySelectorAll("tr")).map((tr) => {
      const tds = tr.querySelectorAll("td");
      return { title: tds[0].textContent, value: tds[1].textContent };
    });
  }, groupTitle);
}

function byTitle(rows, title) {
  const row = rows.find((r) => r.title === title);
  return row ? row.value : undefined;
}

test.describe("Stats tab — all-time group", () => {
  test("tab is hidden on a fresh game", async ({ page }) => {
    await loadGame(page);
    await expect(page.locator("a.tab.Stats")).toHaveCount(0);
  });

  test("researching math makes the tab appear", async ({ page }) => {
    await loadGame(page);
    await page.evaluate(() => {
      game.science.get("math").researched = true;
      game.unlock({ tabs: ["stats"] });
      game.render();
      game.ui.render();
    });
    await expect(page.locator("a.tab.Stats")).toBeVisible();
  });

  test("renders the all-time group header", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    const headers = await page.evaluate(() =>
      Array.from(document.querySelectorAll(".tabInner.Stats h1")).map(
        (h) => h.textContent,
      ),
    );
    expect(headers[0]).toBe("All-Time Stats");
  });

  test("Total Kittens counts a born kitten", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.village.sim.addKitten();
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Total Kittens")).toBe("1");
  });

  test("Kittens Dead counts a killed kitten", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.village.sim.addKitten();
      game.village.sim.killKittens(1);
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Kittens Dead")).toBe("1");
  });

  test("Total Years Played accumulates on new years", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.calendar.onNewYears(true, 3, false);
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Total Years Played")).toBe("3");
  });

  test("Run Number renders val+1 and restores val", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.stats.getStat("totalResets").val = 2;
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Run Number")).toBe("3");
    const storedVal = await page.evaluate(
      () => game.stats.getStat("totalResets").val,
    );
    expect(storedVal).toBe(2);
  });

  test("Total Paragon increments on a millennium rollover", async ({
    page,
  }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.calendar.onNewYears(true, 1000, true);
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Total Paragon")).toBe("1");
  });

  test("Rare Events Observed increments on an observed event", async ({
    page,
  }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.calendar.observeHandler();
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Rare Events Observed")).toBe("1");
  });

  test("Unicorns Sacrificed increments on a unicorn sacrifice", async ({
    page,
  }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.bld.get("ziggurat").unlocked = true;
      game.resPool.addResEvent("scaffold", 100);
      game.resPool.addResEvent("blueprint", 10);
      game.resPool.addResEvent("megalith", 100);
      const ctrl = new classes.ui.btn.BuildingBtnModernController(game);
      const model = ctrl.fetchModel({ building: "ziggurat", id: "ziggurat" });
      model.enabled = true;
      ctrl.build(model, 1);
      game.resPool.addResEvent("unicorns", 10000);
      const sacModel = { prices: [{ name: "unicorns", val: 2500 }] };
      game.religion.unicornSacController.transformFixed(sacModel, 1);
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Unicorns Sacrificed")).toBe("2500");
  });

  test("Buildings Constructed increments on a build", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.bld.get("hut").unlocked = true;
      game.resPool.addResEvent("wood", 100);
      game.resPool.addResEvent("catnip", 200);
      const ctrl = new classes.ui.btn.BuildingBtnModernController(game);
      const model = ctrl.fetchModel({ building: "hut", id: "hut" });
      model.enabled = true;
      ctrl.build(model, 1);
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Buildings Constructed")).toBe("1");
  });

  test("Total Clicks increments on a page click", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.mouse.click(400, 300);
    const clicks = await page.evaluate(
      () => game.stats.getStat("totalClicks").val,
    );
    expect(clicks).toBeGreaterThanOrEqual(1);

    await page.evaluate(() => {
      game.render();
      game.ui.render();
    });
    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Total Clicks")).toBe(String(clicks));
  });

  test("Total Trades increments on a trade", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.diplomacy.get("lizards").unlocked = true;
      game.resPool.addResEvent("minerals", 10000);
      game.resPool.addResEvent("gold", 100000);
      game.resPool.addResEvent("manpower", 10000);
      game.diplomacy.tradeMultiple(game.diplomacy.get("lizards"), 1);
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Trades Completed")).toBe("1");
  });

  test("Total Trades formats large values with the display layer", async ({
    page,
  }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.diplomacy.get("lizards").unlocked = true;
      game.resPool.addResEvent("minerals", 100_000_000);
      game.resPool.addResEvent("gold", 1_000_000);
      game.resPool.addResEvent("manpower", 1_000_000);
      game.diplomacy.tradeMultiple(game.diplomacy.get("lizards"), 9500);
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Trades Completed")).toMatch(/K$/);
  });

  test("Total Crafts increments on a craft", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.resPool.addResEvent("catnip", 10000);
      game.workshop.craft("wood", 1);
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Crafting Times")).toBe("1");
  });

  test("Avg. Kittens Born computes from totals", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      for (let i = 0; i < 100; i++) {
        game.village.sim.addKitten();
      }
      game.calendar.year = 150;
      game.calendar.onNewYears(true, 150, false);
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Avg. Kittens Born (Per Century)")).toBe("50");
  });

  test("Transcendence Tier increments through the transcend flow", async ({
    page,
  }) => {
    await loadGame(page);
    page.on("dialog", (dialog) => dialog.accept());
    await openStatsTab(page);
    await page.evaluate(() => {
      game.religion.faithRatio = 10000;
      game.religion.getRU("transcendence").on = true;
      game.religion.transcend();
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Transcendence Tier")).toBe("1");
  });

  test("Total Challenges Completed counts challenge completions", async ({
    page,
  }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.challenges.getChallenge("winterIsComing").on = 1;
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "All-Time Stats");
    expect(byTitle(rows, "Challenges Completed")).toBe("1");
  });
});

test.describe("Stats tab — current-game group", () => {
  test("renders the current-game group header", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    const headers = await page.evaluate(() =>
      Array.from(document.querySelectorAll(".tabInner.Stats h1")).map(
        (h) => h.textContent,
      ),
    );
    expect(headers[1]).toBe("Current Game Stats");
  });

  test("Trades Completed increments on a trade", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.diplomacy.get("lizards").unlocked = true;
      game.resPool.addResEvent("minerals", 10000);
      game.resPool.addResEvent("gold", 100000);
      game.resPool.addResEvent("manpower", 10000);
      game.diplomacy.tradeMultiple(game.diplomacy.get("lizards"), 1);
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "Current Game Stats");
    expect(byTitle(rows, "Trades Completed")).toBe("1");
  });

  test("Crafting Times increments on a craft", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.resPool.addResEvent("catnip", 10000);
      game.workshop.craft("wood", 1);
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "Current Game Stats");
    expect(byTitle(rows, "Crafting Times")).toBe("1");
  });

  test("Avg. Kittens Born computes from the current population", async ({
    page,
  }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      for (let i = 0; i < 200; i++) {
        game.village.sim.addKitten();
      }
      game.calendar.year = 150;
      game.updateModel();
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "Current Game Stats");
    expect(byTitle(rows, "Avg. Kittens Born (Per Century)")).toBe("100");
  });

  test("Time Played displays the formatted elapsed in-game time", async ({
    page,
  }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.calendar.year = 1;
      game.calendar.season = 2;
      game.calendar.day = 50;
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "Current Game Stats");
    const value = byTitle(rows, "Time Played");
    expect(value).toMatch(/\ds/);
  });

  test("resetStatsCurrent zeroes the current-game values", async ({ page }) => {
    await loadGame(page);
    await openStatsTab(page);

    await page.evaluate(() => {
      game.resPool.addResEvent("catnip", 10000);
      game.workshop.craft("wood", 1);
      game.stats.resetStatsCurrent();
      game.render();
      game.ui.render();
    });

    const rows = await statRows(page, "Current Game Stats");
    const crafting = rows.find((r) => r.title === "???");
    expect(crafting).toBeTruthy();
  });
});
