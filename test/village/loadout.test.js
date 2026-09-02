// Unit tests for the village loadout system: LoadoutController and Loadout.
import { classes } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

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
