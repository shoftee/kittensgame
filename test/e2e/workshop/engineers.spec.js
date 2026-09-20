const { test, expect } = require("@playwright/test");
const {
  setupWorkshopTest,
  pauseGame,
  openWorkshopTab,
  craftButton,
} = require("./helpers");
const { expectNoRealErrors, overrideGameEffects } = require("../helpers");

const beamButton = (page) => craftButton(page, "Wooden Beam");

const mainLink = (page, kind) => beamButton(page).locator(`a.${kind}Link`);

const freeEngineersHeader = (page) =>
  page
    .locator(".tabInner.Workshop td[colspan='2']")
    .filter({ hasText: /^Free engineers/ });

const consumptionPanel = (page) =>
  page
    .locator(".tabInner.Workshop td.craftStuffPanel")
    .filter({ hasText: "Engineer Consumption" });

async function setupEngineers(page, count) {
  await page.evaluate((n) => {
    game.bld.get("factory").val = n;
    for (let i = 0; i < n; i++) {
      game.village.sim.addKitten();
    }
    game.village.assignJob({ name: "engineer" }, n);
    game.science.get("mechanization").researched = true;
  }, count);
}

async function hoverBeamButton(page) {
  await beamButton(page).hover();
  await expect(page.locator("#tooltip")).toBeVisible();
}

test.describe("Workshop engineers", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupWorkshopTest(page);
    await pauseGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("hovering an engineer link reveals bulk options for the available engineers", async ({
    page,
  }) => {
    await setupEngineers(page, 30);
    await openWorkshopTab(page);

    await expect(mainLink(page, "unassign")).toHaveText("[-]");
    await expect(mainLink(page, "assign")).toHaveText("[+]");

    await mainLink(page, "assign").hover();
    const dropdown = beamButton(page).locator("a.dropdown-link");
    await expect(dropdown.filter({ hasText: /^\[\+5\]$/ })).toBeVisible();
    await expect(dropdown.filter({ hasText: /^\[\+25\]$/ })).toBeVisible();
    await expect(dropdown.filter({ hasText: /^\[\+100\]$/ })).toHaveCount(0);

    await mainLink(page, "unassign").hover();
    await expect(dropdown.filter({ hasText: /^\[-5\]$/ })).toBeVisible();
    await expect(dropdown.filter({ hasText: /^\[-25\]$/ })).toBeVisible();
    await expect(dropdown.filter({ hasText: /^\[-100\]$/ })).toHaveCount(0);
  });

  test("clicking [+] assigns an engineer and updates the count and the free engineers header", async ({
    page,
  }) => {
    await setupEngineers(page, 3);
    await openWorkshopTab(page);

    await expect(freeEngineersHeader(page)).toHaveText("Free engineers: 3 / 3");

    await mainLink(page, "assign").click();

    await expect(beamButton(page)).toContainText("(1)");
    await expect(beamButton(page)).toHaveClass(/craftOn/);
    await expect(freeEngineersHeader(page)).toHaveText("Free engineers: 2 / 3");
    expect(
      await page.evaluate(() => game.workshop.getCraft("beam").value),
    ).toBe(1);
  });

  test("clicking [+5] from the dropdown assigns five engineers at once", async ({
    page,
  }) => {
    await setupEngineers(page, 30);
    await openWorkshopTab(page);

    await mainLink(page, "assign").hover();
    await beamButton(page)
      .locator("a.dropdown-link")
      .filter({ hasText: /^\[\+5\]$/ })
      .click();

    await expect(beamButton(page)).toContainText("(5)");
    await expect(freeEngineersHeader(page)).toHaveText(
      "Free engineers: 25 / 30",
    );
    expect(
      await page.evaluate(() => game.workshop.getCraft("beam").value),
    ).toBe(5);
  });

  test("assigned engineers craft over time, consuming their inputs", async ({
    page,
  }) => {
    await setupEngineers(page, 3);
    await openWorkshopTab(page);

    await page.evaluate(overrideGameEffects, {
      craftRatio: 0.06,
      t1CraftRatio: 3000,
    });
    await page.evaluate(() => {
      game.resPool.get("wood").value = 10000;
      game.village.sim.assignCraftJob(game.workshop.getCraft("beam"));
      game.workshop.getCraft("beam").value = 1;
      game.village.updateResourceProduction();
      for (let i = 0; i < 2; i++) {
        game.workshop.update();
      }
      game.render();
    });

    const after = await page.evaluate(() => ({
      wood: game.resPool.get("wood").value,
      beam: game.resPool.get("beam").value,
    }));
    expect(after.wood).toBe(9825);
    expect(after.beam).toBeCloseTo(1.06, 9);

    await expect(beamButton(page)).toContainText("(1)");
    await expect(beamButton(page)).toContainText("[69%]");
    await expect(beamButton(page)).toHaveClass(/craftOn/);

    const woodRow = consumptionPanel(page)
      .locator("tr")
      .filter({ hasText: "wood" });
    await expect(consumptionPanel(page)).toBeVisible();
    await expect(woodRow.locator("td").nth(1)).toHaveText("-743.75/sec");
  });

  test("engineer crafting stalls when the inputs run out", async ({ page }) => {
    await setupEngineers(page, 3);
    await openWorkshopTab(page);

    await page.evaluate(() => {
      game.village.sim.assignCraftJob(game.workshop.getCraft("beam"));
      game.workshop.getCraft("beam").value = 1;
      game.village.updateResourceProduction();
      game.workshop.update();
    });

    expect(
      await page.evaluate(() => game.workshop.getCraft("beam").isLimitedAmt),
    ).toBe(true);
    expect(await page.evaluate(() => game.resPool.get("beam").value)).toBe(0);

    await page.evaluate(() => game.render());
    await expect(beamButton(page)).toHaveClass(/craftOn/);
    await expect(beamButton(page)).toContainText("[00%]");
  });

  test("craft button tooltip shows engineer rank and craft rate under mechanization", async ({
    page,
  }) => {
    await setupEngineers(page, 1);
    await openWorkshopTab(page);

    await page.evaluate(() => {
      game.village.sim.assignCraftJob(game.workshop.getCraft("beam"));
      game.workshop.getCraft("beam").value = 1;
      game.village.updateResourceProduction();
    });

    await hoverBeamButton(page);

    const desc = page.locator("#tooltip .desc");
    await expect(desc).toContainText("Engineer's optimal rank: 1");
    await expect(desc).toContainText("One craft every: 706 sec");
  });
});
