// E2E tests for the Achievements panel's browser-only surface: header
// counts, locked achievements as ???, hidden achievements appearing on
// unlock, unethical class, and star rendering. Row logic itself is pinned by
// the WAchievementsPanel unit tests; game-state rules live in the
// achievements manager.
const { expect, test } = require("@playwright/test");
const {
  loadGame,
  interceptCoinGecko,
  observeErrors,
  expectNoRealErrors,
} = require("../helpers");

async function openAchievementsPanel(page) {
  await page.evaluate(() => {
    window.gamePage.resPool.get("unicorns").value = 1;
    window.gamePage.achievements.unlockAchievement("unicornConspiracy");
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

test.describe("Achievements panel e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("renders locked achievements as ??? with an empty star", async ({
    page,
  }) => {
    await openAchievementsPanel(page);

    const locked = await page.evaluate(() => {
      const spans = document.querySelectorAll(
        ".tabInner.Achievements span.achievement:not(.badge)",
      );
      return Array.from(spans)
        .filter((span) => !span.className.includes("unlocked"))
        .map((span) => ({ text: span.textContent, title: span.title }));
    });
    expect(locked.length).toBeGreaterThan(0);
    for (const row of locked) {
      expect(row.text).toMatch(/^\?\?\?(☆)?$/);
      expect(row.title).toBe("???");
    }
  });

  test("header counts exclude unethical achievements", async ({ page }) => {
    await openAchievementsPanel(page);

    await page.evaluate(() => {
      window.gamePage.achievements.unlockAchievement("youMonster");
      window.gamePage.updateModel();
      window.gamePage.render();
      window.gamePage.ui.render();
    });

    const header = await page.evaluate(() => {
      const el = document.querySelector(
        ".tabInner.Achievements .achievement-header",
      );
      // The header node's text excludes the star span child.
      return el.firstChild.textContent;
    });
    expect(header).toBe("Achievements: 1 out of 26");
  });

  test("unethical achievement gets the unethical class when unlocked", async ({
    page,
  }) => {
    await openAchievementsPanel(page);

    await page.evaluate(() => {
      window.gamePage.achievements.unlockAchievement("youMonster");
      window.gamePage.updateModel();
      window.gamePage.render();
      window.gamePage.ui.render();
    });

    const unethical = await page.evaluate(() => {
      const spans = document.querySelectorAll(
        ".tabInner.Achievements span.achievement",
      );
      return Array.from(spans)
        .filter((span) => span.className.includes("unethical"))
        .map((span) => ({ className: span.className, text: span.textContent }));
    });
    expect(unethical.length).toBe(1);
    expect(unethical[0].className).toContain("unlocked");
    expect(unethical[0].text).toBe("You Monster☆");
  });

  test("star div renders with title and fill state", async ({ page }) => {
    await openAchievementsPanel(page);

    await page.evaluate(() => {
      window.gamePage.achievements.unlockAchievement("spaceOddity");
      window.gamePage.achievements.unlockStarAchievement("spaceOddity");
      window.gamePage.updateModel();
      window.gamePage.render();
      window.gamePage.ui.render();
    });

    const star = await page.evaluate(() => {
      const spans = document.querySelectorAll(
        ".tabInner.Achievements span.achievement",
      );
      for (const span of spans) {
        if (span.className.includes("starUnlocked")) {
          const star = span.querySelector("div.star");
          return star
            ? { className: span.className, starTitle: star.title }
            : null;
        }
      }
      return null;
    });
    expect(star).not.toBeNull();
    expect(star.className).toContain("starUnlocked");
    expect(star.starTitle).toBe(
      "Get Moon Program in IW without any paragon points",
    );
  });

  test("locked starred achievement renders an empty star with ??? title", async ({
    page,
  }) => {
    await openAchievementsPanel(page);

    const star = await page.evaluate(() => {
      const spans = document.querySelectorAll(
        ".tabInner.Achievements span.achievement",
      );
      for (const span of spans) {
        if (
          !span.className.includes("unlocked") &&
          span.querySelector("div.star")
        ) {
          const star = span.querySelector("div.star");
          return {
            text: span.textContent,
            className: span.className,
            starTitle: star.title,
          };
        }
      }
      return null;
    });
    expect(star).not.toBeNull();
    expect(star.text).toBe("???☆");
    expect(star.starTitle).toBe("???");
    expect(star.className).not.toContain("starUnlocked");
  });

  test("hidden achievement appears only after unlocking", async ({ page }) => {
    await openAchievementsPanel(page);

    const before = await page.evaluate(() => {
      const spans = document.querySelectorAll(
        ".tabInner.Achievements span.achievement",
      );
      return Array.from(spans).some((span) =>
        span.textContent.includes("The Elder Legacy"),
      );
    });

    await page.evaluate(() => {
      window.gamePage.achievements.unlockAchievement("theElderLegacy");
      window.gamePage.updateModel();
      window.gamePage.render();
      window.gamePage.ui.render();
    });

    const after = await page.evaluate(() => {
      const spans = document.querySelectorAll(
        ".tabInner.Achievements span.achievement",
      );
      const span = Array.from(spans).find((s) =>
        s.textContent.includes("The Elder Legacy"),
      );
      return span
        ? { className: span.className, text: span.textContent }
        : null;
    });
    expect(before).toBe(false);
    expect(after).not.toBeNull();
    expect(after.className).toContain("unlocked");
  });
});
