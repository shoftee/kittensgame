/*
 * Deterministic game sim helpers.
 *
 * These build a real in-game GamePage and drive it forward the same way the
 * game itself does, without touching localStorage or the save/load path. The
 * clock is stubbed to a fixed value so redshift (an offline fast-forward) can
 * never fire and every run is reproducible tick-for-tick.
 *
 * A fresh game grants nothing: you must gather catnip by hand and buy the
 * first field before any passive production exists. buy() drives the real
 * build() controller path (charge prices, increment the building count), not
 * a shortcut that bypasses the mechanics.
 */

var FIXED_NOW = 1700000000000;

function makeGame() {
    var game = new com.nuclearunicorn.game.ui.GamePage();
    global.gamePage = game;
    global.game = game;
    global.newrelic = {
        addPageAction: jest.fn(),
        addRelease: jest.fn(),
        setCustomAttribute: jest.fn(),
        setErrorHandler: jest.fn()
    };
    game.setUI(new classes.ui.UISystem("gameContainerId"));
    jest.spyOn(Date, "now").mockReturnValue(FIXED_NOW);
    // the same bootstrap the no-save load path does (game.js:2185)
    game.resetState();
    game.calculateAllEffects();
    game.updateOptionsUI();
    return game;
}

function gather(game, n) {
    for (var i = 0; i < n; i++) {
        game.bld.gatherCatnip();
    }
}

/*
 * Buy a building via the real controller build() path. model.prices is the
 * computed (discounted, ratio-scaled) price list the controller would use.
 */
function buy(game, name, count) {
    var controller = new classes.ui.btn.BuildingBtnModernController(game);
    var model = {
        options: { building: name },
        metaAccessor: game.bld.getBuildingExt(name),
        metadata: game.bld.get(name),
        enabled: true
    };
    model.prices = controller.getPrices(model);
    controller.build(model, count || 1);
}

function runTicks(game, n) {
    for (var i = 0; i < n; i++) {
        game.tick();
    }
}

/*
 * Refine catnip the way clicking the button does. The real button's model
 * is built in the DOM render path (which the jest harness can't run), so
 * this stands in for it: read the catnip price the same source the button
 * uses (the wood craft), then drive buyItem, which does the real
 * hasResources check, runs the real handler (bld.refineCatnip), and
 * charges the price via payPrice.
 */
function refineCatnip(game, times) {
    times = times || 1;
    var controller = new classes.game.ui.RefineCatnipButtonController(game);
    var val = game.workshop.getCraftPrice(game.workshop.getCraft("wood"))[0].val;
    for (var i = 0; i < times; i++) {
        var model = {
            options: { prices: [{ name: "catnip", val: val }] },
            prices: [{ name: "catnip", val: val }],
            handler: function () { game.bld.refineCatnip(); },
            enabled: true
        };
        controller.buyItem(model, {}, function () {});
    }
}

function res(game, name) {
    return game.resPool.get(name).value;
}

/*
 * Get a fresh game to the point where kittens exist: gather catnip, refine
 * it into wood, buy a few huts, then tick until the first kitten is born.
 * Returns the game for use in starvation / upkeep / season tests.
 */
function settleKittens(game, huts) {
    huts = huts || 1;
    gather(game, 600);
    var guard = 0;
    while (game.resPool.get("wood").value < 5 * huts && guard < 60) {
        refineCatnip(game, 1);
        guard++;
    }
    buy(game, "hut", huts);
    game.updateModel();
    // run enough ticks for the kitten cap to be reached (births happen in sim.update)
    runTicks(game, 200);
    return game;
}

module.exports = {
    FIXED_NOW: FIXED_NOW,
    makeGame: makeGame,
    gather: gather,
    buy: buy,
    refineCatnip: refineCatnip,
    runTicks: runTicks,
    settleKittens: settleKittens,
    res: res
};
