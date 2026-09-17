// E2E: the Void Space panel — visibility gates, the Fix Cryochamber button
// (including shift/ctrl click modifiers and the global buyType flow), and
// the void-space upgrade stackable buttons.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");
const {
  panel,
  openTimeTab,
  seedUpgrades,
  setupCryochambers,
} = require("./helpers");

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

const FIX_LABEL = "Fix Cryochamber";

// The Fix Cryochamber button in the rendered Time tab.
const fixButton = (page) =>
  page.locator(".tabInner.Time .btn").filter({ hasText: FIX_LABEL });

let consoleErrors;

test.beforeEach(async ({ page }) => {
  await interceptCoinGecko(page);
  consoleErrors = observeErrors(page);
  await loadGame(page);
});

test.afterEach(() => {
  expectNoRealErrors(consoleErrors);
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

    const btn = panel(page, "Void Space")
      .locator(".btn.modern")
      .filter({
        has: page.locator(".btnTitle", {
          hasText: new RegExp(`^${label}$`),
        }),
      });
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

test("renders the Fix Cryochamber button inside the padded container", async ({
  page,
}) => {
  await page.evaluate(() => {
    game.science.get("calendar").researched = true;
    game.workshop.get("chronoforge").researched = true;
    game.unlock({ tabs: ["time"] });
    // The Fix button's visibility gate: usedCryochambers != 0.
    game.time.getVSU("usedCryochambers").val = 1;
    game.render();
  });
  await openTimeTab(page);

  await expect(fixButton(page)).toBeVisible();
});

test("adds a cryochambers stackable button once a void-space upgrade is used", async ({
  page,
}) => {
  await page.evaluate(() => {
    game.science.get("calendar").researched = true;
    game.science.get("voidSpace").researched = true;
    game.workshop.get("chronoforge").researched = true;
    game.workshop.get("tachyonModerator").researched = true;
    game.unlock({ tabs: ["time"], voidSpace: ["cryochambers"] });
    const vsu = game.time.getVSU("cryochambers");
    vsu.val = 1;
    game.render();
  });
  await page.locator("a.tab.Time").click();

  // The cryochambers stackable button shows its on/val counter in its name;
  // anchor at the start so "Used Cryochamber (x/y)" doesn't match:
  const cryoBtn = page
    .locator(".tabInner.Time .btn")
    .filter({ hasText: /^Cryochamber \(/ });
  await expect(cryoBtn).toBeVisible();
  await expect(cryoBtn).toHaveText(/Cryochamber \(0\/1\)/);
});

test("button is hidden when the chronoforge upgrade is not researched", async ({
  page,
}) => {
  // Tab unlocked, cryochambers used, resources stocked — but chronoforge
  // (the button's own gate in updateVisible) not researched.
  await page.evaluate(() => {
    game.science.get("calendar").researched = true;
    game.unlock({ tabs: ["time"] });
    const tc = game.resPool.get("timeCrystal");
    tc.unlocked = true;
    tc.value = 100000;
    const vsu = game.time.getVSU("usedCryochambers");
    vsu.val = 3;
    vsu.unlocked = true;
    game.render();
  });
  await page.locator("a.tab.Time").click();
  await expect(page.locator(".tabInner.Time")).toBeVisible();

  await expect(fixButton(page)).not.toBeVisible();
});

test("plain click fixes exactly one cryochamber", async ({ page }) => {
  await setupCryochambers(page, { used: 3 });

  await expect(fixButton(page)).toBeVisible();
  await fixButton(page).click();

  const used = await page.evaluate(
    () => game.time.getVSU("usedCryochambers").val,
  );
  expect(used).toBe(2);
});

test("shift-click fixes all remaining cryochambers", async ({ page }) => {
  await setupCryochambers(page, { used: 5 });

  await expect(fixButton(page)).toBeVisible();
  await fixButton(page).click({ modifiers: ["Shift"] });

  const used = await page.evaluate(
    () => game.time.getVSU("usedCryochambers").val,
  );
  expect(used).toBe(0);
});

test("ctrl-click fixes a batch of 10 (clamped to remaining)", async ({
  page,
}) => {
  await setupCryochambers(page, { used: 4 });

  await expect(fixButton(page)).toBeVisible();
  await fixButton(page).click({ modifiers: ["Control"] });

  const used = await page.evaluate(
    () => game.time.getVSU("usedCryochambers").val,
  );
  expect(used).toBe(0);
});

test("global buyType leaked from a prior buyItem does not trigger buy-all", async ({
  page,
}) => {
  // core.js's buyItem sets the GLOBAL `buyType = "all"` on shift-click.
  // FixCryochamber's own buyItem shadows it with `var buyType;` and must
  // not observe the leaked value — a plain click must fix exactly one even
  // after a shift-click polluted the global.
  await setupCryochambers(page, { used: 3 });

  // Pollute the global the same way core.js does.
  await page.evaluate(() => {
    window.buyType = "all";
  });

  await expect(fixButton(page)).toBeVisible();
  await fixButton(page).click(); // plain click, no modifiers

  const used = await page.evaluate(
    () => game.time.getVSU("usedCryochambers").val,
  );
  expect(used).toBe(2);
});

test("button disappears once every cryochamber is fixed", async ({ page }) => {
  await setupCryochambers(page, { used: 1 });

  await expect(fixButton(page)).toBeVisible();
  await fixButton(page).click();

  await expect(fixButton(page)).not.toBeVisible();
});
