// Unit tests for com.nuclearunicorn.game.ui.Panel — the collapsible panel
// chrome every tab panel builds on: header/toggle/content DOM, the collapse
// toggle, child registration and the child render/update pass.
import { com } from "@/test/helpers/namespaces";
import { createFakeGame } from "@/test/helpers/fake-game";
import { expectRegistered, installDojoStubs } from "@/test/helpers/dojo";

function panelHarness({
  name = "$panel$",
  tabManager = null,
  twoRows = false,
} = {}) {
  const game = createFakeGame();
  const panel = new com.nuclearunicorn.game.ui.Panel(name, tabManager);
  panel.game = game;
  panel.twoRows = twoRows;
  return { panel, game };
}

describe("com.nuclearunicorn.game.ui.Panel", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "style", "classes", "connect");
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.Panel");
  });

  it("constructor stores the name and registers with the tab manager", () => {
    const tabManager = { registerPanel: jest.fn() };
    const panel = new com.nuclearunicorn.game.ui.Panel("$p$", tabManager);

    expect(panel.name).toBe("$p$");
    expect(tabManager.registerPanel).toHaveBeenCalledWith("$p$", panel);
  });

  it("registration is optional", () => {
    const panel = new com.nuclearunicorn.game.ui.Panel("$p$");

    expect(panel.name).toBe("$p$");
  });

  describe("render", () => {
    it("builds the chrome and returns the content div", () => {
      const { panel } = panelHarness();
      const container = document.createElement("div");

      const content = panel.render(container);

      expect(content).toBe(panel.contentDiv);
      expect(panel.panelDiv.className).toBe("panelContainer");
      expect(panel.title.innerHTML).toBe("$panel$");
      expect(panel.toggle.innerHTML).toBe("-");
      expect(container.contains(panel.panelDiv)).toBe(true);
      expect(panel.panelDiv.contains(panel.contentDiv)).toBe(true);
    });

    it("renders children into the content div, not the outer container", () => {
      const { panel } = panelHarness();
      const child = {
        render: jest.fn(),
        update: jest.fn(),
      };
      panel.addChild(child);
      const container = document.createElement("div");

      const content = panel.render(container);

      expect(child.render).toHaveBeenCalledWith(content);
      expect(child.render).not.toHaveBeenCalledWith(container);
    });

    it("the toggle marks collapsed panels", () => {
      const { panel } = panelHarness();
      panel.collapsed = true;

      panel.render(document.createElement("div"));

      expect(panel.toggle.innerHTML).toBe("+");
      expect(panel.toggle.className).toContain("collapsed");
      expect(panel.contentDiv.style.display).toBe("none");
    });

    it("an expanded panel shows its content", () => {
      const { panel } = panelHarness();

      panel.render(document.createElement("div"));

      expect(panel.contentDiv.style.display).toBe("");
    });

    it("collapses when the toggle is clicked", () => {
      const { panel } = panelHarness();
      panel.render(document.createElement("div"));

      panel.toggle.dispatchEvent(new MouseEvent("click"));

      expect(panel.collapsed).toBe(true);
    });

    it("collapses when Enter is pressed on the toggle", () => {
      const { panel } = panelHarness();
      panel.render(document.createElement("div"));

      panel.onKeyPress({ key: "Enter" });

      expect(panel.collapsed).toBe(true);
    });

    it("ignores keypresses other than Enter", () => {
      const { panel } = panelHarness();
      panel.render(document.createElement("div"));

      panel.onKeyPress({ key: "a" });

      expect(panel.collapsed).toBe(false);
    });
  });

  describe("collapse", () => {
    it("swaps the toggle glyph and class", () => {
      const { panel } = panelHarness();
      panel.render(document.createElement("div"));

      panel.collapse(true);
      expect(panel.toggle.innerHTML).toBe("+");
      expect(panel.toggle.className).toContain("collapsed");

      panel.collapse(false);
      expect(panel.toggle.innerHTML).toBe("-");
      expect(panel.toggle.className).not.toContain("collapsed");
    });

    it("notifies onToggle", () => {
      const { panel } = panelHarness();
      panel.render(document.createElement("div"));
      const onToggle = jest.fn();
      panel.onToggle = onToggle;

      panel.collapse(true);

      expect(onToggle).toHaveBeenCalledWith(true);
    });
  });

  describe("setVisible", () => {
    it("tracks visibility on the panel", () => {
      const { panel } = panelHarness();
      panel.render(document.createElement("div"));

      panel.setVisible(false);

      expect(panel.visible).toBe(false);
      panel.setVisible(true);
      expect(panel.visible).toBe(true);
    });
  });

  describe("children", () => {
    it("starts with an empty per-instance children array", () => {
      const first = panelHarness().panel;
      const second = panelHarness().panel;

      expect(first.children).toEqual([]);
      expect(second.children).toEqual([]);
      expect(first.children).not.toBe(second.children);
    });

    it("addChild appends and rejects null", () => {
      const { panel } = panelHarness();
      const child = { render: jest.fn(), update: jest.fn() };

      panel.addChild(child);

      expect(panel.children).toEqual([child]);
      expect(() => panel.addChild(null)).toThrow("Child can't be null");
    });

    it("update runs every child's update", () => {
      const { panel } = panelHarness();
      const children = [
        { render: jest.fn(), update: jest.fn() },
        { render: jest.fn(), update: jest.fn() },
      ];
      children.forEach((c) => panel.addChild(c));

      panel.update();

      children.forEach((c) => expect(c.update).toHaveBeenCalled());
    });

    it("setGame stores the game", () => {
      const { panel, game } = panelHarness();
      const fresh = createFakeGame();

      panel.setGame(fresh);

      expect(panel.game).toBe(fresh);
      expect(panel.game).not.toBe(game);
    });
  });
});
