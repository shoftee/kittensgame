// E2E: the Census panel on the Village tab (WCensusPanel).
// Gated on the civil service tech; lists kittens with per-kitten actions
// (unassign, leader flag, promote), supports job/trait filtering, sorting,
// and pagination, and hides the government row under anarchy.
const { test, expect } = require("../fixtures");
const {
  loadGame,
  expectLogMessage,
  expectConfirmDialog,
  tick,
  resAmount,
} = require("../helpers");
const {
  addKittens,
  jobTitle,
  openVillageTab,
  villagePanel,
} = require("./helpers");

const censusPanel = (page) => villagePanel(page, "Census");
const censusBlocks = (page) => censusPanel(page).locator(".census-block");
const traitSelect = (page) =>
  censusPanel(page).locator(".censusFilters select").nth(0);
const jobSelect = (page) =>
  censusPanel(page).locator(".censusFilters select").nth(1);
const sortSelect = (page) =>
  censusPanel(page).locator(".censusFilters select").nth(2);
const pageLabel = (page) => censusPanel(page).getByText(/Page \d+ of \d+/);

const POLICY_CONFIRM_MSG =
  "Are you sure? You cannot tiptoe away from the grasp of your history.\nPolicy effects are permanent, and you cannot switch policies until you reset.";

const policiesPanel = (page) =>
  page
    .locator(".tabInner.Science .panelContainer")
    .filter({ has: page.locator(".title", { hasText: "Policies" }) });

const policyButton = (page, label) =>
  policiesPanel(page)
    .locator(".btn")
    .filter({ hasText: new RegExp(`^${label}(\\((Complete|Blocked)\\))?$`) })
    .first();

async function openCensus(page, kittens = 3) {
  await page.evaluate(() => {
    game.science.get("civil").researched = true;
  });
  await addKittens(page, kittens);
  await openVillageTab(page);
}

test.describe("Census panel e2e", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
  });

  test("hidden without civil service", async ({ page }) => {
    await addKittens(page, 3);
    await openVillageTab(page);

    await expect(censusPanel(page)).toBeHidden();
  });

  test("lists one block per kitten once civil service is researched", async ({
    page,
  }) => {
    await openCensus(page, 3);

    await expect(censusPanel(page)).toBeVisible();
    await expect(censusBlocks(page)).toHaveCount(3);
    await expect(censusPanel(page)).toContainText("years old");
  });

  test("shows the no-leader government row", async ({ page }) => {
    await openCensus(page, 3);

    await expect(
      censusPanel(page).locator(".currentGovernment .currentLeader"),
    ).toHaveText("Leader: No leader");
  });

  test("the job filter narrows the listing to matching kittens", async ({
    page,
  }) => {
    await openCensus(page, 4);
    await page.evaluate(() => {
      game.village.getJob("farmer").unlocked = true;
      game.village.assignJob({ name: "woodcutter" }, 2);
      game.village.assignJob({ name: "farmer" }, 1);
    });

    await jobSelect(page).selectOption({ label: "Woodcutter" });
    await expect(censusBlocks(page)).toHaveCount(2);

    await jobSelect(page).selectOption({ label: "Jobless" });
    await expect(censusBlocks(page)).toHaveCount(1);
  });

  test("the trait filter narrows the listing to matching kittens", async ({
    page,
  }) => {
    await openCensus(page, 2);
    const sharedTraitTitle = await page.evaluate(async () => {
      const { Kitten } = await import("/src/village/Kitten.ts");
      const traitByName = (name) => Kitten.traits.find((t) => t.name === name);
      const manager = traitByName("manager");
      const scientist = traitByName("scientist");
      const [first, second] = game.village.sim.kittens;
      first.trait = manager;
      second.trait = manager;
      game.village.traits = [manager, scientist];
      return manager.title;
    });

    await traitSelect(page).selectOption({ label: sharedTraitTitle });
    await expect(censusBlocks(page)).toHaveCount(2);

    await page.evaluate(async () => {
      const { Kitten } = await import("/src/village/Kitten.ts");
      const second = game.village.sim.kittens[1];
      second.trait = Kitten.traits.find((t) => t.name === "scientist");
    });
    await expect(censusBlocks(page)).toHaveCount(1);
  });

  test("the favorites sort puts the favorited kitten first", async ({
    page,
  }) => {
    await openCensus(page, 3);
    const favoriteName = await page.evaluate(() => {
      const kitten = game.village.sim.kittens[0];
      kitten.favorite = true;
      return kitten.name + " " + kitten.surname;
    });

    await sortSelect(page).selectOption({ label: "Favorites" });
    await expect(censusBlocks(page).first()).toContainText(favoriteName);
  });

  test("pagination pages through the kitten list", async ({ page }) => {
    await openCensus(page, 15);

    await expect(pageLabel(page)).toHaveText(/Page 1 of 2/);
    await expect(censusBlocks(page)).toHaveCount(10);
    await expect(censusPanel(page).locator("a.previousHref")).toBeHidden();
    await expect(censusPanel(page).locator("a.nextHref")).toBeVisible();

    const firstName = await censusBlocks(page).first().textContent();

    await censusPanel(page).locator("a.nextHref").click();
    await expect(pageLabel(page)).toHaveText(/Page 2 of 2/);
    await expect(censusBlocks(page)).toHaveCount(5);
    await expect(censusPanel(page).locator("a.nextHref")).toBeHidden();

    const secondName = await censusBlocks(page).first().textContent();
    expect(secondName).not.toBe(firstName);

    await censusPanel(page).locator("a.previousHref").click();
    await expect(pageLabel(page)).toHaveText(/Page 1 of 2/);
    await expect(censusBlocks(page).first()).toContainText(firstName);

    await censusPanel(page).locator("a.nextHref").click();
    await censusPanel(page).locator("a.firstHref").click();
    await expect(pageLabel(page)).toHaveText(/Page 1 of 2/);

    await censusPanel(page).locator("a.lastHref").click();
    await expect(pageLabel(page)).toHaveText(/Page 2 of 2/);
  });

  test("an empty census explains itself", async ({ page }) => {
    await openCensus(page, 0);

    await expect(censusBlocks(page)).toHaveCount(0);
    await expect(
      censusPanel(page).getByText("There are no kittens"),
    ).toBeVisible();
  });

  test("the unassign link releases a kitten from its job", async ({ page }) => {
    await openCensus(page, 3);
    await page.evaluate(() => {
      game.village.assignJob({ name: "woodcutter" }, 1);
    });

    await censusBlocks(page).first().locator("a.unassignHref").click();

    await expect
      .poll(() => page.evaluate(() => game.village.getJob("woodcutter").value))
      .toBe(0);
  });

  test("the leader flag makes the kitten the village leader", async ({
    page,
  }) => {
    await openCensus(page, 3);

    await censusBlocks(page).first().locator(".leaderHref").click();

    await expect
      .poll(() => page.evaluate(() => Boolean(game.village.leader)))
      .toBe(true);
    await expect(
      censusPanel(page).locator(".currentLeader").first(),
    ).toContainText("Leader:");
  });

  test("every block shows the outline flag while the village has no leader", async ({
    page,
  }) => {
    await openCensus(page, 3);

    await expect(censusBlocks(page).locator(".leaderHref")).toHaveText([
      "⚐",
      "⚐",
      "⚐",
    ]);
  });

  test("the filled flag marks the leader kitten", async ({ page }) => {
    await openCensus(page, 3);
    const leaderName = await page.evaluate(() => {
      const named = [
        ["Alpha", "One"],
        ["Beta", "Two"],
        ["Gamma", "Three"],
      ];
      for (const [i, kitten] of game.village.sim.kittens.entries()) {
        kitten.name = named[i][0];
        kitten.surname = named[i][1];
      }
      game.village.makeLeader(game.village.sim.kittens[0]);
      game.render();
      return "Alpha One";
    });

    await expect(
      censusBlocks(page).filter({ hasText: leaderName }).locator(".leaderHref"),
    ).toHaveText("⚑");
    await expect(
      censusBlocks(page)
        .filter({ hasNot: page.locator(`text=${leaderName}`) })
        .locator(".leaderHref"),
    ).toHaveText(["⚐", "⚐"]);
  });

  test("the filled flag follows leadership when it transfers", async ({
    page,
  }) => {
    await openCensus(page, 3);
    await page.evaluate(() => {
      const named = [
        ["Alpha", "One"],
        ["Beta", "Two"],
        ["Gamma", "Three"],
      ];
      for (const [i, kitten] of game.village.sim.kittens.entries()) {
        kitten.name = named[i][0];
        kitten.surname = named[i][1];
      }
      game.render();
    });

    await censusBlocks(page)
      .filter({ hasText: "Alpha One" })
      .locator(".leaderHref")
      .click();
    await expect(
      censusBlocks(page)
        .filter({ hasText: "Alpha One" })
        .locator(".leaderHref"),
    ).toHaveText("⚑");

    await censusBlocks(page)
      .filter({ hasText: "Beta Two" })
      .locator(".leaderHref")
      .click();

    await expect(
      censusBlocks(page).filter({ hasText: "Beta Two" }).locator(".leaderHref"),
    ).toHaveText("⚑");
    await expect(
      censusBlocks(page)
        .filter({ hasText: "Alpha One" })
        .locator(".leaderHref"),
    ).toHaveText("⚐");
  });

  test("a non-priest cannot take leadership under theocracy", async ({
    page,
  }) => {
    const PRIEST = "Priestly Prime";
    const WOODCUTTER = "Cutty Splinter";
    await openCensus(page, 2);
    await page.evaluate(() => {
      game.science.getPolicy("theocracy").researched = true;
      game.village.getJob("priest").unlocked = true;
      game.village.assignJob({ name: "priest" }, 1);
      game.village.assignJob({ name: "woodcutter" }, 1);
      const priest = game.village.sim.kittens.find((k) => k.job === "priest");
      const woodcutter = game.village.sim.kittens.find(
        (k) => k.job === "woodcutter",
      );
      priest.name = "Priestly";
      priest.surname = "Prime";
      woodcutter.name = "Cutty";
      woodcutter.surname = "Splinter";
      game.village.makeLeader(priest);
      game.render();
    });

    await censusPanel(page)
      .locator(".census-block")
      .filter({ hasText: WOODCUTTER })
      .locator(".leaderHref")
      .click();

    await expect(
      censusPanel(page).locator(".census-block").filter({ hasText: PRIEST }),
    ).toHaveClass(/simLeader/);
    await expect(
      censusPanel(page)
        .locator(".census-block")
        .filter({ hasText: WOODCUTTER }),
    ).not.toHaveClass(/simLeader/);
    await expect(censusPanel(page).locator(".currentGovernment")).toContainText(
      PRIEST,
    );
    await expectLogMessage(
      page,
      "Order of the Stars can only be lead by a Priest",
    );
  });

  test("a theocracy leader is demoted synchronously when their job is unassigned", async ({
    page,
  }) => {
    await openCensus(page, 2);
    await page.evaluate(() => {
      game.village.getJob("priest").unlocked = true;
      game.village.assignJob({ name: "priest" }, 1);
      game.village.makeLeader(
        game.village.sim.kittens.find((k) => k.job === "priest"),
      );
      game.resPool.get("culture").value = 200000;
      game.science.getPolicy("theocracy").unlocked = true;
      game.unlock({ tabs: ["science"] });
      game.render();
    });
    await page.locator("a.tab.Science").click();
    await expect(page.locator(".tabInner.Science")).toBeVisible();

    expectConfirmDialog(page, POLICY_CONFIRM_MSG);
    await policyButton(page, "Order of the Stars").click();
    await expect(policyButton(page, "Order of the Stars")).toContainText(
      "(Complete)",
    );

    await page.locator("a.tab.Village").click();
    await censusPanel(page)
      .locator(".currentGovernment")
      .getByText("Unassign Leader")
      .click();

    await expect(jobTitle(page, "Priest")).toHaveText("Priest (0)");
    await expect(censusPanel(page).locator(".currentGovernment")).toContainText(
      "No leader",
    );
    await expectLogMessage(
      page,
      "Order of the Stars can only be lead by a Priest",
    );
  });

  test("leadership can pass from one priest to another under theocracy", async ({
    page,
  }) => {
    await openCensus(page, 2);
    await page.evaluate(() => {
      game.science.getPolicy("theocracy").researched = true;
      game.village.getJob("priest").unlocked = true;
      game.village.assignJob({ name: "priest" }, 2);
      const oldLeader = game.village.sim.kittens.find(
        (k) => k.job === "priest",
      );
      const other = game.village.sim.kittens.find(
        (k) => k.job === "priest" && k !== oldLeader,
      );
      oldLeader.name = "Abbot";
      oldLeader.surname = "Ancient";
      other.name = "Curate";
      other.surname = "Current";
      game.village.makeLeader(oldLeader);
      game.render();
    });

    const NEXT_LEADER = "Curate Current";

    await censusPanel(page)
      .locator(".census-block")
      .filter({ hasText: NEXT_LEADER })
      .locator(".leaderHref")
      .click();

    await expect(
      censusPanel(page)
        .locator(".census-block")
        .filter({ hasText: NEXT_LEADER }),
    ).toHaveClass(/simLeader/);
    await expect(
      censusPanel(page)
        .locator(".census-block")
        .filter({ hasText: "Abbot Ancient" }),
    ).not.toHaveClass(/simLeader/);
    await expect(censusPanel(page).locator(".currentGovernment")).toContainText(
      NEXT_LEADER,
    );
  });

  test("the promote link raises a kitten's rank for gold", async ({ page }) => {
    const PROMOTEE = "Rookie Prospect";
    await openCensus(page, 3);
    await page.evaluate(() => {
      const kitten = game.village.sim.kittens[0];
      kitten.name = "Rookie";
      kitten.surname = "Prospect";
      kitten.exp = 1000;
      game.resPool.get("gold").value = 100;
      game.resPool.get("gold").unlocked = true;
    });

    // The census re-sorts kittens by exp on re-render, so the target block
    // cannot be addressed by position — locate it by its explicit name:
    await censusPanel(page)
      .locator(".census-block")
      .filter({ hasText: PROMOTEE })
      .locator(".promoteHref")
      .click();

    await expect(
      censusPanel(page).locator(".census-block").filter({ hasText: PROMOTEE }),
    ).toContainText("(rank 1)");
    await expect(resAmount(page, "gold")).toHaveText("75");
  });

  test("the promote link displays the rank threshold as a whole number", async ({
    page,
  }) => {
    await openCensus(page, 2);
    await page.evaluate(() => {
      const kitten = game.village.sim.kittens[0];
      kitten.name = "Alpha";
      kitten.surname = "One";
      game.village.makeLeader(kitten);
      game.village.leader.rank = 3;
      game.village.leader.exp = 5000;
      game.resPool.get("gold").value = 100;
      game.render();
    });

    await expect(
      censusPanel(page).getByText("Promote (2680 exp, 100 gold)"),
    ).toBeVisible();
  });

  test("anarchy drops the government row and the leader flags", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const anarchy = game.challenges.getChallenge("anarchy");
      anarchy.active = true;
      anarchy.calculateEffects(anarchy, game);
    });
    await page.evaluate(tick);
    await openCensus(page, 3);

    await expect(censusPanel(page).locator(".currentGovernment")).toHaveCount(
      0,
    );
    await expect(
      censusBlocks(page).first().locator(".leaderHref"),
    ).toBeHidden();
  });
});
