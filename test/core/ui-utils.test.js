// Unit tests for src/ui-utils.ts — the shared #tooltip wiring. The class owns
// per-container event wiring (mouseover shows, mouseout hides, Space re-shows)
// and the game-side tooltip state (tooltipUpdateFunc, tooltipOwnerDomNode).
import UIUtils from "../../src/ui-utils";
import { installDojoStubs } from "../helpers/dojo";

let restoreDojo;

beforeEach(() => {
  restoreDojo = installDojoStubs("style", "connect");
});

function tooltipHarness() {
  // The wiring looks the #game and #tooltip nodes up through dojo.byId,
  // which the base mock returns undefined for; provide real nodes so the
  // offsets and styles run against jsdom.
  const tooltipNode = document.createElement("div");
  document.body.appendChild(tooltipNode);
  const gameNode = document.createElement("div");
  document.body.appendChild(gameNode);
  dojo.byId = (id) => (id === "game" ? gameNode : tooltipNode);

  const game = {
    tooltipUpdateFunc: null,
    tooltipOwnerDomNode: null,
  };
  const container = document.createElement("div");
  document.body.appendChild(container);

  return { tooltipNode, game, container };
}

afterEach(() => {
  restoreDojo();
  document.body.innerHTML = "";
  jest.restoreAllMocks();
});

describe("UIUtils.attachTooltip", () => {
  it("returns the provider", () => {
    const { game, container } = tooltipHarness();
    const provider = () => "html";

    expect(UIUtils.attachTooltip(game, container, 0, 0, provider)).toBe(
      provider,
    );
  });

  it("shows the tooltip on mouseover and installs the update func on game", () => {
    const { game, container, tooltipNode } = tooltipHarness();

    UIUtils.attachTooltip(game, container, 0, 0, () => "tooltip html");
    container.dispatchEvent(new MouseEvent("mouseover"));

    expect(typeof game.tooltipUpdateFunc).toBe("function");
    expect(game.tooltipOwnerDomNode).toBe(container);
    expect(tooltipNode.innerHTML).toBe("tooltip html");
    expect(tooltipNode.style.display).toBe("");
  });

  it("does not show the shared node when the provider renders nothing", () => {
    const { game, container, tooltipNode } = tooltipHarness();

    UIUtils.attachTooltip(game, container, 0, 0, () => "");
    container.dispatchEvent(new MouseEvent("mouseover"));

    expect(game.tooltipUpdateFunc).toBeDefined();
    expect(tooltipNode.innerHTML).toBe("");
  });

  it("hides the tooltip and clears the game state on mouseout", () => {
    const { game, container, tooltipNode } = tooltipHarness();

    UIUtils.attachTooltip(game, container, 0, 0, () => "html");
    container.dispatchEvent(new MouseEvent("mouseover"));
    container.dispatchEvent(new MouseEvent("mouseout"));

    expect(game.tooltipUpdateFunc).toBeNull();
    expect(game.tooltipOwnerDomNode).toBeNull();
    expect(tooltipNode.style.display).toBe("none");
  });

  it("re-shows the tooltip when the container receives Space", () => {
    const { game, container, tooltipNode } = tooltipHarness();

    UIUtils.attachTooltip(game, container, 0, 0, () => "html");
    container.dispatchEvent(new MouseEvent("mouseover"));
    container.dispatchEvent(new MouseEvent("mouseout"));

    const event = new KeyboardEvent("keydown", { code: "Space" });
    container.dispatchEvent(event);

    expect(game.tooltipUpdateFunc).not.toBeNull();
    expect(tooltipNode.style.display).toBe("");
  });

  it("does not re-show on a non-Space key", () => {
    const { game, container } = tooltipHarness();

    UIUtils.attachTooltip(game, container, 0, 0, () => "html");
    container.dispatchEvent(new MouseEvent("mouseover"));
    container.dispatchEvent(new MouseEvent("mouseout"));
    container.dispatchEvent(new KeyboardEvent("keydown", { code: "Enter" }));

    expect(game.tooltipUpdateFunc).toBeNull();
  });

  it("clamps the tooltip position into the window area", () => {
    const { container, tooltipNode } = tooltipHarness();

    UIUtils.attachTooltip(
      { tooltipUpdateFunc: null, tooltipOwnerDomNode: null },
      container,
      0,
      0,
      () => "html",
    );
    tooltipNode.innerHTML = "sized content";
    container.dispatchEvent(new MouseEvent("mouseover"));

    const top = Number.parseInt(tooltipNode.style.top, 10);
    expect(top).toBeLessThan(window.innerHeight);
  });
});

describe("UIUtils.hideTooltip", () => {
  it("clears the game state and hides the shared node", () => {
    const { game, tooltipNode } = tooltipHarness();
    game.tooltipUpdateFunc = () => {};
    game.tooltipOwnerDomNode = document.createElement("div");
    tooltipNode.style.display = "";

    UIUtils.hideTooltip(game);

    expect(game.tooltipUpdateFunc).toBeNull();
    expect(game.tooltipOwnerDomNode).toBeNull();
    expect(tooltipNode.style.display).toBe("none");
  });
});
