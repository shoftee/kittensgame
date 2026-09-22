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
  unlockVillageTab,
  expectConfirmDialog,
} = require("../helpers");

async function setupLoadouts(page) {
  await unlockVillageTab(page);
  await page.evaluate(() => {
    game.prestige.getPerk("engeneering").researched = true;
    // Skip the delete-confirmation dialog in the delete test:
    game.opts.noConfirm = true;
    // Default loadouts are opt-in; seed them so buttons exist:
    game.village.loadoutController.toggleDefaultLoadouts();
    game.render();
  });
  await page.locator("a.tab.Village").click();
  await expect(page.locator(".tabInner.Village")).toBeVisible();
}

const loadoutWidget = (page) => page.locator(".loadout");

const loadoutButton = (page, title) =>
  loadoutWidget(page).locator(".btn").filter({ hasText: title }).first();

const pinLink = (page, title) =>
  loadoutButton(page, title)
    .locator("a[href='#']")
    .filter({ hasText: /^[[](?:v| )]$/ })
    .first();

const editRootLink = (page, title) =>
  loadoutButton(page, title).locator("a.saveLink").first();

const loadoutTitles = (page) =>
  page.evaluate(() =>
    game.village.loadoutController.loadouts.map((l) => l.title),
  );

async function seedJobs(page) {
  await page.evaluate(() => {
    for (let i = 0; i < 4; i++) {
      game.village.sim.addKitten();
    }
    game.village.assignJob({ name: "woodcutter" }, 2);
    game.village.assignJob({ name: "farmer" }, 2);
  });
}

async function deleteLoadout(page, title) {
  const saveLink = loadoutButton(page, title).locator("a.saveLink");
  const deleteLink = loadoutButton(page, title)
    .locator("a.dropdown-link")
    .filter({ hasText: /^X$/ });
  await saveLink.hover();
  await expect(deleteLink).toBeVisible();
  await deleteLink.click();
}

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
    await unlockVillageTab(page);
    await page.locator("a.tab.Village").click();
    await expect(page.locator(".tabInner.Village")).toBeVisible();

    await expect(loadoutWidget(page)).toHaveCSS("visibility", "hidden");
  });

  test("renders a button per loadout with a pin link and edit dropdown", async ({
    page,
  }) => {
    await setupLoadouts(page);

    const titles = await loadoutTitles(page);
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
    const titles = await loadoutTitles(page);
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
    const titles = await loadoutTitles(page);
    const title = titles[0];

    await seedJobs(page);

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
    });
    const titles = await loadoutTitles(page);
    const title = titles[titles.length - 1];
    await expect(loadoutButton(page, title)).toBeVisible();

    await deleteLoadout(page, title);

    await expect(loadoutButton(page, title)).toHaveCount(0);
  });

  test("single delete asks for confirmation when confirmations are on", async ({
    page,
  }) => {
    await setupLoadouts(page);
    await page.evaluate(() => {
      game.opts.noConfirm = false;
      game.village.loadoutController.loadouts.push(
        new com.nuclearunicorn.game.village.Loadout(game),
      );
      game.render();
    });
    const titles = await loadoutTitles(page);
    const title = titles[titles.length - 1];
    await expect(loadoutButton(page, title)).toBeVisible();

    expectConfirmDialog(
      page,
      `Are you sure you want to delete the ${title} loadout?`,
    );
    await deleteLoadout(page, title);

    await expect(loadoutButton(page, title)).toHaveCount(0);
  });

  test("delete-all wipes every loadout after a confirmation dialog", async ({
    page,
  }) => {
    await setupLoadouts(page);

    const before = await loadoutTitles(page);
    expect(before.length).toBeGreaterThan(0);

    expectConfirmDialog(page, "Are you sure you want to delete ALL loadouts?");
    await loadoutWidget(page)
      .locator("a.loadoutHref")
      .filter({ hasText: "Delete all loadouts" })
      .click();

    await expect(loadoutWidget(page).locator(".btn")).toHaveCount(0);
    expect(await loadoutTitles(page)).toEqual([]);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
