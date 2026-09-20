// Shared helpers for the workshop e2e tests.
const { interceptCoinGecko, observeErrors, loadGame } = require("../helpers");

async function setupWorkshopTest(page) {
  await interceptCoinGecko(page);
  const consoleErrors = observeErrors(page);
  await loadGame(page);
  return consoleErrors;
}

async function pauseGame(page) {
  await page.evaluate(() => {
    game.isPaused = true;
  });
}

async function openWorkshopTab(page) {
  await page.evaluate(() => {
    const ws = game.bld.get("workshop");
    ws.unlocked = true;
    ws.on = 1;
    ws.val = 1;
    game.science.get("construction").researched = true;
    game.workshopTab.visible = true;
    game.render();
  });

  const tab = page.locator("a.tab.Workshop");
  await tab.waitFor({ state: "visible" });
  await tab.click();
  return tab;
}

const craftButton = (page, label) =>
  page
    .locator(".btn.nosel.modern")
    .filter({ hasText: new RegExp("^" + label) })
    .first();

const panelByTitle = (page, title) =>
  page
    .locator(".tabInner.Workshop .panelContainer")
    .filter({ has: page.locator(".title", { hasText: title }) });

module.exports = {
  setupWorkshopTest,
  pauseGame,
  openWorkshopTab,
  craftButton,
  panelByTitle,
};
