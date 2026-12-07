// E2E: the Reset panel — the Reset button (with its confirm dialog) and the
// instructional breakdown of the karma/paragon/zebra payouts a reset would
// currently grant.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
  expectConfirmDialog,
} = require("../helpers");
const { panel, resetBreakdown, openTimeTab } = require("./helpers");

let consoleErrors;

test.beforeEach(async ({ page }) => {
  await interceptCoinGecko(page);
  consoleErrors = observeErrors(page);
  await loadGame(page);
});

test.afterEach(() => {
  expectNoRealErrors(consoleErrors);
});

test("renders the Reset button and the instructional breakdown", async ({
  page,
}) => {
  await openTimeTab(page);

  const resetPanel = panel(page, "Reset");
  await expect(resetPanel).toBeVisible();

  const resetBtn = resetPanel
    .locator(".btn.modern")
    .filter({ hasText: /^Reset$/ });
  await expect(resetBtn).toBeVisible();

  await expect(resetPanel).toContainText(
    "Resetting the timeline will start the game from the scratch.",
  );
  await expect(resetPanel).toContainText("Karma points");
  await expect(resetPanel).toContainText("Paragon points");
});

test("renders the reset breakdown with correct markup", async ({ page }) => {
  await openTimeTab(page);

  const breakdown = resetBreakdown(page);
  await expect(breakdown.locator("p")).toContainText(
    "Resetting the timeline will start the game from the scratch.",
  );
  await expect(breakdown.locator("p")).toContainText(
    "Resetting at this point will give you:",
  );

  const items = breakdown.locator(".resourceReadout > li");
  await expect(items).toHaveCount(3);

  const names = ["Karma points", "Paragon points", "Zebra hunters"];
  for (let i = 0; i < 3; i++) {
    await expect(items.nth(i).locator(".name")).toHaveText(names[i]);
    await expect(items.nth(i).locator(".bonus .value").first()).toHaveText("0");
  }

  // Bonuses render as a nested list; parens and separators are CSS.
  await expect(items.nth(0).locator(".details > li")).toHaveCount(1);
  await expect(items.nth(0).locator(".details > li")).toHaveText([
    "+0% happiness",
  ]);
  await expect(items.nth(1).locator(".details > li")).toHaveCount(2);
  await expect(items.nth(1).locator(".details > li")).toHaveText([
    "+0% storage",
    "+0% production",
  ]);
  await expect(items.nth(2).locator(".details")).toHaveCount(0);
});

test("renders non-zero reset payouts", async ({ page }) => {
  await page.evaluate(() => {
    // Paused: live ticks clamp kittens.value back to the housing cap
    // (a fresh game has none), which would zero the payout.
    game.isPaused = true;
    game.opts.paused = true;
    game.resPool.get("kittens").value = 100;
    game.science.get("archery").researched = true;
  });
  await openTimeTab(page);

  const items = resetBreakdown(page).locator(".resourceReadout > li");
  await expect(items).toHaveCount(3);

  // 100 kittens: paragon = 100 - 70; karma = floor(DR(185, 5) * 100) /
  // 100 where 185 = (100 - 35) + (100 - 60) * 3 and
  // DR(v, 5) = (sqrt(1 + v / 5 * 8) - 1) / 2; zebra hunters = 1 from the
  // archery perk while karmaZebras < 10.
  await expect(items.nth(0).locator(".bonus > .value")).toHaveText("8.11");
  await expect(items.nth(1).locator(".bonus > .value")).toHaveText("30");
  await expect(items.nth(2).locator(".bonus > .value")).toHaveText("1");

  // The bonus breakdowns render for the non-zero payouts too:
  // happiness = karmaPoints / 100; storage = paragon / 1000 (paragonRatio
  // 1 on a fresh game); production = the paragon DR delta, 0.3 uncapped.
  // Parens/commas are CSS pseudo-elements, not part of the text.
  await expect(items.nth(0).locator(".details > li")).toHaveText([
    "+8.11% happiness",
  ]);
  await expect(items.nth(1).locator(".details > li")).toHaveText([
    "+3% storage",
    "+30% production",
  ]);
});

test("the reset button confirms before resetting", async ({ page }) => {
  await openTimeTab(page);

  expectConfirmDialog(
    page,
    "Are you sure that you want to reset?\n\n" +
      "You will get bonus points for happiness. You will also save your " +
      "achievements and bonus points. You will receive NO BONUS points. " +
      "You will save old bonus points and achievements.",
    { accept: false },
  );

  await panel(page, "Reset")
    .locator(".btn.modern")
    .filter({ hasText: /^Reset$/ })
    .click();

  // Dismissed: the game is untouched.
  await expect(page.locator(".tabInner.Time")).toBeVisible();
});
