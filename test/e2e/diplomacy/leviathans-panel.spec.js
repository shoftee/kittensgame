// E2E: the leviathans (elders) panel in the trade tab.
const { test, expect } = require("../fixtures");
const {
  setupDiplomacyTest,
  openTradeTab,
  unlockRace,
  unlockRaces,
} = require("./helpers");
const { resAmount } = require("../helpers");

const elderPanel = (page) =>
  page
    .locator(".panelContainer")
    .filter({ has: page.locator(".title", { hasText: "Leviathans" }) });

const elderInfo = (page) => elderPanel(page).locator(".left > div").nth(0);

const feedBtn = (page) => elderPanel(page).locator(".right .btn.modern").nth(0);

const autoPinnedBtn = (page) =>
  page.locator("div[aria-description^='Turning auto-pin on and off']");

const autopinLink = (page) => autoPinnedBtn(page).locator("a");

const leviathansPin = (page) =>
  page.locator("#leftColumnViewport .pin-link", {
    hasText: "Trade Leviathans",
  });

test.describe("Diplomacy leviathans panel e2e", () => {
  test.beforeEach(async ({ page }) => {
    await setupDiplomacyTest(page);
  });

  async function openTradeForLeviathans(page, options = {}) {
    await unlockRace(page, "leviathans", { duration: 410, ...options });
    await openTradeTab(page);
    await elderPanel(page).waitFor();
  }

  test("renders the feed elders button with its exact label", async ({
    page,
  }) => {
    await openTradeForLeviathans(page);

    await expect(feedBtn(page)).toHaveText("Feed elders");
  });

  test("shows only the time-to-leave line while the elders are unfed", async ({
    page,
  }) => {
    await openTradeForLeviathans(page);

    await expect(elderInfo(page)).toHaveText("Time to leave: 1y 10d");
  });

  test("shows the elder energy line while the elders are fed", async ({
    page,
  }) => {
    await openTradeForLeviathans(page, { energy: 3.5 });

    await expect(elderInfo(page)).toHaveText(
      "Energy: 3.5 / 5Time to leave: 1y 10d",
    );
  });

  test("shows the bcoin price line with antimatter researched", async ({
    page,
  }) => {
    await openTradeForLeviathans(page);
    await page.evaluate(() => {
      game.science.get("antimatter").researched = true;
      game.isPaused = true;
      game.opts.hodl = false;
      game.calendar.cryptoPrice = 0.12345;
      game.render();
    });

    await expect(elderInfo(page)).toContainText("B-coin price:");
    await expect(elderInfo(page).locator("span")).toHaveText("0.12345R");
  });

  test("feeding elders converts necrocorns into energy", async ({ page }) => {
    await openTradeForLeviathans(page);
    await page.evaluate(() => {
      game.resPool.get("necrocorn").value = 5;
      game.resPool.get("necrocorn").unlocked = true;
      game.render();
    });

    await feedBtn(page).click();

    await expect(resAmount(page, "necrocorn")).toHaveText("4");
    await expect(page.locator("#gameLog")).toContainText(
      "Elder gods are pleased",
    );
    await expect(elderInfo(page)).toContainText("Energy: 1 / 5");
  });

  test("feeding elders without necrocorns displeases them", async ({
    page,
  }) => {
    await openTradeForLeviathans(page, { duration: 410, energy: 0 });
    await page.evaluate(() => {
      game.isPaused = true;
    });

    await feedBtn(page).click();

    await expect(elderInfo(page)).toHaveText("Time to leave: 0d");
    await expect(page.locator("#gameLog")).toContainText(
      "Elder gods are displeased",
    );
  });

  test("shift-clicking the feed button sacrifices a big batch of necrocorns at once", async ({
    page,
  }) => {
    await openTradeForLeviathans(page);
    await page.evaluate(() => {
      game.resPool.get("necrocorn").value = 5;
      game.resPool.get("necrocorn").unlocked = true;
      game.render();
    });

    await feedBtn(page).click({ modifiers: ["Shift"] });

    await expect(resAmount(page, "necrocorn")).toHaveText("0");
    await expect(elderInfo(page)).toContainText("Energy: 5 / 5");
  });

  test("ctrl-clicking the feed button sacrifices the configured batch size", async ({
    page,
  }) => {
    await openTradeForLeviathans(page);
    await page.evaluate(() => {
      game.opts.batchSize = 2;
      game.resPool.get("necrocorn").value = 5;
      game.resPool.get("necrocorn").unlocked = true;
      game.render();
    });

    await feedBtn(page).click({ modifiers: ["Control"] });

    await expect(resAmount(page, "necrocorn")).toHaveText("3");
    await expect(elderInfo(page)).toContainText("Energy: 2 / 5");
  });

  test("renders the auto-pin button with its label and an unpinned indicator", async ({
    page,
  }) => {
    await openTradeForLeviathans(page, { autoPinned: false });

    await expect(autoPinnedBtn(page).locator(".btnTitle")).toHaveText(
      "Turn on auto-pin",
    );
    await expect(autopinLink(page)).toHaveText("[ ]");
  });

  test("toggles the auto-pin state and label on each click", async ({
    page,
  }) => {
    await openTradeForLeviathans(page, { autoPinned: false });

    await autoPinnedBtn(page).click();
    await expect(autoPinnedBtn(page).locator(".btnTitle")).toHaveText(
      "Turn off auto-pin",
    );

    await autoPinnedBtn(page).click();
    await expect(autoPinnedBtn(page).locator(".btnTitle")).toHaveText(
      "Turn on auto-pin",
    );
  });

  test("marks the leviathans pinned automatically when they arrive with auto-pin on", async ({
    page,
  }) => {
    await unlockRaces(page, ["lizards", "leviathans"], {
      autoPinned: true,
      duration: 0,
    });
    await openTradeTab(page);
    await elderPanel(page).waitFor();

    await page.evaluate(() => game.diplomacy.unlockElders());

    await expect(elderPanel(page)).toBeVisible();
    await expect(elderInfo(page)).toHaveText(/Time to leave: [1-9]/);
    await expect(autopinLink(page)).toHaveText("[v]");
    await expect(leviathansPin(page)).toHaveCount(1);
  });

  test("auto-pinned button tooltip shows correct text", async ({ page }) => {
    await openTradeForLeviathans(page, { autoPinned: false });

    await autopinLink(page).hover();
    await expect(page.locator("#tooltip")).toContainText(
      "Turning auto-pin on and off. When it is on, leviathans get pinned as soon as they arrive",
    );
  });

  test("clicking the pin link toggles the manual pin state", async ({
    page,
  }) => {
    await openTradeForLeviathans(page, { pinned: false });

    await expect(autopinLink(page)).toHaveText("[ ]");
    await expect(autopinLink(page)).toHaveAttribute("title", "Unpinned");

    await autopinLink(page).click();
    await expect(autopinLink(page)).toHaveText("[v]");
    await expect(autopinLink(page)).toHaveAttribute("title", "Pinned");
    await expect(leviathansPin(page)).toHaveCount(1);

    await autopinLink(page).click();
    await expect(autopinLink(page)).toHaveText("[ ]");
    await expect(autopinLink(page)).toHaveAttribute("title", "Unpinned");
    await expect(leviathansPin(page)).toHaveCount(0);
  });
});
