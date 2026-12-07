// Unit tests for classes.ui.space.PlanetPanel and classes.ui.space
// .FurthestRingPanel — the collapsible panels behind the space tab's planet
// list. PlanetPanel renders one BuildingStackableBtn per building on its
// planet and shows the route ETA in the title; FurthestRingPanel overrides
// render but defers entirely to PlanetPanel's.
//
// These panels extend com.nuclearunicorn.game.ui.Panel (still a declare
// class), so they are declare classes themselves for now — the tests pin
// their behavior ahead of their own conversion.
import { classes, com } from "../helpers/namespaces";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

function planetHarness({ planetOverrides = {} } = {}) {
  const planet = {
    name: "moon",
    label: "Moon",
    reached: true,
    unlocked: true,
    routeDays: 0,
    buildings: [
      { name: "moonOutpost", label: "Moon Outpost" },
      { name: "moonBase", label: "Moon Base" },
    ],
    ...planetOverrides,
  };
  const game = {
    getEffect: jest.fn(() => 0),
    toDisplayDays: jest.fn((d) => `${d}d`),
    getLimitedDR: jest.fn((v) => v),
    getDisplayValueExt: jest.fn((v) => String(v)),
    resPool: {
      get: jest.fn((name) => ({ name, value: 100, maxValue: 0, title: name })),
      hasRes: jest.fn(() => true),
      payPrices: jest.fn(),
    },
    isReadOnly: jest.fn(() => false),
    challenges: { isActive: jest.fn(() => false) },
    ui: { attachTooltip: jest.fn(), hideTooltip: jest.fn() },
    opts: {
      hideSell: false,
      batchSize: 1,
      noConfirm: true,
      highlightUnavailable: false,
    },
    space: {
      // Panel's constructor registers itself with the tab manager:
      registerPanel: jest.fn(),
      // PlanetBuildingBtnController fetches metadata through this:
      getBuilding: jest.fn((id) => ({
        name: id,
        label: id,
        prices: [],
        val: 0,
        on: 0,
        unlocked: true,
      })),
    },
  };
  const panel = new classes.ui.space.PlanetPanel("Moon", game.space, game);
  panel.planet = planet;
  panel.setGame(game);

  const container = document.createElement("div");
  panel.render(container);

  return { panel, planet, game, container };
}

describe("classes.ui.space.PlanetPanel", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "classes",
      "style",
      "connect",
      "place",
      "destroy",
      "empty",
      "partial",
      "attr",
    );
    // Panel render creates the DOM through the dojo stubs; the collapse
    // toggle wires jQuery-driven UI that jsdom covers via the stubs.
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.space.PlanetPanel");
  });

  it("inherits from Panel", () => {
    const { panel } = planetHarness();

    expect(panel).toBeInstanceOf(com.nuclearunicorn.game.ui.Panel);
  });

  it("render returns the panel content div", () => {
    const { panel, container } = planetHarness();

    expect(container.contains(panel.contentDiv)).toBe(true);
    expect(panel.title.innerHTML).toBe("Moon");
  });

  it("renders one stackable button per planet building", () => {
    const { panel } = planetHarness();

    expect(panel.children.length).toBe(2);
    for (const child of panel.children) {
      expect(child).toBeInstanceOf(
        com.nuclearunicorn.game.ui.BuildingStackableBtn,
      );
      expect(child.opts.planet.name).toBe("moon");
    }
    expect(panel.children[0].opts.id).toBe("moonOutpost");
    expect(panel.children[1].opts.id).toBe("moonBase");
  });

  describe("update", () => {
    it("keeps the plain title for a reached planet", () => {
      const { panel } = planetHarness();

      panel.update();

      expect(panel.title.innerHTML).toBe("Moon");
    });

    it("shows the route ETA for an unreached but routable planet", () => {
      const { panel, game } = planetHarness({
        planetOverrides: { reached: false, routeDays: 40 },
      });

      panel.update();

      // routeSpeed effect is 0 in the fake → divisor falls back to 1
      expect(panel.title.innerHTML).toBe("Moon | ETA: 40d");
      expect(game.toDisplayDays).toHaveBeenCalledWith(40);
    });

    it("divides the route days by the route speed effect", () => {
      const { panel } = planetHarness({
        planetOverrides: { reached: false, routeDays: 90 },
      });
      panel.game.getEffect = jest.fn((effect) =>
        effect === "routeSpeed" ? 3 : 0,
      );

      panel.update();

      expect(panel.title.innerHTML).toBe("Moon | ETA: 30d");
    });

    it("leaves the title alone for an unlocked planet with no route", () => {
      const { panel } = planetHarness({
        planetOverrides: { reached: false, routeDays: 0 },
      });

      panel.update();

      expect(panel.title.innerHTML).toBe("Moon");
    });
  });
});

describe("classes.ui.space.FurthestRingPanel", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "classes",
      "style",
      "connect",
      "place",
      "destroy",
      "empty",
      "partial",
      "attr",
    );
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.space.FurthestRingPanel");
  });

  it("inherits from PlanetPanel", () => {
    const game = {
      getEffect: jest.fn(() => 0),
      toDisplayDays: jest.fn(),
      ui: { attachTooltip: jest.fn(), hideTooltip: jest.fn() },
      space: {
        registerPanel: jest.fn(),
      },
    };
    const panel = new classes.ui.space.FurthestRingPanel(
      "Furthest Ring",
      game.space,
      game,
    );

    expect(panel).toBeInstanceOf(classes.ui.space.PlanetPanel);
    expect(panel.game).toBe(game);
  });

  it("render defers to PlanetPanel's and returns the content div", () => {
    const game = {
      getEffect: jest.fn(() => 0),
      toDisplayDays: jest.fn(),
      ui: { attachTooltip: jest.fn(), hideTooltip: jest.fn() },
      space: {
        registerPanel: jest.fn(),
      },
    };
    const panel = new classes.ui.space.FurthestRingPanel(
      "Furthest Ring",
      game.space,
      game,
    );
    panel.planet = {
      name: "furthestRing",
      label: "Furthest Ring",
      buildings: [],
    };
    panel.setGame(game);

    const container = document.createElement("div");
    const content = panel.render(container);

    expect(content).toBe(panel.contentDiv);
    expect(container.contains(panel.contentDiv)).toBe(true);
  });
});
