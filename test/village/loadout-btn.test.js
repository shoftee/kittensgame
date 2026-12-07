// Unit tests for com.nuclearunicorn.game.ui.LoadoutButton — the view behind
// each loadout button, which renders the edit-links dropdown and the pin link.
import { com } from "../helpers/namespaces";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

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
    saveLoadout: jest.fn(),
    renameLoadout: jest.fn(),
    ...overrides,
  };
}

function loadoutButtonHarness(loadout = makeLoadout()) {
  const game = createFakeGame();
  game.village = {
    jobs: {},
    leader: null,
    getJob: jest.fn((name) => ({
      name,
      title: name,
      value: 0,
      unlocked: true,
    })),
    loadoutController: {
      loadouts: [loadout],
    },
  };
  game.workshop = {
    getCraft: jest.fn((name) => ({ name, label: name, tier: 1 })),
  };
  const controller = new com.nuclearunicorn.game.ui.LoadoutButtonController(
    game,
  );
  const button = new com.nuclearunicorn.game.ui.LoadoutButton(
    {
      name: loadout.title,
      description: "loadout description",
      prices: [],
      loadout,
      controller,
    },
    game,
  );
  const container = document.createElement("div");
  button.render(container);
  button.renderLinks();
  return { game, button, loadout, container };
}

describe("com.nuclearunicorn.game.ui.LoadoutButton", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "classes",
      "style",
      "connect",
      "partial",
      "destroy",
      "place",
    );
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.LoadoutButton");
  });

  it("inherits from ButtonModern", () => {
    const { button } = loadoutButtonHarness();
    expect(button).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
  });

  describe("renderLinks", () => {
    it("renders the pin link with a title reflecting the pinned state", () => {
      const { button, loadout } = loadoutButtonHarness();

      expect(button.pinLink.link.textContent).toBe(
        loadout.pinned ? "[v]" : "[ ]",
      );
    });

    it("renders the edit-links root with the first link's title and id class", () => {
      const { button } = loadoutButtonHarness();

      // addLinkList renders links[0] ("save") as the dropdown root and keys
      // every entry by its link id:
      expect(button.editLinks.save.link.textContent).toBe(
        button.model.editLinks[0].title,
      );
      expect(button.editLinks.save.link.className).toContain("saveLink");
      expect(button.editLinks.rename).toBeDefined();
      expect(button.editLinks.delete).toBeDefined();
    });

    it("invokes an edit link's handler on click", () => {
      const { button, loadout } = loadoutButtonHarness();

      button.editLinks.save.link.dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      );

      expect(loadout.saveLoadout).toHaveBeenCalledTimes(1);
    });

    it("pins the loadout on pin-link click", () => {
      const { button, loadout } = loadoutButtonHarness();

      button.pinLink.link.dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      );

      expect(loadout.pinned).toBe(true);
    });
  });
});
