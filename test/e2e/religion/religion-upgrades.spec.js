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
const { overrideGameEffects, tick, tooltipPriceLines } = require("../helpers");

const SOLAR_CHANT = "Solar Chant";
const GOLDEN_SPIRE = "Golden Spire";
const APOCRYPHA = "Apocrypha";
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

async function buyReligionUpgrade(page, label) {
  await page.evaluate(tick);
  await panelButton(page, orderOfTheSunPanel, label).click();
  await page.evaluate(tick);
}

async function buyGoldenSpire(page) {
  await buyReligionUpgrade(page, GOLDEN_SPIRE);
}

async function researchTranscendence(page) {
  await page.evaluate(overrideGameEffects, { goldMax: 100000 });
  await page.evaluate(() => {
    game.resPool.get("gold").value = 1e6;
    game.render();
  });
  await buyReligionUpgrade(page, TRANSCENDENCE_RU);
  await capGoldBelowNextLevel(page);
}

async function capGoldAt(page, max) {
  await page.evaluate(overrideGameEffects, { goldMax: max });
  await page.evaluate((capped) => {
    game.resPool.get("gold").value = capped;
    game.render();
  }, max);
  await page.evaluate(tick);
}

async function capGoldBelowNextLevel(page) {
  await capGoldAt(page, 200);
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

    // The disabled class is the contract, not a click: WButton.activate returns
    // before onAction, and a refusal can only be shown by a negative read.
    const solarChant = panelButton(page, orderOfTheSunPanel, SOLAR_CHANT);
    await expect(solarChant).toHaveClass(/disabled/);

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
    await page.evaluate(tick);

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

  test("a completed worship upgrade reads like a finished one-time purchase until transcendence", async ({
    page,
  }) => {
    await grantWorshipAndResources(page);
    await buyGoldenSpire(page);
    await capGoldBelowNextLevel(page);
    const spire = panelButton(page, orderOfTheSunPanel, GOLDEN_SPIRE);

    await expect(spire).not.toHaveClass(/limited/);
    await spire.hover();
    await expect
      .poll(() => tooltipPriceLines(page))
      .toEqual([
        { name: "gold", value: "150" },
        { name: "faith", value: "350" },
      ]);

    await researchTranscendence(page);

    await expect(spire).toHaveClass(/limited/);
    await spire.hover();
    await expect
      .poll(() => tooltipPriceLines(page))
      .toEqual([
        { name: "gold", value: "200 / 375*", valueClass: "noRes" },
        { name: "faith", value: "875" },
      ]);
  });

  test("a completed permanently one-time upgrade still flags its storage limit", async ({
    page,
  }) => {
    await grantWorshipAndResources(page);
    await buyReligionUpgrade(page, APOCRYPHA);
    await capGoldAt(page, 100);

    await expect(panelButton(page, orderOfTheSunPanel, APOCRYPHA)).toHaveClass(
      /limited/,
    );
  });
});
