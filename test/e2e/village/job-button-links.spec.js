// E2E: the village job button's assign/unassign link lists and its click
// modifiers. job-buttons.spec.js covers the plain [+] and [–] links; this spec
// covers the batch links and the ctrl/shift click paths, which are the parts a
// player reaches for when re-seating a whole village.
//
// A job button renders two sibling segments -- an unassign one and an assign
// one -- each owning its own dropdown. WButton opens a dropdown on mouseenter
// over the segment's own floating wrapper, so hovering the button root leaves
// them closed.
const { test, expect } = require("../fixtures");
const {
  loadGame,
  unlockVillageTab,
  expectConfirmDialog,
} = require("../helpers");

const WOODCUTTER = "woodcutter";
const WOODCUTTER_BTN = "Woodcutter";

// Village size drives which batch links exist: a link appears only when the
// village holds at least twice that many kittens and the job limit allows it.
async function setupVillage(page, kittens = 10) {
  await unlockVillageTab(page);
  await page.evaluate((count) => {
    for (let i = 0; i < count; i++) {
      game.village.sim.addKitten();
    }
    game.render();
  }, kittens);
  await page.locator("a.tab.Village").click();
  await expect(page.locator(".tabInner.Village")).toBeVisible();
}

const jobButton = (page) =>
  page
    .locator(".tabInner.Village .btn")
    .filter({ hasText: /^\s*Woodcutter/i })
    .first();

const assignSegment = (page) => jobButton(page).locator("a.assignLink");

const assignDropdownLink = (page, label) =>
  assignSegment(page)
    .locator("xpath=following-sibling::div[@class='linkContent']")
    .locator("a")
    .filter({ hasText: label })
    .first();

// Polled rather than read once: job counts settle on the next render, and
// game.update() consumes a kitten, so an explicit tick would move the number
// the assertion is about (see job-buttons.spec.js).
const assignedToWoodcutter = (page) =>
  page.evaluate((job) => game.village.getJob(job).value, WOODCUTTER);

// The dropdown is display:none until its wrapper is hovered.
async function openAssignDropdown(page) {
  await assignSegment(page).hover();
}

test.describe("Job button links e2e", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
    await page.evaluate(() => {
      game.opts.noConfirm = true;
      game.render();
    });
  });

  test("offers only the single and all links in a small village", async ({
    page,
  }) => {
    await setupVillage(page, 10);

    await openAssignDropdown(page);

    await expect(assignSegment(page)).toBeVisible();
    await expect(assignDropdownLink(page, "[+all]")).toBeVisible();
    await expect(assignDropdownLink(page, "[+5]")).toHaveCount(0);
  });

  test("offers the 5/25 batch links once the village is large enough", async ({
    page,
  }) => {
    await setupVillage(page, 60);

    await openAssignDropdown(page);

    await expect(assignDropdownLink(page, "[+5]")).toBeVisible();
    await expect(assignDropdownLink(page, "[+25]")).toBeVisible();
    // 60 kittens is short of the 200 needed for a 100 batch.
    await expect(assignDropdownLink(page, "[+100]")).toHaveCount(0);
  });

  test("clicking a batch link assigns that many kittens at once", async ({
    page,
  }) => {
    await setupVillage(page, 60);

    await openAssignDropdown(page);
    await assignDropdownLink(page, "[+25]").click();

    await expect.poll(() => assignedToWoodcutter(page)).toBe(25);
  });

  test("omits a batch link that exceeds the job limit", async ({ page }) => {
    await setupVillage(page, 60);
    await page.evaluate(() => {
      game.village.getJobLimit = () => 20;
      game.render();
    });

    await openAssignDropdown(page);

    await expect(assignDropdownLink(page, "[+5]")).toBeVisible();
    await expect(assignDropdownLink(page, "[+25]")).toHaveCount(0);
  });

  test("ctrl-clicking a job fills it to its limit", async ({ page }) => {
    await setupVillage(page, 60);
    await page.evaluate(() => {
      game.village.getJobLimit = () => 8;
      game.render();
    });

    await jobButton(page).click({ modifiers: ["Control"] });

    await expect.poll(() => assignedToWoodcutter(page)).toBe(8);
  });

  test("shift-clicking assigns every free kitten once confirmed", async ({
    page,
  }) => {
    await setupVillage(page, 30);
    await page.evaluate(() => {
      game.opts.noConfirm = false;
      game.render();
    });
    expectConfirmDialog(page, "Are you sure you want to assign all jobs?", {
      accept: false,
    });
    await jobButton(page).click({ modifiers: ["Shift"] });

    expect(await assignedToWoodcutter(page)).toBe(0);
  });

  test("the button title counts assigned kittens", async ({ page }) => {
    await setupVillage(page, 60);

    await openAssignDropdown(page);
    await assignDropdownLink(page, "[+5]").click();

    // The button's textContent also concatenates every segment label, so the
    // count is asserted on the title span rather than the whole button.
    await expect(jobButton(page).locator(".btnTitle")).toHaveText(
      `${WOODCUTTER_BTN} (5)`,
    );
  });
});
