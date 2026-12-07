// Unit tests for classes.reserveMan.
import { classes } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";

describe("classes.reserveMan", () => {
  let game;
  let reserveMan;

  beforeEach(() => {
    game = createFakeGame();
    reserveMan = new classes.reserveMan(game);
    // In the actual game, game.challenges.reserves IS the reserveMan instance (line 38 of challenges.js)
    game.challenges.reserves = reserveMan;
    // Methods expect reserveResources/reserveKittens to be initialized objects/arrays
    reserveMan.resetState();
  });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.reserveMan");
  });

  test("constructor stores the game reference", () => {
    expect(reserveMan.game).toBe(game);
  });

  test("initial state has empty reserves after resetState", () => {
    expect(reserveMan.reserveResources).toEqual({});
    expect(reserveMan.reserveKittens).toEqual([]);
    expect(reserveMan.reserveCryochambers).toBe(0);
  });

  describe("resetState", () => {
    test("clears reserves to initial empty state", () => {
      reserveMan.reserveResources = { catnip: 100 };
      reserveMan.reserveKittens = [{ name: "kitten1" }];
      reserveMan.reserveCryochambers = 5;

      reserveMan.resetState();

      expect(reserveMan.reserveResources).toEqual({});
      expect(reserveMan.reserveKittens).toEqual([]);
      expect(reserveMan.reserveCryochambers).toBe(0);
    });
  });

  describe("calculateReserveResources", () => {
    test("does nothing when no chronosphere", () => {
      game.bld.get.mockReturnValue({ val: 0 });
      game.getEffect.mockReturnValue(0);

      reserveMan.calculateReserveResources();

      expect(reserveMan.reserveResources).toEqual({});
    });

    test("does nothing when resStasisRatio is 0", () => {
      game.bld.get.mockReturnValue({ val: 1 });
      game.getEffect.mockReturnValue(0);

      reserveMan.calculateReserveResources();

      expect(reserveMan.reserveResources).toEqual({});
    });

    test("skips timeCrystal resource", () => {
      game.bld.get.mockReturnValue({ val: 1 });
      game.getEffect.mockReturnValue(0.5);
      game.resPool.resources = [
        { name: "timeCrystal", value: 100, persists: true, craftable: false },
        { name: "catnip", value: 1000, craftable: false },
      ];

      reserveMan.calculateReserveResources();

      expect(reserveMan.reserveResources).not.toHaveProperty("timeCrystal");
      expect(reserveMan.reserveResources.catnip).toBeGreaterThan(0);
    });

    test("skips non-persistable craftable resources without flux condensator", () => {
      game.bld.get.mockReturnValue({ val: 1 });
      game.getEffect.mockReturnValue(0.5);
      game.workshop.get.mockReturnValue({ researched: false });
      game.resPool.resources = [
        { name: "steel", value: 100, persists: false, craftable: true },
        { name: "wood", value: 500, craftable: true },
      ];

      reserveMan.calculateReserveResources();

      expect(reserveMan.reserveResources).not.toHaveProperty("steel");
      expect(reserveMan.reserveResources.wood).toBeGreaterThan(0);
    });

    test("calculates simple non-craftable resource reserve", () => {
      game.bld.get.mockReturnValue({ val: 1 });
      game.getEffect.mockReturnValue(0.1);
      game.workshop.get.mockReturnValue({ researched: true });
      game.resPool.resources = [
        { name: "catnip", value: 1000, craftable: false },
      ];

      reserveMan.calculateReserveResources();

      // catnip: 1000 * 0.1 = 100
      expect(reserveMan.reserveResources.catnip).toBe(100);
    });

    test("calculates craftable resource reserve using sqrt formula", () => {
      game.bld.get.mockReturnValue({ val: 1 });
      game.getEffect.mockReturnValue(0.1);
      game.workshop.get.mockReturnValue({ researched: true });
      game.resPool.resources = [
        { name: "steel", value: 10000, craftable: true },
      ];

      reserveMan.calculateReserveResources();

      // steel: sqrt(10000) * 0.1 * 100 = 100 * 10 = 1000
      expect(reserveMan.reserveResources.steel).toBe(1000);
    });

    test("respects Number.MAX_VALUE cap", () => {
      game.bld.get.mockReturnValue({ val: 1 });
      game.getEffect.mockReturnValue(1e10);
      game.resPool.resources = [
        { name: "catnip", value: 1e20, craftable: false },
      ];

      reserveMan.calculateReserveResources();

      expect(reserveMan.reserveResources.catnip).toBeLessThanOrEqual(
        Number.MAX_VALUE,
      );
    });
  });

  describe("calculateReserveKittens", () => {
    test("does nothing when no cryochambers", () => {
      game.time.getVSU.mockReturnValue({ on: 0 });
      game.village.sim.kittens = [{ name: "kitten1" }];

      reserveMan.calculateReserveKittens();

      expect(game.village.sim.kittens.length).toBe(1);
      expect(reserveMan.reserveKittens).toEqual([]);
    });

    test("reserves kittens up to cryochamber count", () => {
      game.time.getVSU.mockReturnValue({ on: 2 });
      const kitten1 = { name: "kitten1", exp: 10 };
      const kitten2 = { name: "kitten2", exp: 20 };
      const kitten3 = { name: "kitten3", exp: 5 };
      game.village.sim.kittens = [kitten1, kitten2, kitten3];
      game.village.sim.sortKittensByExp.mockImplementation(() => {
        game.village.sim.kittens.sort((a, b) => a.exp - b.exp);
      });

      reserveMan.calculateReserveKittens();

      // Two kittens should be reserved (exact selection depends on sort order)
      expect(reserveMan.reserveKittens).toHaveLength(2);
      // Reserved kittens should have their special properties stripped
      for (const k of reserveMan.reserveKittens) {
        expect(k.job).toBeUndefined();
        expect(k.isLeader).toBeUndefined();
        expect(k.engineerSpeciality).toBeUndefined();
      }
    });

    test("strips job, isLeader, and engineerSpeciality from reserved kittens", () => {
      game.time.getVSU.mockReturnValue({ on: 1 });
      const kitten = {
        name: "kitten1",
        job: "farmer",
        isLeader: true,
        engineerSpeciality: "metal",
      };
      game.village.sim.kittens = [kitten];
      game.village.sim.sortKittensByExp.mockImplementation(() => {});

      reserveMan.calculateReserveKittens();

      const reserved = reserveMan.reserveKittens[0];
      expect(reserved.job).toBeUndefined();
      expect(reserved.isLeader).toBeUndefined();
      expect(reserved.engineerSpeciality).toBeUndefined();
    });
  });

  describe("calculateReserves", () => {
    test("calls calculateReserveResources", () => {
      const spy = jest.spyOn(reserveMan, "calculateReserveResources");
      game.time.getVSU.mockReturnValue({ on: 0 });
      game.challenges.getChallenge.mockReturnValue({ pending: false });

      reserveMan.calculateReserves(false);

      expect(spy).toHaveBeenCalled();
    });

    test("calls calculateReserveKittens when postApocalypse not pending", () => {
      const spy = jest.spyOn(reserveMan, "calculateReserveKittens");
      game.time.getVSU.mockReturnValue({ on: 1 });
      game.challenges.getChallenge.mockReturnValue({ pending: false });

      reserveMan.calculateReserves(false);

      expect(spy).toHaveBeenCalled();
    });

    test("skips calculateReserveKittens when postApocalypse pending and not ironWill", () => {
      const spy = jest.spyOn(reserveMan, "calculateReserveKittens");
      game.challenges.getChallenge.mockReturnValue({ pending: true });

      reserveMan.calculateReserves(false);

      expect(spy).not.toHaveBeenCalled();
    });

    test("calls calculateReserveKittens when postApocalypse pending but ironWill", () => {
      const spy = jest.spyOn(reserveMan, "calculateReserveKittens");
      game.time.getVSU.mockReturnValue({ on: 1 });
      game.challenges.getChallenge.mockReturnValue({ pending: true });

      reserveMan.calculateReserves(true);

      expect(spy).toHaveBeenCalled();
    });

    test("accumulates reserveCryochambers from cryochambers on", () => {
      game.time.getVSU.mockReturnValue({ on: 3 });
      game.challenges.getChallenge.mockReturnValue({ pending: false });

      reserveMan.calculateReserves(false);
      reserveMan.calculateReserves(false);

      expect(reserveMan.reserveCryochambers).toBe(6);
    });
  });

  describe("addReserves", () => {
    test("restores reserved resources to pools respecting caps", () => {
      const catnipPool = { maxValue: 10000, value: 5000 };
      const woodPool = { maxValue: 0, value: 100 };
      game.resPool.get.mockImplementation((name) => {
        if (name === "catnip") {
          return catnipPool;
        }
        if (name === "wood") {
          return woodPool;
        }
        return { maxValue: 0, value: 0 };
      });
      reserveMan.reserveResources = { catnip: 8000, wood: 500 };

      reserveMan.addReserves();

      // catnip has cap: value = max(current, reserve) = max(5000, 8000) = 8000
      expect(game.resPool.get("catnip").value).toBe(8000);
      // wood no cap: value = min(current + reserve, MAX) = min(100 + 500, MAX) = 600
      expect(game.resPool.get("wood").value).toBe(600);
    });

    test("skips timeCrystal entirely", () => {
      reserveMan.reserveResources = { timeCrystal: 100 };
      reserveMan.addReserves();
      expect(reserveMan.reserveResources.timeCrystal).toBeUndefined();
    });

    test("restores reserved kittens to village", () => {
      const kitten = { name: "kitten1" };
      reserveMan.reserveKittens = [kitten];
      game.village.sim.kittens = [];

      reserveMan.addReserves();

      expect(game.village.sim.kittens).toContain(kitten);
      expect(reserveMan.reserveKittens).toEqual([]);
    });

    test("accumulates usedCryochambers and unlocks it", () => {
      reserveMan.reserveCryochambers = 5;
      game.time.getVSU.mockReturnValue({ val: 0, on: 0, unlocked: false });

      reserveMan.addReserves();

      expect(game.time.getVSU("usedCryochambers").val).toBe(5);
      expect(game.time.getVSU("usedCryochambers").on).toBe(5);
      expect(game.time.getVSU("usedCryochambers").unlocked).toBe(true);
      expect(reserveMan.reserveCryochambers).toBe(0);
    });
  });

  describe("getSaveData", () => {
    test("serializes reserve data correctly", () => {
      const kitten = {
        save: jest.fn(() => ({ name: "kitten1" })),
      };
      reserveMan.reserveKittens = [kitten];
      reserveMan.reserveResources = { catnip: 100 };
      reserveMan.ironWillClaim = true;
      reserveMan.reserveCryochambers = 3;
      game.opts.compressSaveFile = false;
      game.village.jobNames = [];

      const saveData = reserveMan.getSaveData();

      expect(saveData.reserveKittens).toEqual([{ name: "kitten1" }]);
      expect(saveData.reserveResources).toEqual({ catnip: 100 });
      expect(saveData.ironWillClaim).toBe(true);
      expect(saveData.reserveCryochambers).toBe(3);
    });
  });

  describe("reservesExist", () => {
    test("returns truthy when reserveResources has keys", () => {
      reserveMan.reserveResources = { catnip: 1 };
      expect(reserveMan.reservesExist()).toBeTruthy();
    });

    test("returns truthy when reserveKittens has length", () => {
      reserveMan.reserveResources = {};
      reserveMan.reserveKittens = [{}];
      expect(reserveMan.reservesExist()).toBeTruthy();
    });

    test("returns falsy when both empty", () => {
      reserveMan.reserveResources = {};
      reserveMan.reserveKittens = [];
      expect(reserveMan.reservesExist()).toBeFalsy();
    });
  });
});

const createFakeGame = () => {
  const reserveMan = {}; // placeholder, will be replaced in beforeEach

  return {
    bld: { get: jest.fn(() => ({ val: 0 })) },
    getEffect: jest.fn(() => 0),
    workshop: { get: jest.fn(() => ({ researched: true })) },
    resPool: {
      resources: [],
      get: jest.fn(() => ({ maxValue: 0, value: 0 })),
    },
    challenges: {
      reserves: reserveMan, // will be replaced with the actual reserveMan instance in beforeEach
      getChallenge: jest.fn(() => ({ pending: false })),
    },
    time: {
      getVSU: jest.fn(() => ({ val: 0, on: 0, unlocked: false })),
    },
    village: {
      sim: {
        kittens: [],
        sortKittensByExp: jest.fn(),
      },
      jobNames: [],
    },
    opts: { compressSaveFile: false },
    startedWithoutChronospheres: true,
    msg: jest.fn(),
  };
};
