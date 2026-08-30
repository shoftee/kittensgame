// E2E: the staging building button (StagingBldBtn) renders upgrade/downgrade
// links for a building with unlockable stages. Warehouse is a built-in
// two-stage building (Warehouse -> Spaceport), so it exercises this view.
const { test, expect } = require("@playwright/test");
const {
  setupBuildingsTest,
  setWarehouseStage,
  setWarehouseAutomation,
  warehouseButton,
  stageLinks,
  automationLink,
} = require("./helpers");

test.describe("Buildings staging button e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupBuildingsTest(page);
  });

  test("renders an upgrade link at the base stage", async ({ page }) => {
    await setWarehouseStage(page, 0);

    await expect(warehouseButton(page)).toBeVisible();
    await expect(stageLinks(page)).toHaveCount(1);
    await expect(stageLinks(page).first()).toHaveText("^");
  });

  test("renders a downgrade link once fully upgraded", async ({ page }) => {
    await setWarehouseStage(page, 1);

    await expect(warehouseButton(page)).toBeVisible();
    await expect(stageLinks(page)).toHaveCount(1);
    await expect(stageLinks(page).first()).toHaveText("v");
  });

  test("renders no stage links when the next stage is locked", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const bld = game.bld.get("warehouse");
      bld.unlocked = true;
      bld.val = 0;
      bld.on = 0;
      bld.stage = 0;
      bld.stages[1].stageUnlocked = false;
      game.opts.noConfirm = true;
      game.render();
      game.ui.render();
    });

    await expect(warehouseButton(page)).toBeVisible();
    await expect(stageLinks(page)).toHaveCount(0);
  });

  test("clicking the upgrade link advances the building stage", async ({
    page,
  }) => {
    await setWarehouseStage(page, 0);

    await expect(stageLinks(page).first()).toHaveText("^");
    await stageLinks(page).first().click();

    await expect(page.locator(".bldGroupContainer")).toContainText("Spaceport");
    expect(await page.evaluate(() => game.bld.get("warehouse").stage)).toBe(1);
  });

  test("renders an enabled automation toggle link labelled A when automation is on", async ({
    page,
  }) => {
    await setWarehouseAutomation(page, true);

    await expect(warehouseButton(page)).toBeVisible();
    await expect(automationLink(page)).toHaveCount(1);
    await expect(automationLink(page).first()).toHaveText("A");
  });

  test("renders an automation toggle link labelled * when automation is off", async ({
    page,
  }) => {
    await setWarehouseAutomation(page, false);

    await expect(warehouseButton(page)).toBeVisible();
    await expect(automationLink(page)).toHaveCount(1);
    await expect(automationLink(page).first()).toHaveText("*");
  });

  test("clicking the automation toggle link flips the automation state", async ({
    page,
  }) => {
    await setWarehouseAutomation(page, false);

    // automation starts off: shows *
    await expect(automationLink(page).first()).toHaveText("*");
    await automationLink(page).first().click();

    // the model's isAutomationEnabled flips to true
    expect(
      await page.evaluate(() => game.bld.get("warehouse").isAutomationEnabled),
    ).toBe(true);
  });

  test.afterEach(() => {
    const { expectNoRealErrors } = require("../helpers");
    expectNoRealErrors(consoleErrors);
  });
});
