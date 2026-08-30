/*
 * Tests for the diplomacy manager's pure logic (js/diplomacy.js).
 *
 * These exercise the DiplomacyManager methods that run on the race table
 * and resource-pool state, independent of the full trade UI. They build a
 * real game via the sim harness (no save loaded), so race data is the
 * live in-game definition.
 *
 * _fuzzGainedAmount is statistical: it feeds game.math.irwinHallRandom, so
 * it is sampled over many draws and checked against the expected mean.
 */

var sim = require("./helpers/sim");

let game;
let dip;

beforeEach(() => {
    game = sim.makeGame();
    dip = game.diplomacy;
});

afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
});

describe("get", () => {
    it("returns the matching race by name", () => {
        expect(dip.get("lizards").name).toBe("lizards");
        expect(dip.get("sharks").name).toBe("sharks");
        // leviathans is the elders race
        expect(dip.get("leviathans").name).toBe("leviathans");
    });

    it("returns null for an unknown race", () => {
        const logError = jest.spyOn(console, "error").mockImplementation(() => {});
        expect(dip.get("nonexistent")).toBeNull();
        expect(logError).toHaveBeenCalled();
    });
});

describe("resetState", () => {
    it("locks all races and zeroes their embassy level", () => {
        // force some races to a non-default state first
        dip.get("lizards").unlocked = true;
        dip.get("sharks").embassyLevel = 3;

        dip.resetState();

        for (let i = 0; i < dip.races.length; i++) {
            expect(dip.races[i].unlocked).toBe(false);
            expect(dip.races[i].embassyLevel).toBe(0);
        }
    });
});

describe("hasUnlockedRaces", () => {
    it("is false when no races are unlocked", () => {
        expect(dip.hasUnlockedRaces()).toBe(false);
    });

    it("is true when at least one race is unlocked", () => {
        dip.get("lizards").unlocked = true;
        expect(dip.hasUnlockedRaces()).toBe(true);
    });
});

describe("isValidTrade", () => {
    it("rejects when the selling race lacks the embassy level", () => {
        const beam = dip.get("lizards").sells[1]; // beam, minLevel 5
        // embassyLevel 0 < 5
        expect(dip.isValidTrade(beam, dip.get("lizards"))).toBe(false);
    });

    it("accepts when the embassy level requirement is met and the resource is unlocked", () => {
        const beam = dip.get("lizards").sells[1];
        dip.get("lizards").embassyLevel = 5;
        jest.spyOn(game.resPool, "get").mockImplementation((name) => ({
            ...(name === beam.name ? { unlocked: true } : {}),
            unlocked: true
        }));
        // only the resource unlock matters for this branch; force it true
        const lizard = dip.get("lizards");
        expect(dip.isValidTrade(beam, lizard)).toBe(true);
    });
});

describe("_fuzzGainedAmount", () => {
    it("keeps the expected mean: amount + width * (mean(irwinHall) - amount/2)", () => {
        // for trials `amount`, irwinHallRandom(amount) has mean amount/2,
        // so fuzz = amount + width * (amount/2 - amount/2) = amount.
        // Sample many draws and check closeness to the un-fuzzed amount.
        const amount = 40;
        const width = 0.15;
        const N = 30000;
        let sum = 0;
        for (let i = 0; i < N; i++) {
            sum += dip._fuzzGainedAmount(amount, width);
        }
        const mean = sum / N;
        // expected mean = amount. population variance = width^2 * var(irwinHall(amount))
        // var(irwinHall(amount)) = amount/12 ; tolerance at ~5 sigma:
        const populationVariance = width * width * (amount / 12);
        const tol = 5 * Math.sqrt(populationVariance / N);
        expect(Math.abs(mean - amount)).toBeLessThan(tol);
    });
});
