// E2E: the Challenges tab (classes.tab.ChallengesTab) — panel composition and
// its apply-pending / show-effects buttons.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  expectNoRealErrors,
  expectConfirmDialog,
} = require("../helpers");

// Exact confirmation text from res/i18n/en.json (challendge.btn.confirmation.msg).
const APPLY_PENDING_CONFIRM_MSG =
  "Are you sure you want to start this challenge by resetting the game ?";

// Make the Challenges tab visible (the adjustmentBureau perk gate) and open it.
async function openChallengesTab(page) {
  await page.evaluate(() => {
    game.unlock({ tabs: ["challenges"] });
    game.ui.render();
  });
  await page.locator("a.tab.Challenges").click();
  await expect(page.locator(".tabInner.Challenges")).toBeVisible();
}

test.describe("Challenges tab", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    // Block the hodl bitcoin price request to avoid CORS noise.
    await page.route(
      (url) =>
        url.hostname === "api.coingecko.com" &&
        url.pathname === "/api/v3/simple/price",
      (route) =>
        route.fulfill({
          contentType: "application/json",
          body: JSON.stringify({ bitcoin: { usd: 63918 } }),
        }),
    );

    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("tab is hidden on a fresh game", async ({ page }) => {
    await expect(page.locator("a.tab.Challenges")).toHaveCount(0);
  });

  test("tab appears once the challenges tab unlock is applied", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.unlock({ tabs: ["challenges"] });
      game.ui.render();
    });
    await expect(page.locator("a.tab.Challenges")).toBeVisible();
    await page.locator("a.tab.Challenges").click();
    await expect(page.locator(".tabInner.Challenges")).toBeVisible();
  });

  test("renders the Challenges and Reserves panels", async ({ page }) => {
    await openChallengesTab(page);

    const titles = page.locator(".tabInner.Challenges .panelContainer .title");
    await expect(titles.filter({ hasText: "Challenges" })).toHaveCount(1);
    await expect(
      titles.filter({ hasText: "Reserves: Store Resources in a Safe Place" }),
    ).toHaveCount(1);
  });

  test("apply pending button is hidden on a fresh game", async ({ page }) => {
    await openChallengesTab(page);

    const applyBtn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Apply Pending Changes" });
    await expect(applyBtn).toBeAttached();
    await expect(applyBtn).not.toBeVisible();
  });

  test("apply pending button confirms, then applies on accept", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.challenges.getChallenge("winterIsComing").pending = true;
      game.ui.render();
    });
    await openChallengesTab(page);

    const applyBtn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Apply Pending Changes (1)" });
    await expect(applyBtn).toBeVisible();

    expectConfirmDialog(page, APPLY_PENDING_CONFIRM_MSG);
    await applyBtn.click();

    await expect(applyBtn).not.toBeVisible();
  });

  test("apply pending button keeps the challenge pending on dismiss", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.challenges.getChallenge("winterIsComing").pending = true;
      game.ui.render();
    });
    await openChallengesTab(page);

    const applyBtn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Apply Pending Changes (1)" });
    await expect(applyBtn).toBeVisible();

    expectConfirmDialog(page, APPLY_PENDING_CONFIRM_MSG, { accept: false });
    await applyBtn.click();

    // Dismissing the dialog leaves the challenge pending and the button shown.
    await expect(applyBtn).toBeVisible();
  });

  test("show Challenge effects button is hidden when no effects are listed", async ({
    page,
  }) => {
    await openChallengesTab(page);

    const showEffectsBtn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await expect(showEffectsBtn).toHaveCount(1);
    await expect(showEffectsBtn).not.toBeVisible();
  });

  test("renders one effects summary panel per challenge", async ({ page }) => {
    await openChallengesTab(page);

    const challengeCount = await page.evaluate(
      () => game.challenges.challenges.length,
    );
    const panelCount = await page.evaluate(
      () => game.challengesTab.challengeEffects.length,
    );
    expect(panelCount).toBe(challengeCount);
  });

  test.afterEach(async () => {
    expectNoRealErrors(consoleErrors);
  });
});
