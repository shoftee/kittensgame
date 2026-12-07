// E2E: the toolbar energy icon and its tooltip.
const { test, expect } = require("@playwright/test");
const { loadGame } = require("../helpers");

const icon = (page) =>
  page.locator("#headerToolbar .toolbarIcon.energy").first();
const energyText = (page) =>
  page.locator("#headerToolbar .toolbarIcon.energy .energyText");

async function setEnergy(page, prod, cons, winterProd = prod) {
  await page.evaluate(
    ([p, c, w]) => {
      game.science.get("electricity").researched = true;

      // resPool.update() recomputes energyProd/energyCons from the effect
      // system on every game tick (5/s), so assigning the fields directly
      // gets clobbered within ~200ms. Feed the values through the effects
      // instead so ticks recompute the same balance the test asserts on.
      const origGetEffect = game.getEffect.bind(game);
      game.getEffect = (effectName) => {
        if (effectName === "energyProduction") {
          return p;
        }
        if (effectName === "energyConsumption") {
          return c;
        }
        return origGetEffect(effectName);
      };
      game.resPool.energyWinterProd = w;

      game.render();
      game.ui.render();
    },
    [prod, cons, winterProd],
  );
}

test("energy icon is hidden on a fresh game", async ({ page }) => {
  await loadGame(page);
  await expect(icon(page)).toHaveCount(0);
});

test("energy icon shows the balance once electricity is researched", async ({
  page,
}) => {
  await loadGame(page);
  await setEnergy(page, 50, 30);

  // The energy icon's balance cell in the header toolbar shows 20Wt
  // (production 50 - consumption 30).
  await expect(energyText(page)).toBeVisible({ timeout: 15000 });
  await expect(energyText(page)).toHaveText("20Wt");
});

test("energy icon marks a shortage when production is below consumption", async ({
  page,
}) => {
  await loadGame(page);
  await setEnergy(page, 10, 30);
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await expect(icon(page)).toHaveClass(/warning/);
});

test("energy icon marks a winter shortage from winter production", async ({
  page,
}) => {
  await loadGame(page);
  // energyWinterProd is derived inside resPool.update(): production minus the
  // solar-farm seasonal loss. 60 farms x (2 - 1.5) per farm = the 30-unit
  // loss that turns a 50Wt summer balance into a 20Wt winter one.
  await page.evaluate(() => {
    // solarfarm is stage 1 of the pasture building:
    const pasture = game.bld.getBuildingExt("pasture");
    pasture.set("stage", 1);
    pasture.set("on", 60);
  });
  await setEnergy(page, 50, 30, 20);
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await expect(icon(page)).toHaveClass(/warningWinter/);
});

test("energy tooltip lists production and consumption", async ({ page }) => {
  await loadGame(page);
  await setEnergy(page, 50, 30);
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await icon(page).hover();

  const tooltip = page.locator("#tooltip");
  const production = tooltip.locator(".energyProduction");
  const consumption = tooltip.locator(".energyConsumption");
  await expect(production).toHaveText("+50Wt");
  await expect(consumption).toHaveText("-30Wt");
  // The labels sit alongside their values in the tooltip.
  await expect(tooltip).toContainText("Production:");
  await expect(tooltip).toContainText("Consumption:");
});

test("energy tooltip shows the penalty when in a shortage", async ({
  page,
}) => {
  await loadGame(page);
  await setEnergy(page, 10, 30);
  await expect(icon(page)).toBeVisible({ timeout: 15000 });
  await icon(page).hover();
  // delta = 10/30, so the penalty is floor((1 - 10/30) * 100) = 66%.
  await expect(page.locator("#tooltip .energyPenalty")).toHaveText("-66%");
});
