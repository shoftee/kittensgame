// E2E: the toolbar's KGNet login indicator and popup.
const { test, expect } = require("@playwright/test");
const { loadGame } = require("../helpers");

const loginLink = (page) =>
  page.locator("#headerToolbar .kgnet-login-link-container");
const popup = (page) => page.locator("#headerToolbar .login-popup");

async function setLoggedIn(page) {
  await page.evaluate(() => {
    game.server.userProfile = { id: "test_user", email: "a@b.com" };
    game.lastBackup = Date.now();
    game.render();
    game.ui.render();
  });
}

// Set how long ago the save was last backed up, in days.
async function setLastBackup(page, daysAgo) {
  await page.evaluate((d) => {
    game.lastBackup = Date.now() - d * 24 * 60 * 60 * 1000;
    game.render();
    game.ui.render();
  }, daysAgo);
}

test("toolbar renders the login indicator on a fresh game", async ({
  page,
}) => {
  await loadGame(page);

  const container = page.locator("#headerToolbar .icons-container");
  await expect(container).toBeVisible();
  await expect(loginLink(page)).toContainText("Log in");
});

test("clicking the login indicator opens the login popup", async ({ page }) => {
  await loadGame(page);

  await loginLink(page).click();

  await expect(popup(page)).toBeVisible({ timeout: 15000 });
  await expect(popup(page).locator(".last-backup")).toContainText(
    "Last backup:",
  );
  await expect(popup(page).locator("#kgnet-email")).toBeVisible();
  await expect(popup(page).locator("#kgnet-password")).toBeVisible();
  await expect(popup(page).locator("a", { hasText: "login" })).toBeVisible();
  // Register opens the registration site in a new tab (no in-app handler).
  const register = popup(page).locator("a", { hasText: "register" });
  await expect(register).toBeVisible();
  await expect(register).toHaveAttribute(
    "href",
    "http://kittensgame.com/ui/register",
  );
  await expect(register).toHaveAttribute("target", "_blank");
});

test("the login popup shows how old the last backup is", async ({ page }) => {
  await loadGame(page);
  await setLastBackup(page, 3);

  await loginLink(page).click();
  await expect(popup(page)).toBeVisible({ timeout: 15000 });
  await expect(popup(page).locator(".last-backup")).toContainText(
    "3.0 days ago",
  );
});

test("the login popup warns when the last backup is old", async ({ page }) => {
  await loadGame(page);
  await setLastBackup(page, 10);

  await loginLink(page).click();
  await expect(popup(page)).toBeVisible({ timeout: 15000 });
  // A backup older than 7 days shows the hazard warning spans.
  await expect(popup(page).locator(".last-backup .hazard")).toHaveCount(2);
  await expect(popup(page).locator(".last-backup")).toContainText(
    "10.0 days ago",
  );
});

test("the login popup closes on Escape", async ({ page }) => {
  await loadGame(page);

  await loginLink(page).click();
  await expect(popup(page)).toBeVisible({ timeout: 15000 });

  await page.keyboard.press("Escape");
  await expect(popup(page)).toBeHidden();
});

test("clicking the login indicator again closes the login popup", async ({
  page,
}) => {
  await loadGame(page);

  await loginLink(page).click();
  await expect(popup(page)).toBeVisible({ timeout: 15000 });

  // Clicking the indicator toggles the popup shut.
  await loginLink(page).click();
  await expect(popup(page)).toBeHidden();
});

test("the toolbar shows online once a user profile is set", async ({
  page,
}) => {
  await loadGame(page);
  await setLoggedIn(page);

  await expect(
    page.locator("#headerToolbar .kgnet-login-link.status-indicator-online"),
  ).toContainText("Online");
});

test("submitting the login form with a valid response puts the toolbar online", async ({
  page,
}) => {
  // Intercept exactly the KGNet login POST (localhost server URL) and return
  // a fake profile, so the form reaches the "logged in" state without a real
  // server.
  const loginUrl = "http://localhost:7780/user/login/";
  await page.route(loginUrl, (route) => {
    expect(route.request().url()).toBe(loginUrl);
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({ id: "test_user", email: "a@b.com" }),
    });
  });

  await loadGame(page);
  await loginLink(page).click();
  await expect(popup(page)).toBeVisible({ timeout: 15000 });

  await page.fill("#kgnet-email", "a@b.com");
  await page.fill("#kgnet-password", "secret");
  await popup(page).locator("a", { hasText: "login" }).click();

  // The fulfilled profile is applied and the indicator flips online.
  await expect(
    page.locator("#headerToolbar .kgnet-login-link.status-indicator-online"),
  ).toBeVisible({ timeout: 15000 });
  await expect(
    page.locator("#headerToolbar .kgnet-login-link.status-indicator-online"),
  ).toContainText("Online");
});

test("the login popup lists the profile and cloud saves when logged in", async ({
  page,
}) => {
  await loadGame(page);
  await setLoggedIn(page);
  await page.evaluate(() => {
    game.server.saveData = [
      {
        guid: "abc123def",
        label: "main",
        size: 1000,
        index: { calendar: { year: 3, day: 2 } },
        timestamp: Date.now(),
        archived: false,
      },
    ];
    game.render();
    game.ui.render();
  });

  await loginLink(page).click();
  await expect(popup(page)).toBeVisible({ timeout: 15000 });

  await expect(popup(page).locator(".userProfile")).toContainText("test_user");
  await expect(popup(page).locator(".link.logout")).toBeVisible();

  const saveRecord = popup(page).locator(".save-record:not(.header)").first();
  await expect(saveRecord).toContainText("main");
  await expect(saveRecord).toContainText("Year 3, day 2");
});

test("logging out clears the user profile", async ({ page }) => {
  await loadGame(page);
  await setLoggedIn(page);

  await loginLink(page).click();
  await expect(popup(page)).toBeVisible({ timeout: 15000 });

  await popup(page).locator(".link.logout").click();
  await page.waitForFunction(() => game.server.userProfile === null, null, {
    timeout: 15000,
  });

  await expect(
    page.locator("#headerToolbar .kgnet-login-link.status-indicator-offline"),
  ).toBeVisible({ timeout: 15000 });
});
