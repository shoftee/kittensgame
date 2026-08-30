/*
 * Kitten survival mechanics: birth, upkeep (catnip consumption), and
 * starvation. These are the economic dynamics the game actually runs on,
 * and the ones a refactor could silently break.
 *
 * The tests drive a fresh game to the kitten-having state via the real
 * mechanics (gather, refine, hut, tick), then exercise the load-bearing
 * survival paths against observable resource and death counts.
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

test("kittens spawn from a hut: the kitten cap rises and kittens are born", () => {
    expect(game.resPool.get("kittens").value).toBe(0);
    expect(game.village.maxKittens).toBe(0);

    sim.settleKittens(game);

    expect(game.village.maxKittens).toBeGreaterThan(0);
    expect(sim.res(game, "kittens")).toBeGreaterThan(0);
});

test("kittens consume catnip per tick (upkeep)", () => {
    sim.settleKittens(game);
    const kittens = game.village.getKittens();
    expect(kittens).toBeGreaterThan(0);

    // read the per-kitten consumption from the game's own definition
    const perKitten = game.village.catnipPerKitten;

    // a kitten draws catnip each tick; with no production to offset it,
    // catnip decreases. Give it a surplus to observe the consumption cleanly.
    game.resPool.get("catnip").value = 1000;
    game.updateResources(); // refresh per-tick values

    const before = sim.res(game, "catnip");
    // tick once and let upkeep act
    game.tick();
    const after = sim.res(game, "catnip");

    // the kitten count times the per-kitten consumption is the draw
    // (catnipPerKitten is negative, so the draw is negative)
    const expectedDraw = perKitten * kittens;
    expect(after - before).toBeCloseTo(expectedDraw, 6);
});

test("kittens starve when catnip runs negative", () => {
    sim.settleKittens(game);
    const before = game.village.getKittens();
    expect(before).toBeGreaterThan(0);
    expect(game.deadKittens).toBe(0);

    // remove all catnip and force production negative so kittens starve
    game.resPool.get("catnip").value = 0;

    // drive ticks; starvation kills a kitten on deficit
    for (let i = 0; i < 100; i++) {
        game.tick();
    }

    // either a kitten starved or the count didn't stay the same
    expect(game.village.getKittens()).toBeLessThan(before);
    expect(game.deadKittens).toBeGreaterThan(0);
});

test("seasonal effects scale catnip production", () => {
    // the season-to-modifier mapping is what scales catnip production from
    // fields (calcResourcePerTick multiplies by getWeatherMod)
    const catnip = game.resPool.get("catnip");

    // spring boosts catnip (modifiers: { catnip: 1.5 })
    game.calendar.season = 0;
    expect(game.calendar.getWeatherMod(catnip)).toBeCloseTo(1.5, 6);

    // a season without a catnip modifier returns 1 (fall)
    game.calendar.season = 2; // autumn
    expect(game.calendar.getWeatherMod(catnip)).toBeCloseTo(1, 6);

    // winter cuts catnip hard (modifiers: { catnip: 0.25 })
    game.calendar.season = 3; // winter
    expect(game.calendar.getWeatherMod(catnip)).toBeCloseTo(0.25, 6);
});