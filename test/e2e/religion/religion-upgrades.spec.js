// E2E: the religion upgrades (RU) buttons in the Order of the Sun panel
// (ReligionBtnController). Buttons stay hidden until enough worship
// (religion.faith) has been accumulated for their unlock threshold; buying
// one pays its resource price and, while transcendence is off, marks the
// upgrade complete (non-stackable). Every row carries noStackable while
// transcendence is off (js/religion.js calculateEffects), so buying the
// Transcendence upgrade is what makes the worship upgrades repeatable -- and
// repeatable upgrades are the only ones that ever show a sell link.
const { test, expect } = require("../fixtures");
const {
  setupReligionTest,
  openReligionTab,
  orderOfTheSunPanel,
  panelButton,
} = require("./helpers");
const { overrideGameEffects, tick } = require("../helpers");

const SOLAR_CHANT = "Solar Chant";
const GOLDEN_SPIRE = "Golden Spire";
const TRANSCENDENCE_RU = "Transcendence";
const SELL_LINK = "sell";

// One per js/religion.js religionUpgrades row, in table order.
const RU_LABELS = [
  SOLAR_CHANT,
  "Scholasticism",
  "Golden Spire",
  "Sun Altar",
  "Stained Glass",
  "Solar Revolution",
  "Basilica",
  "Templar",
  "Apocrypha",
  TRANSCENDENCE_RU,
  "Frescoes",
];

// The five rows whose faith threshold is at or below 750.
const RU_LABELS_AT_750 = RU_LABELS.slice(0, 5);

function panelLink(page, panel, title) {
  return panel(page).locator("a").filter({ hasText: title });
}

const faithAmount = (page) =>
  page.locator(".res-row.resource_faith .resAmount");

async function grantWorshipAndResources(page) {
  await page.evaluate(overrideGameEffects, { goldMax: 100000 });
  await page.evaluate(() => {
    game.religion.faith = 1e6;
    ["faith", "gold"].forEach((name) => {
      game.resPool.get(name).value = 1e6;
    });
    game.render();
  });
}

test.describe("Religion upgrades", () => {
  test.beforeEach(async ({ page }) => {
    await setupReligionTest(page);
    await openReligionTab(page);
  });

  test("stays hidden until the worship threshold is reached", async ({
    page,
  }) => {
    // Solar Chant unlocks at 150 total worship (religion.js ru.solarchant).
    await page.evaluate(() => {
      game.religion.faith = 100;
      game.render();
    });
    await expect(
      panelButton(page, orderOfTheSunPanel, SOLAR_CHANT),
    ).toBeHidden();
  });

  test("reveals once enough worship is accumulated and buying spends faith", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.religion.faith = 150;
      game.resPool.get("faith").value = 100;
      game.render();
    });

    const solarChant = panelButton(page, orderOfTheSunPanel, SOLAR_CHANT);
    await expect(solarChant).toBeVisible();
    await expect(faithAmount(page)).toHaveText("100");

    await solarChant.click();
    await page.evaluate(tick);

    // The full 100 faith is paid, and the upgrade is one-time while
    // transcendence is off: it reads complete and updateEnabled disables it, so
    // it can never be bought twice.
    await expect(faithAmount(page)).toHaveText("0");
    await expect(solarChant).toContainText("(complete)");
    await expect(solarChant).toHaveClass(/disabled/);
  });

  test("reveals exactly the upgrades at or below the worship total", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.religion.faith = 750;
      game.render();
    });

    for (const label of RU_LABELS_AT_750) {
      await expect(panelButton(page, orderOfTheSunPanel, label)).toBeVisible();
    }
    for (const label of RU_LABELS.filter(
      (l) => !RU_LABELS_AT_750.includes(l),
    )) {
      await expect(panelButton(page, orderOfTheSunPanel, label)).toBeHidden();
    }
  });

  test("renders one button per religion upgrade, with transcendence inline", async ({
    page,
  }) => {
    await grantWorshipAndResources(page);
    await page.evaluate(tick);

    const rendered = await orderOfTheSunPanel(page)
      .locator(".btn.modern")
      .allTextContents();

    expect(rendered.filter((label) => RU_LABELS.includes(label))).toEqual(
      RU_LABELS,
    );
    // The panel interleaves the transcend button right after its RU row.
    expect(rendered[rendered.indexOf(TRANSCENDENCE_RU) + 1]).toMatch(
      /^Transcend\b/,
    );
  });

  test("buying transcendence makes the worship upgrades repeatable", async ({
    page,
  }) => {
    await grantWorshipAndResources(page);
    await page.evaluate(() => {
      const chant = game.religion.getRU("solarchant");
      chant.val = 1;
      chant.on = 1;
      game.render();
    });
    await page.evaluate(tick);

    // One-time while transcendence is off. The disabled class is the whole
    // contract: WButton.activate returns before onAction, so no purchase can
    // start. Asserting a click doing nothing would need a negative read, which
    // proves nothing -- the class is what the player sees and what gates it.
    const solarChant = panelButton(page, orderOfTheSunPanel, SOLAR_CHANT);
    await expect(solarChant).toHaveClass(/disabled/);

    // Transcendence is the upgrade that flips noStackable on the other rows,
    // which restores enabled and lets a repeat purchase through.
    await panelButton(page, orderOfTheSunPanel, TRANSCENDENCE_RU).click();
    await page.evaluate(tick);
    await expect(solarChant).not.toHaveClass(/disabled/);

    await solarChant.click();
    await page.evaluate(tick);
    await expect(panelLink(page, orderOfTheSunPanel, SELL_LINK)).toBeVisible();
  });

  test("selling a stacked upgrade refunds half the level price", async ({
    page,
  }) => {
    await page.evaluate(overrideGameEffects, { goldMax: 100000 });
    await page.evaluate(() => {
      game.resPool.get("gold").value = 1000;
      const spire = game.religion.getRU("goldenSpire");
      spire.noStackable = false;
      spire.val = 2;
      spire.on = 1;
      game.render();
    });

    await expect(panelLink(page, orderOfTheSunPanel, SELL_LINK)).toBeVisible();
    await panelLink(page, orderOfTheSunPanel, SELL_LINK).click();

    // Golden Spire is gold 150 with priceRatio 2.5, so the level-2 price is
    // 375, and a sell returns refundPercentage (0.5) of it: 1000 + 187.5.
    await expect(page.locator(".res-row.resource_gold .resAmount")).toHaveText(
      "1187.50",
    );
    // Selling stops at one, which is where the sell link goes away.
    await expect(panelLink(page, orderOfTheSunPanel, SELL_LINK)).toBeHidden();
  });

  test("a completed worship upgrade advertises no limit until transcendence", async ({
    page,
  }) => {
    test.fixme(
      true,
      "expected: no `limited` class before transcendence. Today the class is set, so the themes paint the title red and give away the repeatability mechanic. See the TODO in core.js updateEnabled. Flip this to a real assertion once that is fixed.",
    );
    await grantWorshipAndResources(page);
    await page.evaluate(() => {
      const spire = game.religion.getRU("goldenSpire");
      spire.val = 1;
      spire.on = 1;
      game.render();
    });
    await page.evaluate(overrideGameEffects, { goldMax: 10 });
    await page.evaluate(() => {
      game.resPool.get("gold").value = 10;
      game.render();
    });
    await page.evaluate(tick);

    // Golden Spire's next level costs 150 gold against a pool capped at 10, so
    // the price is genuinely unaffordable. Until transcendence is researched
    // there is no next level to buy, so flagging it only reveals that one is
    // coming. Disabled plus limited is what turns the title red.
    await expect(
      panelButton(page, orderOfTheSunPanel, GOLDEN_SPIRE),
    ).not.toHaveClass(/limited/);

    // Transcendence makes the upgrade repeatable, so the capped level-2 price
    // becomes a real charge and the limit is honest to show.
    await page.evaluate(overrideGameEffects, { goldMax: 100000 });
    await page.evaluate(() => {
      game.resPool.get("gold").value = 1e6;
      game.render();
    });
    await panelButton(page, orderOfTheSunPanel, TRANSCENDENCE_RU).click();
    await page.evaluate(overrideGameEffects, { goldMax: 10 });
    await page.evaluate(() => {
      game.resPool.get("gold").value = 10;
      game.render();
    });
    await page.evaluate(tick);

    await expect(
      panelButton(page, orderOfTheSunPanel, GOLDEN_SPIRE),
    ).toHaveClass(/limited/);
  });
});
