// E2E: the Time tab's panel structure (classes.tab.TimeTab) — the four
// panels (Time, Reset, Chronoforge, Void Space) and their visibility gates.
// Widget internals are covered by the dedicated specs (time-control-wgt,
// accelerate-time, reset-wgt, use-heat, void-space-wgt, fix-cryochamber).
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  interceptCoinGecko,
  observeErrors,
  expectNoRealErrors,
  expectConfirmDialog,
} = require("../helpers");

const panel = (page, title) =>
  page
    .locator(".tabInner.Time .panelContainer")
    .filter({ has: page.locator(".title", { hasText: title }) });

// Anchor the label on .btnTitle: the button's own text node. Stackable
// buttons embed -/+/* job links as SIBLINGS of .btnTitle, so their whole
// textContent is e.g. "Chronocontrol-+" and a whole-button match fails.
const upgradeButton = (page, panelTitle, label) =>
  panel(page, panelTitle)
    .locator(".btn.modern")
    .filter({
      has: page.locator(".btnTitle", { hasText: new RegExp(`^${label}$`) }),
    });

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

// Every void space upgrade (time.js voidspaceUpgrades) with its en label.
// usedCryochambers renders but cannot be built (limitBuild 0) — its buy
// path is the Fix Cryochamber flow.
const VSU_LABELS = [
  { id: "cryochambers", label: "Cryochamber" },
  { id: "voidHoover", label: "Void Hoover" },
  { id: "voidRift", label: "Void Rift" },
  { id: "chronocontrol", label: "Chronocontrol" },
  { id: "voidResonator", label: "Void Resonator" },
  { id: "usedCryochambers", label: "Used Cryochamber", renderOnly: true },
];

// The reset breakdown div: the widget's second padded child, holding the
// instructional message. Exact innerHTML pins the legacy markup.
const resetBreakdown = (page) =>
  panel(page, "Reset")
    .locator("div[style*='padding-top: 20px']")
    .filter({ hasText: "Resetting the timeline" });

// A wallet fat enough to afford every CFU/VSU price in one shot, with the
// panels' own gates opened. Paused so nothing drifts while asserting.
async function seedUpgrades(page) {
  await page.evaluate(() => {
    game.isPaused = true;
    game.opts.paused = true;
    game.workshop.get("chronoforge").researched = true;
    game.science.get("voidSpace").researched = true;
    const wallet = {
      timeCrystal: 100000,
      void: 100000,
      relic: 100000,
      karma: 1000,
      antimatter: 100000,
      gear: 1000,
      temporalFlux: 3000,
    };
    for (const [name, value] of Object.entries(wallet)) {
      const res = game.resPool.get(name);
      res.unlocked = true;
      res.value = value;
    }
  });
}

async function openTimeTab(page) {
  await page.evaluate(() => {
    game.science.get("calendar").researched = true;
    game.unlock({ tabs: ["time"] });
    game.render();
  });
  await page.locator("a.tab.Time").click();
}

test.describe("Time tab panels e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("a fresh tab shows only the Time and Reset panels", async ({ page }) => {
    await openTimeTab(page);

    // All four panels stay in the DOM; the gated ones are display:none.
    await expect(panel(page, "Time")).toBeVisible();
    await expect(panel(page, "Reset")).toBeVisible();
    await expect(panel(page, "Chronoforge")).toBeHidden();
    await expect(panel(page, "Void Space")).toBeHidden();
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
    test(`chronoforge upgrade: ${label} renders and builds`, async ({
      page,
    }) => {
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

  for (const { id, label, renderOnly } of VSU_LABELS) {
    test(`void space upgrade: ${label} renders${renderOnly ? "" : " and builds"}`, async ({
      page,
    }) => {
      await seedUpgrades(page);
      await page.evaluate((id) => {
        game.time.getVSU(id).unlocked = true;
      }, id);
      if (id === "cryochambers") {
        // Cryochambers cap at one per Chronosphere (limitBuild recomputed
        // by calculateEffects, which paused ticks never reach).
        await page.evaluate(() => {
          const chrono = game.bld.get("chronosphere");
          chrono.unlocked = true;
          chrono.on = 1;
          chrono.val = 1;
          const meta = game.time.getVSU("cryochambers");
          meta.calculateEffects(meta, game);
        });
      }
      await openTimeTab(page);

      const btn = upgradeButton(page, "Void Space", label);
      await expect(btn).toBeVisible();
      if (renderOnly) {
        return;
      }
      await btn.click();
      await expect
        .poll(() => page.evaluate((id) => game.time.getVSU(id).val, id))
        .toBe(1);
    });
  }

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
    await expect(panel(page, "Time")).toContainText("Heat: 10 / 100");
    // The shatter debited the seeded time crystal:
    await expect
      .poll(() => page.evaluate(() => game.resPool.get("timeCrystal").value))
      .toBe(0);
  });

  test("the voidSpace tech reveals the Void Space panel", async ({ page }) => {
    await page.evaluate(() => {
      game.science.get("voidSpace").researched = true;
    });
    await openTimeTab(page);

    await expect(panel(page, "Void Space")).toBeVisible();
  });

  test("used cryochambers alone reveal the Void Space panel", async ({
    page,
  }) => {
    await page.evaluate(() => {
      // The load path: cryochambers were used but the tech was never
      // researched — the panel must still appear.
      game.time.getVSU("usedCryochambers").val = 1;
    });
    await openTimeTab(page);

    await expect(panel(page, "Void Space")).toBeVisible();
  });

  test("the reset breakdown pins the exact legacy markup", async ({ page }) => {
    await openTimeTab(page);

    expect(await resetBreakdown(page).evaluate((el) => el.innerHTML)).toBe(
      "Resetting the timeline will start the game from the scratch. " +
        "You will keep all of your statistics and achievements. You may " +
        "receive various game bonuses.<br><br>Resetting at this point " +
        "will give you:<br>Karma points: 0 " +
        '<span style="color:gray;">(+0% happiness)</span>' +
        "<br>Paragon points: 0 " +
        '<span style="color:gray;">(+0% storage, +0% production)</span>' +
        "<br>Zebra hunters: 0",
    );
  });

  test("the reset button confirms before resetting", async ({ page }) => {
    await openTimeTab(page);

    expectConfirmDialog(
      page,
      "Are you sure that you want to reset?\n\n" +
        "You will get bonus points for happiness. You will also save your " +
        "achievements and bonus points. You will receive NO BONUS points. " +
        "You will save old bonus points and achievements.",
      { accept: false },
    );

    await panel(page, "Reset")
      .locator(".btn.modern")
      .filter({ hasText: /^Reset$/ })
      .click();

    // Dismissed: the game is untouched.
    await expect(page.locator(".tabInner.Time")).toBeVisible();
  });
});
