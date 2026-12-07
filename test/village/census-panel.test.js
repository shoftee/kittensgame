// Unit tests for com.nuclearunicorn.game.ui.CensusPanel — the collapsible
// panel wrapping the village census. Render builds the census into the
// panel's content div and clears the refresh flag; update re-renders the
// census from scratch only when needsRefresh is set, then updates it.
import { classes, com } from "../helpers/namespaces";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

function censusPanelHarness() {
  const game = {
    science: {
      get: jest.fn(() => ({ researched: false })),
    },
    // Census (a declare class) is constructed inside; it only needs game
    // for its own render path, which these tests do not exercise.
  };
  const panel = new com.nuclearunicorn.game.ui.CensusPanel(
    "Census",
    game.village,
    game,
  );
  // Swap in a census double after construction so the render/update tests
  // observe calls, not Census internals:
  panel.census = {
    render: jest.fn(),
    update: jest.fn(),
  };
  return panel;
}

describe("com.nuclearunicorn.game.ui.CensusPanel", () => {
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
    expectRegistered("com.nuclearunicorn.game.ui.CensusPanel");
  });

  it("inherits from Panel", () => {
    const panel = censusPanelHarness();

    expect(panel).toBeInstanceOf(com.nuclearunicorn.game.ui.Panel);
  });

  it("constructor builds a census instance", () => {
    const game = {};
    const panel = new com.nuclearunicorn.game.ui.CensusPanel(
      "Census",
      game.village,
      game,
    );

    expect(panel.census).toBeInstanceOf(classes.ui.village.Census);
  });

  describe("render", () => {
    it("builds the census into the panel content div and clears the refresh flag", () => {
      const panel = censusPanelHarness();
      panel.needsRefresh = true;
      const container = document.createElement("div");

      panel.render(container);

      expect(container.contains(panel.contentDiv)).toBe(true);
      expect(panel.census.render).toHaveBeenCalledWith(panel.contentDiv);
      expect(panel.needsRefresh).toBe(false);
    });
  });

  describe("update", () => {
    it("is visible once civil service is researched, hidden otherwise", () => {
      const panel = censusPanelHarness();

      panel.update();
      expect(panel.visible).toBe(false);

      panel.game.science.get.mockReturnValue({ researched: true });
      panel.update();
      expect(panel.visible).toBe(true);
    });

    it("re-renders the census from scratch when needsRefresh is set", () => {
      const panel = censusPanelHarness();
      panel.needsRefresh = true;

      panel.update();

      expect(panel.census.render).toHaveBeenCalledTimes(1);
      expect(panel.census.update).toHaveBeenCalledTimes(1);
      expect(panel.needsRefresh).toBe(false);
    });

    it("only updates the census when no refresh is pending", () => {
      const panel = censusPanelHarness();

      panel.update();

      expect(panel.census.render).not.toHaveBeenCalled();
      expect(panel.census.update).toHaveBeenCalledTimes(1);
    });
  });
});
