/* global jest describe it expect */

/*
 * Unit tests for the village upkeep / starvation decision in
 * VillageManager.update() (js/village.js:306-338), driven with jest.fn
 * mocks. The manager is instantiated on the class prototype (Object.create)
 * to skip the eager Map build in the constructor; game and sim are jest
 * mocks so the survival decision is what's under test, and we assert both
 * the outcome and that the mock methods were called.
 */

function fakeGame(overrides) {
  const game = {
    getEffect: jest.fn(() => 0),
    calendar: {
      festivalDays: 0,
      weather: null,
      getCurSeason: jest.fn(() => ({ name: "spring" })),
    },
    bld: { pollutionEffects: {} },
    resPool: {
      get: jest.fn((name) => {
        const pool = { catnip: { value: 0 } };
        return pool[name] || { value: 0 };
      }),
      resources: [],
    },
    getResourcePerTick: jest.fn(() => 0),
    challenges: { isActive: jest.fn(() => false) },
    science: { getPolicy: jest.fn(() => ({ researched: false })) },
    ticksPerSecond: 5,
    deadKittens: 0,
    msg: jest.fn(),
    updateResources: jest.fn(),
    villageTab: { visible: true, evaluateLocks: jest.fn(() => true) },
  };
  return Object.assign(game, overrides || {});
}

function makeVillage(overrides) {
  const game = fakeGame(overrides && overrides.game);
  const sim = {
    maxKittens: 0,
    getKittens: jest.fn(() => 0),
    killKittens: jest.fn((n) => n),
    update: jest.fn(),
  };
  const village = Object.create(classes.managers.VillageManager.prototype);
  village.game = game;
  village.sim = sim;
  village.maxKittens = 0;
  village.deathTimeout = 0;
  village.kittensPerTickBase = 0.01;
  village.jobs = [];
  village.map = { update: jest.fn() };
  // Stub the village's heavier peripheral machinery so the survival decision
  // in update() is what's under test, not effect/pollution/happiness
  // bookkeeping.
  village.calculateKittensPerTick = jest.fn(() => 0.01);
  village.calculateSimMaxKittens = jest.fn(() => 0);
  village.updateHappines = jest.fn();
  village.actionAmbassadors = jest.fn();
  if (overrides && overrides.village) {
    Object.assign(village, overrides.village);
  }
  return { game, sim, village };
}

describe("VillageManager.update starvation", () => {
  it("kills a kitten when catnip supply runs negative", () => {
    // one kitten present, no catnip, negative per-tick production
    const { village } = makeVillage();
    village.sim.getKittens.mockReturnValue(1);
    village.sim.killKittens.mockReturnValue(1);
    // catnip deficit: resDiff = 0 + (-1) = -1 < 0
    village.game.resPool.get = jest.fn(() => ({ value: 0 }));
    village.game.getResourcePerTick = jest.fn(() => -1);

    village.update();

    expect(village.sim.killKittens).toHaveBeenCalledTimes(1);
    // village.deadKittens incremented
    expect(village.game.deadKittens).toBe(1);
  });

  it("does not grow kittens while starving", () => {
    const { sim, village } = makeVillage();
    village.sim.getKittens.mockReturnValue(1);
    village.sim.killKittens.mockReturnValue(1);
    village.game.resPool.get = jest.fn(() => ({ value: 0 }));
    village.game.getResourcePerTick = jest.fn(() => -1);

    village.update();

    // starving path calls sim.update(0), not sim.update(birthRate)
    expect(sim.update).toHaveBeenCalledWith(0);
  });

  it("grows kittens when catnip is positive", () => {
    const { sim, village } = makeVillage();
    village.sim.getKittens.mockReturnValue(1);
    village.game.resPool.get = jest.fn(() => ({ value: 100 }));
    village.game.getResourcePerTick = jest.fn(() => 5); // positive surplus

    village.update();

    // not starving -> sim.update with a positive birth rate
    expect(sim.update).toHaveBeenCalledWith(expect.any(Number));
    expect(sim.killKittens).not.toHaveBeenCalled();
  });
});

describe("classes.ui.village.Census statics", () => {
  test("filterJob defaults to null", () => {
    expect(classes.ui.village.Census.filterJob).toBeNull();
  });

  test("filterTrait defaults to null", () => {
    expect(classes.ui.village.Census.filterTrait).toBeNull();
  });

  test("sortKittens defaults to null", () => {
    expect(classes.ui.village.Census.sortKittens).toBeNull();
  });

  test("startKitten defaults to 0", () => {
    expect(classes.ui.village.Census.startKitten).toBe(0);
  });
});
