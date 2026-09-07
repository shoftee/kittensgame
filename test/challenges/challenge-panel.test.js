// Unit tests for classes.ui.ChallengePanel — the collapsible panel listing one
// challenge button per challenge plus the shared reset ("pending") message.
import { classes, com } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

// ButtonModern's afterRender attaches its tooltip through the UIUtils global,
// which is module-closed in the game bundle and unreachable under the jest
// dojo mock; stub the surface the test can observe.
global.UIUtils = { attachTooltip: jest.fn(), hideTooltip: jest.fn() };

const CHALLENGES = [
  { name: "ironWill", label: "Iron Will", unlocked: true },
  { name: "anarchy", label: "Anarchy", unlocked: true },
  { name: "energy", label: "Energy", unlocked: false },
];

function challengePanelHarness({ pendingCount = 0, chronosphereVal = 0 } = {}) {
  const game = createFakeGame({
    challenges: {
      // Panel's constructor calls tabManager.registerPanel(name, this).
      registerPanel: jest.fn(),
      challenges: CHALLENGES,
      getChallenge: jest.fn((name) => CHALLENGES.find((c) => c.name === name)),
      getCountPending: jest.fn(() => pendingCount),
      applyPending: jest.fn(),
    },
    bld: { get: jest.fn(() => ({ val: chronosphereVal })) },
  });
  const panel = new classes.ui.ChallengePanel(
    "$challendge.panel.label$",
    game.challenges,
  );
  panel.game = game;
  return { panel, game };
}

describe("classes.ui.ChallengePanel", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "style",
      "classes",
      "partial",
      "connect",
    );
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.ChallengePanel");
  });

  it("inherits from Panel", () => {
    const { panel } = challengePanelHarness();

    expect(panel).toBeInstanceOf(com.nuclearunicorn.game.ui.Panel);
  });

  describe("render", () => {
    it("renders one challenge button per challenge into the panel content", () => {
      const { panel } = challengePanelHarness();

      panel.render(document.createElement("div"));

      expect(panel.children.length).toBe(CHALLENGES.length);
      expect(panel.contentDiv.querySelectorAll(".btn").length).toBe(
        CHALLENGES.length,
      );
    });

    it("wires each button to the challenge's metadata", () => {
      const { panel } = challengePanelHarness();

      panel.render(document.createElement("div"));

      const ids = panel.children.map((btn) => btn.model.options.id);
      expect(ids).toEqual(CHALLENGES.map((c) => c.name));
      expect(panel.children[0].model.metadata.label).toBe("Iron Will");
      // a locked challenge's button stays invisible through its own controller
      expect(panel.children[2].model.visible).toBe(false);
    });

    it("creates the reset message span", () => {
      const { panel } = challengePanelHarness();

      panel.render(document.createElement("div"));

      expect(panel.resetMessage).toBeInstanceOf(HTMLSpanElement);
      expect(panel.contentDiv.contains(panel.resetMessage)).toBe(true);
    });
  });

  describe("updateResetMessage", () => {
    it("shows the pending count while challenges are pending", () => {
      const { panel } = challengePanelHarness({ pendingCount: 2 });

      panel.render(document.createElement("div"));

      expect(panel.resetMessage.innerHTML).toContain(
        "$challendge.panel.pending$[2]",
      );
      expect(panel.resetMessage.style.display).toBe("inline-block");
    });

    it("hides the message when nothing is pending", () => {
      const { panel } = challengePanelHarness({ pendingCount: 0 });

      panel.render(document.createElement("div"));

      expect(panel.resetMessage.style.display).toBe("none");
    });

    it("appends the chronosphere note when one is built", () => {
      const { panel } = challengePanelHarness({
        pendingCount: 1,
        chronosphereVal: 1,
      });

      panel.render(document.createElement("div"));

      expect(panel.resetMessage.innerHTML).toContain(
        "$challendge.btn.chronosphere.desc$",
      );
    });

    it("reuses the same span instead of stacking new ones", () => {
      const { panel } = challengePanelHarness({ pendingCount: 1 });

      panel.render(document.createElement("div"));
      const first = panel.resetMessage;
      panel.updateResetMessage();

      expect(panel.resetMessage).toBe(first);
    });
  });

  describe("update", () => {
    it("refreshes the reset message through the real update path", () => {
      const { panel, game } = challengePanelHarness({ pendingCount: 1 });

      panel.render(document.createElement("div"));
      expect(panel.resetMessage.style.display).toBe("inline-block");

      game.challenges.getCountPending.mockReturnValue(0);
      panel.update();

      expect(panel.resetMessage.style.display).toBe("none");
    });

    it("updates every child button", () => {
      const { panel } = challengePanelHarness();
      panel.render(document.createElement("div"));
      const updateSpies = panel.children.map((btn) =>
        jest.spyOn(btn, "update"),
      );

      panel.update();

      updateSpies.forEach((spy) => expect(spy).toHaveBeenCalled());
    });
  });
});
