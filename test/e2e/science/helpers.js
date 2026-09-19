const { expect } = require("@playwright/test");
const { interceptCoinGecko, observeErrors, loadGame } = require("../helpers");

async function setupScienceTest(page) {
  await interceptCoinGecko(page);
  const consoleErrors = observeErrors(page);
  await loadGame(page);
  return consoleErrors;
}

async function openScienceTab(page) {
  await page.evaluate(() => {
    game.unlock({ tabs: ["science"] });
    game.render();
  });
  const tab = page.locator("a.tab.Science");
  await tab.waitFor({ state: "visible", timeout: 15000 });
  await tab.click();
  await expect(page.locator(".tabInner.Science")).toBeVisible();
}

function sciencePanel(page, title) {
  return page
    .locator(".tabInner.Science .panelContainer")
    .filter({ has: page.locator(".title", { hasText: title }) });
}

function policiesPanel(page) {
  return sciencePanel(page, "Policies");
}

function metaphysicsPanel(page) {
  return sciencePanel(page, "Metaphysics");
}

function techBtn(page, label) {
  return page
    .locator(".tabInner.Science .btn")
    .filter({ hasText: label })
    .first();
}

function panelBtn(page, panel, label) {
  const name = new RegExp(`^${label}(\\((Complete|Blocked)\\))?$`);
  return panel.locator(".btn").filter({ hasText: name }).first();
}

module.exports = {
  setupScienceTest,
  openScienceTab,
  sciencePanel,
  policiesPanel,
  metaphysicsPanel,
  techBtn,
  panelBtn,
};
