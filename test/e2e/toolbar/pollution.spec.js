// E2E: the toolbar pollution icon and its tooltip.
const { test, expect } = require("@playwright/test");
const { loadGame } = require("../helpers");

const icon = (page) =>
  page.locator("#headerToolbar .toolbarIcon.pollutionIcon").first();

// Set the pollution store and re-render. Research ecology to satisfy the
// icon's render gate and make the tooltip show a live ppm value.
async function setPollution(page, { value, ecology = false, perTick } = {}) {
  await page.evaluate(
    ({ value, ecology, perTick }) => {
      if (ecology) {
        game.science.get("ecology").researched = true;
      }
      if (perTick !== undefined) {
        game.bld.cathPollutionPerTick = perTick;
      }
      game.bld.cathPollution = value;
      game.render();
    },
    { value, ecology, perTick },
  );
}

test("pollution icon is hidden on a fresh game", async ({ page }) => {
  await loadGame(page);
  await expect(icon(page)).toHaveCount(0);
});

test("pollution icon appears once pollution tops the threshold", async ({
  page,
}) => {
  await loadGame(page);
  await setPollution(page, { value: 200000, perTick: 5 });
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
});

test("pollution tooltip reports the CO₂ ppm", async ({ page }) => {
  await loadGame(page);
  await setPollution(page, { value: 200000, ecology: true });
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  // (200000 / 10000000) * 100 = 2 ppm
  await icon(page).hover();
  const tooltip = page.locator("#tooltip");
  await expect(tooltip).toContainText("CO₂");
  await expect(tooltip).toContainText("2.00ppm");
});

test("higher pollution surfaces a higher CO₂ ppm", async ({ page }) => {
  await loadGame(page);
  await setPollution(page, { value: 5000000, ecology: true });
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  // (5000000 / 10000000) * 100 = 50 ppm
  await icon(page).hover();
  const tooltip = page.locator("#tooltip");
  await expect(tooltip).toContainText("50.00ppm");
});

test("pollution icon highlights on message change and clears on view", async ({
  page,
}) => {
  await loadGame(page);

  await setPollution(page, { value: 50000, ecology: true });
  const icon = page.locator("#headerToolbar .toolbarIcon.pollutionIcon");
  await expect(icon).toBeVisible({ timeout: 15000 });

  await setPollution(page, { value: 15000000 });
  await expect(icon).toHaveClass(/energy warning/, { timeout: 15000 });

  await icon.hover();
  await expect(icon).not.toHaveClass(/energy warning/, { timeout: 15000 });

  await page.mouse.move(0, 0);

  await setPollution(page, { value: 50000 });
  await expect(icon).toHaveClass(/energy warning/, { timeout: 15000 });
});
