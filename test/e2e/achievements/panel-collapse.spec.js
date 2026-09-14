// E2E: the Achievements tab's two blocks (achievements, badges) render
// inside classic Panel shells — .panelContainer with a .title header and a
// .toggle collapse control — not plopped straight into the tab.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  interceptCoinGecko,
  observeErrors,
  expectNoRealErrors,
} = require("../helpers");

// The panel titles are the classic panel labels (the "Basges" typo is
// intentional in en.json).
const achievementsPanel = (page) =>
  page
    .locator(".tabInner.Achievements .panelContainer")
    .filter({ has: page.locator(".title", { hasText: "Achievements" }) });

const badgesPanel = (page) =>
  page
    .locator(".tabInner.Achievements .panelContainer")
    .filter({ has: page.locator(".title", { hasText: "Basges" }) });

async function openAchievementsTab(page) {
  await page.evaluate(() => {
    game.resPool.get("unicorns").value = 1;
    game.achievements.update();
    game.updateModel();
    game.render();
    game.ui.render();
  });
  await page.waitForFunction(
    () => document.querySelector("a.tab.Achievements") !== null,
    null,
    { timeout: 10000 },
  );
  await page.locator("a.tab.Achievements").click();
  await expect(page.locator("a.tab.Achievements")).toHaveClass(/activeTab/);
}

test.describe("Achievements panel shells e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("both blocks render inside panel containers with titles", async ({
    page,
  }) => {
    await openAchievementsTab(page);

    const achievements = achievementsPanel(page);
    const badges = badgesPanel(page);
    await expect(achievements).toHaveCount(1);
    await expect(badges).toHaveCount(1);
    await expect(achievements.locator(".title")).toHaveText("Achievements");
    await expect(badges.locator(".title")).toHaveText("Basges");
  });

  test("panel content is nested inside the shell's container", async ({
    page,
  }) => {
    await openAchievementsTab(page);

    await expect(
      achievementsPanel(page).locator(".container .achievement-header"),
    ).toBeVisible();
    await expect(
      badgesPanel(page).locator(".container .badges-container"),
    ).toBeVisible();
  });

  test("each shell has a collapse toggle that starts expanded", async ({
    page,
  }) => {
    await openAchievementsTab(page);

    for (const panel of [achievementsPanel(page), badgesPanel(page)]) {
      const toggle = panel.locator(".toggle");
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveText("-");
      await expect(toggle).not.toHaveClass(/collapsed/);
    }
  });

  test("clicking the toggle collapses and restores the shell", async ({
    page,
  }) => {
    await openAchievementsTab(page);

    const toggle = achievementsPanel(page).locator(".toggle");
    const container = achievementsPanel(page).locator(".container");

    await toggle.click();
    await expect(toggle).toHaveText("+");
    await expect(toggle).toHaveClass(/collapsed/);
    await expect(container).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveText("-");
    await expect(toggle).not.toHaveClass(/collapsed/);
    await expect(container).toBeVisible();
  });

  test("Enter on the toggle collapses the shell", async ({ page }) => {
    await openAchievementsTab(page);

    const toggle = badgesPanel(page).locator(".toggle");
    await toggle.focus();
    await page.keyboard.press("Enter");

    await expect(toggle).toHaveText("+");
    await expect(badgesPanel(page).locator(".container")).toBeHidden();
  });

  test("collapse state survives a tab re-render", async ({ page }) => {
    await openAchievementsTab(page);

    await achievementsPanel(page).locator(".toggle").click();
    await expect(achievementsPanel(page).locator(".toggle")).toHaveText("+");

    // A full re-render recreates the tab's panels; the manager's panelData
    // must restore the collapsed state into the fresh shells.
    await page.evaluate(() => {
      game.render();
      game.ui.render();
    });

    await expect(achievementsPanel(page).locator(".toggle")).toHaveText("+");
    await expect(achievementsPanel(page).locator(".container")).toBeHidden();
  });
});
