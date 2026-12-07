// Shared helpers for the Village tab e2e tests.
const { expect } = require("@playwright/test");
const { unlockVillageTab } = require("../helpers");

// Add kittens to the settlement and repaint. Catnip is seeded so the
// settlement survives the test: a fresh game starts with none, and kittens
// starve within a tick or two otherwise.
async function addKittens(page, amount) {
  await page.evaluate((count) => {
    game.resPool.get("catnip").value = 1000000;
    for (let i = 0; i < count; i++) {
      game.village.sim.addKitten();
    }
    game.render();
  }, amount);
}

// Unlock the Village tab, then open it.
async function openVillageTab(page) {
  await unlockVillageTab(page);
  await page.locator("a.tab.Village").click();
  await expect(page.locator(".tabInner.Village")).toBeVisible();
}

// A Village tab panel by its title (Jobs / Management / Census / Map).
const villagePanel = (page, title) =>
  page
    .locator(".tabInner.Village .panelContainer")
    .filter({ has: page.locator(".title", { hasText: title }) });

const jobTitle = (page, job) =>
  villagePanel(page, "Jobs").locator(".btnTitle", {
    hasText: new RegExp(`^${job} \\(`),
  });

module.exports = {
  addKittens,
  jobTitle,
  openVillageTab,
  villagePanel,
};
