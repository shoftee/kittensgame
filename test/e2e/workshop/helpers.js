// Shared helpers for the workshop e2e tests.
const { loadGame } = require("../helpers");

async function setupWorkshopTest(page) {
  await loadGame(page);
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
    .locator(".btn.modern")
    .filter({ hasText: new RegExp("^" + label) })
    .first();

const panelByTitle = (page, title) =>
  page
    .locator(".tabInner.Workshop .panelContainer")
    .filter({ has: page.locator(".title", { hasText: title }) });

const stuffTable = (page) =>
  page
    .locator(".tabInner.Workshop td.craftStuffPanel")
    .filter({ hasText: "Stuff" });

const stuffValue = (page, name) =>
  stuffTable(page).locator("tr").filter({ hasText: name }).locator("td").nth(1);

module.exports = {
  setupWorkshopTest,
  pauseGame,
  openWorkshopTab,
  craftButton,
  panelByTitle,
  stuffTable,
  stuffValue,
};
