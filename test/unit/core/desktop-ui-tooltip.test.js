// Unit tests for DesktopUI's shared-#tooltip methods (attachTooltip,
// hideTooltip) — the per-container event wiring (mouseover shows, mouseout
// hides, Space re-shows) and the UI-side state (tooltipUpdateFunc,
// tooltipOwnerDomNode).
import { act } from "react";
import { classes } from "@/test/helpers/namespaces";
import { installDojoStubs } from "@/test/helpers/dojo";

let restoreDojo;

beforeEach(() => {
  restoreDojo = installDojoStubs("style", "connect");
});

function tooltipHarness() {
  // The wiring looks the #game and #tooltip nodes up through dojo.byId,
  // which the base mock returns undefined for; provide real nodes so the
  // offsets and styles run against jsdom. The shared node starts hidden,
  // matching the boot's $("#tooltip").hide().
  const tooltipNode = document.createElement("div");
  tooltipNode.style.display = "none";
  document.body.appendChild(tooltipNode);
  const gameNode = document.createElement("div");
  document.body.appendChild(gameNode);
  dojo.byId = (id) => (id === "game" ? gameNode : tooltipNode);

  const ui = new classes.ui.DesktopUI("game");
  const container = document.createElement("div");
  document.body.appendChild(container);

  return { tooltipNode, ui, container };
}

afterEach(() => {
  restoreDojo();
  document.body.innerHTML = "";
  jest.restoreAllMocks();
});

describe("DesktopUI.attachTooltip", () => {
  it("returns the provider", () => {
    const { ui, container } = tooltipHarness();
    const provider = () => "html";

    expect(ui.attachTooltip(container, 0, 0, provider)).toBe(provider);
  });

  it("shows the tooltip on mouseover and installs the update func on the UI", () => {
    const { ui, container, tooltipNode } = tooltipHarness();

    ui.attachTooltip(container, 0, 0, () => "tooltip html");
    act(() => {
      container.dispatchEvent(new MouseEvent("mouseover"));
    });

    expect(typeof ui.tooltipUpdateFunc).toBe("function");
    expect(ui.tooltipOwnerDomNode).toBe(container);
    expect(tooltipNode.textContent).toBe("tooltip html");
    expect(tooltipNode.style.display).toBe("");
  });

  it("does not show the shared node when the provider renders nothing", () => {
    const { ui, container, tooltipNode } = tooltipHarness();

    ui.attachTooltip(container, 0, 0, () => "");
    act(() => {
      container.dispatchEvent(new MouseEvent("mouseover"));
    });

    expect(ui.tooltipUpdateFunc).toBeDefined();
    expect(tooltipNode.style.display).toBe("none");
  });

  it("hides the tooltip and clears the UI state on mouseout", () => {
    const { ui, container, tooltipNode } = tooltipHarness();

    ui.attachTooltip(container, 0, 0, () => "html");
    act(() => {
      container.dispatchEvent(new MouseEvent("mouseover"));
    });
    container.dispatchEvent(new MouseEvent("mouseout"));

    expect(ui.tooltipUpdateFunc).toBeNull();
    expect(ui.tooltipOwnerDomNode).toBeNull();
    expect(tooltipNode.style.display).toBe("none");
  });

  it("re-shows the tooltip when the container receives Space", () => {
    const { ui, container, tooltipNode } = tooltipHarness();

    ui.attachTooltip(container, 0, 0, () => "html");
    act(() => {
      container.dispatchEvent(new MouseEvent("mouseover"));
    });
    container.dispatchEvent(new MouseEvent("mouseout"));

    const event = new KeyboardEvent("keydown", { code: "Space" });
    act(() => {
      container.dispatchEvent(event);
    });

    expect(ui.tooltipUpdateFunc).not.toBeNull();
    expect(tooltipNode.style.display).toBe("");
  });

  it("does not re-show on a non-Space key", () => {
    const { ui, container } = tooltipHarness();

    ui.attachTooltip(container, 0, 0, () => "html");
    act(() => {
      container.dispatchEvent(new MouseEvent("mouseover"));
    });
    container.dispatchEvent(new MouseEvent("mouseout"));
    container.dispatchEvent(new KeyboardEvent("keydown", { code: "Enter" }));

    expect(ui.tooltipUpdateFunc).toBeNull();
  });

  it("clamps the tooltip position into the window area", () => {
    const { container, tooltipNode } = tooltipHarness();

    const bare = Object.create(classes.ui.DesktopUI.prototype);
    bare.tooltipUpdateFunc = null;
    bare.tooltipOwnerDomNode = null;
    bare.attachTooltip(container, 0, 0, () => "html");
    tooltipNode.innerHTML = "sized content";
    act(() => {
      container.dispatchEvent(new MouseEvent("mouseover"));
    });

    const top = Number.parseInt(tooltipNode.style.top, 10);
    expect(top).toBeLessThan(window.innerHeight);
  });
});

describe("DesktopUI.hideTooltip", () => {
  it("clears the UI state and hides the shared node", () => {
    const { ui, tooltipNode } = tooltipHarness();
    ui.tooltipUpdateFunc = () => {};
    ui.tooltipOwnerDomNode = document.createElement("div");
    tooltipNode.style.display = "";

    ui.hideTooltip();

    expect(ui.tooltipUpdateFunc).toBeNull();
    expect(ui.tooltipOwnerDomNode).toBeNull();
    expect(tooltipNode.style.display).toBe("none");
  });
});

describe("DesktopUI.update", () => {
  it("refreshes an open tooltip on every tick", () => {
    const ui = Object.create(classes.ui.DesktopUI.prototype);
    const refresh = jest.fn();
    ui.game = {
      ticks: 1,
      tabs: [],
      undoChange: null,
      selectedBuildingDomNode: null,
    };
    ui.activeTabId = "Bonfire";
    ui.tooltipUpdateFunc = refresh;
    ui.tooltipOwnerDomNode = null;

    ui.update();

    expect(refresh).toHaveBeenCalledTimes(1);
  });
});
