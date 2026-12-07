// Unit tests for com.nuclearunicorn.game.ui.LoadoutButtonController — the
// controller behind each loadout button (apply action, tooltip description,
// the save/rename/delete loadout mutations, and the edit/pin link lists).
import { com } from "@/test/helpers/namespaces";
import { createFakeGame } from "@/test/helpers/fake-game";
import { ButtonController } from "@/src/components/ButtonController";
import { LoadoutButtonController } from "@/src/components/village/LoadoutButtonController";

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
    loadoutController: null, // set after construction
  };
}

function workshopStub() {
  return {
    getCraft: jest.fn((name) => ({ name, label: name, tier: 1 })),
  };
}

function makeLoadout(overrides = {}) {
  return {
    title: "my loadout",
    pinned: false,
    isDefault: false,
    lastSelected: false,
    leaderJob: null,
    leaderTrait: null,
    jobs: [],
    engineerJobs: [],
    getLoadoutJobsSum: jest.fn(() => 10),
    getLoadoutEngineerJobsSum: jest.fn(() => 4),
    ...overrides,
  };
}

describe("com.nuclearunicorn.game.ui.LoadoutButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    game.village = villageStub();
    game.workshop = workshopStub();
    game.ui.confirm = jest.fn();
    game.ui.prompt = jest.fn();
    controller = new LoadoutButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("has no classic dotted path", () => {
    expect(typeof LoadoutButtonController).toBe("function");
    expect(com.nuclearunicorn.game.ui.LoadoutButtonController).toBeUndefined();
  });

  it("inherits from ButtonController", () => {
    expect(controller).toBeInstanceOf(ButtonController);
  });

  describe("defaults", () => {
    it("shows the tooltip name", () => {
      expect(controller.defaults().tooltipName).toBe(true);
    });
  });

  describe("clickHandler", () => {
    it("applies the model's loadout", () => {
      const loadout = makeLoadout();
      loadout.setLoadout = jest.fn();

      controller.clickHandler({ options: { loadout } });

      expect(loadout.setLoadout).toHaveBeenCalledTimes(1);
    });
  });

  describe("getDescription", () => {
    it("describes a loadout with leader trait, job, and job shares", () => {
      game.village.getJob.mockImplementation((name) => ({
        name,
        title: name === "farmer" ? "Farmer" : name,
      }));
      game.getDisplayValueExt.mockImplementation((val) => String(val));
      const loadout = makeLoadout({
        leaderTrait: { name: "engineer", title: "Engineer" },
        leaderJob: "farmer",
        jobs: [
          { name: "farmer", value: 8 },
          { name: "hunter", value: 2 },
          { name: "priest", value: 0 }, // zero jobs are omitted
        ],
      });

      const description = controller.getDescription({
        options: { loadout },
      });

      expect(description).toContain("Engineer");
      expect(description).toContain("Farmer");
      expect(description).toContain("80"); // farmer share
      expect(description).toContain("20"); // hunter share
    });

    it("omits the leader line when the loadout has no trait", () => {
      game.getDisplayValueExt.mockImplementation((val) => String(val));
      const loadout = makeLoadout({
        jobs: [{ name: "farmer", value: 10 }],
      });

      const description = controller.getDescription({
        options: { loadout },
      });

      // With no trait and no leaderJob the desc/desc2 fragments are absent.
      expect(description).not.toContain("$village.loadout.desc$");
      expect(description).not.toContain("$village.loadout.desc2$");
    });

    it("omits the engineer section when no craft has a value", () => {
      game.getDisplayValueExt.mockImplementation((val) => String(val));
      const loadout = makeLoadout({
        jobs: [{ name: "farmer", value: 10 }],
        engineerJobs: [
          { craft: "wood", value: 0 },
          { craft: "beam", value: 0 },
        ],
      });

      const description = controller.getDescription({
        options: { loadout },
      });

      expect(description).not.toContain("village.loadout.desc4");
    });

    it("lists engineer craft shares when at least one craft has a value", () => {
      game.getDisplayValueExt.mockImplementation((val) => String(val));
      const loadout = makeLoadout({
        jobs: [{ name: "farmer", value: 10 }],
        engineerJobs: [
          { craft: "wood", value: 3 },
          { craft: "beam", value: 1 },
        ],
        getLoadoutEngineerJobsSum: jest.fn(() => 4),
      });

      const description = controller.getDescription({
        options: { loadout },
      });

      expect(description).toContain("village.loadout.desc4");
      expect(description).toContain("wood");
      expect(description).toContain("75"); // 3/4
      expect(description).toContain("25"); // 1/4
    });
  });

  describe("loadout mutations through the controller", () => {
    let loadout;
    let loadouts;

    beforeEach(() => {
      loadout = makeLoadout();
      loadout.saveLoadout = jest.fn();
      loadout.renameLoadout = jest.fn();
      loadouts = [makeLoadout(), loadout];
      game.village.loadoutController = { loadouts };
    });

    it("deleteLoadout removes the loadout from the list and re-renders", () => {
      controller.deleteLoadout(loadout);

      expect(loadouts).toHaveLength(1);
      expect(loadouts).not.toContain(loadout);
      expect(game.render).toHaveBeenCalled();
    });

    it("saveLoadout re-captures the loadout in place", () => {
      controller.saveLoadout(loadout);

      expect(loadout.saveLoadout).toHaveBeenCalledWith(true);
    });

    it("renameLoadout delegates to the loadout", () => {
      controller.renameLoadout(loadout);

      expect(loadout.renameLoadout).toHaveBeenCalledTimes(1);
    });
  });

  describe("getLinks", () => {
    it("returns the edit link list and pin link", () => {
      const loadout = makeLoadout();
      const model = controller.fetchModel({ name: "my loadout", loadout });

      const links = controller.getLinks(model);

      expect(links).toHaveLength(2);
      expect(Array.isArray(links[0])).toBe(true);
      expect(links[0].map((link) => link.id)).toEqual([
        "save",
        "rename",
        "delete",
      ]);
      expect(links[1].title).toBe("[ ]");
    });

    it("shows [v] for a pinned loadout", () => {
      const loadout = makeLoadout({ pinned: true });
      const model = controller.fetchModel({ name: "my loadout", loadout });

      expect(controller.getLinks(model)[1].title).toBe("[v]");
    });

    it("save/rename handlers run the loadout mutations", () => {
      const loadout = makeLoadout();
      loadout.saveLoadout = jest.fn();
      loadout.renameLoadout = jest.fn();
      game.village.loadoutController = { loadouts: [loadout] };
      const model = controller.fetchModel({ name: "my loadout", loadout });

      controller.getLinks(model)[0][0].handler();
      controller.getLinks(model)[0][1].handler();

      expect(loadout.saveLoadout).toHaveBeenCalledWith(true);
      expect(loadout.renameLoadout).toHaveBeenCalledTimes(1);
    });

    it("delete handler removes the loadout immediately under noConfirm", () => {
      const loadout = makeLoadout();
      const loadouts = [makeLoadout(), loadout];
      game.village.loadoutController = { loadouts };
      const model = controller.fetchModel({ name: "my loadout", loadout });

      controller.getLinks(model)[0][2].handler();

      expect(game.ui.confirm).not.toHaveBeenCalled();
      expect(loadouts).not.toContain(loadout);
    });

    it("delete handler confirms before deleting without noConfirm", () => {
      game.opts.noConfirm = false;
      const loadout = makeLoadout();
      const loadouts = [loadout];
      game.village.loadoutController = { loadouts };
      const model = controller.fetchModel({ name: "my loadout", loadout });

      controller.getLinks(model)[0][2].handler();

      expect(game.ui.confirm).toHaveBeenCalledTimes(1);
      expect(loadouts).toContain(loadout);
    });

    it("pin handler toggles the loadout's pinned flag", () => {
      const loadout = makeLoadout({ pinned: false });
      const model = controller.fetchModel({ name: "my loadout", loadout });

      controller.getLinks(model)[1].handler();

      expect(loadout.pinned).toBe(true);
    });
  });
});
