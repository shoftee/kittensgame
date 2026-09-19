// Shared helpers for buildings e2e tests.
const { interceptCoinGecko, observeErrors, loadGame } = require("../helpers");

async function setupBuildingsTest(page) {
  await interceptCoinGecko(page);
  const consoleErrors = observeErrors(page);
  await loadGame(page);
  return consoleErrors;
}

// stage: 0 = base Warehouse, 1 = Spaceport.
async function setWarehouseStage(page, stage) {
  await setWarehouse(
    page,
    (bld, { stage }) => {
      bld.stage = stage;
    },
    { stage },
  );
}

// isAutomationEnabled lives on the building meta ("stage hack"); val controls
// whether the link is enabled.
async function setWarehouseAutomation(page, enabled, val = 1) {
  await setWarehouse(
    page,
    (bld, { enabled, val }) => {
      bld.val = val;
      bld.on = val;
      bld.isAutomationEnabled = enabled;
    },
    { enabled, val },
  );
}

function warehouseButton(page) {
  return page
    .locator(".bldGroupContainer .btn")
    .filter({ hasText: /Warehouse|Spaceport/ })
    .first();
}

function stageLinks(page) {
  return warehouseButton(page)
    .locator("a[href='#']")
    .filter({
      hasText: /^[\^v]$/,
    });
}

function automationLink(page) {
  return warehouseButton(page)
    .locator("a[href='#']")
    .filter({
      hasText: /^[*A]$/,
    });
}

// unlockable must be set: BuildingManager.update() reverts unlocked each tick
// otherwise.
async function setWarehouse(page, apply, args = {}) {
  await page.evaluate(
    ({ apply, args }) => {
      const bld = game.bld.get("warehouse");
      bld.unlockable = true;
      bld.unlocked = true;
      bld.val = 0;
      bld.on = 0;
      bld.stages[1].stageUnlocked = true;
      game.opts.noConfirm = true;
      const fn = eval(apply);
      fn(bld, args);
      game.render();
    },
    { apply: apply.toString(), args },
  );
}

module.exports = {
  setupBuildingsTest,
  setWarehouseStage,
  setWarehouseAutomation,
  warehouseButton,
  stageLinks,
  automationLink,
};
