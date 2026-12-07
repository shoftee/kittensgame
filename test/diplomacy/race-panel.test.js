// Unit tests for classes.diplomacy.ui.RacePanel — the per-race collapsible
// panel: attitude-titled header, collapse persistence onto the race, and the
// trade/embassy button update pass.
import { classes, com } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

function racePanelHarness({ standing = 0, finalStanding = 0 } = {}) {
  const race = {
    name: "lizards",
    title: "Lizards",
    standing,
    collapsed: false,
  };
  const game = createFakeGame({
    diplomacy: {
      getFinalStanding: jest.fn(() => finalStanding),
    },
  });
  const panel = new classes.diplomacy.ui.RacePanel(race);
  panel.setGame(game);
  return { panel, game, race };
}

describe("classes.diplomacy.ui.RacePanel", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "style", "classes", "connect");
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.diplomacy.ui.RacePanel");
  });

  it("inherits from Panel", () => {
    const { panel } = racePanelHarness();

    expect(panel).toBeInstanceOf(com.nuclearunicorn.game.ui.Panel);
  });

  it("constructor stores the race and titles the panel after it", () => {
    const { panel, race } = racePanelHarness();

    expect(panel.race).toBe(race);
    expect(panel.name).toBe("Lizards");
  });

  describe("render", () => {
    it("stamps the attitude into the title for a neutral race", () => {
      const { panel } = racePanelHarness({ standing: 0, finalStanding: 0 });

      panel.render(document.createElement("div"));

      expect(panel.name).toContain("Lizards");
      expect(panel.name).toContain("$trade.attitude.neutral$");
    });

    it("marks a positive-standing race friendly", () => {
      const { panel } = racePanelHarness({ standing: 5 });

      panel.render(document.createElement("div"));

      expect(panel.name).toContain("$trade.attitude.friendly$");
    });

    it("marks a zero-standing race nowFriendly when the final standing is positive", () => {
      const { panel } = racePanelHarness({ standing: 0, finalStanding: 3 });

      panel.render(document.createElement("div"));

      expect(panel.name).toContain("$trade.attitude.nowFriendly$");
    });

    it("marks a negative-standing race hostile when the final standing is negative", () => {
      const { panel } = racePanelHarness({ standing: -5, finalStanding: -3 });

      panel.render(document.createElement("div"));

      expect(panel.name).toContain("$trade.attitude.hostile$");
    });

    it("marks a negative-standing race nowNeutral when the final standing is not negative", () => {
      const { panel } = racePanelHarness({ standing: -5, finalStanding: 0 });

      panel.render(document.createElement("div"));

      expect(panel.name).toContain("$trade.attitude.nowNeutral$");
    });

    it("renders the panel container and returns the content div", () => {
      const { panel } = racePanelHarness();
      const container = document.createElement("div");

      const content = panel.render(container);

      expect(container.querySelector(".panelContainer")).toBeDefined();
      expect(content).toBe(panel.contentDiv);
    });
  });

  describe("onToggle", () => {
    it("persists the collapsed state onto the race", () => {
      const { panel, race } = racePanelHarness();

      panel.onToggle(true);
      expect(race.collapsed).toBe(true);

      panel.onToggle(false);
      expect(race.collapsed).toBe(false);
    });
  });

  describe("update", () => {
    it("updates the trade, embassy and auto-pinned buttons", () => {
      const { panel } = racePanelHarness();
      panel.tradeBtn = { update: jest.fn() };
      panel.embassyButton = { update: jest.fn() };
      panel.autoPinnedButton = { update: jest.fn() };

      panel.update();

      expect(panel.tradeBtn.update).toHaveBeenCalled();
      expect(panel.embassyButton.update).toHaveBeenCalled();
      expect(panel.autoPinnedButton.update).toHaveBeenCalled();
    });

    it("survives update before render (no buttons yet)", () => {
      const { panel } = racePanelHarness();

      expect(() => panel.update()).not.toThrow();
    });
  });
});
