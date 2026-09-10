// E2E tests for the Badges panel's browser-only surface: the container
// renders inside the Achievements tab, the header shows real counts, badges
// reveal as they unlock, and the fantasticFurColor badge styles from the
// leader's fur color. Row logic itself is pinned by the WBadgesPanel unit
// tests; game-state rules live in the achievements manager.
const { expect, test } = require("@playwright/test");
const {
  loadGame,
  interceptCoinGecko,
  observeErrors,
  expectNoRealErrors,
} = require("../helpers");

async function openBadgesPanel(page) {
  await page.evaluate(() => {
    window.gamePage.resPool.get("unicorns").value = 1;
    window.gamePage.achievements.update();
    window.gamePage.updateModel();
    window.gamePage.render();
    window.gamePage.ui.render();
  });
  await page.waitForFunction(
    () => document.querySelector("a.tab.Achievements") !== null,
    null,
    { timeout: 10000 },
  );
  const achTabBtn = page.locator("a.tab.Achievements");
  await achTabBtn.click();
  await expect(achTabBtn).toHaveClass(/activeTab/);
}

test.describe("Badges panel e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("renders the badges container with locked badges as ???", async ({
    page,
  }) => {
    await openBadgesPanel(page);

    const container = page.locator(".badges-container");
    await expect(container).toBeVisible();

    const lockedBadges = await page.evaluate(() => {
      const spans = document.querySelectorAll(".badges-container span.badge");
      return Array.from(spans).map((span) => ({
        className: span.className,
        text: span.textContent,
        title: span.title,
      }));
    });
    expect(lockedBadges.length).toBeGreaterThan(0);
    const locked = lockedBadges.filter(
      (b) => !b.className.includes("unlocked"),
    );
    expect(locked.length).toBeGreaterThan(0);
    for (const badge of locked) {
      expect(badge.text).toBe("???");
      expect(badge.title).toBe("???");
    }
  });

  test("badges header shows real counts", async ({ page }) => {
    await openBadgesPanel(page);

    const header = await page.evaluate(() => {
      window.gamePage.stats.getStat("totalResets").val = 50;
      window.gamePage.achievements.update();
      window.gamePage.updateModel();
      window.gamePage.render();
      window.gamePage.ui.render();
      return document.querySelector(".badges-container .achievement-header")
        .textContent;
    });
    expect(header).toBe("Basges: 1 out of 20");
  });

  test("unlocked badge shows its title and description", async ({ page }) => {
    await openBadgesPanel(page);

    await page.evaluate(() => {
      window.gamePage.stats.getStat("totalResets").val = 50;
      window.gamePage.achievements.update();
      window.gamePage.updateModel();
      window.gamePage.render();
      window.gamePage.ui.render();
    });

    const lotus = await page.evaluate(() => {
      const spans = document.querySelectorAll(".badges-container span.badge");
      return Array.from(spans)
        .filter((span) => span.className.includes("unlocked"))
        .map((span) => ({ text: span.textContent, title: span.title }));
    });
    expect(lotus).toContainEqual({
      text: "Lotus Eater",
      title: "Have more than 50 total resets",
    });
  });

  test("fantasticFurColor badge takes the leader's fur color class", async ({
    page,
  }) => {
    await openBadgesPanel(page);

    await page.evaluate(() => {
      window.gamePage.village.leader = {
        name: "Testy",
        surname: "McTestface",
        color: 1,
        variety: 1,
        rank: 1,
        trait: { name: "engineer" },
      };
      window.gamePage.achievements.unlockBadge("fantasticFurColor");
      window.gamePage.updateModel();
      window.gamePage.render();
      window.gamePage.ui.render();
    });

    const furClass = await page.evaluate(() => {
      const spans = document.querySelectorAll(".badges-container span.badge");
      return Array.from(spans)
        .map((span) => span.className)
        .find((className) => className.includes("color-"));
    });
    expect(furClass).toBeDefined();
    expect(furClass).toContain("name");
    expect(furClass).toMatch(/color-[a-z#0-9]+/);
    expect(furClass).toContain("variety-");
  });

  test("fully hidden badges are not rendered", async ({ page }) => {
    await openBadgesPanel(page);

    const hidden = await page.evaluate(() => {
      const names = Array.from(
        document.querySelectorAll(".badges-container span.badge"),
      ).map((span) => span.title);
      return {
        oldPollution: names.includes(
          "Get Carbon Sequestration with no pollution.",
        ),
      };
    });
    expect(hidden.oldPollution).toBe(false);
  });
});
