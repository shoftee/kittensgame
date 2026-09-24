// E2E: a single resource row in the left-column resource table
// (WResourceRow) — one test per feature. Only browser-wiring behavior lives
// here (real clicks, the table's gear toggle, live game data); all pure
// rendering branches are unit-tested in test/w-resource-row.test.js.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  overrideGameEffects,
  tick,
  observeErrors,
  expectNoRealErrors,
} = require("../helpers");

const row = (page, name) => page.locator(".res-row.resource_" + name).first();

async function showResource(page, name) {
  await page.evaluate(overrideGameEffects, { [`${name}Max`]: 255000 });
  await page.evaluate((name) => {
    const res = game.resPool.get(name);
    res.unlocked = true;
    res.visible = true;
    const field = game.bld.get("field");
    field.val = 5;
    field.on = 5;
  }, name);
  await page.evaluate(tick);
}

test.describe("row visibility", () => {
  test("a fresh game starts with an empty resource list", async ({ page }) => {
    await loadGame(page);

    await expect(page.locator(".res-table [role='row']")).toHaveCount(0);
  });

  test("gathering first catnip makes the catnip row appear", async ({
    page,
  }) => {
    await loadGame(page);

    await page
      .locator(".btn")
      .filter({ hasText: "Gather catnip" })
      .first()
      .click();
    await page.waitForFunction(() => {
      const c = game.resPool.get("catnip");
      return c && c.value >= 1;
    }, null);

    const catnipRow = page.locator(".res-row.resource_catnip").first();
    await expect(catnipRow).toBeVisible();
    await expect(catnipRow.locator(".res-cell.resAmount")).not.toBeEmpty();
  });

  test("invisible resource renders no row even when unlocked", async ({
    page,
  }) => {
    await loadGame(page);

    await page.evaluate(() => {
      const res = game.resPool.get("catnip");
      res.unlocked = true;
      res.visible = false;
      game.render();
    });

    await expect(page.locator(".res-row.resource_catnip")).toHaveCount(0);
  });

  test("craftable resource with unlocked recipe migrates to the lower table", async ({
    page,
  }) => {
    await loadGame(page);

    // blueprint is the classic case: a craftable resource that starts in the
    // resource table and migrates to the craft table once its recipe unlocks.
    await page.evaluate(() => {
      const res = game.resPool.get("blueprint");
      res.unlocked = true;
      res.visible = true;
      game.workshop.getCraft("blueprint").unlocked = true;
      game.render();
    });

    await expect(page.locator(".res-row.resource_blueprint")).toHaveCount(0);
  });
});

test.describe("row cells", () => {
  test("amount cell shows the value and max cell shows the real cap", async ({
    page,
  }) => {
    await loadGame(page);
    await showResource(page, "catnip");
    await page.evaluate(() => {
      game.resPool.get("catnip").value = 123;
      game.render();
    });

    const catnipRow = row(page, "catnip");
    await expect(catnipRow).toBeVisible();
    await expect(catnipRow.locator(".resAmount")).toHaveText(/123/);
    await expect(catnipRow.locator(".maxRes")).toHaveText("/255K");
  });
});

test.describe("row highlighting", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("setting the selected object highlights its priced resources, clearing unhighlights them", async ({
    page,
  }) => {
    await showResource(page, "wood");
    await showResource(page, "minerals");

    await page.evaluate(() => {
      game.setSelectedObject(game.bld.get("logHouse"));
    });
    await expect(row(page, "wood")).toHaveClass(/highlited/);
    await expect(row(page, "minerals")).toHaveClass(/highlited/);

    await page.evaluate(() => {
      game.clearSelectedObject();
    });
    await expect(row(page, "wood")).not.toHaveClass(/highlited/);
    await expect(row(page, "minerals")).not.toHaveClass(/highlited/);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});

test.describe("edit mode", () => {
  test("edit mode renders a visibility checkbox per row", async ({ page }) => {
    await loadGame(page);
    await showResource(page, "catnip");

    await expect(
      page.locator(".res-row .res-cell input[type='checkbox']"),
    ).toHaveCount(0);

    await page.locator(".res-toolbar.right .link").first().click();
    await expect(
      page.locator(".res-row .res-cell input[type='checkbox']").first(),
    ).toBeVisible();
  });

  test("checkbox click hides the resource (edit mode toggleView)", async ({
    page,
  }) => {
    await loadGame(page);
    await showResource(page, "catnip");
    await page.locator(".res-toolbar.right .link").first().click();

    const checkbox = page
      .locator(".res-row.resource_catnip input[type='checkbox']")
      .first();
    await checkbox.click();

    const hidden = await page.evaluate(
      () => game.resPool.get("catnip").isHidden,
    );
    expect(hidden).toBe(true);

    // Edit mode keeps the row visible (unchecked); leaving edit mode drops it.
    await expect(row(page, "catnip").locator("input")).not.toBeChecked();
    await page.locator(".res-toolbar.right .link").first().click();
    await expect(page.locator(".res-row.resource_catnip")).toHaveCount(0);
  });

  test("ctrl-click on the name hides the resource outside edit mode", async ({
    page,
  }) => {
    await loadGame(page);
    await showResource(page, "catnip");

    await row(page, "catnip")
      .locator(".resource-name")
      .click({ modifiers: ["Control"] });

    const hidden = await page.evaluate(
      () => game.resPool.get("catnip").isHidden,
    );
    expect(hidden).toBe(true);
    await expect(page.locator(".res-row.resource_catnip")).toHaveCount(0);
  });
});

test.describe("weather modifier", () => {
  for (const { season, weather, expected, cls } of [
    { season: 0, weather: "warm", expected: "[+65%]", cls: "positive-weather" },
    { season: 0, weather: "cold", expected: "[+35%]", cls: "positive-weather" },
    { season: 1, weather: "warm", expected: "[+15%]", cls: "positive-weather" },
    { season: 1, weather: "cold", expected: "[-15%]", cls: "negative-weather" },
    { season: 3, weather: "warm", expected: "[-60%]", cls: "negative-weather" },
    { season: 3, weather: "cold", expected: "[-90%]", cls: "negative-weather" },
  ]) {
    test(`catnip weather cell shows ${expected} in season ${season} ${weather}`, async ({
      page,
    }) => {
      await loadGame(page);
      await showResource(page, "catnip");
      await page.evaluate(
        ({ season, weather }) => {
          game.calendar.season = season;
          game.calendar.weather = weather;
          game.updateResources();
          game.render();
        },
        { season, weather },
      );
      const cell = row(page, "catnip").locator(".res-cell").last();
      await expect(cell).toHaveText(expected);
      await expect(cell).toHaveClass(new RegExp(cls));
    });
  }

  test("resource without season modifiers renders an empty weather cell", async ({
    page,
  }) => {
    await loadGame(page);
    await showResource(page, "wood");

    const cell = row(page, "wood").locator(".res-cell").last();
    await expect(cell).toHaveText("");
  });
});

test.describe("per-tick production wiring", () => {
  test("a satellite gives the starchart row a per-second value", async ({
    page,
  }) => {
    await loadGame(page);
    await showResource(page, "starchart");

    await page.evaluate(() => {
      const sattelite = game.space.getBuilding("sattelite");
      sattelite.val = 1;
      sattelite.on = 1;
      sattelite.unlocked = true;
    });
    await page.evaluate(tick);

    await expect(row(page, "starchart").locator(".resPerTick")).toHaveText(
      /\/s$/,
    );
  });
});

test.describe("production tooltip", () => {
  test("catnip tooltip shows the production stack and a finite to-cap ETA", async ({
    page,
  }) => {
    test.setTimeout(60000);
    await loadGame(page);
    await showResource(page, "catnip");
    await page.evaluate(() => {
      game.village.sim.addKitten();
      game.village.sim.addKitten();
      game.village.assignJob({ name: "farmer" }, 2);
      game.resPool.get("catnip").value = 100;
      game.opts.paused = true;
      game.isPaused = true;
    });
    await page.evaluate(tick);

    const cell = row(page, "catnip").locator(".res-cell.resPerTick");
    await cell.hover();
    await expect(page.locator("#tooltip")).toBeVisible();

    await page.evaluate(overrideGameEffects, { catnipMax: 250 });
    await page.evaluate(tick);
    await expect(page.locator("#tooltip")).toContainText("To cap: 24s");
  });

  test("a consuming resource shows the to-zero ETA and it freezes while paused", async ({
    page,
  }) => {
    test.setTimeout(60000);
    await loadGame(page);
    await showResource(page, "catnip");
    await page.evaluate(() => {
      game.opts.paused = true;
      game.isPaused = true;

      // Add kittens to introduce catnip deficit.
      game.village.sim.addKitten();
      for (let i = 0; i < 5; i++) {
        game.village.sim.addKitten();
      }
    });
    await page.evaluate(tick);

    const cell = row(page, "catnip").locator(".res-cell.resPerTick");
    await cell.hover();
    await expect(page.locator("#tooltip")).toBeVisible();

    await expect(page.locator("#tooltip")).toContainText("To zero:");
    const perTick = await page.evaluate(() =>
      game.getResourcePerTick("catnip", true),
    );
    expect(perTick).toBeLessThan(0);
  });
});
