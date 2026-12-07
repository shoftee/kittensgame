// Shared helpers for buildings e2e tests.
const { interceptCoinGecko, observeErrors, loadGame } = require("../helpers");

async function setupBuildingsTest(page) {
  await interceptCoinGecko(page);
  const consoleErrors = observeErrors(page);
  await loadGame(page);
  return consoleErrors;
}

// Unlock and re-stage the warehouse building (a built-in two-stage building:
// Warehouse -> Spaceport) so its staging button renders, then force a
// re-render. This mirrors a real in-game settlement of the warehouse; the
// unlock can happen at any point as long as the view re-renders after.
// stage is the building's stage index (0 = base Warehouse, 1 = Spaceport).
async function setWarehouseStage(page, stage) {
  await page.evaluate(
    ({ stage }) => {
      const bld = game.bld.get("warehouse");
      bld.unlocked = true;
      bld.val = 0;
      bld.on = 0;
      bld.stage = stage;
      // Spaceport is stage 1; unlock it so an upgrade/downgrade link shows.
      bld.stages[1].stageUnlocked = true;
      game.opts.noConfirm = true;
      game.render();
      game.ui.render();
    },
    { stage },
  );
}

// The warehouse staging button. Warehouse has two stages (Warehouse then
// Spaceport), so match either label to keep the locator stable across an
// upgrade/downgrade.
function warehouseButton(page) {
  return page
    .locator(".bldGroupContainer .btn")
    .filter({ hasText: /Warehouse|Spaceport/ })
    .first();
}

// The stage link(s) rendered inside the warehouse button. Only staged
// buildings emit these; addLink renders them as <a href="#"> elements with a
// caret (upgrade) or v (downgrade) glyph. The base BuildingStackableBtn also
// renders batch buy/sell links (+25/-all/etc), so scope to the stage glyphs.
function stageLinks(page) {
  return warehouseButton(page)
    .locator("a[href='#']")
    .filter({
      hasText: /^[\^v]$/,
    });
}

// Enable the built-in automation toggle on the warehouse so its
// toggleAutomationLink renders (the "stage hack": isAutomationEnabled is a
// boolean living on the building's meta). Built units (val) control whether
// the link is enabled.
async function setWarehouseAutomation(page, enabled, val = 1) {
  await page.evaluate(
    ({ enabled, val }) => {
      const bld = game.bld.get("warehouse");
      bld.unlocked = true;
      bld.val = val;
      bld.on = val;
      bld.stage = 0;
      bld.stages[1].stageUnlocked = true;
      bld.isAutomationEnabled = enabled;
      game.opts.noConfirm = true;
      game.render();
      game.ui.render();
    },
    { enabled, val },
  );
}

// The automation toggle link rendered inside the warehouse button, labelled
// A (on) or * (off). Distinct from the ^/v stage links and the batch buy/sell
// links.
function automationLink(page) {
  return warehouseButton(page)
    .locator("a[href='#']")
    .filter({
      hasText: /^[*A]$/,
    });
}

module.exports = {
  setupBuildingsTest,
  setWarehouseStage,
  setWarehouseAutomation,
  warehouseButton,
  stageLinks,
  automationLink,
};
