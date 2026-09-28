// E2E: the challenge button tooltip (WButton -> WTooltipContent ->
// ButtonModernHelper.getTooltipHTML). This is the React consumer of the
// shared helper; the parity specs in buildings/ and workshop/ pin the
// classic path. The Anarchy desc is the desc.new variant (description +
// "<br>Gain: {0}") and the effect list comes from the challenge's own
// calculateEffects.
const { test, expect } = require("../fixtures");
const { loadGame, tooltipInner, tooltipPriceLines } = require("../helpers");

async function openChallengesTab(page) {
  await page.evaluate(() => {
    game.unlock({ tabs: ["challenges"] });
    game.ui.render();
  });
  await expect(page.locator("a.tab.Challenges")).toBeVisible();
  await page.locator("a.tab.Challenges").click();
  await expect(page.locator(".tabInner.Challenges")).toBeVisible();
}

test.describe("challenge button tooltip", () => {
  test.beforeEach(async ({ page }) => {
    await loadGame(page);
  });

  test("anarchy: description with gain line and the skill effect", async ({
    page,
  }) => {
    test.setTimeout(60000);

    await openChallengesTab(page);

    const anarchyBtn = page
      .locator(".tabInner.Challenges .panelContainer .btn")
      .filter({ hasText: "Anarchy" })
      .first();
    await expect(anarchyBtn).toBeVisible();
    await anarchyBtn.hover();
    await expect(page.locator("#tooltip")).toBeVisible();

    const inner = tooltipInner(page);
    expect(await inner.locator(".desc").innerHTML()).toBe(
      "Restart the game with kittens acting their own way : kittens are lazy, always eat extra catnip and can't be assigned as leaders.<br><br>Goal: Construct AI Core<br>Gain: Kittens count double for karma",
    );

    await expect(inner.locator(".tooltip-divider")).toHaveText("Effects:");
    await expect(inner.locator(".effectName")).toHaveText(
      "Master Kitten's skill effect: 20.00%",
    );
    await expect.poll(() => tooltipPriceLines(page)).toEqual([]);
    await expect(inner.locator(".flavor")).toHaveCount(0);
  });
});
