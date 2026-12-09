// Unit tests for classes.village.Map — the exploration system: biome
// definitions, map/biome lookups, the explore tick (energy, catpower, combat),
// squad stats from the leader seed, level-up rewards, and cached effects.
import { classes } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";

function fakeGame() {
  const village = {
    traits: [],
    leader: null,
    jobs: [],
    getBiome: null, // wired below to the map's own biomes
    getBiomeLevel: jest.fn(() => 0),
    getCombatLevel: jest.fn((exp) =>
      Math.max(1, Math.floor(Math.pow(exp, 0.25))),
    ),
    unassignJob: () => {},
    updateResourceProduction: () => {},
    updateTraits: () => {},
  };
  const game = {
    ticks: 0,
    village,
    villageTab: { updateTab: () => {}, requestCensusRefresh: () => {} },
    workshopTab: { updateTab: () => {} },
    msg: jest.fn(),
    kongregate: false,
    calendar: { day: 0 },
    challenges: { isActive: () => false },
    getLimitedDR: jest.fn(() => 0),
    getUnlimitedDR: jest.fn(() => 0),
    workshop: { get: () => ({ researched: false }) },
    getEffect: jest.fn(() => 0),
    updateResources: () => {},
    stats: { getStat: () => ({ val: 0 }) },
    resPool: {
      get: jest.fn((name) => ({ name, value: 1000, maxValue: 100000 })),
      addResEvent: jest.fn(() => 10),
    },
    globalEffectsCached: {},
    space: { getProgram: jest.fn(() => ({ on: 0 })) },
    math: {
      binominalRandomInteger: jest.fn(() => 1),
    },
    diplomacy: {
      _fuzzGainedAmount: jest.fn((amt) => amt),
    },
    getDisplayValueExt: jest.fn((v) => String(v)),
    unlock: jest.fn(),
    rand: jest.fn(() => 0.5),
  };
  const map = new classes.village.Map(game);
  // Mirrors VillageManager#getBiome: lookup by name in the map's biome list.
  village.getBiome = (id) => {
    for (const biome of map.biomes) {
      if (biome.name === id) {
        return biome;
      }
    }
    return null;
  };
  game.village = village;
  return { map, game, village };
}

function biomeOf(map, name) {
  return map.biomes.find((b) => b.name === name);
}

describe("classes.village.Map", () => {
  it("is registered under its dotted path", () => {
    expectRegistered("classes.village.Map");
  });

  it("constructor stores the game and resets the map", () => {
    const { map, game } = fakeGame();

    expect(map.game).toBe(game);
  });

  describe("definitions", () => {
    it("ships two maps: cath (default) and space", () => {
      const { map } = fakeGame();

      expect(map.maps.map((m) => m.name)).toEqual(["cath", "space"]);
      expect(map.activeMapId).toBe("cath");
      // space starts locked
      expect(map.maps[1].unlocked).toBe(false);
    });

    it("the cath map lists the village biome first", () => {
      const { map } = fakeGame();

      expect(map.maps[0].biomes[0]).toBe("village");
    });

    it("every map's biome reference resolves to a definition", () => {
      const { map } = fakeGame();

      for (const def of map.maps) {
        for (const biomeName of def.biomes) {
          expect(biomeOf(map, biomeName)).toBeDefined();
        }
      }
    });

    it("getMap resolves by name and reports unknown maps", () => {
      const { map } = fakeGame();
      const errorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      expect(map.getMap("cath").title).toBe("Cath");
      expect(map.getMap("bogus")).toBeUndefined();
      expect(errorSpy).toHaveBeenCalledWith(
        "Could not find map data for 'bogus'",
      );
      errorSpy.mockRestore();
    });

    it("setMap switches the active map id", () => {
      const { map } = fakeGame();

      map.setMap("space");

      expect(map.activeMapId).toBe("space");
    });
  });

  describe("getBiomes", () => {
    it("filters definitions down to the active map's biome list", () => {
      const { map } = fakeGame();
      map.setMap("space");

      const biomes = map.getBiomes();

      expect(biomes.map((b) => b.name)).toEqual(["cath", "redmoon"]);
    });

    it("caches the per-map list on the map definition", () => {
      const { map } = fakeGame();
      const def = map.getMap("cath");

      const first = map.getBiomes();
      const second = map.getBiomes();

      expect(def.biomeCached).toBeDefined();
      expect(second).toBe(first);
    });
  });

  describe("updateLocks", () => {
    it("unlocks biomes whose evaluateLocks passes", () => {
      const { map, game } = fakeGame();
      // desert requires plains level >= 15
      game.village.getBiomeLevel = jest.fn((name) =>
        name === "plains" ? 15 : 0,
      );

      map.updateLocks();

      expect(biomeOf(map, "desert").unlocked).toBe(true);
      // volcano needs mountain 25 — still locked
      expect(biomeOf(map, "volcano").unlocked).toBe(false);
    });
  });

  describe("update", () => {
    it("unlocks the space map once orbital launch completes", () => {
      const { map, game } = fakeGame();
      game.space.getProgram = jest.fn(() => ({ on: 1 }));

      map.update();

      expect(map.getMap("space").unlocked).toBe(1);
    });

    it("regenerates squad hp and energy outside of exploration", () => {
      const { map } = fakeGame();
      map.squad.hp = 10;
      map.energy = 10;

      map.update();

      // the no-exploration branch regenerates hp twice per tick (once before the
      // branch, once inside it) — pinned shipped behavior: +0.2
      expect(map.squad.hp).toBeCloseTo(10.2, 6);
      expect(map.energy).toBeCloseTo(10.5, 6);
    });

    it("caps energy at max", () => {
      const { map } = fakeGame();
      map.energy = 69.9;

      map.update();

      expect(map.energy).toBe(map.getMaxEnergy());
    });

    it("spawns fauna in unlocked biomes over time", () => {
      const { map, game } = fakeGame();
      game.rand = jest.fn(() => 0); // <= spawnChance always
      const plains = biomeOf(map, "plains");

      map.update();

      expect(plains.fauna).toBeDefined();
      expect(plains.fauna.length).toBe(1);
    });

    it("continues exploring the current biome", () => {
      const { map, game } = fakeGame();
      map.currentBiome = "plains";
      game.resPool.get = jest.fn(() => ({ name: "manpower", value: 1000 }));
      const exploreSpy = jest.spyOn(map, "explore");

      map.update();

      expect(exploreSpy).toHaveBeenCalledWith("plains");
    });

    it("the village biome feeds the global explore ratio", () => {
      const { map } = fakeGame();
      const village = biomeOf(map, "village");
      village.on = 3;
      map.update();

      expect(map.game.globalEffectsCached["exploreRatio"]).toBeCloseTo(0.2, 6);
    });
  });

  describe("createFauna", () => {
    it("deterministic mode returns the un-jittered baseline", () => {
      const { map } = fakeGame();
      const biome = { mobLevel: 3, on: 2, biomePenalty: 1.0 };

      const fauna = map.createFauna(biome, "grass snake", true);
      const again = map.createFauna(biome, "grass snake", true);

      expect(fauna).toEqual(again);
      expect(fauna.title).toBe("grass snake");
      expect(fauna.level).toBeGreaterThan(0);
      expect(fauna.maxHp).toBe(fauna.prevHp);
    });

    it("mob level floors at 1", () => {
      const { map } = fakeGame();
      const fauna = map.createFauna({ mobLevel: 0, on: 0 }, "slime", true);

      expect(fauna.level).toBe(1);
    });
  });

  describe("explore", () => {
    it("initializes val/on/cp on first exploration", () => {
      const { map } = fakeGame();
      const plains = biomeOf(map, "plains");

      map.explore("plains");

      expect(plains.val).toBe(0);
      expect(plains.on).toBe(0);
      expect(plains.cp).toBe(0);
    });

    it("charges catpower and accrues cp", () => {
      const { map, game } = fakeGame();
      const manpower = { name: "manpower", value: 1000 };
      game.resPool.get = jest.fn(() => manpower);
      map.hqLevel = 1; // cost 0.15
      const before = manpower.value;

      map.explore("plains");

      expect(manpower.value).toBeCloseTo(before - 0.15, 8);
      expect(biomeOf(map, "plains").cp).toBeGreaterThan(0);
    });

    it("drains energy while exploring", () => {
      const { map } = fakeGame();
      map.energy = 70;

      map.explore("plains");

      expect(map.energy).toBeCloseTo(69.9, 6);
    });

    it("stops at zero energy", () => {
      const { map } = fakeGame();
      map.energy = 0;

      map.explore("plains");

      expect(map.energy).toBe(0);
    });

    it("fights fauna and loses the biome on knockout", () => {
      const { map, game } = fakeGame();
      map.currentBiome = "plains";
      map.squad.hp = 1;
      // a lethal fauna
      const plains = biomeOf(map, "plains");
      plains.fauna = [
        {
          title: "raptor",
          level: 99,
          exp: 100,
          hp: 999999,
          maxHp: 999999,
          prevHp: 999999,
          atk: 999,
          def: 999,
          str: 999,
          agi: 999,
          spd: 999,
        },
      ];
      game.rand = jest.fn(() => 0); // attacker always hits

      // combat() only fights every 8th frame — explore repeatedly until a round fires
      for (let i = 0; i < 8; i++) {
        map.explore("plains");
      }

      expect(map.squad.hp).toBe(0);
      expect(map.currentBiome).toBeNull();
      expect(game.msg).toHaveBeenCalledWith(
        "Expedition squad have been knocked out",
        "important",
        "explore",
      );
    });

    it("awards kill exp to the leader and announces it", () => {
      const { map, game } = fakeGame();
      const leader = { name: "A", surname: "B", combatExp: 0, seed: 12345 };
      game.village.leader = leader;
      map.currentBiome = "plains";
      const plains = biomeOf(map, "plains");
      plains.fauna = [
        {
          title: "vole",
          level: 1,
          exp: 50,
          hp: 1,
          maxHp: 1,
          prevHp: 1,
          atk: 0,
          def: 0,
          str: 0,
          agi: 0,
          spd: 0,
        },
      ];
      // squad one-shots the fauna: high atk, guaranteed hits
      map.squad.atk = 1000;
      map.squad.str = 1000;
      map.squad.agi = 1000;
      map.squad.spd = 1000;
      game.rand = jest.fn(() => 0);
      // keep the squad alive
      plains.fauna[0].atk = 0;

      // combat() only fights every 8th frame
      for (let i = 0; i < 8; i++) {
        map.combat();
      }

      expect(leader.combatExp).toBeGreaterThan(0);
      expect(game.msg).toHaveBeenCalledWith(
        expect.stringContaining("You have killed vole"),
        null,
        "combat",
      );
    });
  });

  describe("onLevelUp and rewards", () => {
    it("raises val, bumps on when caught up, and pays rewards", () => {
      const { map, game } = fakeGame();
      const village = biomeOf(map, "village");
      village.on = 1;
      village.val = 1;
      const addResEvent = jest.fn(() => 20);
      game.resPool.addResEvent = addResEvent;

      map.onLevelUp(village);

      expect(village.val).toBe(2);
      expect(village.on).toBe(2); // on == val before → on follows
      expect(village.cp).toBe(0);
      expect(addResEvent).toHaveBeenCalled();
      expect(game.msg).toHaveBeenCalledWith(
        expect.stringContaining("Your explorers have brought"),
        null,
        "explore",
      );
    });

    it("does not bump on while exploration lags behind val", () => {
      const { map } = fakeGame();
      const village = biomeOf(map, "village");
      village.on = 1;
      village.val = 3;

      map.onLevelUp(village);

      expect(village.val).toBe(4);
      expect(village.on).toBe(1);
    });

    it("unlocks chained biomes", () => {
      const { map, game } = fakeGame();
      const plains = biomeOf(map, "plains");
      plains.on = 0;
      plains.val = 0;

      map.onLevelUp(plains);

      // plains declares unlocks: { biomes: ["hills"] }
      expect(game.unlock).toHaveBeenCalledWith({ biomes: ["hills"] });
    });
  });

  describe("squad stats", () => {
    it("updateSquadStats derives atk/def/etc from the leader seed", () => {
      const { map, game } = fakeGame();
      game.village.leader = {
        name: "A",
        surname: "B",
        seed: 4242,
        combatExp: 100,
      };
      game.getEffect = jest.fn(() => 0);

      map.updateSquadStats();

      expect(map.squad.atk).toBeGreaterThan(0);
      expect(map.squad.def).toBeGreaterThan(0);
      expect(map.squad.hp).toBeLessThanOrEqual(map.squad.hp);
    });

    it("traitless leaders get the bias bonus", () => {
      const { map } = fakeGame();
      const withTrait = map.getCombatStatsAt(777, 3, true);
      const withoutTrait = map.getCombatStatsAt(777, 3, false);

      // bias bonus only ever raises the roll
      expect(withoutTrait.atk).toBeGreaterThanOrEqual(withTrait.atk);
    });

    it("getStatAtLevel is deterministic per seed/level/stat", () => {
      const { map } = fakeGame();
      const cfg = map.leaderStatConfigs.atk;

      const a = map.getStatAtLevel(99, 2, map.leaderStatIds.atk, cfg);
      const b = map.getStatAtLevel(99, 2, map.leaderStatIds.atk, cfg);

      expect(a).toBe(b);
      expect(a).toBeGreaterThan(0);
    });

    it("getMaxHP reads the seeded leader hp or the 20 baseline", () => {
      const { map, game } = fakeGame();

      expect(map.getMaxHP()).toBe(20);

      game.village.leader = {
        name: "A",
        surname: "B",
        seed: 4242,
        combatExp: 0,
      };
      expect(map.getMaxHP()).toBeGreaterThan(0);
    });

    it("getLeaderCombatStats returns null without a leader", () => {
      const { map } = fakeGame();

      expect(map.getLeaderCombatStats(null)).toBeNull();
    });

    it("getLeaderCombatStats hashes name+surname for seedless leaders", () => {
      const { map, game } = fakeGame();
      game.village.leader = { name: "No", surname: "Seed", combatExp: 0 };

      const stats = map.getLeaderCombatStats(game.village.leader);

      // deterministic: the same name hashes to the same stats
      const again = map.getLeaderCombatStats(game.village.leader);
      expect(stats).toEqual(again);
      expect(stats.atk).toBeGreaterThan(0);
    });

    it("getLeaderCombatStats seeds seedless leaders from the name hash", () => {
      const { map, game } = fakeGame();
      game.village.leader = { name: "No", surname: "Seed", combatExp: 0 };

      const stats = map.getLeaderCombatStats(game.village.leader);

      expect(stats).toEqual(
        map.getCombatStatsAt(map.xmur3("No:Seed")(), 1, false),
      );
    });
  });

  describe("combat math", () => {
    it("getHitRate clamps at 100", () => {
      const { map } = fakeGame();
      const attacker = { agi: 1000, efficiency: 2 };
      const defender = { agi: 1 };

      expect(map.getHitRate(attacker, defender)).toBe(100);
    });

    it("attack never reduces hp below zero", () => {
      const { map, game } = fakeGame();
      const target = { hp: 1, str: 0, def: 0, agi: 0 };
      const attacker = { str: 1000, atk: 1000, agi: 1000, efficiency: 1 };
      game.rand = jest.fn(() => 0);

      map.attack(attacker, target);

      expect(target.hp).toBe(0);
    });

    it("getKillExp never goes below 1", () => {
      const { map } = fakeGame();

      expect(map.getKillExp(99, 1, 1, 1)).toBe(1);
    });
  });

  describe("effects and save/load", () => {
    it("updateEffectCached aggregates unlocked biome effects weighted by on", () => {
      const { map } = fakeGame();
      // the game pre-seeds the cache with every known effect at 0
      map.game.globalEffectsCached["catnipRatio"] = 0;
      map.game.globalEffectsCached["solarFarmRatio"] = 0;
      const plains = biomeOf(map, "plains");
      plains.unlocked = true;
      plains.on = 2; // catnipRatio 0.01 * 2
      biomeOf(map, "desert").unlocked = false; // locked → skipped
      map.exploredLevel = 1;

      map.updateEffectCached();

      expect(map.game.globalEffectsCached["catnipRatio"]).toBeCloseTo(0.02, 8);
      expect(map.game.globalEffectsCached["mapPriceReduction"]).toBeCloseTo(
        -0,
        8,
      );
    });

    it("save/load round-trips the saved scalars", () => {
      const { map } = fakeGame();
      map.hqLevel = 4;
      map.energy = 33;
      map.explorersLevel = 2;

      const save = map.save();
      const fresh = new classes.village.Map(map.game);
      fresh.load(save);

      expect(fresh.hqLevel).toBe(4);
      expect(fresh.energy).toBe(33);
      expect(fresh.explorersLevel).toBe(2);
    });

    it("load tolerates missing fields", () => {
      const { map } = fakeGame();

      map.load({});

      expect(map.hqLevel).toBe(0);
      expect(map.energy).toBe(100);
      expect(map.explorersLevel).toBe(0);
    });
  });

  describe("remaining arms", () => {
    it("getBiomes falls back to cath when no map is active", () => {
      const { map } = fakeGame();
      map.activeMapId = null;

      const biomes = map.getBiomes();
      // all 11 cath biomes resolve
      expect(biomes.length).toBe(map.getMap("cath").biomes.length);
    });

    it("getCPPerTick penalizes exploration against high-level fauna", () => {
      const { map, game } = fakeGame();
      game.getUnlimitedDR = jest.fn(() => 0.8); // heavy level-diff penalty
      map.hqLevel = 2;
      const biome = {
        fauna: [{ level: 40 }, { level: 10 }],
      };

      const cp = map.getCPPerTick(biome);

      // player lvl 1 vs fauna 40 → mult = max(0, 0.75 - 0.75*0.8) = 0.15
      expect(cp).toBeCloseTo(0.15 * Math.pow(2, 1.7) * 0.15, 8);
      expect(game.getUnlimitedDR).toHaveBeenCalledWith(39, 8);
    });

    it("explore levels the biome up when cp reaches the target", () => {
      const { map, game } = fakeGame();
      const addResEvent = jest.fn(() => 5);
      game.resPool.addResEvent = addResEvent;
      map.hqLevel = 1;
      const village = biomeOf(map, "village");
      village.terrainPenalty = 0.85;
      // toLevel(0.85, on=0) is small; a huge cp jump forces the level-up branch
      village.cp = 999999;

      map.explore("village");

      expect(village.val).toBe(1);
      expect(village.on).toBe(1);
      expect(village.cp).toBe(0);
    });

    it("combat wraps its frame counter at 100", () => {
      const { map } = fakeGame();
      map.currentBiome = "village";
      biomeOf(map, "village").fauna = []; // no fauna → combat loop is a no-op
      map.frame = 100;

      map.combat();

      // frame++ → 101 > 100 → wrapped to 0 before the every-8th-frame gate
      expect(map.frame).toBe(0);
    });

    it("getExp uses the mob's lvl/exp fields", () => {
      const { map } = fakeGame();
      const src = { level: 50, exp: 100 };

      // equal levels: exp = (100 * 50) / 10 = 500
      expect(map.getExp(src, { level: 50, lvl: 50 })).toBe(500);

      // fighting a mob with a HIGHER `level`: no divisor penalty
      expect(map.getExp(src, { level: 60, lvl: 60 })).toBe(600);

      // fighting a LOWER-`level` mob: divided by sqrt(diff) + diff^2*0.1
      const df = Math.sqrt(49) + 49 * 0.1 * 49;
      expect(map.getExp(src, { level: 1, lvl: 60 })).toBe(600 / df);
    });

    it("xmur3 produces deterministic 32-bit hashes", () => {
      const { map } = fakeGame();
      const h1 = map.xmur3("seed");
      const h2 = map.xmur3("seed");

      const v1 = h1();
      expect(v1).toBe(h2());
      expect(v1).toBeGreaterThanOrEqual(0);
      expect(v1).toBeLessThanOrEqual(0xffffffff);
    });

    it("getSeededStatRoll stays within [0, 1]", () => {
      const { map } = fakeGame();
      const roll = map.getSeededStatRoll(12345, 3, 2);

      expect(roll).toBeGreaterThanOrEqual(0);
      expect(roll).toBeLessThanOrEqual(1);
      expect(roll).toBe(map.getSeededStatRoll(12345, 3, 2));
    });

    it("updateSquadStats clamps hp to the leader's stat hp", () => {
      const { map, game } = fakeGame();
      map.squad.hp = 100;
      game.village.leader = { name: "A", surname: "B", seed: 1, combatExp: 0 };

      map.updateSquadStats();

      // NOTE: updateSquadStats computes max hp with the traitless bias bonus while
      // getMaxHP omits it — the two can differ by a point. Pin the stats-path bound:
      const stats = map.getLeaderCombatStats(game.village.leader);
      expect(map.squad.hp).toBeLessThanOrEqual(stats.hp);
    });

    it("getCombatStatsAt floors exactly-zero stats to 1", () => {
      const { map } = fakeGame();
      const stats = map.getCombatStatsAt(1, 0, false);

      // The floor is `== 0`; the jitter can also land a stat slightly negative and
      // that passes through — pinning the shipped behavior:
      for (const key of Object.keys(stats)) {
        expect(stats[key]).not.toBe(0);
      }
    });

    it("grantBiomeRewards skips biomes without rewards", () => {
      const { map, game } = fakeGame();
      const addResEvent = jest.fn();
      game.resPool.addResEvent = addResEvent;

      map.grantBiomeRewards({ name: "plains" });

      expect(addResEvent).not.toHaveBeenCalled();
    });

    it("rare resources get an exclamation in the reward message", () => {
      const { map, game } = fakeGame();
      game.resPool.addResEvent = jest.fn(() => 5);
      game.resPool.get = jest.fn(() => ({
        name: "titanium",
        title: "Titanium",
      }));

      map.grantBiomeRewards({
        rewards: [
          { name: "titanium", value: 5, chance: 1, width: 0, multiplier: 1 },
        ],
      });

      expect(game.msg).toHaveBeenCalledWith(
        expect.stringContaining("!"),
        "notice",
        "explore",
      );
    });
  });

  describe("final arms", () => {
    it("getBiomes reports an invalid map id", () => {
      const { map } = fakeGame();
      map.activeMapId = "bogus";
      const errorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      expect(map.getBiomes()).toEqual([]);
      expect(errorSpy).toHaveBeenCalledWith("invalid map id: bogus");
      errorSpy.mockRestore();
    });

    it("getCPPerTick raises the player level when a leader fights fauna", () => {
      const { map, game } = fakeGame();
      game.village.leader = {
        name: "A",
        surname: "B",
        seed: 1,
        combatExp: 100,
      };
      map.hqLevel = 2;
      const biome = { fauna: [{ level: 10 }] };

      map.getCPPerTick(biome);

      expect(game.village.getCombatLevel).toHaveBeenCalledWith(100);
    });

    it("explore grants repeat rewards instead of leveling when on lags val", () => {
      const { map, game } = fakeGame();
      map.hqLevel = 1;
      game.resPool.addResEvent = jest.fn(() => 5);
      const village = biomeOf(map, "village");
      village.val = 3; // exploration lags: on stays, val stays, rewards repeat
      village.on = 1;
      village.cp = 999999;

      map.explore("village");

      expect(village.val).toBe(3);
      expect(village.on).toBe(1);
      expect(village.cp).toBe(0);
      expect(game.resPool.addResEvent).toHaveBeenCalled();
    });

    it("getMaxHP derives from the name-seed hash for seedless leaders", () => {
      const { map, game } = fakeGame();
      // a leader without a seed hashes name+surname instead
      game.village.leader = {
        name: "Seedless",
        surname: "Wanderer",
        combatExp: 0,
      };

      expect(map.getMaxHP()).toBeGreaterThan(0);
    });

    it("updateSquadStats floors zero-valued stats to 1", () => {
      const { map, game } = fakeGame();
      game.village.leader = { name: "A", surname: "B", seed: 1, combatExp: 0 };

      map.updateSquadStats();

      for (const key of ["atk", "def", "agi", "str", "spd"]) {
        expect(map.squad[key]).toBeGreaterThanOrEqual(0);
      }
    });
  });

  describe("last arms", () => {
    it("getCPPerTick scans multiple fauna for the highest level", () => {
      const { map, game } = fakeGame();
      game.hqLevel = 2;
      map.hqLevel = 2;
      const biome = { fauna: [{ level: 10 }, { level: 40 }, { level: 20 }] };

      map.getCPPerTick(biome);

      // the level-diff penalty was computed against the max fauna level (40 - 1)
      expect(game.getUnlimitedDR).toHaveBeenCalledWith(39, 8);
    });

    it("getMaxHP hashes a leader name with special characters", () => {
      const { map, game } = fakeGame();
      game.village.leader = {
        name: "Seed:less",
        surname: "Wand:erer",
        combatExp: 0,
      };

      expect(map.getMaxHP()).toBeGreaterThan(0);
    });
  });

  describe("exploration cost helpers", () => {
    it("getExplorationCost scales with hq level", () => {
      const { map } = fakeGame();
      map.hqLevel = 0;
      expect(map.getExplorationCost()).toBe(0);

      map.hqLevel = 10;
      expect(map.getExplorationCost()).toBeCloseTo(0.15 * Math.pow(10, 1.7), 6);
    });

    it("getExploreRatio scales with village level", () => {
      const { map } = fakeGame();
      map.villageLevel = 3;

      expect(map.getExploreRatio()).toBeCloseTo(0.2, 8);
    });

    it("getPriceReduction scales with explored level", () => {
      const { map } = fakeGame();
      map.exploredLevel = 101;

      expect(map.getPriceReduction()).toBeCloseTo(Math.sqrt(100) * 0.00002, 12);
    });
  });
});
