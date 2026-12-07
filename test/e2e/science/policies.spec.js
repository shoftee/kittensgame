const { test, expect } = require("@playwright/test");
const {
  setupScienceTest,
  openScienceTab,
  policiesPanel,
  panelBtn,
} = require("./helpers");
const {
  expectNoRealErrors,
  expectConfirmDialog,
  expectLogMessage,
} = require("../helpers");

const POLICY_CONFIRM_MSG =
  "Are you sure? You cannot tiptoe away from the grasp of your history.\nPolicy effects are permanent, and you cannot switch policies until you reset.";

async function unlockLibertyAndTradition(page) {
  await page.evaluate(() => {
    game.resPool.get("culture").value = 10000;
    game.science.get("writing").researched = true;
    game.unlock(game.science.get("writing").unlocks);
  });
}

test.describe("Science policies panel", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    consoleErrors = await setupScienceTest(page);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });

  test("policies panel is hidden while no policy is unlocked", async ({
    page,
  }) => {
    await openScienceTab(page);

    const panel = policiesPanel(page);
    await expect(panel).toBeAttached();
    await expect(panel).toBeHidden();
    await expect(panelBtn(page, panel, "Liberty")).toBeHidden();
  });

  test("unlocking a policy reveals the panel with the exclusivity note", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.getPolicy("liberty").unlocked = true;
    });
    await openScienceTab(page);

    const panel = policiesPanel(page);
    await expect(panel).toBeVisible();
    await expect(panel.locator(".title")).toHaveText("Policies");
    await expect(panel).toContainText(
      "Policies with the same numerical cost are mutually exclusive",
    );
    await expect(panelBtn(page, panel, "Liberty")).toBeVisible();
  });

  test("policy research confirms on accept, researches, and blocks the conflicting policy", async ({
    page,
  }) => {
    await unlockLibertyAndTradition(page);
    await openScienceTab(page);

    const liberty = panelBtn(page, policiesPanel(page), "Liberty");
    await expect(liberty).toBeVisible();
    await expect(liberty).not.toContainText("(Blocked)");

    expectConfirmDialog(page, POLICY_CONFIRM_MSG);
    await liberty.click();

    expect(
      await page.evaluate(() => game.science.getPolicy("liberty").researched),
    ).toBe(true);
    expect(await page.evaluate(() => game.resPool.get("culture").value)).toBe(
      9850,
    );

    const tradition = panelBtn(page, policiesPanel(page), "Tradition");
    await expect(tradition).toContainText("(Blocked)");
    await expect(tradition).toHaveClass(/disabled/);

    await tradition.click();
    expect(
      await page.evaluate(() => game.science.getPolicy("tradition").researched),
    ).toBe(false);
    expect(await page.evaluate(() => game.resPool.get("culture").value)).toBe(
      9850,
    );
  });

  test("dismissing the policy confirmation leaves the policy unresearched", async ({
    page,
  }) => {
    await unlockLibertyAndTradition(page);
    await openScienceTab(page);

    const liberty = panelBtn(page, policiesPanel(page), "Liberty");
    await expect(liberty).toBeVisible();

    expectConfirmDialog(page, POLICY_CONFIRM_MSG, { accept: false });
    await liberty.click();

    expect(
      await page.evaluate(() => game.science.getPolicy("liberty").researched),
    ).toBe(false);
    expect(await page.evaluate(() => game.resPool.get("culture").value)).toBe(
      10000,
    );
    await expect(liberty).not.toContainText("(Complete)");
  });

  test("theocracy research is blocked while a non-priest leads", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("catnip").value = 1000000;
      for (let i = 0; i < 2; i++) {
        game.village.sim.addKitten();
      }
      game.village.assignJob({ name: "woodcutter" }, 1);
      game.village.makeLeader(
        game.village.sim.kittens.find((k) => k.job === "woodcutter"),
      );
      game.resPool.get("culture").value = 200000;
      game.science.getPolicy("theocracy").unlocked = true;
    });
    await openScienceTab(page);

    await panelBtn(page, policiesPanel(page), "Order of the Stars").click();

    expect(
      await page.evaluate(() => game.science.getPolicy("theocracy").researched),
    ).toBe(false);
    expect(await page.evaluate(() => game.resPool.get("culture").value)).toBe(
      200000,
    );
    expect(await page.evaluate(() => Boolean(game.village.leader))).toBe(true);
    await expectLogMessage(
      page,
      "Order of the Stars can only be researched if your leader is a Priest",
    );
  });

  test("blocked policy shows the blocked marker", async ({ page }) => {
    await page.evaluate(() => {
      game.science.getPolicy("tradition").unlocked = true;
      game.science.getPolicy("tradition").blocked = true;
    });
    await openScienceTab(page);

    const tradition = panelBtn(page, policiesPanel(page), "Tradition");
    await expect(tradition).toBeVisible();
    await expect(tradition).toContainText("(Blocked)");
    await expect(tradition).toHaveClass(/disabled/);
  });

  test("hide researched policies toggle appears once a policy is researched and hides it", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.getPolicy("liberty").unlocked = true;
      game.science.getPolicy("liberty").researched = true;
      game.science.getPolicy("tradition").unlocked = true;
    });
    await openScienceTab(page);

    const checkbox = page.locator("#policyToggleResearched");
    await expect(checkbox).toBeVisible();

    const panel = policiesPanel(page);
    await expect(panelBtn(page, panel, "Liberty")).toBeVisible();
    await checkbox.check();
    await expect(panelBtn(page, panel, "Liberty")).toBeHidden();
    await expect(panelBtn(page, panel, "Tradition")).toBeVisible();

    await checkbox.uncheck();
    await expect(panelBtn(page, panel, "Liberty")).toBeVisible();
  });

  test("hide blocked policies toggle appears once a policy is blocked and hides it", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.science.getPolicy("tradition").unlocked = true;
      game.science.getPolicy("tradition").blocked = true;
    });
    await openScienceTab(page);

    const checkbox = page.locator("#policyToggleBlocked");
    await expect(checkbox).toBeVisible();

    const panel = policiesPanel(page);
    await expect(panelBtn(page, panel, "Tradition")).toBeVisible();
    await checkbox.check();
    await expect(panelBtn(page, panel, "Tradition")).toBeHidden();

    await checkbox.uncheck();
    await expect(panelBtn(page, panel, "Tradition")).toBeVisible();
  });
});
