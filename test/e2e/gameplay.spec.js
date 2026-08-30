// E2E gameplay test: clicking "Gather catnip" increases stored catnip.
const { test, expect } = require("@playwright/test");
const { waitForGamePage } = require("./helpers");

test("clicking Gather catnip increases the catnip reserve", async ({
  page,
}) => {
  await page.goto("/");
  await waitForGamePage(page);

  // Let the game settle, then read the current catnip value.
  await page.waitForFunction(() => window.gamePage.calendar.day > 1, null, {
    timeout: 30000,
  });
  const before = await page.evaluate(
    () => window.gamePage.resPool.get("catnip").value,
  );

  // Click the Gather catnip button (a .btn with title text "Gather catnip").
  await page
    .locator(".btn")
    .filter({ hasText: "Gather catnip" })
    .first()
    .click();

  // Busy-loop until catnip strictly exceeds the pre-click value.
  await page.waitForFunction(
    (prev) => {
      const v = window.gamePage.resPool.get("catnip").value;
      return v > prev;
    },
    before,
    { timeout: 15000 },
  );

  const after = await page.evaluate(
    () => window.gamePage.resPool.get("catnip").value,
  );
  expect(after).toBeGreaterThan(before);
});
