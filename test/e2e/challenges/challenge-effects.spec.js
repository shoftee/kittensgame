// E2E: ChallengeEffectsPanel behavior — the show/hide toggle flips
// detailedChallengeInfo and reveals panels; each panel lists the player's
// current net benefit from its challenge (completed bonuses scaled by
// completions, plus active-run penalty rows while the challenge is being
// played); locked challenges render nothing.
const { expect, test } = require("@playwright/test");
const {
  loadGame,
  interceptCoinGecko,
  observeErrors,
  expectNoRealErrors,
} = require("../helpers");

async function openChallengesTab(page) {
  await page.evaluate(() => {
    game.unlock({ tabs: ["challenges"] });
    game.ui.render();
  });
  await page.locator("a.tab.Challenges").click();
  await expect(page.locator(".tabInner.Challenges")).toBeVisible();
}

// Set challenge states like a loaded save (completion counts + active flags),
// recalculate their effects and refresh the caches the panels read.
async function setChallenges(page, states) {
  await page.evaluate((challengeStates) => {
    for (const [name, state] of Object.entries(challengeStates)) {
      const challenge = game.challenges.getChallenge(name);
      if (state.unlocked !== undefined) {
        challenge.unlocked = state.unlocked;
      }
      challenge.on = state.on ?? 0;
      challenge.active = state.active ?? false;
      challenge.calculateEffects(challenge, game);
    }
    game.challenges.updateEffectCached();
    game.challengesTab.update();
    game.ui.render();
  }, states);
}

// Run one classic tab update pass — what the tick loop does after the
// button handler flips detailedChallengeInfo.
async function tabUpdate(page) {
  await page.evaluate(() => {
    game.challengesTab.update();
    game.ui.render();
  });
}

// All effect panels as [{title, rows}] pairs, in DOM order. Panels still
// waiting for content are omitted; a panel that never appears simply isn't
// in the result, so assertions on it fail on the missing key.
async function grabAllPanelRows(page) {
  const handle = await page.waitForFunction(() => {
    const panels = Array.from(
      document.querySelectorAll(".tabInner.Challenges .panelContainer"),
    );
    if (panels.length === 0) {
      return null;
    }
    return panels
      .map((p) => ({
        title: p.querySelector(".title")?.textContent,
        rows: Array.from(p.querySelectorAll("ul li")).map(
          (li) => li.textContent,
        ),
      }))
      .filter((panel) => panel.rows.length > 0);
  });
  return handle.jsonValue();
}

async function grabPanelRows(page, titlePart) {
  const handle = await page.waitForFunction((title) => {
    const panel = Array.from(
      document.querySelectorAll(".tabInner.Challenges .panelContainer"),
    ).find((p) => p.querySelector(".title")?.textContent.includes(title));
    if (!panel) {
      return null;
    }
    return Array.from(panel.querySelectorAll("ul li")).map(
      (li) => li.textContent,
    );
  }, titlePart);
  return handle.jsonValue();
}

test.describe("Challenge effects panels", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
    await openChallengesTab(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("toggle stays hidden until some challenge has effects to show", async ({
    page,
  }) => {
    const showBtn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await expect(showBtn).toBeHidden();

    await setChallenges(page, { winterIsComing: { on: 1 } });
    await expect(showBtn).toBeVisible();
  });

  test("toggle shows effect panels and flips its own label", async ({
    page,
  }) => {
    const showBtn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await expect(showBtn).not.toBeVisible();

    await setChallenges(page, { winterIsComing: { on: 1 } });

    await expect(showBtn).toBeVisible();
    await showBtn.click();
    await tabUpdate(page);
    await expect(
      page
        .locator(".tabInner.Challenges .btn")
        .filter({ hasText: "Hide Challenge effects" }),
    ).toBeVisible();

    const panels = page.locator(".tabInner.Challenges .panelContainer");
    await expect(
      panels.filter({ hasText: "Effects of Winter Has Come Challenge" }),
    ).toBeVisible();
  });

  test("toggle hides the effect panels again and reverts its label", async ({
    page,
  }) => {
    await setChallenges(page, { winterIsComing: { on: 1 } });
    const showBtn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await showBtn.click();
    await tabUpdate(page);
    const hideBtn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Hide Challenge effects" });
    await expect(hideBtn).toBeVisible();

    await hideBtn.click();
    await tabUpdate(page);
    await expect(
      page
        .locator(".tabInner.Challenges .btn")
        .filter({ hasText: "Show Challenge effects" }),
    ).toBeVisible();
    await expect(
      page
        .locator(".tabInner.Challenges .panelContainer")
        .filter({ hasText: "Effects of Winter Has Come Challenge" }),
    ).toBeHidden();
  });

  test("keeps the effect panels open after switching away and back", async ({
    page,
  }) => {
    const showBtn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await setChallenges(page, { winterIsComing: { on: 1 } });
    await expect(showBtn).toBeVisible();
    await showBtn.click();
    await tabUpdate(page);

    const winterPanel = page
      .locator(".tabInner.Challenges .panelContainer")
      .filter({ hasText: "Effects of Winter Has Come Challenge" });
    await expect(winterPanel).toBeVisible();

    await page.locator("a.tab.Bonfire").click();
    await expect(page.locator(".tabInner.Bonfire")).toBeVisible();

    await page.locator("a.tab.Challenges").click();
    await expect(page.locator(".tabInner.Challenges")).toBeVisible();
    await expect(
      page
        .locator(".tabInner.Challenges .btn")
        .filter({ hasText: "Hide Challenge effects" }),
    ).toBeVisible();
    await expect(
      page
        .locator(".tabInner.Challenges .panelContainer")
        .filter({ hasText: "Effects of Winter Has Come Challenge" }),
    ).toBeVisible();
  });

  test("completed challenge shows its stacked benefit rows", async ({
    page,
  }) => {
    await setChallenges(page, {
      winterIsComing: { on: 1 },
      anarchy: { on: 1 },
    });
    const btn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await btn.click();
    await tabUpdate(page);

    expect(await grabPanelRows(page, "Winter Has Come")).toEqual([
      "Spring catnip bonus: 5.00%",
      "Summer Solar Farm bonus: 5.00%",
    ]);
    expect(await grabPanelRows(page, "Anarchy")).toEqual([
      "Master Kitten's skill effect: 20.00%",
    ]);
  });

  test("actively played challenge shows its penalty rows instead", async ({
    page,
  }) => {
    await setChallenges(page, { winterIsComing: { on: 1, active: true } });
    const btn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await btn.click();
    await tabUpdate(page);

    expect(await grabPanelRows(page, "Winter Has Come")).toEqual([
      "Cold chance: 5.00%",
      "Cold winter catnip reduction: -2.00%",
    ]);
  });

  test("multiple active challenges render alongside a completed one", async ({
    page,
  }) => {
    await setChallenges(page, {
      winterIsComing: { on: 1, active: true },
      anarchy: { on: 1, active: true, unlocked: true },
      "1000Years": { on: 1, unlocked: true },
    });
    const btn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await btn.click();
    await tabUpdate(page);

    expect(await grabAllPanelRows(page)).toEqual([
      {
        title: "Effects of Winter Has Come Challenge",
        rows: ["Cold chance: 5.00%", "Cold winter catnip reduction: -2.00%"],
      },
      {
        title: "Effects of Anarchy Challenge",
        rows: ["Kitten laziness: 55.00%"],
      },
      {
        title: "Effects of 1000 years Challenge",
        rows: [
          "Shatter TC cost reduction: -2.00%",
          "Temporal press relocation cap: 10",
          "Heat transfer efficiency: 10.00%",
          "Heat compression: 5.00%",
        ],
      },
    ]);
  });

  test("multiple active challenges stack their penalty panels", async ({
    page,
  }) => {
    await setChallenges(page, {
      winterIsComing: { on: 2, active: true },
      anarchy: { on: 1, active: true, unlocked: true },
    });
    const btn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await btn.click();
    await tabUpdate(page);

    expect(await grabAllPanelRows(page)).toEqual([
      {
        title: "Effects of Winter Has Come Challenge",
        rows: ["Cold chance: 10.00%", "Cold winter catnip reduction: -4.00%"],
      },
      {
        title: "Effects of Anarchy Challenge",
        rows: ["Kitten laziness: 55.00%"],
      },
    ]);
  });

  test("completed and active challenges render alongside each other", async ({
    page,
  }) => {
    await setChallenges(page, {
      winterIsComing: { on: 1 },
      anarchy: { on: 1, active: true, unlocked: true },
    });
    const btn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await btn.click();
    await tabUpdate(page);

    expect(await grabAllPanelRows(page)).toEqual([
      {
        title: "Effects of Winter Has Come Challenge",
        rows: ["Spring catnip bonus: 5.00%", "Summer Solar Farm bonus: 5.00%"],
      },
      {
        title: "Effects of Anarchy Challenge",
        rows: ["Kitten laziness: 55.00%"],
      },
    ]);
  });

  test("multiple completions stack benefit rows through the provider", async ({
    page,
  }) => {
    await setChallenges(page, {
      winterIsComing: { on: 2 },
      anarchy: { on: 2 },
    });
    const btn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await btn.click();
    await tabUpdate(page);

    expect(await grabAllPanelRows(page)).toEqual([
      {
        title: "Effects of Winter Has Come Challenge",
        rows: [
          "Spring catnip bonus: 10.00%",
          "Summer Solar Farm bonus: 10.00%",
        ],
      },
      {
        title: "Effects of Anarchy Challenge",
        rows: ["Master Kitten's skill effect: 40.00%"],
      },
    ]);
  });

  test("locked challenge renders no effects and its panel is hidden", async ({
    page,
  }) => {
    await setChallenges(page, { winterIsComing: { on: 1 } });
    const btn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await btn.click();
    await tabUpdate(page);

    const iwEffectsPanel = page
      .locator(".tabInner.Challenges .panelContainer")
      .filter({ hasText: "Effects of Iron Will Challenge" });
    // Iron Will defines no effects, so the panel renders with zero rows.
    await expect(iwEffectsPanel.locator("ul li")).toHaveCount(0);
    // Locked challenge: rows.length is 0, so the panel is display:none.
    await expect(iwEffectsPanel).toBeHidden();
  });

  test("fresh game keeps Iron Will active and its effects panel empty", async ({
    page,
  }) => {
    // A fresh game boots in Iron Will mode (no kittens, no housing) and
    // ChallengesManager.update copies game.ironWill into the challenge row
    // on every tick, so the button reads "(Active)" even though the player
    // never entered it. Iron Will defines no effects, so its effects panel
    // must stay empty.
    await page.evaluate(() => {
      // what a loaded non-IW save would restore
      game.challenges.getChallenge("ironWill").active = false;
      game.challenges.update(); // the copy the tick loop performs
      game.challengesTab.update();
      game.ui.render();
    });
    const iwButton = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Iron Will" });
    await expect(iwButton).toContainText("(Active)");
    const iwPanel = page
      .locator(".tabInner.Challenges .panelContainer")
      .filter({ hasText: "Effects of Iron Will Challenge" });
    await expect(iwPanel.locator("ul li")).toHaveCount(0);
  });

  test("stacked completions compress through LDR at the limit", async ({
    page,
  }) => {
    await setChallenges(page, { winterIsComing: { on: 40 } });
    const btn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await btn.click();
    await tabUpdate(page);

    expect(await grabPanelRows(page, "Winter Has Come")).toEqual([
      "Spring catnip bonus: 175.00%",
      "Summer Solar Farm bonus: 175.00%",
    ]);
  });

  test("capMagnitude clamps a stacked active-run penalty", async ({ page }) => {
    await setChallenges(page, {
      pacifism: { on: 20, active: true, unlocked: true },
    });
    const btn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await btn.click();
    await tabUpdate(page);

    expect(await grabPanelRows(page, "Pacifism")).toEqual([
      "Weapon efficiency: -100.00%",
      "1.25 policy cost multiplier: 20",
      "Embassy cost increase: 20",
      "Steamworks cost increase: 30",
    ]);
  });

  test("noStack keeps an active-run penalty at its self-scaled value", async ({
    page,
  }) => {
    await setChallenges(page, {
      anarchy: { on: 2, active: true, unlocked: true },
    });
    const btn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await btn.click();
    await tabUpdate(page);

    expect(await grabPanelRows(page, "Anarchy")).toEqual([
      "Kitten laziness: 60.00%",
    ]);
  });

  test("fixed-type effects render their raw value without a percent sign", async ({
    page,
  }) => {
    await setChallenges(page, {
      "1000Years": { on: 1, unlocked: true },
    });
    const btn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await btn.click();
    await tabUpdate(page);

    expect(await grabPanelRows(page, "1000 years")).toEqual([
      "Shatter TC cost reduction: -2.00%",
      "Temporal press relocation cap: 10",
      "Heat transfer efficiency: 10.00%",
      "Heat compression: 5.00%",
    ]);
  });

  test("effects for locked resources are hidden from the panel", async ({
    page,
  }) => {
    await setChallenges(page, {
      atheism: { on: 1, active: true, unlocked: true },
    });
    const btn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await btn.click();
    await tabUpdate(page);

    expect(await grabPanelRows(page, "Atheism")).toEqual(["Happiness: -0.50"]);
  });

  test("MaxChallenge penalties render once their resources unlock", async ({
    page,
  }) => {
    await page.evaluate(() => {
      ["culture", "science", "manpower"].forEach((n) => {
        game.resPool.get(n).unlocked = true;
      });
    });
    await setChallenges(page, {
      atheism: { on: 1, active: true, unlocked: true },
    });
    const btn = page
      .locator(".tabInner.Challenges .btn")
      .filter({ hasText: "Show Challenge effects" });
    await btn.click();
    await tabUpdate(page);

    expect(await grabPanelRows(page, "Atheism")).toEqual([
      "Max Culture: 1.00",
      "Max Science: 1.00",
      "Max Catpower: 1.00",
      "Happiness: -0.50",
    ]);
  });
});
