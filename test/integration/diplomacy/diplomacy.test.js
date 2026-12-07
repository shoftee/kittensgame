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

import sim from "@/test/helpers/sim";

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

  it("returns undefined for an unknown race", () => {
    const logError = jest.spyOn(console, "error").mockImplementation(() => {});
    expect(dip.get("nonexistent")).toBeUndefined();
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
      unlocked: true,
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

describe("getGoldCost / getManpowerCost", () => {
  it("default to 15 gold and 50 manpower with no modifiers", () => {
    // baseGoldCost/baseManpowerCost are 15/50 and no discount effects are active.
    expect(dip.getGoldCost()).toBe(15);
    expect(dip.getManpowerCost()).toBe(50);
  });
});

describe("getTradeVolume", () => {
  it("is 1 with no trade-volume modifiers", () => {
    jest.spyOn(game, "getEffect").mockReturnValue(0);
    jest.spyOn(dip, "getAmbassadorEffect").mockReturnValue(0);
    expect(dip.getTradeVolume()).toBe(1);
  });

  it("multiplies the spaceport and ambassador contributions", () => {
    jest.spyOn(game, "getEffect").mockReturnValue(1); // spaceport term
    jest.spyOn(dip, "getAmbassadorEffect").mockReturnValue(0.35); // ambassador term
    expect(dip.getTradeVolume()).toBe(2 * 1.35);
  });

  it("keeps the full term when only one source is active", () => {
    jest.spyOn(game, "getEffect").mockReturnValue(2);
    jest.spyOn(dip, "getAmbassadorEffect").mockReturnValue(0); // no ambassadors
    expect(dip.getTradeVolume()).toBe(3);
  });
});

describe("getMaxTradeAmt", () => {
  it("returns the min of the three resource floors", () => {
    // lizards.buys[0] = minerals @ 1000 per trade.
    //   gold floor   = 10000 / 15  = 666
    //   manpower     = 10000 / 50  = 200
    //   minerals     = 100000 / 1000 = 100
    game.resPool.get("gold").value = 10000;
    game.resPool.get("manpower").value = 10000;
    game.resPool.get("minerals").value = 100000;
    expect(dip.getMaxTradeAmt(dip.get("lizards"))).toBe(100);
  });

  it("returns undefined when any resource is zero", () => {
    // fresh sim game has all resources at 0.
    expect(dip.getMaxTradeAmt(dip.get("lizards"))).toBeUndefined();
  });

  it("a zero-cost resource doesn't limit the trade amount", () => {
    // Make gold free and give it no stock; only manpower (10000/50) and
    // minerals (100000/1000) limit the trade amount.
    dip.baseGoldCost = 0;
    game.resPool.get("gold").value = 0;
    game.resPool.get("manpower").value = 10000;
    game.resPool.get("minerals").value = 100000;
    expect(dip.getMaxTradeAmt(dip.get("lizards"))).toBe(100);
  });
});

describe("hasMultipleResources", () => {
  const lizards = () => dip.get("lizards"); // buys[0] = minerals @ 1000

  it("is true when all three costs are affordable", () => {
    game.resPool.get("gold").value = 150;
    game.resPool.get("manpower").value = 500;
    game.resPool.get("minerals").value = 10000;
    expect(dip.hasMultipleResources(lizards(), 10)).toBe(true);
  });

  it("is false when gold is short", () => {
    game.resPool.get("gold").value = 149; // < 15 * 10
    game.resPool.get("manpower").value = 500;
    game.resPool.get("minerals").value = 10000;
    expect(dip.hasMultipleResources(lizards(), 10)).toBe(false);
  });

  it("is false when manpower is short", () => {
    game.resPool.get("gold").value = 150;
    game.resPool.get("manpower").value = 499; // < 50 * 10
    game.resPool.get("minerals").value = 10000;
    expect(dip.hasMultipleResources(lizards(), 10)).toBe(false);
  });

  it("is false when the buy resource is short", () => {
    game.resPool.get("gold").value = 150;
    game.resPool.get("manpower").value = 500;
    game.resPool.get("minerals").value = 9999; // < 1000 * 10
    expect(dip.hasMultipleResources(lizards(), 10)).toBe(false);
  });

  it("scales the buy-resource requirement by trade volume", () => {
    // trade volume 2 → minerals needed = 1000 * 10 * 2 = 20000
    jest.spyOn(dip, "getTradeVolume").mockReturnValue(2);
    game.resPool.get("gold").value = 150;
    game.resPool.get("manpower").value = 500;
    game.resPool.get("minerals").value = 19999;
    expect(dip.hasMultipleResources(lizards(), 10)).toBe(false);

    game.resPool.get("minerals").value = 20000;
    expect(dip.hasMultipleResources(lizards(), 10)).toBe(true);
  });
});
