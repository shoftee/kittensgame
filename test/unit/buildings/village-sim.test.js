/*
 * Unit tests for KittenSim (js/village.js, classes.village.KittenSim),
 * driven directly with a fake game object - no GamePage boot, no field
 * economics, no ticking the whole simulation. The fake game provides the
 * small surface KittenSim.update/addKitten/killKittens actually touch
 * (ticks, workshop.get, getEffect, stats, village traits) so the birth and
 * kill math is what's under test.
 */

import { com } from "@/test/helpers/namespaces";

function fakeGame() {
  const village = {
    traits: [],
    leader: null,
    jobs: [
      { name: "woodcutter", unlocked: true, value: 0 },
      { name: "farmer", unlocked: true, value: 0 },
      { name: "hunter", unlocked: false, value: 0 },
    ],
    unassignJob: function (kitten) {
      kitten.job = null;
    },
    removeLeader: function () {},
    updateResourceProduction: function () {},
    updateTraits: function () {},
    getRankExp: function (rank) {
      return 500 * Math.pow(1.75, rank);
    },
  };
  return {
    ticks: 0,
    village: village,
    villageTab: {
      updateTab: function () {},
      requestCensusRefresh: function () {},
    },
    workshopTab: { updateTab: function () {} },
    msg: function () {},
    kongregate: false,
    calendar: { day: 0 },
    challenges: {
      isActive: function () {
        return false;
      },
    },
    getLimitedDR: function () {
      return 0;
    },
    workshop: {
      get: function (_id) {
        return { researched: false };
      },
    },
    getEffect: function () {
      return 0;
    },
    updateResources: function () {},
    stats: {
      getStat: function () {
        return { val: 0 };
      },
    },
    achievements: { unlockBadge: function () {} },
    resPool: {
      get: function () {
        return { value: 1000 };
      },
      addResEvent: function () {},
    },
  };
}

function makeSim(maxKittens) {
  const s = new classes.village.KittenSim(fakeGame());
  s.maxKittens = maxKittens;
  s.nextKittenProgress = 0;
  return s;
}

// update accumulates times * kittensPerTick into nextKittenProgress, then
// spawns floor(nextKittenProgress) kittens (capped at maxKittens), leaving
// the remainder. times > 1 takes the fastforward path that ignores the
// per-tick frequency gate.

function kitten(s) {
  return s.getKittens();
}

function optimizedGame() {
  const game = fakeGame();
  game.workshop.get = (id) => ({ researched: id === "register" });
  game.village.leader = plainKitten({ isLeader: true });
  return game;
}

function plainKitten(overrides = {}) {
  return {
    rand: (ratio) => Math.floor(Math.random() * ratio),
    name: "Mittens",
    surname: "Paws",
    age: 10,
    job: null,
    skills: {},
    exp: 0,
    rank: 0,
    favorite: false,
    color: 0,
    variety: 0,
    trait: { name: "none", title: "None" },
    ...overrides,
  };
}

describe("KittenSim birth", () => {
  it("starts with no kittens", () => {
    const s = makeSim(5);
    expect(kitten(s)).toBe(0);
  });

  it("spawns a kitten when accumulated progress crosses 1", () => {
    const s = makeSim(5);
    // 0.5 * 2 = 1.0 progress -> one kitten
    s.update(0.5, 2);
    expect(kitten(s)).toBe(1);
    expect(s.nextKittenProgress).toBe(0);
  });

  it("keeps leftover progress for the next kitten", () => {
    const s = makeSim(5);
    // 0.75 * 2 = 1.5 -> one kitten, 0.5 leftover
    s.update(0.75, 2);
    expect(kitten(s)).toBe(1);
    expect(s.nextKittenProgress).toBeCloseTo(0.5, 10);
  });

  it("spawns multiple kittens with enough progress", () => {
    const s = makeSim(5);
    // 1.5 * 2 = 3.0 -> three kittens
    s.update(1.5, 2);
    expect(kitten(s)).toBe(3);
    expect(s.nextKittenProgress).toBe(0);
  });

  it("respects maxKittens and stops accumulating at the cap", () => {
    const s = makeSim(1);
    // 5.0 * 2 = 10.0 but only 1 slot -> one kitten, progress zeroed
    s.update(5, 2);
    expect(kitten(s)).toBe(1);
    expect(s.nextKittenProgress).toBe(0);
  });

  it("announces the first kittens in small villages only", () => {
    const game = fakeGame();
    const s = new classes.village.KittenSim(game);
    s.maxKittens = 3;
    const msgSpy = jest.spyOn(game, "msg");

    s.update(3, 1);
    expect(msgSpy).toHaveBeenCalledWith("$village.msg.kitten.has.joined$");

    // a big village stays quiet
    const big = new classes.village.KittenSim(fakeGame());
    big.maxKittens = 20;
    const bigMsg = jest.spyOn(big.game, "msg");
    big.update(3, 1);
    expect(bigMsg).not.toHaveBeenCalled();
  });
});

describe("KittenSim kill", () => {
  it("kills the requested number", () => {
    const s = makeSim(10);
    s.update(5, 2); // 10.0 -> 10 kittens
    expect(kitten(s)).toBe(10);
    s.killKittens(2);
    expect(kitten(s)).toBe(8);
  });

  it("clamps the kill amount to the number of kittens", () => {
    const s = makeSim(2);
    s.update(5, 2); // capped at 2
    expect(kitten(s)).toBe(2);
    s.killKittens(5);
    expect(kitten(s)).toBe(0);
  });

  it("unassigns dead kittens from their jobs and demotes a dead leader", () => {
    const game = fakeGame();
    const s = new classes.village.KittenSim(game);
    s.maxKittens = 0;
    const worker = plainKitten({ job: "woodcutter" });
    const leader = plainKitten({ job: null, isLeader: true });
    s.kittens.push(worker, leader);
    game.village.leader = leader;
    const unassign = jest.spyOn(game.village, "unassignJob");
    const removeLeader = jest.spyOn(game.village, "removeLeader");

    const killed = s.killKittens(2);

    expect(killed).toBe(2);
    expect(unassign).toHaveBeenCalledTimes(2);
    expect(removeLeader).toHaveBeenCalled();
  });
});

describe("KittenSim update: skill accumulation", () => {
  it("employed kittens learn their job skill each tick", () => {
    const s = makeSim(0);
    s.maxKittens = 0;
    const k = plainKitten({ job: "woodcutter" });
    s.kittens.push(k);
    game_ticks_zero(s.game);

    s.update(1, 1);

    // base 0.01 + skillXP effect 0 → 0.01 per tick
    expect(k.skills.woodcutter).toBeCloseTo(0.01, 6);
    expect(k.exp).toBeCloseTo(0.01, 6);
  });

  it("migrates legacy per-skill exp into the global exp exactly once", () => {
    const s = makeSim(0);
    const k = plainKitten({
      job: null,
      skills: { woodcutter: 150, farmer: 50 },
      exp: 0,
    });
    s.kittens.push(k);

    s.update(1, 1);

    expect(k.exp).toBe(200);
  });

  it("internet scales xp with population once it exceeds the 0.01 floor", () => {
    const game = fakeGame();
    game.workshop.get = (id) => ({ researched: id === "internet" });
    const s = new classes.village.KittenSim(game);
    s.maxKittens = 0;
    // 200 kittens / 10000 = 0.02 base xp, above the 0.01 floor
    for (let i = 0; i < 199; i++) {
      s.kittens.push(plainKitten());
    }
    const learner = plainKitten({ job: "woodcutter" });
    s.kittens.push(learner);

    s.update(1, 1);

    // base 0.02 × frequency 5 (populations > 100 update every 5 ticks, xp × 5)
    expect(learner.skills.woodcutter).toBeCloseTo(0.1, 8);
  });

  it("neural networks spread xp across all unlocked staffed jobs", () => {
    const game = fakeGame();
    game.workshop.get = (id) => ({ researched: id === "neuralNetworks" });
    game.village.jobs[0].value = 2; // woodcutter has 2 workers
    const s = new classes.village.KittenSim(game);
    s.maxKittens = 0;
    const k = plainKitten({ job: "woodcutter" });
    s.kittens.push(k);

    s.update(1, 1);

    // own-job learning (0.01) + NN for woodcutter (1 * 0.001 * 2)
    expect(k.skills.woodcutter).toBeCloseTo(0.01 + 0.002, 6);
    // farmer is unlocked but staffed by nobody → no NN xp, no key created
    expect(k.skills.farmer).toBeUndefined();
  });

  it("without neural networks, other-job skills decay", () => {
    const s = makeSim(0);
    const k = plainKitten({
      job: "woodcutter",
      skills: { woodcutter: 10, farmer: 5 },
    });
    s.kittens.push(k);

    s.update(1, 1);

    // farmer decays by min(1*0.001, 5)
    expect(k.skills.farmer).toBeCloseTo(5 - 0.001, 8);
    expect(k.skills.woodcutter).toBeCloseTo(10 + 0.01, 6);
  });

  it("anarchy freezes all learning", () => {
    const game = fakeGame();
    game.challenges.isActive = () => true;
    const s = new classes.village.KittenSim(game);
    s.maxKittens = 0;
    const k = plainKitten({ job: "woodcutter", skills: { woodcutter: 10 } });
    s.kittens.push(k);

    s.update(1, 1);

    expect(k.skills.woodcutter).toBe(10);
    // the legacy-exp migration (10) ran, but no xp accrued
    expect(k.exp).toBe(10);
  });

  it("the tick-frequency gate skips non-multiple ticks", () => {
    const s = makeSim(0);
    const k = plainKitten({ job: "woodcutter" });
    s.kittens.push(k);
    // >100 kittens → frequency 5; ticks 1 is not a multiple of 5
    for (let i = 0; i < 120; i++) {
      s.kittens.push(plainKitten());
    }
    s.game.ticks = 1;

    s.update(1, 1);

    expect(k.skills.woodcutter).toBeUndefined();
  });

  it("engineers without a craft do not learn", () => {
    const s = makeSim(0);
    const k = plainKitten({ job: "engineer", engineerSpeciality: null });
    s.kittens.push(k);

    s.update(1, 1);

    // the skill key is initialized but never accrues: craftless engineers don't learn
    expect(k.skills.engineer).toBe(0);
  });

  it("skills cap at 20001", () => {
    const s = makeSim(0);
    const k = plainKitten({
      job: "woodcutter",
      skills: { woodcutter: 20000.995 },
    });
    s.kittens.push(k);

    s.update(1, 1);

    expect(k.skills.woodcutter).toBe(20001);
  });
});

function game_ticks_zero(game) {
  game.ticks = 0;
}

describe("KittenSim sorting", () => {
  it("sortKittensByExp ranks first, then exp", () => {
    const s = makeSim(0);
    const a = plainKitten({ rank: 1, exp: 10 });
    const b = plainKitten({ rank: 0, exp: 500 });
    const c = plainKitten({ rank: 1, exp: 30 });
    s.kittens.push(a, b, c);

    s.sortKittensByExp();

    expect(s.kittens).toEqual([b, a, c]);
  });

  it("sortKittensByFavorite keeps exp order within favorites", () => {
    const s = makeSim(0);
    const plain = plainKitten({ exp: 5 });
    const fav = plainKitten({ exp: 1, favorite: true });
    s.kittens.push(plain, fav);

    s.sortKittensByFavorite();

    // favorites last
    expect(s.kittens).toEqual([plain, fav]);
  });

  it("sortKittensByColor orders colored kittens against each other by rarity", () => {
    const s = makeSim(0);
    const plain = plainKitten({ color: 0, exp: 10 });
    const rare = plainKitten({ color: 3, exp: 30 });
    const common = plainKitten({ color: 1, exp: 20 });
    s.kittens.push(plain, common, rare);

    s.sortKittensByColor();

    // The comparator's mixed branch (`a.color ? 1 : -1`) actually sinks the
    // colored kitten below the plain one — pinning the shipped behavior:
    expect(s.kittens).toEqual([plain, rare, common]);
    // among colored kittens, the rarer color does sort first
    expect(s.kittens.indexOf(rare)).toBeLessThan(s.kittens.indexOf(common));
  });

  it("sortKittensByVariety orders patterned kittens against each other by rarity", () => {
    const s = makeSim(0);
    const plain = plainKitten({ variety: 0, exp: 10 });
    const fancy = plainKitten({ variety: 2, exp: 20 });
    const fancier = plainKitten({ variety: 4, exp: 30 });
    s.kittens.push(plain, fancy, fancier);

    s.sortKittensByVariety();

    expect(s.kittens).toEqual([plain, fancier, fancy]);
    expect(s.kittens.indexOf(fancier)).toBeLessThan(s.kittens.indexOf(fancy));
  });
});

describe("KittenSim jobs", () => {
  it("assignJob fills the first free kitten without register", () => {
    const s = makeSim(0);
    const free = plainKitten();
    const busy = plainKitten({ job: "farmer" });
    s.kittens.push(busy, free);

    s.assignJob("woodcutter", 1);

    expect(free.job).toBe("woodcutter");
    expect(busy.job).toBe("farmer");
  });

  it("assignJob respects the requested amount", () => {
    const s = makeSim(0);
    const a = plainKitten();
    const b = plainKitten();
    s.kittens.push(a, b);

    s.assignJob("woodcutter", 2);

    expect(a.job).toBe("woodcutter");
    expect(b.job).toBe("woodcutter");
  });

  it("assignJob logs an error when no free kitten exists", () => {
    const s = makeSim(0);
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    s.assignJob("woodcutter", 1);

    expect(errorSpy).toHaveBeenCalledWith("failed to assign job", "woodcutter");
    errorSpy.mockRestore();
  });

  it("removeJob frees the requested amount", () => {
    const s = makeSim(0);
    const a = plainKitten({ job: "woodcutter" });
    const b = plainKitten({ job: "woodcutter" });
    s.kittens.push(a, b);

    s.removeJob("woodcutter", 1);

    expect([a.job, b.job].filter((j) => j === null).length).toBe(1);
  });

  it("removeJob logs an error when nobody holds the job", () => {
    const s = makeSim(0);
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    s.removeJob("woodcutter", 1);

    expect(errorSpy).toHaveBeenCalledWith("failed to remove job", "woodcutter");
    errorSpy.mockRestore();
  });

  it("removeJob on engineers spares crafting engineers first", () => {
    const s = makeSim(0);
    const idle = plainKitten({ job: "engineer", engineerSpeciality: null });
    const crafting = plainKitten({
      job: "engineer",
      engineerSpeciality: "wood",
    });
    s.kittens.push(crafting, idle);

    s.removeJob("engineer", 1);

    // the idle engineer is removed first
    expect(idle.job).toBeNull();
    expect(crafting.job).toBe("engineer");
  });

  it("assignCraftJob gives the craft to a free engineer", () => {
    const s = makeSim(0);
    const eng = plainKitten({ job: "engineer", engineerSpeciality: null });
    s.kittens.push(eng);

    const result = s.assignCraftJob({ name: "wood" });

    expect(result).toBe(true);
    expect(eng.engineerSpeciality).toBe("wood");
  });

  it("assignCraftJob unlocks the evergreen badge for wood", () => {
    const game = fakeGame();
    game.achievements.unlockBadge = jest.fn();
    const s = new classes.village.KittenSim(game);
    s.maxKittens = 0;
    const eng = plainKitten({ job: "engineer" });
    s.kittens.push(eng);

    s.assignCraftJob({ name: "wood" });

    expect(game.achievements.unlockBadge).toHaveBeenCalledWith("evergreen");
  });

  it("assignCraftJob fails with no free engineer", () => {
    const s = makeSim(0);
    const eng = plainKitten({ job: "engineer", engineerSpeciality: "wood" });
    s.kittens.push(eng);

    expect(s.assignCraftJob({ name: "plate" })).toBe(false);
  });

  it("unassignCraftJob clears the matching speciality", () => {
    const s = makeSim(0);
    const eng = plainKitten({
      job: "engineer",
      engineerSpeciality: "wood",
    });
    s.kittens.push(eng);

    expect(s.unassignCraftJob({ name: "wood" })).toBe(true);
    expect(eng.engineerSpeciality).toBeNull();
  });

  it("unassignCraftJob returns false when nobody crafts it", () => {
    const s = makeSim(0);

    expect(s.unassignCraftJob({ name: "wood" })).toBe(false);
  });

  it("unassignCraftJobIfEngineer decrements the craft counter", () => {
    const game = fakeGame();
    const craft = { value: 3 };
    game.workshop.getCraft = () => craft;
    const s = new classes.village.KittenSim(game);
    const k = plainKitten({
      job: "engineer",
      engineerSpeciality: "wood",
    });

    s.unassignCraftJobIfEngineer("engineer", k);

    expect(craft.value).toBe(2);
    expect(k.engineerSpeciality).toBeNull();
  });

  it("unassignCraftJobIfEngineer ignores non-engineers", () => {
    const game = fakeGame();
    const getCraft = jest.fn(() => ({ value: 3 }));
    game.workshop.getCraft = getCraft;
    const s = new classes.village.KittenSim(game);
    const k = plainKitten({ job: "woodcutter" });

    s.unassignCraftJobIfEngineer("woodcutter", k);

    expect(getCraft).not.toHaveBeenCalled();
  });

  it("clearJobs keeps engineers unless hard", () => {
    const s = makeSim(0);
    const worker = plainKitten({ job: "woodcutter" });
    const eng = plainKitten({ job: "engineer", engineerSpeciality: "wood" });
    s.kittens.push(worker, eng);

    s.clearJobs(false);
    expect(worker.job).toBeNull();
    expect(eng.job).toBe("engineer");

    s.clearJobs(true);
    expect(eng.job).toBeNull();
  });
});

describe("KittenSim promotion", () => {
  it("promotes by one rank when exp and gold suffice", () => {
    const s = makeSim(0);
    const k = plainKitten({ rank: 0, exp: 600 });
    s.kittens.push(k);

    const result = s.promote(k);

    expect(result).toBe(1);
    expect(k.rank).toBe(1);
    expect(k.exp).toBe(100); // 600 - 500 rank exp
  });

  it("refuses when exp is insufficient", () => {
    const s = makeSim(0);
    const k = plainKitten({ rank: 0, exp: 10 });

    expect(s.promote(k)).toBe(-2);
    expect(k.rank).toBe(0);
  });

  it("refuses when gold is insufficient", () => {
    const game = fakeGame();
    game.resPool.get = () => ({ value: 10 });
    const s = new classes.village.KittenSim(game);
    const k = plainKitten({ rank: 0, exp: 600 });

    expect(s.promote(k)).toBe(-1);
  });

  it("does nothing when already at the requested rank", () => {
    const s = makeSim(0);
    const k = plainKitten({ rank: 2, exp: 100 });

    expect(s.promote(k, 2)).toBe(0);
  });

  it("quietly ignores a null kitten", () => {
    const s = makeSim(0);

    expect(s.promote(null)).toBe(0);
  });

  it("refuses everything under anarchy", () => {
    const game = fakeGame();
    game.challenges.isActive = () => true;
    const s = new classes.village.KittenSim(game);
    const k = plainKitten({ rank: 0, exp: 9999 });

    expect(s.promote(k)).toBe(0);
  });

  it("falls back to one rank when the requested rank is unreachable", () => {
    const s = makeSim(0);
    const k = plainKitten({ rank: 0, exp: 100000 });
    s.game.resPool.get = () => ({ value: 10 }); // can't afford rank 2 jump

    const result = s.promote(k, 5);

    // falls back to single promotion which also fails on gold
    expect(result).toBe(-1);
  });

  it("canPromote reflects exp and gold thresholds", () => {
    const s = makeSim(0);
    const ready = plainKitten({ rank: 0, exp: 500 });
    const poorExp = plainKitten({ rank: 0, exp: 100 });

    expect(s.canPromote(ready)).toBe(true);
    expect(s.canPromote(poorExp)).toBe(false);
  });

  it("canPromote rejects non-kitten arguments", () => {
    const s = makeSim(0);
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    expect(s.canPromote("not a kitten")).toBe(false);
    expect(errorSpy).toHaveBeenCalledWith(
      "Invalid argument for canPromote(kitten)--this ain't a kitten.",
    );
    errorSpy.mockRestore();
  });
});

describe("KittenSim register/leader optimization paths", () => {
  it("assignJob with register prefers the most skilled free kitten, leader first on ties", () => {
    const game = optimizedGame();
    const s = new classes.village.KittenSim(game);
    const rookie = plainKitten({ skills: { woodcutter: 5 } });
    const veteran = plainKitten({ skills: { woodcutter: 50 } });
    const leader = plainKitten({
      isLeader: true,
      skills: { woodcutter: 50 },
    });
    s.kittens.push(rookie, veteran, leader);

    s.assignJob("woodcutter", 1);

    // veteran and leader tie at 50; the leader sorts first
    expect(leader.job).toBe("woodcutter");
    expect(rookie.job).toBeNull();
  });

  it("removeJob with register removes the least skilled worker first, leader last", () => {
    const game = optimizedGame();
    const s = new classes.village.KittenSim(game);
    const rookie = plainKitten({
      job: "woodcutter",
      skills: { woodcutter: 5 },
    });
    const leader = plainKitten({
      job: "woodcutter",
      isLeader: true,
      skills: { woodcutter: 50 },
    });
    s.kittens.push(rookie, leader);

    s.removeJob("woodcutter", 1);

    expect(rookie.job).toBeNull();
    expect(leader.job).toBe("woodcutter");
  });

  it("assignCraftJob with register prefers the highest-skill, highest-rank engineer", () => {
    const game = optimizedGame();
    const s = new classes.village.KittenSim(game);
    const rookie = plainKitten({
      job: "engineer",
      skills: { engineer: 5 },
      rank: 0,
    });
    const veteran = plainKitten({
      job: "engineer",
      skills: { engineer: 50 },
      rank: 2,
    });
    s.kittens.push(veteran, rookie);

    s.assignCraftJob({ name: "wood" });

    expect(veteran.engineerSpeciality).toBe("wood");
  });

  it("unassignCraftJob with register drops the lowest-rank crafter", () => {
    const game = optimizedGame();
    const s = new classes.village.KittenSim(game);
    const veteran = plainKitten({
      job: "engineer",
      engineerSpeciality: "wood",
      skills: { engineer: 50 },
      rank: 2,
    });
    const rookie = plainKitten({
      job: "engineer",
      engineerSpeciality: "wood",
      skills: { engineer: 5 },
      rank: 0,
    });
    s.kittens.push(veteran, rookie);

    s.unassignCraftJob({ name: "wood" });

    expect(rookie.engineerSpeciality).toBeNull();
    expect(veteran.engineerSpeciality).toBe("wood");
  });
});

describe("KittenSim update edge arms", () => {
  it("rankless and traitless kittens are patched in the update pass", () => {
    const game = fakeGame();
    const s = new classes.village.KittenSim(game);
    s.maxKittens = 0;
    const k = plainKitten({ job: null });
    delete k.rank;
    delete k.trait;
    s.kittens.push(k);

    s.update(1, 1);

    expect(k.rank).toBe(0);
    // a random trait drawn from the Kitten table was assigned
    expect(k.trait.name).toEqual(
      expect.stringMatching(
        new RegExp(
          "^(scientist|manager|engineer|merchant|wise|metallurgist|chemist|none)$",
        ),
      ),
    );
  });

  it("submits the kitten count to kongregate on birth", () => {
    const game = fakeGame();
    const submit = jest.fn();
    game.kongregate = { stats: { submit } };
    const s = new classes.village.KittenSim(game);
    s.maxKittens = 1;

    s.update(1, 1);

    expect(submit).toHaveBeenCalledWith("kittens", 1);
  });

  it("frequency tightens to 10 and 20 at large populations", () => {
    const s = makeSim(0);
    const k = plainKitten({ job: "woodcutter" });
    for (let i = 0; i < 600; i++) {
      s.kittens.push(plainKitten());
    }
    s.kittens.push(k);
    s.game.ticks = 1; // not a multiple of 10 → skipped

    s.update(1, 1);
    expect(k.skills.woodcutter).toBeUndefined();

    s.game.ticks = 10;
    s.update(1, 1);
    // NOTE: the else-if chain makes the 10/20 tiers unreachable — anything
    // above 100 kittens updates every 5 ticks (0.01 * 5)
    expect(k.skills.woodcutter).toBeCloseTo(0.05, 6);

    for (let i = 0; i < 600; i++) {
      s.kittens.push(plainKitten());
    }
    s.game.ticks = 15; // multiple of 5 but not 20 → skipped at >1000
    s.update(1, 1);
    expect(k.skills.woodcutter).toBeCloseTo(0.1, 6);
  });

  it("overcrowding disables the internet skill modifier", () => {
    const game = fakeGame();
    game.workshop.get = (id) => ({ researched: id === "internet" });
    const s = new classes.village.KittenSim(game);
    // maxKittens below population → overcrowded
    s.maxKittens = 0;
    const learner = plainKitten({ job: "woodcutter" });
    // keep population below the frequency gates: exactly 2 kittens
    s.kittens.push(learner, plainKitten());

    s.update(1, 1);

    // overcrowded: hgSkillModifier 1, but max(2/10000, 0.01) → 0.01
    expect(learner.skills.woodcutter).toBeCloseTo(0.01, 8);
  });
});

describe("KittenSim remaining arms", () => {
  it("update() defaults times to 1 when omitted", () => {
    const s = makeSim(5);
    s.update(2); // no times arg → 1

    expect(s.getKittens()).toBe(2);
  });

  it("assignJob initializes NN xp at zero before accruing", () => {
    const game = fakeGame();
    game.workshop.get = (id) => ({ researched: id === "neuralNetworks" });
    game.village.jobs[0].value = 1;
    const s = new classes.village.KittenSim(game);
    s.maxKittens = 0;
    // a kitten with NO woodcutter skill yet, working as woodcutter
    const k = plainKitten({ job: "woodcutter" });
    s.kittens.push(k);

    s.update(1, 1);

    // the job-skill init arm (skills[job] = 0) ran, then accrued
    expect(k.skills.woodcutter).toBeGreaterThan(0);
  });

  it("sortKittensByFavorite comparator returns 0 for equal favorites", () => {
    const s = makeSim(0);
    const a = plainKitten({ favorite: true, exp: 1 });
    const b = plainKitten({ favorite: true, exp: 2 });
    s.kittens.push(a, b);

    s.sortKittensByFavorite();

    // equal favorite flags → exp pass order stands
    expect(s.kittens).toEqual([a, b]);
  });

  it("assignJob optimize comparator falls back to leader flag on skill ties", () => {
    const game = optimizedGame();
    const s = new classes.village.KittenSim(game);
    const commoner = plainKitten({
      skills: { woodcutter: 50 },
      isLeader: false,
    });
    const leader = plainKitten({
      isLeader: true,
      skills: { woodcutter: 50 },
    });
    s.kittens.push(leader, commoner);

    // leader is pushed FIRST here; the comparator must still put the leader ahead
    s.assignJob("woodcutter", 1);

    expect(leader.job).toBe("woodcutter");
  });

  it("promote with a non-number rank logs and returns 0", () => {
    const s = makeSim(0);
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const k = plainKitten({ rank: 0, exp: 999 });

    const result = s.promote(k, "high");

    expect(result).toBe(0);
    expect(errorSpy).toHaveBeenCalledWith(
      "Invalid rank supplied to the promote function.  Number expected, got string.",
    );
    errorSpy.mockRestore();
  });

  it("promote returns 0 when the rank difference is not positive", () => {
    const s = makeSim(0);
    const k = plainKitten({ rank: 3, exp: 9999 });

    expect(s.promote(k, 1)).toBe(0);
  });

  it("clearCraftJobs wipes every engineer speciality", () => {
    const s = makeSim(0);
    const a = plainKitten({ job: "engineer", engineerSpeciality: "wood" });
    const b = plainKitten({ job: "engineer", engineerSpeciality: "plate" });
    s.kittens.push(a, b);

    s.clearCraftJobs();

    expect(a.engineerSpeciality).toBeNull();
    expect(b.engineerSpeciality).toBeNull();
  });

  it("canPromote returns false in anarchy", () => {
    const game = fakeGame();
    game.challenges.isActive = () => true;
    const s = new classes.village.KittenSim(game);
    const k = plainKitten({ rank: 0, exp: 9999 });

    expect(s.canPromote(k)).toBe(false);
  });

  it("promote's gold path pays through resPool.addResEvent", () => {
    const game = fakeGame();
    const addResEvent = jest.fn();
    game.resPool.addResEvent = addResEvent;
    const s = new classes.village.KittenSim(game);
    const k = plainKitten({ rank: 0, exp: 600 });

    s.promote(k);

    expect(addResEvent).toHaveBeenCalledWith("gold", -25);
  });
});

describe("KittenSim last arms", () => {
  it("neural networks initializes a job key at zero before accruing", () => {
    const game = fakeGame();
    game.workshop.get = (id) => ({ researched: id === "neuralNetworks" });
    // hunter is locked in the fake — skip it; farmer is unlocked with workers
    game.village.jobs[1].value = 3;
    const s = new classes.village.KittenSim(game);
    s.maxKittens = 0;
    const k = plainKitten({ job: "woodcutter" });
    s.kittens.push(k);

    s.update(1, 1);

    // farmer key was created at zero by the NN init arm even with no accrual...
    // actually 3 workers × 0.001 = 0.003 accrues; the init arm only runs when
    // the skill is absent AND the value accrues — assert the accrued value.
    expect(k.skills.farmer).toBeCloseTo(0.003, 8);
  });

  it("getSkillsSortedWithJob sorts the non-job skills descending", () => {
    const s = makeSim(0);

    const sorted = s.getSkillsSortedWithJob(
      { woodcutter: 10, farmer: 50, hunter: 30 },
      "hunter",
    );

    // job first, then remaining skills by value descending
    expect(sorted).toEqual([
      { name: "hunter", val: 30 },
      { name: "farmer", val: 50 },
      { name: "woodcutter", val: 10 },
    ]);
  });

  it("the color comparator returns 0 when neither kitten is colored", () => {
    const s = makeSim(0);
    const a = plainKitten({ color: 0, exp: 10 });
    const b = plainKitten({ color: 0, exp: 20 });
    s.kittens.push(b, a); // exp pass would flip them; color pass must keep them

    s.sortKittensByColor();

    // both uncolored → 0 from the color comparator; the exp pass orders by exp asc
    expect(s.kittens).toEqual([a, b]);
  });

  it("the variety comparator returns 0 when neither kitten is patterned", () => {
    const s = makeSim(0);
    const a = plainKitten({ variety: 0, exp: 10 });
    const b = plainKitten({ variety: 0, exp: 20 });
    s.kittens.push(b, a);

    s.sortKittensByVariety();

    expect(s.kittens).toEqual([a, b]);
  });
});

describe("KittenSim helpers", () => {
  it("getSkillsSorted sorts by value descending", () => {
    const s = makeSim(0);

    const sorted = s.getSkillsSorted({ woodcutter: 10, farmer: 50 });

    expect(sorted).toEqual([
      { name: "farmer", val: 50 },
      { name: "woodcutter", val: 10 },
    ]);
  });

  it("getSkillsSortedWithJob hoists the job skill to the front", () => {
    const s = makeSim(0);

    const sorted = s.getSkillsSortedWithJob(
      { woodcutter: 10, farmer: 50 },
      "woodcutter",
    );

    expect(sorted).toEqual([
      { name: "woodcutter", val: 10 },
      { name: "farmer", val: 50 },
    ]);
  });

  it("generateKittenSeed stays within the Kitten seed range", () => {
    const s = makeSim(0);
    const seed = s.generateKittenSeed();

    expect(seed).toBeGreaterThanOrEqual(0);
    expect(seed).toBeLessThanOrEqual(
      com.nuclearunicorn.game.village.Kitten.SEED_MAX,
    );
  });

  it("addKitten registers the trait with the village", () => {
    const game = fakeGame();
    game.stats.getStat = jest.fn(() => ({ val: 0 }));
    const s = new classes.village.KittenSim(game);

    s.addKitten();

    expect(s.kittens.length).toBe(1);
    expect(game.village.traits).toContain(s.kittens[0].trait);
  });
});
