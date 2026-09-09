// Shared helpers for the religion refine-tears e2e tests.
const {
  interceptCoinGecko,
  observeErrors,
  loadGame,
  overrideGameEffects,
} = require("../helpers");

async function setupReligionTest(page) {
  await interceptCoinGecko(page);
  const consoleErrors = observeErrors(page);
  await loadGame(page);
  return consoleErrors;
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
  // Sorrow's cap is recomputed every tick (maxValue = 17 + blsLimit); raise
  // blsLimit through the effect system so the requested cap survives:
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
      game.ui.render();
    },
    { sorrowValue },
  );

  const religionTab = page.locator("a.tab.Religion");
  await religionTab.waitFor({ state: "visible", timeout: 15000 });
  await religionTab.click();
  return religionTab;
}

// The "Refine Tears" button: a modern button (`btn nosel modern`) in the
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
//
// The caller's sorrowMax is the *minimum* headroom, and sorrowValue ===
// sorrowMax fills the store (the game clamps value to cap, so it stays full).
async function setStores(page, { sorrowValue, sorrowMax, tearsValue }) {
  await page.evaluate(overrideGameEffects, { blsLimit: sorrowMax });
  await page.evaluate(
    ({ sorrowValue, tearsValue }) => {
      const sorrow = game.resPool.get("sorrow");
      sorrow.value = Math.min(sorrowValue, sorrow.maxValue);
      game.resPool.get("tears").value = tearsValue;
      game.render();
      game.ui.render();
    },
    { sorrowValue, tearsValue },
  );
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

module.exports = {
  setupReligionTest,
  openReligionTabWithRefineBtn,
  refineTearsButton,
  refineLinks,
  setStores,
  defaultAndCtrlBatchCases,
};
