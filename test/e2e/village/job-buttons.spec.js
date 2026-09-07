// E2E: the village job buttons (com.nuclearunicorn.game.ui.JobButton). Each
// rendered job row carries assign/unassign link lists; clicking [+] assigns a
// free kitten to the job and the button title's count updates.
const { test, expect } = require("@playwright/test");
const {
  loadGame,
  observeErrors,
  interceptCoinGecko,
  expectNoRealErrors,
} = require("../helpers");

const WOODCUTTER_BTN = "Woodcutter";

// Unlock the Village tab and populate the settlement so job buttons render
// with their assign links (they need free kittens and job capacity).
async function setupVillage(page) {
  await page.evaluate(() => {
    game.resPool.get("kittens").unlocked = true;
    game.ironWill = false;
    game.unlock({ tabs: ["village"] });
    for (let i = 0; i < 10; i++) {
      game.village.sim.addKitten();
    }
    game.render();
    game.ui.render();
  });
  await page.locator("a.tab.Village").click();
  await expect(page.locator(".tabInner.Village")).toBeVisible();
}

const jobButton = (page, title) =>
  page
    .locator(".tabInner.Village .btn")
    .filter({ hasText: new RegExp(`^\\s*${title}`, "i") })
    .first();

test.describe("Job button e2e", () => {
  let consoleErrors;

  test.beforeEach(async ({ page }) => {
    await interceptCoinGecko(page);
    consoleErrors = observeErrors(page);
    await loadGame(page);
  });

  test("renders the woodcutter job button with its kitten count", async ({
    page,
  }) => {
    await setupVillage(page);

    await expect(jobButton(page, WOODCUTTER_BTN)).toBeVisible();
    // JobButtonController.getName appends " (count)":
    const name = await jobButton(page, WOODCUTTER_BTN).textContent();
    expect(name).toMatch(/Woodcutter \(\d+\)/);
  });

  test("clicking [+] assigns a kitten to the job", async ({ page }) => {
    await setupVillage(page);

    const assignedBefore = await page.evaluate(
      () => game.village.getJob("woodcutter").value,
    );

    await jobButton(page, WOODCUTTER_BTN)
      .locator("a")
      .filter({ hasText: /^\[\+\]$/ })
      .first()
      .click();

    await expect
      .poll(() => page.evaluate(() => game.village.getJob("woodcutter").value))
      .toBe(assignedBefore + 1);
  });

  test("clicking [–] unassigns a kitten from the job", async ({ page }) => {
    await setupVillage(page);
    // Fill the job first so there is something to unassign:
    await page.evaluate(() => {
      game.village.assignJob({ name: "woodcutter" }, 3);
      game.render();
      game.ui.render();
    });

    await jobButton(page, WOODCUTTER_BTN)
      .locator("a")
      .filter({ hasText: /^\[–\]$/ })
      .first()
      .click();

    await expect
      .poll(() => page.evaluate(() => game.village.getJob("woodcutter").value))
      .toBe(2);
  });

  test.afterEach(() => {
    expectNoRealErrors(consoleErrors);
  });
});
