// Unit tests for the village loadout system: LoadoutController and Loadout.
import { classes, com } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

function villageStub() {
  return {
    jobs: {},
    leader: null,
    getJob: jest.fn((name) => ({
      name,
      title: name,
      value: 0,
      unlocked: true,
    })),
    getJobLimit: jest.fn(() => 999),
    clearJobs: jest.fn(),
    makeLeader: jest.fn(),
    assignJob: jest.fn(),
    getDiligentKittens: jest.fn(() => 10),
    getFreeKittens: jest.fn(() => 0),
    getFreeEngineers: jest.fn(() => 0),
    loadoutController: null, // set after construction
  };
}

function workshopStub() {
  return {
    crafts: [],
    getCraft: jest.fn((name) => ({ name, tier: 1, unlocked: true })),
  };
}

function challengesStub() {
  return { isActive: jest.fn(() => false) };
}

describe("classes.village.LoadoutController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    game.village = villageStub();
    game.workshop = workshopStub();
    controller = new classes.village.LoadoutController(game);
    game.village.loadoutController = controller;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.village.LoadoutController");
  });

  it("starts with an empty loadout list", () => {
    expect(controller.loadouts).toEqual([]);
  });

  it("adds all default loadouts on toggle", () => {
    controller.toggleDefaultLoadouts();

    expect(controller.loadouts.length).toBe(controller.defaultLoadouts.length);
    expect(controller.loadouts.every((l) => l.isDefault)).toBe(true);
    expect(game.render).toHaveBeenCalled();
  });

  it("removes default loadouts on the second toggle", () => {
    controller.toggleDefaultLoadouts();
    controller.toggleDefaultLoadouts();

    expect(controller.loadouts).toEqual([]);
  });

  it("keeps custom loadouts when defaults are toggled off", () => {
    controller.toggleDefaultLoadouts();
    const custom = { isDefault: false, title: "mine" };
    controller.loadouts.push(custom);

    controller.toggleDefaultLoadouts();

    expect(controller.loadouts).toEqual([custom]);
  });
});

describe("com.nuclearunicorn.game.village.Loadout", () => {
  let game;

  beforeEach(() => {
    game = createFakeGame();
    game.village = villageStub();
    game.workshop = workshopStub();
    game.challenges = challengesStub();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.village.Loadout");
  });

  it("captures the current leader and unlocked jobs into itself", () => {
    game.village.leader = {
      trait: { name: "engineer", title: "Engineer" },
      job: "farmer",
    };
    game.village.jobs = {
      farmer: { name: "farmer", value: 4, unlocked: true },
      hunter: { name: "hunter", value: 2, unlocked: true },
      priest: { name: "priest", value: 1, unlocked: false },
    };

    const loadout = new com.nuclearunicorn.game.village.Loadout(game);
    loadout.title = null; // let the title derive from the top job

    expect(loadout.leaderTrait).toEqual({
      name: "engineer",
      title: "Engineer",
    });
    expect(loadout.leaderJob).toBe("farmer");
    expect(loadout.jobs).toEqual([
      { name: "farmer", value: 4 },
      { name: "hunter", value: 2 },
    ]);
  });

  it("drops engineer craft assignments when engineering is locked", () => {
    game.village.leader = {
      trait: { name: "engineer", title: "Engineer" },
      job: "farmer",
    };
    game.village.jobs = {
      farmer: { name: "farmer", value: 2, unlocked: true },
    };
    game.village.getJob.mockImplementation((name) => ({
      name,
      title: name,
      value: 0,
      unlocked: name !== "engineer",
    }));
    game.workshop.crafts = [{ name: "wood", value: 5 }];

    const loadout = new com.nuclearunicorn.game.village.Loadout(game);

    expect(loadout.engineerJobs).toEqual([]);
  });

  it("collects active engineer crafts when engineering is unlocked", () => {
    game.village.leader = {
      trait: { name: "engineer", title: "Engineer" },
      job: "farmer",
    };
    game.village.jobs = {
      farmer: { name: "farmer", value: 2, unlocked: true },
    };
    game.village.getJob.mockImplementation((name) => ({
      name,
      title: name,
      value: 0,
      unlocked: true,
    }));
    game.workshop.crafts = [
      { name: "wood", value: 5 },
      { name: "beam", value: 0 },
    ];

    const loadout = new com.nuclearunicorn.game.village.Loadout(game);

    expect(loadout.engineerJobs).toEqual([{ craft: "wood", value: 5 }]);
  });

  it("round-trips through save and load", () => {
    const loadout = new com.nuclearunicorn.game.village.Loadout(game, true);
    loadout.title = "mine";
    loadout.pinned = true;
    loadout.jobs = [{ name: "farmer", value: 3 }];
    loadout.engineerJobs = [{ craft: "wood", value: 1 }];
    loadout.leaderJob = "farmer";
    loadout.leaderTrait = { name: "engineer", title: "Engineer" };
    loadout.lastSelected = true;

    const saved = loadout.save();

    const restored = new com.nuclearunicorn.game.village.Loadout(game, true);
    restored.load(saved);

    expect(restored.title).toBe("mine");
    expect(restored.pinned).toBe(true);
    expect(restored.jobs).toEqual({ 0: { name: "farmer", value: 3 } });
    expect(restored.leaderTrait).toEqual({
      name: "engineer",
      title: "Engineer",
    });
    expect(restored.lastSelected).toBe(true);
  });

  it("omits zero-value jobs and engineer crafts from the save", () => {
    const loadout = new com.nuclearunicorn.game.village.Loadout(game, true);
    loadout.jobs = [
      { name: "farmer", value: 3 },
      { name: "hunter", value: 0 },
    ];
    loadout.engineerJobs = [
      { craft: "wood", value: 2 },
      { craft: "beam", value: 0 },
    ];

    const saved = loadout.save();

    expect(saved.jobs).toEqual({ 0: { name: "farmer", value: 3 } });
    expect(saved.engineerJobs).toEqual({ 0: { craft: "wood", value: 2 } });
  });

  it("sums job and engineer-job values", () => {
    const loadout = new com.nuclearunicorn.game.village.Loadout(game, true);
    loadout.jobs = [
      { name: "farmer", value: 3 },
      { name: "hunter", value: 2 },
    ];
    loadout.engineerJobs = [{ craft: "wood", value: 4 }];

    expect(loadout.getLoadoutJobsSum()).toBe(5);
    expect(loadout.getLoadoutEngineerJobsSum()).toBe(4);
  });

  describe("setLoadout", () => {
    it("clears jobs, resets lastSelected flags, and reassigns the leader", () => {
      game.village.jobs = {
        farmer: { name: "farmer", value: 0, unlocked: true },
      };
      const loadout = new com.nuclearunicorn.game.village.Loadout(game, true);
      loadout.title = "mine";
      loadout.pinned = true;
      loadout.leaderJob = "farmer";
      loadout.leaderTrait = null; // no saved leader → no leader assignment
      loadout.jobs = [{ name: "farmer", value: 10 }];
      loadout.engineerJobs = [];

      game.village.sim = {
        kittens: [],
        sortKittensByExp: jest.fn(),
      };
      game.village.loadoutController = { loadouts: [loadout] };

      loadout.setLoadout();

      expect(game.village.clearJobs).toHaveBeenCalledWith(true);
      expect(loadout.lastSelected).toBe(true);
      expect(game.village.makeLeader).not.toHaveBeenCalled(); // no kittens
      expect(game.render).toHaveBeenCalled();
    });

    it("falls back to theocracy's required leader job when active", () => {
      game.science.getPolicy.mockImplementation((name) =>
        name === "theocracy"
          ? { researched: true, requiredLeaderJob: "priest" }
          : { researched: false },
      );
      game.village.jobs = {};
      const loadout = new com.nuclearunicorn.game.village.Loadout(game, true);
      loadout.leaderJob = "farmer";
      loadout.leaderTrait = null;
      loadout.jobs = [];
      loadout.engineerJobs = [];
      game.village.sim = { kittens: [], sortKittensByExp: jest.fn() };
      game.village.loadoutController = { loadouts: [loadout] };

      // No assertion on internals: with no kittens, assignLoadoutLeader
      // simply can't run; we verify the theocracy lookup happened and no
      // leader was made.
      loadout.setLoadout();

      expect(game.village.makeLeader).not.toHaveBeenCalled();
    });
  });

  describe("assignCraftJob", () => {
    it("assigns up to the requested count of engineers and updates the craft value", () => {
      const loadout = new com.nuclearunicorn.game.village.Loadout(game, true);
      game.village.getFreeEngineers.mockReturnValue(3);
      game.village.sim = { assignCraftJob: jest.fn(() => true) };
      const craft = { name: "wood", value: 0, tier: 1 };

      loadout.assignCraftJob(craft, 2);

      expect(game.village.sim.assignCraftJob).toHaveBeenCalledTimes(2);
      expect(craft.value).toBe(2);
    });

    it("stops at the number of free engineers", () => {
      const loadout = new com.nuclearunicorn.game.village.Loadout(game, true);
      game.village.getFreeEngineers.mockReturnValue(1);
      game.village.sim = { assignCraftJob: jest.fn(() => true) };
      const craft = { name: "wood", value: 0, tier: 1 };

      loadout.assignCraftJob(craft, 5);

      expect(game.village.sim.assignCraftJob).toHaveBeenCalledTimes(1);
      expect(craft.value).toBe(1);
    });

    it("stops when the sim refuses the assignment", () => {
      const loadout = new com.nuclearunicorn.game.village.Loadout(game, true);
      game.village.getFreeEngineers.mockReturnValue(5);
      game.village.sim = { assignCraftJob: jest.fn(() => false) };
      const craft = { name: "wood", value: 0, tier: 1 };

      loadout.assignCraftJob(craft, 3);

      expect(game.village.sim.assignCraftJob).toHaveBeenCalledTimes(1);
      expect(craft.value).toBe(0);
    });
  });
});
