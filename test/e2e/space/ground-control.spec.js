// E2E: the Ground Control panel of the Space tab and the "hide complete
// missions" checkbox. Pins the tab's own render/update logic: the program
// buttons it builds from game.space.programs, their visibility following
// unlock state, and the checkbox's toggle-and-re-render path.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");
const { openSpaceTab, gcPanel, gcButtonTitles } = require("./helpers");

test.describe("Space tab ground control e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("renders the Ground Control panel titled exactly and Orbital Launch as its only visible mission", async ({
    page,
  }) => {
    await openSpaceTab(page);

    const panel = gcPanel(page);
    await expect(panel.locator("> .title")).toHaveText("Ground Control");

    const visibleButtons = page.locator(
      ".tabInner.Space .panelContainer .btn:visible .btnTitle",
    );
    await expect(visibleButtons).toHaveCount(1);
    await expect(
      gcButtonTitles(page).filter({ hasText: "Orbital Launch" }),
    ).toHaveText("Orbital Launch");
  });

  test("reveals a mission's button once its program unlocks", async ({
    page,
  }) => {
    await openSpaceTab(page);

    await expect(
      gcButtonTitles(page).filter({ hasText: "Moon Mission" }),
    ).toBeHidden();

    await page.evaluate(() => {
      game.space.getProgram("moonMission").unlocked = true;
    });

    await expect(
      gcButtonTitles(page).filter({ hasText: "Moon Mission" }),
    ).toBeVisible();
  });

  test("the hide-complete checkbox starts unchecked and reflects the flag", async ({
    page,
  }) => {
    await openSpaceTab(page);

    const checkbox = page.locator("#toggleResearched");
    await expect(checkbox).toBeVisible();
    await expect(checkbox).not.toBeChecked();
    await expect(page.locator("label[for='toggleResearched']")).toHaveText(
      "Hide complete missions",
    );
    expect(await gameFlag(page)).toBe(false);
  });

  test("checking the box hides completed missions only, leaving in-flight ones visible", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const orbitalLaunch = game.space.getProgram("orbitalLaunch");
      orbitalLaunch.val = 1;
      orbitalLaunch.on = 1;
      const moonMission = game.space.getProgram("moonMission");
      moonMission.unlocked = true;
      moonMission.val = 1;
      moonMission.on = 0;
    });
    await openSpaceTab(page);

    const orbitalLaunch = gcButtonTitles(page).filter({
      hasText: "Orbital Launch",
    });
    const moonMission = gcButtonTitles(page).filter({
      hasText: "Moon Mission",
    });
    await expect(orbitalLaunch).toBeVisible();
    await expect(moonMission).toBeVisible();

    await page.click("#toggleResearched");

    expect(await gameFlag(page)).toBe(true);
    await expect(page.locator("#toggleResearched")).toBeChecked();
    await expect(orbitalLaunch).toBeHidden();
    await expect(moonMission).toBeVisible();
  });

  test("the hide-complete flag survives a save and reload", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const orbitalLaunch = game.space.getProgram("orbitalLaunch");
      orbitalLaunch.val = 1;
      orbitalLaunch.on = 1;
    });
    await openSpaceTab(page);
    await page.click("#toggleResearched");
    expect(await gameFlag(page)).toBe(true);

    await page.evaluate(() => game.save());
    await loadGame(page);
    await openSpaceTab(page);

    await expect(page.locator("#toggleResearched")).toBeChecked();
    expect(await gameFlag(page)).toBe(true);
    await expect(
      gcButtonTitles(page).filter({ hasText: "Orbital Launch" }),
    ).toBeHidden();
  });

  test("checking the box hides completed missions and re-renders checked", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.space.getProgram("orbitalLaunch").on = 1;
    });
    await openSpaceTab(page);

    const orbitalLaunch = gcButtonTitles(page).filter({
      hasText: "Orbital Launch",
    });
    await expect(orbitalLaunch).toBeVisible();

    await page.click("#toggleResearched");

    // The tab's own re-render runs inside the click handler: the flag is set
    // and the rebuilt checkbox comes back checked.
    expect(await gameFlag(page)).toBe(true);
    await expect(page.locator("#toggleResearched")).toBeChecked();
    await expect(orbitalLaunch).toBeHidden();

    await page.click("#toggleResearched");

    expect(await gameFlag(page)).toBe(false);
    await expect(page.locator("#toggleResearched")).not.toBeChecked();
    await expect(orbitalLaunch).toBeVisible();
  });
});

async function gameFlag(page) {
  return page.evaluate(() => game.space.hideResearched);
}
