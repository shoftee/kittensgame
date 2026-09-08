// Unit tests for classes.ui.PrestigePanel — the metaphysics panel: the
// "hide researched" bulk toggle, one research button per perk, plus the burn
// paragon and turn-HG-off buttons.
import { classes, com } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

// ButtonModern's afterRender attaches its tooltip through the UIUtils global,
// which is module-closed in the game bundle and unreachable under the jest
// dojo mock; stub the surface the test can observe.
global.UIUtils = { attachTooltip: jest.fn(), hideTooltip: jest.fn() };

function perk(name, overrides = {}) {
  return {
    name,
    label: name,
    prices: [{ name: "paragon", val: 100 }],
    unlocked: false,
    researched: false,
    ...overrides,
  };
}

function prestigePanelHarness({ perks } = {}) {
  const perkList = perks || [
    perk("unicornmancy", { unlocked: true }),
    perk("goldenRatio"),
    perk("divineProportion"),
  ];
  const game = createFakeGame({
    prestige: {
      // Panel's ctor calls tabManager.registerPanel(name, this).
      registerPanel: jest.fn(),
      hideResearched: false,
      perks: perkList,
      getPerk: jest.fn(
        (name) => perkList.find((p) => p.name === name) || perk(name),
      ),
    },
    science: {
      get: jest.fn((id) => ({ researched: id === "metaphysics" })),
    },
    religion: {
      activeHolyGenocide: 0,
      getTU: jest.fn(() => ({ on: 0 })),
      turnHGOff: jest.fn(),
    },
    resPool: {
      get: jest.fn((name) => ({ name, value: name === "paragon" ? 5 : 0 })),
      hasRes: jest.fn(() => true),
      payPrices: jest.fn(),
    },
    discardParagon: jest.fn(),
  });
  const panel = new classes.ui.PrestigePanel(
    "$prestige.panel.label$",
    game.prestige,
  );
  panel.game = game;
  return { panel, game };
}

describe("classes.ui.PrestigePanel", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "style",
      "classes",
      "connect",
      "partial",
    );
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.PrestigePanel");
  });

  it("inherits from Panel", () => {
    const { panel } = prestigePanelHarness();

    expect(panel).toBeInstanceOf(com.nuclearunicorn.game.ui.Panel);
  });

  describe("render", () => {
    it("renders one research button per perk plus the two action buttons", () => {
      const { panel } = prestigePanelHarness();

      panel.render(document.createElement("div"));

      // 3 perks + burnParagon + turnHGOff
      expect(panel.children.length).toBe(5);
    });

    it("each perk button resolves its metadata through the prestige manager", () => {
      const { panel, game } = prestigePanelHarness();

      panel.render(document.createElement("div"));

      const ids = panel.children.slice(0, 3).map((btn) => btn.model.options.id);
      expect(ids).toEqual(["unicornmancy", "goldenRatio", "divineProportion"]);
      expect(panel.children[0].model.metadata).toEqual(
        game.prestige.getPerk("unicornmancy"),
      );
    });

    it("creates the hide-researched checkbox reflecting the prestige state", () => {
      const { panel } = prestigePanelHarness();

      panel.render(document.createElement("div"));

      const checkbox = panel.contentDiv.querySelector(
        "#prestigeHideResearched",
      );
      expect(checkbox).toBeDefined();
      expect(checkbox.checked).toBe(false);
      expect(panel.toggleResearchedSpan).toBeDefined();
    });

    it("the hide-researched checkbox flips the prestige flag and refreshes the panel", () => {
      const { panel, game } = prestigePanelHarness();

      panel.render(document.createElement("div"));
      const updateSpy = jest.spyOn(panel, "update");

      const checkbox = panel.contentDiv.querySelector(
        "#prestigeHideResearched",
      );
      checkbox.dispatchEvent(new MouseEvent("click"));

      expect(game.prestige.hideResearched).toBe(true);
      expect(updateSpy).toHaveBeenCalled();
    });

    it("the burn paragon button discards paragon on click", () => {
      const { panel, game } = prestigePanelHarness();

      panel.render(document.createElement("div"));
      const burnBtn = panel.children[3];
      expect(burnBtn.model.options.name).toBe(
        "$prestige.btn.burnParagon.label$",
      );

      burnBtn.onClick({});
      expect(game.discardParagon).toHaveBeenCalledTimes(1);
    });

    it("the turn-HG-off button turns holy genocide off on click", () => {
      const { panel, game } = prestigePanelHarness();

      panel.render(document.createElement("div"));
      const hgBtn = panel.children[4];
      expect(hgBtn.model.options.name).toBe("$prestige.btn.turnHGOff.label$");

      hgBtn.onClick({});
      expect(game.religion.turnHGOff).toHaveBeenCalledTimes(1);
    });
  });

  describe("update via child buttons", () => {
    it("the perk buttons gate visibility on unlock and metaphysics", () => {
      const { panel } = prestigePanelHarness();
      panel.render(document.createElement("div"));

      const unlockedBtn = panel.children[0];
      unlockedBtn.update();
      expect(unlockedBtn.model.visible).toBe(true);
    });

    it("researched perks hide while hideResearched is on", () => {
      const { panel, game } = prestigePanelHarness({
        perks: [perk("unicornmancy", { unlocked: true, researched: true })],
      });
      panel.render(document.createElement("div"));

      const btn = panel.children[0];
      btn.update();
      expect(btn.model.visible).toBe(true); // hideResearched defaults off

      game.prestige.hideResearched = true;
      btn.update();
      expect(btn.model.visible).toBe(false);
    });
  });
});
