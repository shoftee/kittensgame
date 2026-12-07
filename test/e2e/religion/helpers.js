const ORDER_OF_THE_SUN = "Order of the Sun";
const ZIGGURATS = "Ziggurats";
const PACTS_PANEL = "Pacts";

// The pacts metadata table, in table order (js/religion.js PactsManager),
// followed by the two rows the table also carries: the debt payment and
// Fractured.
const PACT_IDS = [
  "pactOfCleansing",
  "pactOfDestruction",
  "pactOfExtermination",
  "pactOfPurity",
  "pactOfArcane",
  "pactOfChronicler",
];
const PACT_LABELS = [
  "Pact of Cleansing",
  "Pact of Destruction",
  "Pact of Extermination",
  "Pact of Purity",
  "Pact of Arcane",
  "Pact of Chronicler",
];
const PAY_THE_DEBT = "Pay the debt";
const FRACTURED = "Fractured";

// Shared helpers for the religion tab e2e tests.
const { loadGame, overrideGameEffects, tick } = require("../helpers");

async function setupReligionTest(page) {
  await loadGame(page);
}

// Unlock and route the game so the "Refine Tears" button renders and is
// visible, then open the Religion tab. Uses real game data: the religion tab
// is visible once faith > 0, the ziggurat panel (hosting the refine button)
// renders once at least one ziggurat is built, and the refine button is
// visible once the blackPyramid ziggurat upgrade is unlocked. Sorrow and
// tear stores are sized so the x5/x25/x100 links are all affordable, and the
// tab is opened only after the state is set so the first render computes the
// button as enabled with all links visible.
async function openReligionTabWithRefineBtn(
  page,
  { sorrowValue = 0, sorrowMax = 1000 } = {},
) {
  await page.evaluate(overrideGameEffects, { blsLimit: sorrowMax - 17 });
  await page.evaluate(
    ({ sorrowValue }) => {
      const resPool = game.resPool.get("faith");
      resPool.value = 1;

      const ziggurat = game.bld.get("ziggurat");
      ziggurat.unlocked = true;
      ziggurat.on = 1;
      ziggurat.val = 1;

      game.religion.getZU("blackPyramid").unlocked = true;

      game.resPool.get("sorrow").value = sorrowValue;

      game.resPool.get("tears").value = 1000000;
      game.opts.noConfirm = true;
      game.render();
    },
    { sorrowValue },
  );

  const religionTab = page.locator("a.tab.Religion");
  await religionTab.waitFor({ state: "visible" });
  await religionTab.click();
  return religionTab;
}

// The "Refine Tears" button: a modern button (`btn modern`) in the
// ziggurat panel, scoped by its title. `hasText` matches the title prefix
// (the button's textContent also carries its x5/x25/x100 link labels).
function refineTearsButton(page) {
  return page
    .locator(".btn.modern")
    .filter({ hasText: /^Refine Tears/ })
    .first();
}

// The refine quantity links rendered by refines the button; addLink renders
// them as <a href="#"> elements carrying the x5/x25/x100 labels alongside the
// button title.
function refineLinks(page) {
  return refineTearsButton(page)
    .locator("a[href='#']")
    .filter({ hasText: /^x(5|25|100)$/ });
}

// Set the sorrow/tear stores and re-render the UI.
async function setStores(page, { sorrowValue, sorrowMax, tearsValue }) {
  await page.evaluate(overrideGameEffects, { blsLimit: sorrowMax - 17 });
  await page.evaluate(
    ({ sorrowValue, tearsValue }) => {
      game.resPool.get("sorrow").value = sorrowValue;
      game.resPool.get("tears").value = tearsValue;
    },
    { sorrowValue, tearsValue },
  );
  await page.evaluate(tick);
}

// Return the two named case descriptors for a button's default-vs-Ctrl-batch
// action.
//
// The refine-tears controller scales how much it refines by
// `count || (event.ctrlKey ? opts.batchSize : 1)` (the standard idle-game
// "hold Ctrl to do a batch" convention — a 2-tier scheme with no Shift/all
// tier). Each descriptor carries:
//   - `name`: a distinct test name
//   - `click(locator)`: how to perform the action on the button
//   - `expected(page)`: the async quantity the action should produce
//
// Loop the returned array with `test(...)` IN THE SPEC FILE (a `for...of`
// calling `test(d.name, ...)`), so the tests are attributed to the spec's
// source location rather than to this helper. The Ctrl-click `expected`
// reads `game.opts.batchSize`; pass an explicit `batchSize` to override it.
function defaultAndCtrlBatchCases(name, { batchSize } = {}) {
  return [
    {
      name: `${name} once on a plain click`,
      click: (locator) => locator.click(),
      expected: () => 1,
    },
    {
      name: `${name} a full batch on a Ctrl-click`,
      click: (locator) => locator.click({ modifiers: ["Control"] }),
      expected: async (page) =>
        batchSize !== undefined
          ? batchSize
          : await page.evaluate(() => game.opts.batchSize),
    },
  ];
}

// The Religion tab's natural gate: ReligionManager#update makes
// game.religionTab.visible once stored faith > 0 (or a ziggurat stands in an
// atheism game). Sets a token faith store so the gate trips, re-renders, and
// opens the tab. No other game state is touched; callers set up their own.
async function openReligionTab(page) {
  await page.evaluate(() => {
    game.resPool.get("faith").value = 1;
    game.religion.update();
    game.render();
  });
  await page.locator("a.tab.Religion").click();
  await expectVisible(page.locator(".tabInner.Religion"));
}

function expectVisible(locator) {
  const { expect } = require("@playwright/test");
  return expect(locator).toBeVisible();
}

// Panels are identified by their title header, like the pacts/cryptotheology
// specs do.
const orderOfTheSunPanel = (page) =>
  page
    .locator(".tabInner.Religion .panelContainer")
    .filter({ has: page.locator(".title", { hasText: ORDER_OF_THE_SUN }) });

const zigguratPanel = (page) =>
  page
    .locator(".tabInner.Religion .panelContainer")
    .filter({ has: page.locator(".title", { hasText: ZIGGURATS }) });

function worshipSpan(page) {
  return orderOfTheSunPanel(page)
    .locator("span")
    .filter({ hasText: /^Worship:/ });
}

function panelButton(page, panel, name) {
  return panel(page).locator(".btn.modern").filter({ hasText: name });
}

const pactsPanel = (page) =>
  page
    .locator(".tabInner.Religion .panelContainer")
    .filter({ has: page.locator(".title", { hasText: PACTS_PANEL }) });

const pactButton = (page, label) => panelButton(page, pactsPanel, label);

// The debt payment sits in the pacts panel but is not a pact: it is the way out
// of a necrocorn deficit.
const payDebtButton = (page) => pactButton(page, PAY_THE_DEBT);

const pactSumText = (page) => pactsPanel(page).locator("#pactsTextSum");
const pactDeficitText = (page) => pactsPanel(page).locator("#pactsTextDeficit");

const resourceAmount = (page, name) =>
  page.locator(`.res-row.resource_${name} .resAmount`);

const sorrowIcon = (page) => page.locator("#headerToolbar .toolbarIcon.sorrow");

const undoButton = (page) => page.locator("#undoBtn");

// Stand the pacts system up: a black pyramid ziggurat upgrade plus the
// mausoleum transcendence upgrade (tier 23, one pact slot), the six pacts
// unlocked, and the stores the panel is read against. `pactsAvailable` is
// pinned through the effect system (the mausoleum otherwise grants exactly
// one slot) so batch buys are deterministic. The game is paused so live
// counters stay pinned while the panel is read; the setup still ends on a
// tick() so the effect cache and derived values settle.
async function standUpPacts(
  page,
  {
    pactsAvailable,
    mausoleum = true,
    unlockPacts = true,
    relicValue = 1000,
    necrocornValue = 0,
  } = {},
) {
  const effects = { relicMax: 1e9, necrocornMax: 1e9 };
  if (pactsAvailable !== undefined) {
    effects.pactsAvailable = pactsAvailable;
  }
  await page.evaluate(overrideGameEffects, effects);
  await page.evaluate(
    ({ mausoleum, unlockPacts, relicValue, necrocornValue, pacts }) => {
      const religion = game.religion;
      religion.transcendenceTier = 23;
      const blackPyramid = religion.getZU("blackPyramid");
      blackPyramid.unlocked = true;
      blackPyramid.on = 1;
      blackPyramid.val = 1;
      if (mausoleum) {
        const mausoleumUpgrade = religion.getTU("mausoleum");
        mausoleumUpgrade.unlocked = true;
        mausoleumUpgrade.on = 1;
        mausoleumUpgrade.val = 1;
      }
      game.resPool.get("faith").value = 1;
      const stores = [
        ["relic", relicValue],
        ["necrocorn", necrocornValue],
      ];
      for (const [name, value] of stores) {
        const res = game.resPool.get(name);
        res.unlocked = true;
        res.visible = true;
        res.value = value;
      }
      game.unlock({ tabs: ["religion"] });
      if (unlockPacts) {
        game.unlock({ pacts });
      }
      game.opts.paused = true;
      game.isPaused = true;
    },
    { mausoleum, unlockPacts, relicValue, necrocornValue, pacts: PACT_IDS },
  );
  await page.evaluate(tick);
}

async function openPactsPanel(page, opts = {}) {
  await standUpPacts(page, opts);
  await page.locator("a.tab.Religion").click();
  await expectVisible(pactsPanel(page));
}

module.exports = {
  setupReligionTest,
  openReligionTabWithRefineBtn,
  refineTearsButton,
  refineLinks,
  setStores,
  defaultAndCtrlBatchCases,
  openReligionTab,
  orderOfTheSunPanel,
  zigguratPanel,
  panelButton,
  worshipSpan,
  sorrowIcon,
  PACT_IDS,
  PACT_LABELS,
  PAY_THE_DEBT,
  FRACTURED,
  pactsPanel,
  pactButton,
  payDebtButton,
  pactSumText,
  pactDeficitText,
  resourceAmount,
  undoButton,
  standUpPacts,
  openPactsPanel,
};
