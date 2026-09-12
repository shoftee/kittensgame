// E2E: ReservesPanel behavior. The panel lists resources carried over into
// reserves (non-craftable group first, then craftable, wood kept in the
// first group), a count of reserved cryochambers, and reserved kittens
// (capped). Without the ascoh perk it shows only a vague count of resource
// types. The reclaim button and reclaim-instructions text gate on challenge
// state.
const { expect, test } = require("@playwright/test");
const { loadGame, observeErrors, expectNoRealErrors } = require("../helpers");

async function openChallengesTab(page) {
  await page.evaluate(() => {
    game.unlock({ tabs: ["challenges"] });
    game.ui.render();
  });
  await page.locator("a.tab.Challenges").click();
  await expect(page.locator(".tabInner.Challenges")).toBeVisible();
}

// Seed reserves with the given resources/kittens/cryochambers, mark the
// ascoh perk researched or not, then refresh the reserves panel.
async function seedReserves(page, { resources, kittens, cryochambers, ascoh }) {
  await page.evaluate(
    ({ resources, kittens, cryochambers, ascoh }) => {
      const reserves = game.challenges.reserves;
      reserves.reserveResources = resources ? { ...resources } : {};
      reserves.reserveKittens = kittens;
      reserves.reserveCryochambers = cryochambers || 0;
      game.prestige.getPerk("ascoh").researched = ascoh;
      game.challengesTab.update();
      game.ui.render();
    },
    { resources, kittens, cryochambers, ascoh },
  );
}

async function grabReservesPanel(page) {
  return page.evaluate(() => {
    const panels = Array.from(
      document.querySelectorAll(".tabInner.Challenges .panelContainer"),
    );
    const panel = panels.find((p) =>
      p
        .querySelector(".title")
        .textContent.includes("Reserves: Store Resources in a Safe Place"),
    );
    return {
      innerText: panel ? panel.innerText : null,
      tables: panel
        ? Array.from(panel.querySelectorAll("table")).map((t) => t.innerText)
        : null,
    };
  });
}

// Read the resources table rows (the first table in the panel) as
// name/amount cell pairs. Each row also reports whether it is the divider.
async function reservedResourceRows(page) {
  return page.evaluate(() => {
    const panels = Array.from(
      document.querySelectorAll(".tabInner.Challenges .panelContainer"),
    );
    const panel = panels.find((p) =>
      p
        .querySelector(".title")
        .textContent.includes("Reserves: Store Resources in a Safe Place"),
    );
    const resourcesTable = panel.querySelector("td.craftStuffPanel table");
    if (!resourcesTable) {
      return [];
    }
    return Array.from(resourcesTable.querySelectorAll("tr")).map((tr) => ({
      cells: Array.from(tr.querySelectorAll("td")).map((td) =>
        td.textContent.trim(),
      ),
      hasHr: tr.querySelector("td hr") != null,
    }));
  });
}

test.describe("Reserves panel", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await page.route(
      (url) =>
        url.hostname === "api.coingecko.com" &&
        url.pathname === "/api/v3/simple/price",
      (route) =>
        route.fulfill({
          contentType: "application/json",
          body: JSON.stringify({ bitcoin: { usd: 63918 } }),
        }),
    );
    consoleErrors = observeErrors(page);
    await loadGame(page);
    await openChallengesTab(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("is hidden when there are no reserves and chronophysics is not researched", async ({
    page,
  }) => {
    const panel = page
      .locator(".tabInner.Challenges .panelContainer")
      .filter({ hasText: "Reserves: Store Resources in a Safe Place" });
    await expect(panel).toBeHidden();
  });

  test("stays visible with chronophysics researched even without reserves", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.get("chronophysics").researched = true;
      game.challengesTab.update();
      game.ui.render();
    });
    const panel = page
      .locator(".tabInner.Challenges .panelContainer")
      .filter({ hasText: "Reserves: Store Resources in a Safe Place" });
    await expect(panel).toBeVisible();
  });

  test("shows the no-resources message when reserves exist but hold nothing", async ({
    page,
  }) => {
    await seedReserves(page, { resources: {}, kittens: [], ascoh: true });
    const { innerText } = await grabReservesPanel(page);
    expect(innerText).toContain("There are no resources in reserve.");
  });

  test("shows a vague resource-type count without the ascoh perk", async ({
    page,
  }) => {
    // 5 resource types => "Some".
    await seedReserves(page, {
      resources: { catnip: 1, wood: 1, minerals: 1, coal: 1, iron: 1 },
      kittens: [],
      ascoh: false,
    });
    const { innerText } = await grabReservesPanel(page);
    expect(innerText).toContain("Resources in reserve:");
    expect(innerText).toContain("A few");
  });

  test("lists non-craftable then craftable resources separated by a divider", async ({
    page,
  }) => {
    await seedReserves(page, {
      resources: { catnip: 3, wood: 5, beam: 10 },
      kittens: [],
      ascoh: true,
    });
    const rowTexts = await reservedResourceRows(page);
    // Non-craftable rows (catnip, then wood) come before a divider row
    // containing an <hr>, then the craftable group (beam).
    expect(rowTexts).toEqual([
      { cells: ["catnip", "3"], hasHr: false },
      { cells: ["wood", "5"], hasHr: false },
      { cells: [""], hasHr: true },
      { cells: ["beam", "10"], hasHr: false },
    ]);
  });

  test("shows the reserved cryochamber count", async ({ page }) => {
    await seedReserves(page, {
      resources: { catnip: 1 },
      kittens: [],
      cryochambers: 2,
      ascoh: true,
    });
    const { innerText } = await grabReservesPanel(page);
    expect(innerText).toContain("Cryochambers in reserve: 2");
  });

  test("lists reserved kittens up to the 30-kitten cap then ellipsis", async ({
    page,
  }) => {
    const kittens = [];
    for (let i = 0; i < 31; i++) {
      kittens.push({ name: `Kitty${i}`, trait: { title: "Trait" }, rank: 0 });
    }
    await seedReserves(page, {
      resources: { catnip: 1 },
      kittens,
      ascoh: true,
    });
    const { innerText } = await grabReservesPanel(page);
    expect(innerText).toContain("Kitty0");
    // The 31st kitten is not shown; an ellipsis row takes its place.
    expect(innerText).not.toContain("Kitty30");
    expect(innerText).toContain("...");
  });

  test("shows the reclaim button when reserves exist and no challenge is active", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.ironWill = false;
    });
    await seedReserves(page, {
      resources: { catnip: 1 },
      kittens: [],
      ascoh: true,
    });
    const reclaimBtn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Reclaim reserves" });
    await expect(reclaimBtn).toBeVisible();
  });

  test("reclaim credits the reserved resources back and clears reserves", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.ironWill = false;
      game.resPool.get("catnip").value = 0;
    });
    await seedReserves(page, {
      resources: { catnip: 50 },
      kittens: [],
      ascoh: true,
    });
    const reclaimBtn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Reclaim reserves" });
    await expect(reclaimBtn).toBeVisible();

    await reclaimBtn.click();

    const catnipAmount = page.locator(
      ".res-row.resource_catnip .res-cell.resAmount",
    );
    await expect(catnipAmount).toHaveText("50");
    const { innerText } = await grabReservesPanel(page);
    expect(innerText).toContain("There are no resources in reserve.");
  });

  test("hides the reclaim button when a challenge is active", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.ironWill = false;
      game.challenges.getChallenge("winterIsComing").active = true;
      game.challengesTab.update();
      game.ui.render();
    });
    await seedReserves(page, {
      resources: { catnip: 1 },
      kittens: [],
      ascoh: true,
    });
    const reclaimBtn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Reclaim reserves" });
    await expect(reclaimBtn).toBeHidden();
  });
});
