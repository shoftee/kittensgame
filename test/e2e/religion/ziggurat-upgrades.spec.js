// E2E: the ziggurat upgrade (ZU) buttons in the Ziggurats panel
// (ZigguratBtnController). The tomb is unlocked from the start; buying it
// pays ivory + tears, shows the level count, and unlocks the ivory tower.
// The marker button decorates its label with the corruption progress.
// The list renders one button per table row, and each row's build unlocks the
// next one in the chain.
const { test, expect } = require("../fixtures");
const {
  setupReligionTest,
  openReligionTab,
  zigguratPanel,
  panelButton,
} = require("./helpers");
const { overrideGameEffects, tick } = require("../helpers");

const UNICORN_TOMB = "Unicorn Tomb";
const IVORY_TOWER = "Ivory Tower";
const IVORY_CITADEL = "Ivory Citadel";
const SKY_PALACE = "Sky Palace";
const UNICORN_UTOPIA = "Unicorn Utopia";
const SUNSPIRE = "Sunspire";
const MARKER = "Marker";
const UNICORN_GRAVEYARD = "Unicorn Graveyard";
const UNICORN_NECROPOLIS = "Unicorn Necropolis";
const BLACK_PYRAMID = "Black Pyramid";

const ZU_LABELS = [
  UNICORN_TOMB,
  IVORY_TOWER,
  IVORY_CITADEL,
  SKY_PALACE,
  UNICORN_UTOPIA,
  SUNSPIRE,
  MARKER,
  UNICORN_GRAVEYARD,
  UNICORN_NECROPOLIS,
  BLACK_PYRAMID,
];

const ZU_CHAIN = [
  [UNICORN_TOMB, IVORY_TOWER],
  [IVORY_TOWER, IVORY_CITADEL],
  [IVORY_CITADEL, SKY_PALACE],
  [SKY_PALACE, UNICORN_UTOPIA],
  [UNICORN_UTOPIA, SUNSPIRE],
];

async function buildZiggurat(page) {
  await page.evaluate(() => {
    const ziggurat = game.bld.get("ziggurat");
    ziggurat.unlocked = true;
    ziggurat.on = 1;
    ziggurat.val = 1;
    game.render();
  });
}

async function grantZigguratResources(page) {
  await page.evaluate(() => {
    [
      "ivory",
      "tears",
      "megalith",
      "gold",
      "necrocorn",
      "void",
      "alicorn",
    ].forEach((name) => {
      game.resPool.get(name).value = 1e9;
    });
    game.render();
  });
}

async function unlockEveryZigguratUpgrade(page) {
  await page.evaluate(() => {
    game.religion.zigguratUpgrades.forEach((upgr) => {
      upgr.unlocked = true;
    });
    game.render();
  });
}

test.describe("Ziggurat upgrades", () => {
  test.beforeEach(async ({ page }) => {
    await setupReligionTest(page);
    await buildZiggurat(page);
    await openReligionTab(page);
  });

  test("renders the unicorn tomb in the ziggurat panel", async ({ page }) => {
    await expect(panelButton(page, zigguratPanel, UNICORN_TOMB)).toBeVisible();
  });

  test("buying the unicorn tomb spends ivory and tears and unlocks the ivory tower", async ({
    page,
  }) => {
    await page.evaluate(() => {
      game.resPool.get("ivory").value = 500;
      game.resPool.get("tears").value = 5;
      game.render();
    });

    const tomb = panelButton(page, zigguratPanel, UNICORN_TOMB);
    await tomb.click();

    expect(await page.evaluate(() => game.resPool.get("ivory").value)).toBe(0);
    expect(await page.evaluate(() => game.resPool.get("tears").value)).toBe(0);
    const tombMeta = await page.evaluate(() =>
      game.religion.getZU("unicornTomb"),
    );
    expect(tombMeta.val).toBe(1);
    expect(tombMeta.on).toBe(1);
    await expect(tomb).toHaveText("Unicorn Tomb(1)");

    await expect(panelButton(page, zigguratPanel, IVORY_TOWER)).toBeVisible();
  });

  test("marker button shows its corruption progress next to the level", async ({
    page,
  }) => {
    await page.evaluate(overrideGameEffects, { corruptionRatio: 0 });
    await page.evaluate(() => {
      const marker = game.religion.getZU("marker");
      marker.unlocked = true;
      marker.val = 1;
      marker.on = 1;
      game.resPool.get("alicorn").value = 1;
      game.religion.corruption = 0.05;
      game.render();
    });
    await page.evaluate(tick);

    await expect(panelButton(page, zigguratPanel, MARKER)).toContainText(
      "[4%] (1)",
    );
  });

  test("shows only the unicorn tomb while the rest stay locked", async ({
    page,
  }) => {
    await expect(panelButton(page, zigguratPanel, UNICORN_TOMB)).toBeVisible();

    for (const label of ZU_LABELS.filter((l) => l !== UNICORN_TOMB)) {
      await expect(panelButton(page, zigguratPanel, label)).toBeHidden();
    }
  });

  test("renders one button per ziggurat upgrade, in table order", async ({
    page,
  }) => {
    await unlockEveryZigguratUpgrade(page);

    const rendered = await zigguratPanel(page)
      .locator(".btn.modern")
      .allTextContents();

    expect(rendered.filter((label) => ZU_LABELS.includes(label))).toEqual(
      ZU_LABELS,
    );
  });

  test("each ziggurat upgrade unlocks the next one in the chain", async ({
    page,
  }) => {
    await grantZigguratResources(page);

    for (const [parent, child] of ZU_CHAIN) {
      await expect(panelButton(page, zigguratPanel, child)).toBeHidden();
      await panelButton(page, zigguratPanel, parent).click();
      await expect(panelButton(page, zigguratPanel, child)).toBeVisible();
    }
  });

  test("the unicorn graveyard unlocks the necropolis", async ({ page }) => {
    await grantZigguratResources(page);
    await page.evaluate(() => {
      game.religion.getZU("unicornGraveyard").unlocked = true;
      game.render();
    });

    await expect(
      panelButton(page, zigguratPanel, UNICORN_NECROPOLIS),
    ).toBeHidden();
    await panelButton(page, zigguratPanel, UNICORN_GRAVEYARD).click();
    await expect(
      panelButton(page, zigguratPanel, UNICORN_NECROPOLIS),
    ).toBeVisible();
  });
});
