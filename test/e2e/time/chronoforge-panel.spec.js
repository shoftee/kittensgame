// E2E: the Chronoforge panel — visibility gates, the shatter ("Combust TC")
// and use-heat ("Use Temporal Energy") buttons, and the chronoforge upgrade
// stackable buttons.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");
const {
  panel,
  upgradeButton,
  openTimeTab,
  seedUpgrades,
  setupChronoforge,
} = require("./helpers");

// Every chronoforge upgrade (time.js chronoforgeUpgrades) with its en label.
const CFU_LABELS = {
  temporalBattery: "Temporal Battery",
  blastFurnace: "Chrono Furnace",
  timeBoiler: "Time Boiler",
  controlledDelay: "Controlled Delay",
  temporalAccelerator: "Temporal Accelerator",
  temporalImpedance: "Time Impedance",
  ressourceRetrieval: "Resource Retrieval",
  temporalPress: "Temporal Press",
};

const USE_HEAT_BTN = /use temporal energy/i;

const useHeatButton = (page) =>
  panel(page, "Chronoforge")
    .locator(".btn.modern")
    .filter({ hasText: USE_HEAT_BTN })
    .first();

let consoleErrors;

test.beforeEach(async ({ page }) => {
  await interceptCoinGecko(page);
  consoleErrors = observeErrors(page);
  await loadGame(page);
});

test.afterEach(() => {
  expectNoRealErrors(consoleErrors);
});

test("the chronoforge tech reveals the Chronoforge panel with its buttons", async ({
  page,
}) => {
  await page.evaluate(() => {
    game.workshop.get("chronoforge").researched = true;
    game.resPool.get("timeCrystal").unlocked = true;
    game.workshop.get("tachyonModerator").researched = true;
  });
  await openTimeTab(page);

  const cf = panel(page, "Chronoforge");
  await expect(cf).toBeVisible();
  await expect(
    cf.locator(".btn.modern").filter({ hasText: "Combust TC" }),
  ).toBeVisible();
  await expect(
    cf.locator(".btn.modern").filter({ hasText: "Use Temporal Energy" }),
  ).toBeVisible();
});

test("the cf buttons stay hidden until their own gates open", async ({
  page,
}) => {
  await page.evaluate(() => {
    game.workshop.get("chronoforge").researched = true;
  });
  await openTimeTab(page);

  const cf = panel(page, "Chronoforge");
  await expect(cf).toBeVisible();

  // Combust TC appears once a time crystal was seen this run; Use
  // Temporal Energy once the tachyon moderator is researched.
  const combust = cf.locator(".btn.modern").filter({ hasText: "Combust TC" });
  const useHeat = cf
    .locator(".btn.modern")
    .filter({ hasText: "Use Temporal Energy" });
  await expect(combust).toBeHidden();
  await expect(useHeat).toBeHidden();

  await page.evaluate(() => {
    game.resPool.get("timeCrystal").unlocked = true;
    game.workshop.get("tachyonModerator").researched = true;
    game.ui.render();
  });

  await expect(combust).toBeVisible();
  await expect(useHeat).toBeVisible();
});

for (const [id, label] of Object.entries(CFU_LABELS)) {
  test(`chronoforge upgrade: ${label} renders and builds`, async ({ page }) => {
    await seedUpgrades(page);
    await page.evaluate((id) => {
      game.time.getCFU(id).unlocked = true;
    }, id);
    await openTimeTab(page);

    const btn = upgradeButton(page, "Chronoforge", label);
    await expect(btn).toBeVisible();
    await btn.click();
    await expect
      .poll(() => page.evaluate((id) => game.time.getCFU(id).val, id))
      .toBe(1);
  });
}

test("togglable upgrades render +/- links that adjust the active count", async ({
  page,
}) => {
  await seedUpgrades(page);
  await page.evaluate(() => {
    const meta = game.time.getCFU("timeBoiler");
    meta.unlocked = true;
    meta.val = 1;
    meta.on = 1;
  });
  await openTimeTab(page);

  const boiler = panel(page, "Chronoforge")
    .locator(".btn.modern")
    .filter({ hasText: "Time Boiler" });
  await expect(boiler.locator(".btnTitle .amt")).toHaveText("(1)");
  await expect(boiler).toHaveClass(/bldEnabled/);

  const offRoot = boiler.locator("a.off1Link");
  const addRoot = boiler.locator("a.add1Link");
  await expect(offRoot).toHaveText("-");
  await expect(addRoot).toHaveText("+");
  await expect(addRoot).not.toHaveClass(/enabled/);

  await offRoot.click();
  await expect(boiler.locator(".btnTitle .amt")).toHaveText("(0/1)");
  await expect(boiler).not.toHaveClass(/bldEnabled/);
  await expect(addRoot).toHaveClass(/enabled/);

  await addRoot.click();
  await expect(boiler.locator(".btnTitle .amt")).toHaveText("(1)");
  await expect(boiler).toHaveClass(/bldEnabled/);
});

test("the +/- roots open dropdowns with the batch and all links", async ({
  page,
}) => {
  await seedUpgrades(page);
  await page.evaluate(() => {
    const meta = game.time.getCFU("timeBoiler");
    meta.unlocked = true;
    meta.val = 1;
    meta.on = 1;
  });
  await openTimeTab(page);

  const boiler = panel(page, "Chronoforge")
    .locator(".btn.modern")
    .filter({ hasText: "Time Boiler" });

  const offContent = boiler.locator(".linkContent").first();
  const addContent = boiler.locator(".linkContent").nth(1);
  await expect(offContent).toBeHidden();
  await expect(addContent).toBeHidden();

  await boiler.locator("a.off1Link").hover();
  await expect(offContent).toBeVisible();
  await expect(offContent.locator("a.dropdown-link")).toHaveText([
    "-25",
    "-all",
  ]);
  await expect(addContent).toBeHidden();

  await boiler.locator("a.add1Link").hover();
  await expect(addContent).toBeVisible();
  await expect(addContent.locator("a.dropdown-link")).toHaveText([
    "+25",
    "+all",
  ]);
});

test("combusting a time crystal feeds the heat readout", async ({ page }) => {
  await page.evaluate(() => {
    game.isPaused = true;
    game.opts.paused = true;
    game.workshop.get("chronoforge").researched = true;
    game.resPool.get("timeCrystal").unlocked = true;
    game.resPool.get("timeCrystal").value = 1;
  });
  await openTimeTab(page);

  await panel(page, "Chronoforge")
    .locator(".btn.modern")
    .filter({ hasText: "Combust TC" })
    .click();

  // One shatter adds 10 heat (no 1000 Years challenge), against the
  // base 100 cap; paused ticks keep the stock from dissipating.
  const heatReadout = panel(page, "Time").locator("p", { hasText: "Heat" });
  await expect(heatReadout.locator(".name")).toHaveText("Heat");
  await expect(heatReadout.locator(".abs .currentValue")).toHaveText("10");
  await expect(heatReadout.locator(".abs .maximumValue")).toHaveText("100");
  // The shatter debited the seeded time crystal:
  await expect
    .poll(() => page.evaluate(() => game.resPool.get("timeCrystal").value))
    .toBe(0);
});

test("renders a use-all link sized to the stored heat", async ({ page }) => {
  await setupChronoforge(page);

  await expect(useHeatButton(page)).toBeVisible();
  // 500 heat / 100 per shatter = 5:
  await expect(
    useHeatButton(page).locator("a.rightestLink").filter({ hasText: /x5/ }),
  ).toBeVisible();
});

test("clicking use-all shatters the stored heat and empties it", async ({
  page,
}) => {
  await setupChronoforge(page);

  const yearBefore = await page.evaluate(() => game.calendar.year);

  await useHeatButton(page)
    .locator("a.rightestLink")
    .filter({ hasText: /x5/ })
    .click();

  // 5 shatters = 5 years pass:
  await expect
    .poll(() => page.evaluate(() => game.calendar.year))
    .toBe(yearBefore + 5);
  // All the stored heat was spent:
  expect(await page.evaluate(() => game.time.getCFU("blastFurnace").heat)).toBe(
    0,
  );
});

test("no use-all link renders without stored heat", async ({ page }) => {
  await setupChronoforge(page, { furnaceHeat: 0 });

  await expect(useHeatButton(page)).toBeVisible();
  // The link element still renders but is styled hidden when the furnace
  // can't afford it:
  const allLink = useHeatButton(page)
    .locator("a.rightestLink")
    .filter({ hasText: /x\d+/ });
  await expect(allLink).toBeHidden();
});
