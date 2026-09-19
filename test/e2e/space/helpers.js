// Shared helpers for the Space tab specs.
const { expect } = require("@playwright/test");

async function openSpaceTab(page) {
  await page.evaluate(() => {
    game.unlock({ tabs: ["space"] });
    game.render();
  });
  await page.locator("a.tab.Space").click();
  await expect(page.locator(".tabInner.Space")).toBeVisible();
}

const gcPanel = (page) =>
  page
    .locator(".tabInner.Space .panelContainer")
    .filter({ has: page.locator(".title", { hasText: "Ground Control" }) });

const gcButtonTitles = (page) => gcPanel(page).locator(".btn .btnTitle");

const gcMissionButton = (page, label) =>
  gcPanel(page).locator(".btn").filter({ hasText: label });

module.exports = { openSpaceTab, gcPanel, gcButtonTitles, gcMissionButton };
