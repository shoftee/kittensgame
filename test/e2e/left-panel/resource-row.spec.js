// E2E: a single resource row in the left-column resource table
// (WResourceRow) — one test per feature. Only browser-wiring behavior lives
// here (real clicks, the table's gear toggle, live game data); all pure
// rendering branches are unit-tested in test/w-resource-row.test.js.
const { test, expect } = require("@playwright/test");
const { waitForGamePage } = require("../helpers");

const row = (page, name) => page.locator(".res-row.resource_" + name).first();

// Give a resource real per-tick production via catnip fields, raise the cap
// naturally (barns, like bld.devAddStorage: val AND on), then re-cache.
async function showResource(page, name) {
  await page.evaluate((name) => {
    const res = game.resPool.get(name);
    res.unlocked = true;
    res.visible = true;
    const field = game.bld.get("field");
    field.val = 5;
    field.on = 5;
    game.bld.get("barn").val += 50;
    game.bld.get("barn").on += 50;
    game.calculateAllEffects();
    game.updateCaches();
    gamePage.render();
  }, name);
}

test.describe("row visibility", () => {
  test("a fresh game starts with an empty resource list", async ({ page }) => {
    await page.goto("/");
    await waitForGamePage(page);

    // No resource rows render at the start (nothing is unlocked/visible yet).
    await expect(page.locator(".res-table [role='row']")).toHaveCount(0);
  });

  test("gathering catnip makes the catnip row appear", async ({ page }) => {
    await page.goto("/");
    await waitForGamePage(page);

    // Click Gather catnip; catnip reaches >= 1 and unlocks the resource.
    await page
      .locator(".btn")
      .filter({ hasText: "Gather catnip" })
      .first()
      .click();
    await page.waitForFunction(
      () => {
        const c = game.resPool.get("catnip");
        return c && c.value >= 1;
      },
      null,
      { timeout: 15000 },
    );

    const catnipRow = page.locator(".res-row.resource_catnip").first();
    await expect(catnipRow).toBeVisible({ timeout: 15000 });
    await expect(catnipRow.locator(".res-cell.resAmount")).not.toBeEmpty();
  });

  test("invisible resource renders no row even when unlocked", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForGamePage(page);

    await page.evaluate(() => {
      const res = game.resPool.get("catnip");
      res.unlocked = true;
      res.visible = false;
      gamePage.render();
    });

    await expect(page.locator(".res-row.resource_catnip")).toHaveCount(0);
  });

  test("craftable resource with unlocked recipe migrates to the lower table", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForGamePage(page);

    // blueprint is the classic case: a craftable resource that starts in the
    // resource table and migrates to the craft table once its recipe unlocks.
    await page.evaluate(() => {
      const res = game.resPool.get("blueprint");
      res.unlocked = true;
      res.visible = true;
      game.workshop.getCraft("blueprint").unlocked = true;
      gamePage.render();
    });

    await expect(page.locator(".res-row.resource_blueprint")).toHaveCount(0);
  });
});

test.describe("row cells", () => {
  test("amount cell shows the value and max cell shows the real cap", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForGamePage(page);
    await showResource(page, "catnip");
    await page.evaluate(() => {
      game.resPool.get("catnip").value = 123;
      gamePage.render();
    });

    const catnipRow = row(page, "catnip");
    await expect(catnipRow).toBeVisible();
    await expect(catnipRow.locator(".resAmount")).toHaveText(/123/);
    // 50 barns: 5000 base + 50 * 5000 through the real cap math.
    await expect(catnipRow.locator(".maxRes")).toHaveText("/255K");
  });
});

test.describe("edit mode", () => {
  test("edit mode renders a visibility checkbox per row", async ({ page }) => {
    await page.goto("/");
    await waitForGamePage(page);
    await showResource(page, "catnip");

    await expect(
      page.locator(".res-row .res-cell input[type='checkbox']"),
    ).toHaveCount(0);

    // Enter edit mode through the table's own gear toggle.
    await page.locator(".res-toolbar.right .link").first().click();
    await expect(
      page.locator(".res-row .res-cell input[type='checkbox']").first(),
    ).toBeVisible();
  });

  test("checkbox click hides the resource (edit mode toggleView)", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForGamePage(page);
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
    await page.goto("/");
    await waitForGamePage(page);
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
  test("catnip row shows the live weather percentage", async ({ page }) => {
    await page.goto("/");
    await waitForGamePage(page);
    await showResource(page, "catnip");

    // Catnip has season modifiers, so the weather cell renders a value.
    // Its gate needs the cached per-tick to be non-zero.
    await page.evaluate(() => {
      game.updateResources();
      gamePage.render();
    });
    const cell = row(page, "catnip").locator(".res-cell").last();
    await expect(cell).toHaveText(/^[[+-]/); // [+12%] / [-8%] style
  });

  test("resource without season modifiers renders an empty weather cell", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForGamePage(page);
    await showResource(page, "wood");

    const cell = row(page, "wood").locator(".res-cell").last();
    await expect(cell).toHaveText("");
  });
});

test.describe("per-tick production wiring", () => {
  // Starchart is uncapped and its production comes only from a satellite's
  // starchartPerTickBaseSpace, so this exercises the real space-building
  // effect path end to end.
  test("a satellite gives the starchart row a per-second value", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForGamePage(page);
    await showResource(page, "starchart");

    await page.evaluate(() => {
      const sattelite = game.space.getBuilding("sattelite");
      sattelite.val = 1;
      sattelite.on = 1;
      sattelite.unlocked = true;
      game.calculateAllEffects();
      game.updateCaches();
      gamePage.render();
    });
    await expect(row(page, "starchart").locator(".resPerTick")).toHaveText(
      /\/s$/,
    );
  });
});
