// E2E coverage for tab switching under the persistent per-tab DOM: each tab
// has one content div that stays mounted, switches to clean tabs show the
// frozen content without rebuilding, only a structural ui.render() dirties
// hidden tabs, and React tab state plus bus subscriptions survive switches.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  interceptCoinGecko,
  observeErrors,
  expectNoRealErrors,
  unlockTab,
  unlockVillageTab,
} = require("../helpers");

const link = (page, tabId) => page.locator(`a.tab.${tabId}`);
const container = (page, tabId) => page.locator(`.tabInner.${tabId}`);

async function switchTo(page, tabId) {
  await link(page, tabId).click();
  await expect(link(page, tabId)).toHaveClass(/activeTab/);
  await expect(container(page, tabId)).toBeVisible();
}

// Counts bus subscriptions (what useUiUpdate registers) and classic
// tab.render() invocations from the moment it is installed.
async function instrument(page) {
  await page.evaluate(() => {
    window.__subs = { total: 0, live: 0 };
    const bus = window.bus;
    const origOn = bus.on.bind(bus);
    const origOff = bus.off.bind(bus);
    bus.on = (...args) => {
      window.__subs.total += 1;
      window.__subs.live += 1;
      return origOn(...args);
    };
    bus.off = (...args) => {
      window.__subs.live -= 1;
      return origOff(...args);
    };

    window.__renders = {};
    for (const tab of game.tabs) {
      window.__renders[tab.tabId] = 0;
      const original = tab.render.bind(tab);
      tab.render = (c) => {
        window.__renders[tab.tabId] += 1;
        return original(c);
      };
    }
  });
}

// Rebuilds empty the tab's content div, so the identity of its first child
// is the "was this tab rebuilt" probe. Nodes are parked on window to compare
// inside the page.
async function captureContent(page, tabId) {
  await page.evaluate((id) => {
    window.__nodes = window.__nodes || {};
    window.__nodes[id] = document.querySelector(
      `.tabInner.${id}`,
    ).firstElementChild;
  }, tabId);
}

async function contentUnchanged(page, tabId) {
  return page.evaluate((id) => {
    const el = document.querySelector(`.tabInner.${id}`);
    return el.firstElementChild === window.__nodes[id];
  }, tabId);
}

// The Achievements tab is off on a fresh game; unlocking it exercises the
// React whole-tab path under switches.
const unlockAchievements = (page) => unlockTab(page, ["achievements"]);

test.describe("Tab switching e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("boot lands on Bonfire with the fallback cleared", async ({ page }) => {
    await expect(link(page, "Bonfire")).toHaveClass(/activeTab/);
    await expect(container(page, "Bonfire")).toBeVisible();
    await expect(page.locator("#bootFallback")).toHaveCount(0);
  });

  test("hidden tabs keep their DOM mounted", async ({ page }) => {
    await unlockVillageTab(page);
    await switchTo(page, "Village");

    await expect(container(page, "Bonfire")).toBeHidden();
    await expect(container(page, "Bonfire")).toHaveCount(1);
  });

  test("switching back to a clean tab keeps its content", async ({ page }) => {
    await unlockVillageTab(page);
    await switchTo(page, "Village");
    await captureContent(page, "Village");

    await switchTo(page, "Bonfire");
    await switchTo(page, "Village");

    expect(await contentUnchanged(page, "Village")).toBe(true);
  });

  test("clean switches do not re-render visited tabs", async ({ page }) => {
    await instrument(page);
    await unlockVillageTab(page);

    await switchTo(page, "Village");
    await switchTo(page, "Bonfire");
    await switchTo(page, "Village");
    await switchTo(page, "Bonfire");
    await switchTo(page, "Village");
    await switchTo(page, "Bonfire");

    // Each tab renders exactly once: Bonfire rebuilt by the unlock's render
    // (it is the active tab then), Village on first visit. Every switch
    // after that rebuilds nothing.
    const renders = await page.evaluate(() => window.__renders);
    expect(renders.Village).toBe(1);
    expect(renders.Bonfire).toBe(1);
  });

  test("a structural render rebuilds the active tab and dirties hidden ones", async ({
    page,
  }) => {
    await unlockVillageTab(page);
    await switchTo(page, "Village");
    await captureContent(page, "Village");
    await switchTo(page, "Bonfire");
    await captureContent(page, "Bonfire");
    await instrument(page);

    await page.evaluate(() => game.ui.render());
    // The active tab re-renders through its cached React root: the render
    // runs, and the tree reconciles in place keeping node identity.
    const activeRenders = await page.evaluate(() => window.__renders);
    expect(activeRenders.Bonfire).toBe(1);
    expect(await contentUnchanged(page, "Bonfire")).toBe(true);

    // The hidden tab was dirtied; its switch re-renders through the cached
    // root, which also reconciles in place and keeps node identity.
    await switchTo(page, "Village");
    const renders = await page.evaluate(() => window.__renders);
    expect(renders.Village).toBe(1);
    expect(await contentUnchanged(page, "Village")).toBe(true);
  });

  test("React tab state survives clean switches", async ({ page }) => {
    await unlockAchievements(page);
    await switchTo(page, "Achievements");

    const panel = container(page, "Achievements")
      .locator(".panelContainer")
      .filter({ has: page.locator(".title", { hasText: "Achievements" }) });
    await panel.locator(".toggle").click();
    await expect(panel.locator(".toggle")).toHaveText("+");

    await captureContent(page, "Achievements");
    await switchTo(page, "Bonfire");
    await switchTo(page, "Achievements");

    expect(await contentUnchanged(page, "Achievements")).toBe(true);
    await expect(panel.locator(".toggle")).toHaveText("+");
    await expect(panel.locator(".container")).toBeHidden();
  });

  test("React tab subscriptions do not leak across repeated switches", async ({
    page,
  }) => {
    await instrument(page);
    await unlockAchievements(page);

    await switchTo(page, "Achievements");
    await expect(
      container(page, "Achievements").locator(".panelContainer").first(),
    ).toBeVisible();
    const baseline = await page.evaluate(() => window.__subs);
    expect(baseline.total).toBe(1);
    expect(baseline.live).toBe(1);

    for (let i = 0; i < 4; i++) {
      await switchTo(page, "Bonfire");
      await switchTo(page, "Achievements");
    }

    const after = await page.evaluate(() => window.__subs);
    expect(after.total).toBe(1);
    expect(after.live).toBe(1);
  });
});
