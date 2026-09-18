// E2E: the diplomacy tab's race panel headers and collapse controls.
const { test, expect } = require("@playwright/test");
const {
  setupDiplomacyTest,
  openTradeTab,
  unlockRace,
  expectNoRealErrors,
} = require("./helpers");

const racePanel = (page, raceTitle) =>
  page
    .locator(".panelContainer")
    .filter({ has: page.locator(".title", { hasText: raceTitle }) });

const attitude = (page, raceTitle) =>
  racePanel(page, raceTitle).locator(".title .attitude");

const expandAllLink = (page) =>
  page.locator(".expandAllBar a", { hasText: "Expand all" });

const collapseAllLink = (page) =>
  page.locator(".expandAllBar a", { hasText: "Collapse all" });

test.describe("Diplomacy race panel headers e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupDiplomacyTest(page);
  });

  async function openTradeFor(page, races) {
    for (const { name, options } of races) {
      await unlockRace(page, name, options);
    }
    await openTradeTab(page);
    await racePanel(page, "Lizards").waitFor();
  }

  test("marks a positive-standing race friendly in the title", async ({
    page,
  }) => {
    await openTradeFor(page, [{ name: "lizards", options: {} }]);

    await expect(racePanel(page, "Lizards").locator(".title")).toContainText(
      "Lizards",
    );
    await expect(attitude(page, "Lizards")).toHaveText("friendly");
  });

  test("marks a neutral-standing race neutral in the title", async ({
    page,
  }) => {
    await openTradeFor(page, [
      { name: "lizards", options: {} },
      { name: "sharks", options: {} },
    ]);

    await expect(attitude(page, "Sharks")).toHaveText("neutral");
  });

  test("collapses every race panel from the collapse-all link", async ({
    page,
  }) => {
    await openTradeFor(page, [
      { name: "lizards", options: {} },
      { name: "sharks", options: {} },
    ]);

    await collapseAllLink(page).click();

    for (const raceTitle of ["Lizards", "Sharks"]) {
      await expect(racePanel(page, raceTitle).locator(".toggle")).toHaveText(
        "+",
      );
      await expect(
        racePanel(page, raceTitle).locator(".trade-race"),
      ).toBeHidden();
    }
    expect(
      await page.evaluate(() => game.diplomacy.get("lizards").collapsed),
    ).toBe(true);
    expect(
      await page.evaluate(() => game.diplomacy.get("sharks").collapsed),
    ).toBe(true);
  });

  test("expands every race panel from the expand-all link", async ({
    page,
  }) => {
    await openTradeFor(page, [
      { name: "lizards", options: {} },
      { name: "sharks", options: {} },
    ]);
    await page.evaluate(() => {
      game.diplomacy.get("lizards").collapsed = true;
      game.diplomacy.get("sharks").collapsed = true;
      game.render();
    });
    await expect(
      racePanel(page, "Lizards").locator(".trade-race"),
    ).toBeHidden();

    await expandAllLink(page).click();

    for (const raceTitle of ["Lizards", "Sharks"]) {
      await expect(racePanel(page, raceTitle).locator(".toggle")).toHaveText(
        "-",
      );
      await expect(
        racePanel(page, raceTitle).locator(".trade-race"),
      ).toBeVisible();
    }
    expect(
      await page.evaluate(() => game.diplomacy.get("lizards").collapsed),
    ).toBe(false);
    expect(
      await page.evaluate(() => game.diplomacy.get("sharks").collapsed),
    ).toBe(false);
  });

  test("restores a race panel collapsed from the saved race state", async ({
    page,
  }) => {
    await openTradeFor(page, [
      { name: "lizards", options: {} },
      { name: "sharks", options: {} },
    ]);
    await page.evaluate(() => {
      game.diplomacy.get("lizards").collapsed = true;
      game.render();
    });

    await expect(racePanel(page, "Lizards").locator(".toggle")).toHaveText("+");
    await expect(
      racePanel(page, "Lizards").locator(".trade-race"),
    ).toBeHidden();
    await expect(racePanel(page, "Sharks").locator(".toggle")).toHaveText("-");
    await expect(
      racePanel(page, "Sharks").locator(".trade-race"),
    ).toBeVisible();
  });

  test("toggling a single race panel persists to the race", async ({
    page,
  }) => {
    await openTradeFor(page, [{ name: "lizards", options: {} }]);
    const toggle = racePanel(page, "Lizards").locator(".toggle");

    await toggle.click();
    await expect(toggle).toHaveText("+");
    expect(
      await page.evaluate(() => game.diplomacy.get("lizards").collapsed),
    ).toBe(true);

    await toggle.click();
    await expect(toggle).toHaveText("-");
    expect(
      await page.evaluate(() => game.diplomacy.get("lizards").collapsed),
    ).toBe(false);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
