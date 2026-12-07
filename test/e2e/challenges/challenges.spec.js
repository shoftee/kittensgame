// E2E: the Challenges tab (classes.tab.ChallengesTab) — panel composition,
// its apply-pending / show-effects buttons, the per-challenge start buttons,
// and the shared reset ("pending") message.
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

// The challenge start buttons live inside the Challenges panel's content.
function challengeBtn(page, name) {
  return page
    .locator(".tabInner.Challenges .panelContainer .btn")
    .filter({ hasText: name });
}

// The reset message is the paragraph the panel writes the pending count into.
function resetMessage(page) {
  return page
    .locator(".tabInner.Challenges .panelContainer")
    .filter({ has: page.locator(".title", { hasText: "Challenges" }) })
    .locator("p", { hasText: "Pending challenges" });
}

// The chronosphere note is a separate paragraph next to the reset message.
function chronoNote(page) {
  return page
    .locator(".tabInner.Challenges .panelContainer")
    .filter({ has: page.locator(".title", { hasText: "Challenges" }) })
    .locator("p", {
      hasText:
        "You won't gain reset bonus from chronospheres at the start of the next run",
    });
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

  test("apply pending button shows the count of two pending challenges", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.challenges.getChallenge("winterIsComing").pending = true;
      game.challenges.getChallenge("anarchy").pending = true;
      game.ui.render();
    });
    await openChallengesTab(page);

    const applyBtn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Apply Pending Changes (2)" });
    await expect(applyBtn).toBeVisible();
  });

  test("renders a start button for each default-unlocked challenge", async ({
    page,
  }) => {
    await openChallengesTab(page);

    for (const label of ["Iron Will", "Winter Has Come", "Anarchy"]) {
      await expect(challengeBtn(page, label)).toBeVisible();
    }

    // A challenge locked by default has no visible start button.
    await expect(challengeBtn(page, "Energy")).toBeHidden();
  });

  test("shows a start button once a non-default challenge is unlocked", async ({
    page,
  }) => {
    await openChallengesTab(page);
    await expect(challengeBtn(page, "Energy")).toBeHidden();

    await page.evaluate(() => {
      game.challenges.getChallenge("energy").unlocked = true;
      game.challengesTab.update();
      game.ui.render();
    });

    await expect(challengeBtn(page, "Energy")).toBeVisible();
  });

  test("shows the pending reset message with the total count of multiple pending challenges", async ({
    page,
  }) => {
    await openChallengesTab(page);
    await page.evaluate(() => {
      game.challenges.getChallenge("winterIsComing").pending = true;
      game.challenges.getChallenge("anarchy").pending = true;
      game.challengesTab.update();
      game.ui.render();
    });
    await expect(resetMessage(page)).toHaveText(
      "Pending challenges: 2. Your game will be reset in order to enable the challenge.",
    );
  });

  test("shows the chronosphere note next to the reset message when a chronosphere is built", async ({
    page,
  }) => {
    await openChallengesTab(page);
    await page.evaluate(() => {
      game.challenges.getChallenge("winterIsComing").pending = true;
      game.bld.get("chronosphere").val = 1;
      game.challengesTab.update();
      game.ui.render();
    });
    await expect(chronoNote(page)).toHaveText(
      "You won't gain reset bonus from chronospheres at the start of the next run. Instead resources will be put into reserves.",
    );
  });

  test("shows the pending reset message and hides it once none are pending", async ({
    page,
  }) => {
    await openChallengesTab(page);
    await page.evaluate(() => {
      game.challenges.getChallenge("winterIsComing").pending = true;
      game.challengesTab.update();
      game.ui.render();
    });
    await expect(resetMessage(page)).toHaveText(
      "Pending challenges: 1. Your game will be reset in order to enable the challenge.",
    );

    await page.evaluate(() => {
      game.challenges.getChallenge("winterIsComing").pending = false;
      game.challengesTab.update();
      game.ui.render();
    });
    await expect(resetMessage(page)).toBeHidden();
  });

  test("updates the pending count in place when challenges are marked via their start buttons", async ({
    page,
  }) => {
    await openChallengesTab(page);

    await challengeBtn(page, "Winter Has Come").click();
    await expect(resetMessage(page)).toHaveText(
      "Pending challenges: 1. Your game will be reset in order to enable the challenge.",
    );

    await challengeBtn(page, "Anarchy").click();
    await expect(resetMessage(page)).toHaveText(
      "Pending challenges: 2. Your game will be reset in order to enable the challenge.",
    );
  });

  test("shows the pending marker on the per-challenge start button and toggles it off on click", async ({
    page,
  }) => {
    await openChallengesTab(page);
    const btn = challengeBtn(page, "Winter Has Come");
    await expect(btn).toBeVisible();
    await expect(btn).not.toContainText("(Pending)");

    await btn.click();
    await page.evaluate(() => {
      game.challengesTab.update();
      game.ui.render();
    });
    await expect(btn).toContainText("(Pending)");

    await btn.click();
    await page.evaluate(() => {
      game.challengesTab.update();
      game.ui.render();
    });
    await expect(btn).not.toContainText("(Pending)");
  });

  test("shows the pending marker on both buttons when two challenges are pending", async ({
    page,
  }) => {
    await openChallengesTab(page);
    await page.evaluate(() => {
      game.challenges.getChallenge("winterIsComing").pending = true;
      game.challenges.getChallenge("anarchy").pending = true;
      game.challengesTab.update();
      game.ui.render();
    });
    await expect(challengeBtn(page, "Winter Has Come")).toContainText(
      "(Pending)",
    );
    await expect(challengeBtn(page, "Anarchy")).toContainText("(Pending)");
  });

  test("shows the completion count on a completed challenge", async ({
    page,
  }) => {
    await openChallengesTab(page);
    await page.evaluate(() => {
      const c = game.challenges.getChallenge("winterIsComing");
      c.on = 3;
      c.researched = true;
      game.challengesTab.update();
      game.ui.render();
    });
    await expect(challengeBtn(page, "Winter Has Come")).toContainText("(3)");
  });

  test("shows the Active marker on the currently played challenge", async ({
    page,
  }) => {
    await openChallengesTab(page);
    await page.evaluate(() => {
      const c = game.challenges.getChallenge("winterIsComing");
      c.active = true;
      game.challengesTab.update();
      game.ui.render();
    });
    await expect(challengeBtn(page, "Winter Has Come")).toContainText("Active");
  });

  test.afterEach(async () => {
    expectNoRealErrors(consoleErrors);
  });
});
