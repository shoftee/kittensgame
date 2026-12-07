const { test, expect } = require("../fixtures");
const {
  loadGame,
  overrideGameEffects,
  resAmount,
  expectUndoTooltip,
} = require("../helpers");
const { openSpaceTab } = require("./helpers");

const CATH_BUILDING_LABELS = ["Space Elevator", "Satellite", "Space St."];

const PLANET_TECHS = {
  cath: ["orbitalEngineering", "nanotechnology", "sattelites"],
  yarn: ["terraformation", "hydroponics"],
  charon: ["quantumCryptography"],
  centaurusSystem: ["terraformation", "exogeophysics"],
};

const PLANET_BUILDING_SETS = [
  ["cath", "Cath", ["Space Elevator", "Satellite", "Space St."]],
  ["moon", "Redmoon", ["Lunar Outpost", "Moon Base"]],
  ["dune", "Dune", ["Planet Cracker", "Hydraulic Fracturer", "Spice Refinery"]],
  ["piscine", "Piscine", ["Research Vessel", "Orbital Array"]],
  ["helios", "Helios", ["Sunlifter", "Cont. Chamber", "Heatsink", "Sunforge"]],
  ["terminus", "T-Minus", ["Cryostation"]],
  ["kairo", "Kairo", ["Space Beacon"]],
  ["yarn", "Yarn", ["Terraforming Station", "Hydroponics"]],
  ["umbra", "Umbra", ["HR Harvester"]],
  ["charon", "Charon", ["Entanglement St."]],
  ["centaurusSystem", "Centaurus System", ["Tectonic", "Molten Core"]],
  ["furthestRing", "Furthest Ring", []],
];

const planetPanel = (page, title) =>
  page
    .locator(".tabInner.Space .panelContainer")
    .filter({ has: page.locator(".title", { hasText: title }) });

const planetBuildings = (page, title) =>
  planetPanel(page, title).locator(".btn:visible");

async function reachPlanet(page, name, techs = []) {
  await page.evaluate(
    ({ name, techs }) => {
      const planet = game.space.getPlanet(name);
      planet.unlocked = true;
      planet.reached = true;
      for (const tech of techs) {
        game.science.get(tech).researched = true;
      }
      game.tick();
    },
    { name, techs },
  );
}

async function seedWallet(page) {
  await page.evaluate(overrideGameEffects, {
    titaniumMax: 1000000,
    unobtainiumMax: 1000000,
    scienceMax: 1000000,
  });
  await page.evaluate(() => {
    game.tick();
    game.resPool.get("titanium").value = 7000;
    game.resPool.get("unobtainium").value = 100;
    game.resPool.get("science").value = 80000;
    for (const name of ["titanium", "unobtainium", "science"]) {
      game.resPool.get(name).unlocked = true;
    }
  });
}

test.describe("Space planet buildings e2e", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
  });

  test("a reached planet hides its buildings until their techs are researched", async ({
    page,
  }) => {
    await reachPlanet(page, "cath");
    await openSpaceTab(page);

    for (const label of CATH_BUILDING_LABELS) {
      await expect(
        planetBuildings(page, "Cath").filter({ hasText: label }),
      ).toBeHidden();
    }

    await page.evaluate((techs) => {
      for (const name of techs) {
        game.science.get(name).researched = true;
      }
      game.tick();
    }, PLANET_TECHS.cath);

    for (const label of CATH_BUILDING_LABELS) {
      const button = planetBuildings(page, "Cath").filter({
        hasText: label,
      });
      await expect(button).toBeVisible();
      await expect(button.locator(".btnTitle .label-content")).toHaveText(
        label,
      );
    }
  });

  for (const [planet, title, expectedLabels] of PLANET_BUILDING_SETS) {
    test(`renders exactly the ${title} building set once reached`, async ({
      page,
    }) => {
      await reachPlanet(page, planet, PLANET_TECHS[planet] || []);
      await openSpaceTab(page);

      const buttons = planetBuildings(page, title);
      await expect(buttons).toHaveCount(expectedLabels.length);
      for (const label of expectedLabels) {
        await expect(
          buttons
            .filter({ hasText: label })
            .locator(".btnTitle .label-content"),
        ).toHaveText(label);
      }
    });
  }

  test("buying a space building pays its price, counts it, and offers a full undo", async ({
    page,
  }) => {
    await reachPlanet(page, "cath", PLANET_TECHS.cath);
    await seedWallet(page);
    await openSpaceTab(page);

    const elevator = planetBuildings(page, "Cath").filter({
      hasText: "Space Elevator",
    });
    await elevator.click();

    await expect(resAmount(page, "titanium")).toHaveText("1000");
    await expect(resAmount(page, "unobtainium")).toHaveText("50");
    await expect(resAmount(page, "science")).toHaveText("5000");

    await expect(elevator.locator(".btnTitle .label-content")).toHaveText(
      "Space Elevator",
    );
    await expect(elevator.locator(".btnTitle .amt")).toHaveText("(1)");
    await expect(
      elevator.locator("a").filter({ hasText: "sell" }),
    ).toBeVisible();

    await page.locator("#undoBtn").hover();
    await expect(page.locator("#tooltip")).toHaveText(
      "Undo building 1x Space Elevator.",
    );

    await page.locator("#undoBtn").click();

    await expect(elevator.locator(".btnTitle .amt")).toHaveCount(0);
    await expect(resAmount(page, "titanium")).toHaveText("7000");
    await expect(resAmount(page, "unobtainium")).toHaveText("100");
    await expect(resAmount(page, "science")).toHaveText("80K");
    await expect(page.locator("#undoBtn")).toBeHidden();
  });

  test("the sell link sells one space building for half its price", async ({
    page,
  }) => {
    await reachPlanet(page, "cath", PLANET_TECHS.cath);
    await seedWallet(page);
    await openSpaceTab(page);

    const elevator = planetBuildings(page, "Cath").filter({
      hasText: "Space Elevator",
    });
    await elevator.click();

    const sellLink = elevator.locator("a").filter({ hasText: "sell" });
    await expect(sellLink).toBeVisible();

    await sellLink.click();

    await expect(elevator.locator(".btnTitle .amt")).toHaveCount(0);
    await expect(resAmount(page, "titanium")).toHaveText("4000");
    await expect(resAmount(page, "unobtainium")).toHaveText("75");
    await expect(resAmount(page, "science")).toHaveText("42.50K");
    await expectUndoTooltip(page, "Undo selling 1x Space Elevator.");
  });

  test("togglable space buildings render +/- links that adjust the active count", async ({
    page,
  }) => {
    await reachPlanet(page, "cath", PLANET_TECHS.cath);
    await page.evaluate(() => {
      const meta = game.space.getBuilding("sattelite");
      meta.val = 1;
      meta.on = 1;
      game.tick();
    });
    await openSpaceTab(page);

    const satellite = planetBuildings(page, "Cath").filter({
      hasText: "Satellite",
    });
    await expect(satellite.locator(".btnTitle .amt")).toHaveText("(1)");

    const offRoot = satellite.locator("a.off1Link");
    const addRoot = satellite.locator("a.add1Link");
    await expect(offRoot).toHaveText("-");
    await expect(addRoot).toHaveText("+");

    await offRoot.click();
    await expect(satellite.locator(".btnTitle .amt")).toHaveText("(0/1)");

    await addRoot.click();
    await expect(satellite.locator(".btnTitle .amt")).toHaveText("(1)");
  });
});
