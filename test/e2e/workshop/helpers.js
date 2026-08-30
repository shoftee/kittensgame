// Shared helpers for the workshop craft-button e2e tests.
const { interceptCoinGecko, observeErrors, loadGame } = require("../helpers");

async function setupWorkshopTest(page) {
  await interceptCoinGecko(page);
  const consoleErrors = observeErrors(page);
  await loadGame(page);
  return consoleErrors;
}

// Build a workshop (so the workshop tab is visible) and research construction
// (so the craft panel renders), then open the tab. Real game data: the tab is
// visible once a workshop is built, and the craft panel is only shown once the
// `construction` tech is researched.
async function openWorkshopTab(page) {
  await page.evaluate(() => {
    const ws = game.bld.get("workshop");
    ws.unlocked = true;
    ws.on = 1;
    ws.val = 1;
    game.science.get("construction").researched = true;
    // Tab visibility is computed once at load; force it visible now that the
    // workshop exists.
    game.workshopTab.visible = true;
    game.render();
    game.ui.render();
  });

  const tab = page.locator("a.tab.Workshop");
  await tab.waitFor({ state: "visible", timeout: 15000 });
  await tab.click();
  return tab;
}

// The "Wooden Beam" craft button in the workshop tab's craft panel — a real
// craft that is unlocked from the start.
function craftButton(page) {
  return page
    .locator(".btn.nosel.modern")
    .filter({ hasText: /^Wooden Beam/ })
    .first();
}

module.exports = {
  setupWorkshopTest,
  openWorkshopTab,
  craftButton,
};
