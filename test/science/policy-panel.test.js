// Unit tests for classes.ui.PolicyPanel — the policy list panel: the two
// bulk-toggle checkboxes ("show researched" / "show blocked"), one research
// button per policy, and the visibility gating in update().
import { classes, com } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

// ButtonModern's afterRender attaches its tooltip through the UIUtils global,
// which is module-closed in the game bundle and unreachable under the jest
// dojo mock; stub the surface the test can observe.
global.UIUtils = { attachTooltip: jest.fn(), hideTooltip: jest.fn() };

// PolicyPanel.update() gates visibility through dojo.some; the base dojo mock
// has no `some`. Real dojo.some delegates to Array.prototype.some.
function stubDojoSome() {
  const original = global.dojo.some;
  global.dojo.some = (arr, predicate) => arr.some(predicate);
  return () => {
    if (original === undefined) {
      delete global.dojo.some;
    } else {
      global.dojo.some = original;
    }
  };
}

function policy(name, overrides = {}) {
  return {
    name,
    label: name,
    prices: [{ name: "culture", val: 100 }],
    unlocked: false,
    researched: false,
    blocked: false,
    ...overrides,
  };
}

function policyPanelHarness({ policies } = {}) {
  const game = createFakeGame({
    science: {
      // Panel's ctor calls tabManager.registerPanel(name, this).
      registerPanel: jest.fn(),
      policyToggleResearched: false,
      policyToggleBlocked: false,
      policies: policies || [
        policy("liberty", { unlocked: true }),
        policy("isolationism"),
        policy("diplomacy"),
      ],
      getPolicy: jest.fn(
        (name) => (policies || []).find((p) => p.name === name) || policy(name),
      ),
    },
  });
  const panel = new classes.ui.PolicyPanel(
    "$policy.panel.label$",
    game.science,
  );
  panel.game = game;
  return { panel, game };
}

describe("classes.ui.PolicyPanel", () => {
  let restoreDojo;
  let restoreSome;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "style",
      "classes",
      "connect",
      "partial",
    );
    restoreSome = stubDojoSome();
  });

  afterEach(() => {
    restoreSome();
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.PolicyPanel");
  });

  it("inherits from Panel", () => {
    const { panel } = policyPanelHarness();

    expect(panel).toBeInstanceOf(com.nuclearunicorn.game.ui.Panel);
  });

  describe("render", () => {
    it("renders one research button per policy into the panel content", () => {
      const { panel } = policyPanelHarness();

      panel.render(document.createElement("div"));

      expect(panel.children.length).toBe(3);
      expect(panel.contentDiv.querySelectorAll(".btn").length).toBe(3);
      const ids = panel.children.map((btn) => btn.model.options.id);
      expect(ids).toEqual(["liberty", "isolationism", "diplomacy"]);
    });

    it("each button resolves its metadata through the science manager", () => {
      const { panel, game } = policyPanelHarness();

      panel.render(document.createElement("div"));

      const meta = panel.children[0].model.metadata;
      expect(meta).toEqual(game.science.getPolicy("liberty"));
    });

    it("creates both bulk-toggle checkboxes reflecting the science state", () => {
      const { panel } = policyPanelHarness();

      panel.render(document.createElement("div"));

      const researched = panel.contentDiv.querySelector(
        "#policyToggleResearched",
      );
      const blocked = panel.contentDiv.querySelector("#policyToggleBlocked");
      expect(researched).toBeDefined();
      expect(blocked).toBeDefined();
      expect(researched.checked).toBe(false);
      expect(blocked.checked).toBe(false);
    });

    it("the researched checkbox flips the science flag and refreshes the panel", () => {
      const { panel, game } = policyPanelHarness();

      panel.render(document.createElement("div"));
      const updateSpy = jest.spyOn(panel, "update");

      const checkbox = panel.contentDiv.querySelector(
        "#policyToggleResearched",
      );
      checkbox.dispatchEvent(new MouseEvent("click"));

      expect(game.science.policyToggleResearched).toBe(true);
      expect(updateSpy).toHaveBeenCalled();
    });

    it("the blocked checkbox flips its own flag independently", () => {
      const { panel, game } = policyPanelHarness();

      panel.render(document.createElement("div"));
      game.science.policyToggleResearched = true;

      const checkbox = panel.contentDiv.querySelector("#policyToggleBlocked");
      checkbox.dispatchEvent(new MouseEvent("click"));

      expect(game.science.policyToggleBlocked).toBe(true);
      expect(game.science.policyToggleResearched).toBe(true);
    });

    it("renders the exclusivity note", () => {
      const { panel } = policyPanelHarness();

      panel.render(document.createElement("div"));

      expect(panel.contentDiv.innerHTML).toContain("$msg.policy.exclusivity$");
    });
  });

  describe("update", () => {
    it("hides the whole panel when no policy is unlocked", () => {
      const { panel } = policyPanelHarness({
        policies: [policy("a"), policy("b")],
      });
      panel.render(document.createElement("div"));

      panel.update();

      expect(panel.panelDiv.style.display).toBe("none");
    });

    it("shows the panel when at least one policy is unlocked", () => {
      const { panel } = policyPanelHarness({
        policies: [policy("a", { unlocked: true }), policy("b")],
      });
      panel.render(document.createElement("div"));

      panel.update();

      expect(panel.panelDiv.style.display).toBe("block");
    });

    it("hides the researched toggle when no policy is researched", () => {
      const { panel } = policyPanelHarness({
        policies: [policy("a", { unlocked: true, researched: false })],
      });
      panel.render(document.createElement("div"));

      panel.update();

      expect(panel.toggleResearchedSpan.style.display).toBe("none");
    });

    it("shows the researched toggle once some policy is researched", () => {
      const { panel } = policyPanelHarness({
        policies: [
          policy("a", { unlocked: true, researched: true }),
          policy("b", { unlocked: true }),
        ],
      });
      panel.render(document.createElement("div"));

      panel.update();

      expect(panel.toggleResearchedSpan.style.display).toBe("block");
    });

    it("shows the blocked toggle only when some policy is blocked", () => {
      const { panel } = policyPanelHarness({
        policies: [
          policy("a", { unlocked: true, blocked: true }),
          policy("b", { unlocked: true }),
        ],
      });
      panel.render(document.createElement("div"));

      panel.update();

      expect(panel.toggleBlockedSpan.style.display).toBe("block");
    });

    it("hides the blocked toggle when nothing is blocked", () => {
      const { panel } = policyPanelHarness({
        policies: [policy("a", { unlocked: true })],
      });
      panel.render(document.createElement("div"));

      panel.update();

      expect(panel.toggleBlockedSpan.style.display).toBe("none");
    });
  });
});
