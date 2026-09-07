// E2E: the loadout buttons (com.nuclearunicorn.game.ui.LoadoutButton) in the
// village tab's Management panel. The engineering perk gates the whole panel;
// each button renders the loadout title plus a pin link and an edit-links
// dropdown (save / rename / delete).
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const LOADOUT_PANEL = ".loadout";

async function setupLoadouts(page) {
  await page.evaluate(() => {
    game.prestige.getPerk("engeneering").researched = true;
    // The Village tab's evaluateLocks requires a kitten signal:
    game.resPool.get("kittens").unlocked = true;
    // The job panel (and the loadout buttons inside it) is hidden in
    // iron-will games with no kittens:
    game.ironWill = false;
    // Skip the delete-confirmation dialog in the delete test:
    game.opts.noConfirm = true;
    game.unlock({ tabs: ["village"] });
    // Default loadouts are opt-in; seed them so buttons exist:
    game.village.loadoutController.toggleDefaultLoadouts();
    game.render();
    game.ui.render();
  });
  await page.locator("a.tab.Village").click();
  await expect(page.locator(".tabInner.Village")).toBeVisible();
}

const loadoutButton = (page, title) =>
  page.locator(`${LOADOUT_PANEL} .btn`).filter({ hasText: title }).first();

const pinLink = (page, title) =>
  loadoutButton(page, title)
    .locator("a[href='#']")
    .filter({ hasText: /^[[](?:v| )]$/ })
    .first();

const editRootLink = (page, title) =>
  loadoutButton(page, title).locator("a.saveLink").first();

test.describe("Loadout buttons e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("loadout panel is hidden without the engineering perk", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("kittens").unlocked = true;
      game.unlock({ tabs: ["village"] });
      game.render();
      game.ui.render();
    });
    await page.locator("a.tab.Village").click();
    await expect(page.locator(".tabInner.Village")).toBeVisible();

    await expect(page.locator(LOADOUT_PANEL)).toHaveCSS("visibility", "hidden");
  });

  test("renders a button per loadout with a pin link and edit dropdown", async ({
    page,
  }) => {
    await setupLoadouts(page);

    // Default loadouts ship with the game (Balanced, Farming, ...):
    const titles = await page.evaluate(() =>
      game.village.loadoutController.loadouts.map((l) => l.title),
    );
    expect(titles.length).toBeGreaterThan(0);

    for (const title of titles.slice(0, 2)) {
      await expect(loadoutButton(page, title)).toBeVisible();
      await expect(pinLink(page, title)).toHaveText("[ ]");
      await expect(editRootLink(page, title)).toBeVisible();
    }
  });

  test("pinning a loadout flips its state and the link label", async ({
    page,
  }) => {
    await setupLoadouts(page);
    const titles = await page.evaluate(() =>
      game.village.loadoutController.loadouts.map((l) => l.title),
    );
    const title = titles[0];

    await expect(pinLink(page, title)).toHaveText("[ ]");
    await pinLink(page, title).click();

    await expect(pinLink(page, title)).toHaveText("[v]");
    const pinned = await page.evaluate(
      (t) =>
        game.village.loadoutController.loadouts.find((l) => l.title === t)
          .pinned,
      title,
    );
    expect(pinned).toBe(true);
  });

  test("saving a loadout stores the current job assignments", async ({
    page,
  }) => {
    await setupLoadouts(page);
    const titles = await page.evaluate(() =>
      game.village.loadoutController.loadouts.map((l) => l.title),
    );
    const title = titles[0];

    // Add kittens and assign jobs so the saved snapshot is non-trivial:
    await page.evaluate(() => {
      for (let i = 0; i < 4; i++) {
        game.village.sim.addKitten();
      }
      game.village.assignJob({ name: "woodcutter" }, 2);
      game.village.assignJob({ name: "farmer" }, 2);
    });

    await editRootLink(page, title).click();

    const savedJobs = await page.evaluate((t) => {
      const loadout = game.village.loadoutController.loadouts.find(
        (l) => l.title === t,
      );
      return loadout.jobs.map((j) => ({ name: j.name, value: j.value }));
    }, title);
    const totalAssigned = savedJobs.reduce((sum, j) => sum + j.value, 0);
    expect(totalAssigned).toBeGreaterThan(0);
  });

  test("deleting a loadout removes its button", async ({ page }) => {
    await setupLoadouts(page);

    // Make a fresh non-default loadout so deleting it doesn't fight the
    // defaults' reset logic:
    await page.evaluate(() => {
      game.village.loadoutController.loadouts.push(
        new com.nuclearunicorn.game.village.Loadout(game),
      );
      game.render();
      game.ui.render();
    });
    const titles = await page.evaluate(() =>
      game.village.loadoutController.loadouts.map((l) => l.title),
    );
    const title = titles[titles.length - 1];
    await expect(loadoutButton(page, title)).toBeVisible();

    // Open the edit dropdown, then click the "X" (delete) entry (noConfirm is
    // on by default in tests, so no confirmation dialog appears). Dropdown
    // entries render as a.dropdown-link and carry only their title text:
    const saveLink = loadoutButton(page, title).locator("a.saveLink");
    const deleteLink = loadoutButton(page, title)
      .locator("a.dropdown-link")
      .filter({ hasText: /^X$/ });
    await saveLink.hover();
    await expect(deleteLink).toBeVisible();
    await deleteLink.click();

    await expect(loadoutButton(page, title)).toHaveCount(0);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
