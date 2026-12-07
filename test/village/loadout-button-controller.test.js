// Unit tests for com.nuclearunicorn.game.ui.LoadoutButtonController — the
// controller behind each loadout button (apply, save, rename, delete, pin).
// Written test-first to pin behavior before the ES2015 class conversion.
import { com } from "../helpers/namespaces";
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
    controller = new com.nuclearunicorn.game.ui.LoadoutButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.LoadoutButtonController");
  });

  it("inherits from ButtonModernController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonModernController,
    );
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

  describe("fetchModel", () => {
    let loadout;
    let loadouts;

    beforeEach(() => {
      loadout = makeLoadout();
      loadout.saveLoadout = jest.fn();
      loadout.renameLoadout = jest.fn();
      loadouts = [loadout];
      game.village.loadoutController = { loadouts };
    });

    it("builds save, rename, and delete edit links", () => {
      const model = controller.fetchModel({ loadout });

      expect(model.editLinks.map((l) => l.id)).toEqual([
        "save",
        "rename",
        "delete",
      ]);
    });

    it("save link re-captures the loadout", () => {
      const model = controller.fetchModel({ loadout });

      model.editLinks.find((l) => l.id === "save").handler();

      expect(loadout.saveLoadout).toHaveBeenCalledWith(true);
    });

    it("rename link delegates to the loadout", () => {
      const model = controller.fetchModel({ loadout });

      model.editLinks.find((l) => l.id === "rename").handler();

      expect(loadout.renameLoadout).toHaveBeenCalledTimes(1);
    });

    it("confirm-accepted delete removes the loadout", () => {
      game.opts.noConfirm = false;
      const model = controller.fetchModel({ loadout });
      const deleteSpy = jest
        .spyOn(controller, "deleteLoadout")
        .mockImplementation(() => {});

      const deleteLink = model.editLinks.find((l) => l.id === "delete");
      deleteLink.handler.call({ game });
      const onConfirm = game.ui.confirm.mock.calls[0][2];
      onConfirm();

      expect(deleteSpy).toHaveBeenCalledWith(loadout);
    });

    it("shows the pin marker for an unpinned loadout and toggles on click", () => {
      const loadout = makeLoadout({ pinned: false });
      const model = controller.fetchModel({ loadout });

      expect(model.pinLink.title).toBe("[ ]");

      model.pinLink.handler.call({ game });

      expect(loadout.pinned).toBe(true);
      expect(game.render).toHaveBeenCalled();
    });

    it("shows the pin marker for a pinned loadout", () => {
      const model = controller.fetchModel({
        loadout: makeLoadout({ pinned: true }),
      });

      expect(model.pinLink.title).toBe("[v]");
    });

    it("deletes immediately when noConfirm is on", () => {
      game.opts.noConfirm = true;
      const loadout = makeLoadout();
      const model = controller.fetchModel({ loadout });
      const deleteSpy = jest
        .spyOn(controller, "deleteLoadout")
        .mockImplementation(() => {});

      const deleteLink = model.editLinks.find((l) => l.id === "delete");
      deleteLink.handler.call({ game });

      expect(game.ui.confirm).not.toHaveBeenCalled();
      expect(deleteSpy).toHaveBeenCalledWith(loadout);
    });

    it("asks for confirmation before deleting when noConfirm is off", () => {
      game.opts.noConfirm = false;
      const loadout = makeLoadout();
      const model = controller.fetchModel({ loadout });
      const deleteSpy = jest
        .spyOn(controller, "deleteLoadout")
        .mockImplementation(() => {});

      const deleteLink = model.editLinks.find((l) => l.id === "delete");
      deleteLink.handler.call({ game });

      expect(game.ui.confirm).toHaveBeenCalledWith(
        "",
        expect.stringContaining("my loadout"),
        expect.any(Function),
      );
      expect(deleteSpy).not.toHaveBeenCalled(); // only after user confirms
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
});
