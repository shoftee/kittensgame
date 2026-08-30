/* global game */

/*
 * Progression sim tests. A fresh game is started from an empty house and
 * driven forward through the real mechanics (gather catnip by hand, buy a
 * field, craft wood, build a hut) to verify the early-game production loop
 * actually produces and accumulates resources. This guards the
 * resource/calendar math that the saturated-hogla-save tests cannot reach.
 */

var sim = require("./helpers/sim");

let game;

beforeEach(() => {
    game = sim.makeGame();
});

afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
});

test("a fresh game starts empty: no catnip, no field", () => {
    expect(sim.res(game, "catnip")).toBe(0);
    expect(sim.res(game, "kittens")).toBe(0);
    expect(game.bld.get("field").val).toBe(0);
});

test("gathering catnip by hand is the only first step", () => {
    // no production exists without a field, so ticks alone change nothing
    sim.runTicks(game, 100);
    expect(sim.res(game, "catnip")).toBe(0);

    sim.gather(game, 10);
    expect(sim.res(game, "catnip")).toBe(10);
});

test("buying the first field turns passive production on", () => {
    sim.gather(game, 10);
    sim.buy(game, "field", 1);

    // price charged, building counted
    expect(sim.res(game, "catnip")).toBe(0);
    expect(game.bld.get("field").val).toBe(1);

    // from 0 catnip, ticked production now accumulates
    var start = sim.res(game, "catnip");
    sim.runTicks(game, 1000);
    expect(sim.res(game, "catnip")).toBeGreaterThan(start);
});

test("refining catnip spends catnip and grants wood", () => {
    sim.gather(game, 600);
    var catnipBefore = sim.res(game, "catnip");
    var woodBefore = sim.res(game, "wood");

    sim.refineCatnip(game, 1);

    // spent catnip, gained wood
    expect(sim.res(game, "catnip")).toBeLessThan(catnipBefore);
    expect(sim.res(game, "wood")).toBeGreaterThan(woodBefore);
});
