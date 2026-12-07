// Unit tests for the WCraftRow React function component
const React = require("react");
const ReactDOM = require("react-dom");
const sim = require("@/test/helpers/sim");

let game;

const WCraftRow = require("@/src/components/left-panel/WCraftRow.tsx").default;
// WCraftRow mounts its shortcut cells through window.WCraftShortcut; the
// browser gets it from index.html's module script, jest needs this import.
require("@/src/components/left-panel/WCraftShortcut.tsx");

let unmountWarningPinned = false;

// The mounts go through the legacy sync ReactDOM.render because createRoot's
// async scheduling crashes under jest 26's jsdom teardown; React 18 prints a
// deprecation console.error for it on every call, so pin and swallow it here.
function mountRow(props) {
  const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    const container = document.createElement("div");
    document.body.appendChild(container);
    ReactDOM.render(React.createElement(WCraftRow, props), container);
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining("ReactDOM.render is no longer supported"),
    );
    return container;
  } finally {
    errorSpy.mockRestore();
  }
}

function unmount(container) {
  const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    ReactDOM.unmountComponentAtNode(container);
    // React 18 warns once per module instance, not per call.
    if (!unmountWarningPinned) {
      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining("unmountComponentAtNode is deprecated"),
      );
      unmountWarningPinned = true;
    }
  } finally {
    errorSpy.mockRestore();
  }
  container.remove();
}

function click(el, modifiers) {
  el.dispatchEvent(
    new MouseEvent("click", {
      bubbles: true,
      ctrlKey: Boolean(modifiers && modifiers.ctrl),
    }),
  );
}

// Steel: coal + iron recipe, not the wood special case, real craft data.
function steelResource(overrides) {
  const steel = game.resPool.get("steel");
  steel.unlocked = true;
  steel.visible = true;
  steel.value = 10;
  game.workshop.getCraft("steel").unlocked = true;
  return Object.assign(steel, overrides);
}

function baseProps(overrides) {
  return {
    resource: steelResource(),
    isEditMode: false,
    isHighlighted: false,
    ...overrides,
  };
}

// Like baseProps but WITHOUT re-priming the shared live steel resource —
// use for tests that deliberately corrupt the resource's state.
function rawProps(resource, overrides) {
  return {
    resource,
    isEditMode: false,
    isHighlighted: false,
    ...overrides,
  };
}

const row = (container) => container.querySelector(".res-row.craft");
const cell = (container, selector) =>
  container.querySelector(".res-cell" + (selector ? "." + selector : ""));

beforeEach(() => {
  game = sim.makeGame();
});

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe("WCraftRow (unit)", () => {
  describe("craft-table gate", () => {
    it("renders nothing when the resource is locked", () => {
      const steel = steelResource();
      steel.unlocked = false;
      expect(mountRow(rawProps(steel)).innerHTML).toBe("");
    });

    it("renders nothing when the recipe is locked", () => {
      const steel = steelResource();
      game.workshop.getCraft("steel").unlocked = false;
      expect(mountRow(rawProps(steel)).innerHTML).toBe("");
      game.workshop.getCraft("steel").unlocked = true;
    });

    it("renders nothing for a craftable resource with no recipe", () => {
      const catnip = game.resPool.get("catnip");
      catnip.unlocked = true;
      catnip.visible = true;
      expect(game.workshop.getCraft("catnip")).toBeUndefined();
      expect(mountRow(rawProps(catnip)).innerHTML).toBe("");
    });

    it("renders nothing when the resource is hidden, outside edit mode", () => {
      const steel = steelResource({ isHidden: true });
      expect(mountRow(rawProps(steel)).innerHTML).toBe("");
    });

    it("renders a hidden resource in edit mode with an unchecked box", () => {
      const steel = steelResource({ isHidden: true });
      const container = mountRow(rawProps(steel, { isEditMode: true }));
      expect(row(container)).not.toBeNull();
      const box = container.querySelector("input[type=checkbox]");
      expect(box).not.toBeNull();
      expect(box.checked).toBe(false);
      unmount(container);
    });

    it("wood uses isHiddenFromCrafting for its craft-table visibility", () => {
      const wood = game.resPool.get("wood");
      wood.unlocked = true;
      wood.visible = true;
      wood.isHidden = false;
      wood.isHiddenFromCrafting = true;
      game.workshop.getCraft("wood").unlocked = true;

      // Hidden from crafting: no craft row...
      expect(mountRow(rawProps(wood)).innerHTML).toBe("");

      // ...even though the resource table still shows it (isHidden false).
      wood.isHiddenFromCrafting = false;
      const container = mountRow(rawProps(wood));
      expect(row(container)).not.toBeNull();
      unmount(container);
    });
  });

  describe("row classes", () => {
    it("marks the row with craft + resource_<name>", () => {
      const container = mountRow(baseProps());
      expect(row(container).className).toContain("craft");
      expect(row(container).className).toContain("resource_steel");
      unmount(container);
    });

    it("adds highlited when the row is a requirement", () => {
      const container = mountRow(baseProps({ isHighlighted: true }));
      expect(row(container).className).toContain("highlited");
      unmount(container);
    });

    it("adds craftEngineer when engineers produce the resource", () => {
      const container = mountRow(baseProps());
      // A fresh game has no engineers on steel: no class.
      expect(row(container).className).not.toContain("craftEngineer");
      unmount(container);

      const engineerSpy = jest
        .spyOn(game.workshop, "getEffectEngineer")
        .mockReturnValue(2);
      const container2 = mountRow(baseProps());
      expect(row(container2).className).toContain("craftEngineer");
      expect(engineerSpy).toHaveBeenCalledWith("steel");
      unmount(container2);
    });
  });

  describe("name and value cells", () => {
    it("shows the title key and the formatted value", () => {
      const container = mountRow(baseProps());
      const name = cell(container, "resource-name");
      // title comes from the game data; the $I mock renders it as $key$.
      expect(name.textContent).toBe("$resources.steel.title$");
      expect(name.getAttribute("title")).toBe("$resources.steel.title$");
      expect(cell(container, "resource-value").textContent).toContain("10");
      unmount(container);
    });

    it("colors uncommon resources Coral", () => {
      // Strip steel's game-data color so the type color is visible.
      const steel = steelResource({ type: "uncommon", color: undefined });
      const container = mountRow(rawProps(steel));
      const style = cell(container, "resource-name").getAttribute("style");
      expect(style).toContain("Coral");
      expect(style).not.toContain("text-shadow");
      unmount(container);
    });

    it("colors rare resources orange with a glow", () => {
      // Strip steel's game-data color so the type color is visible.
      const steel = steelResource({ type: "rare", color: undefined });
      const container = mountRow(rawProps(steel));
      const style = cell(container, "resource-name").getAttribute("style");
      expect(style).toContain("orange");
      expect(style).toContain("text-shadow");
      unmount(container);
    });

    it("merges res.style into the name styling", () => {
      const steel = steelResource({ style: { fontWeight: "bold" } });
      const container = mountRow(rawProps(steel));
      const style = cell(container, "resource-name").getAttribute("style");
      expect(style).toContain("bold");
      unmount(container);
    });

    it("falls back to res.name when the resource has no title", () => {
      const steel = steelResource({ title: undefined });
      const container = mountRow(rawProps(steel));
      const name = cell(container, "resource-name");
      expect(name.textContent).toBe("steel");
      expect(name.getAttribute("title")).toBe("steel");
      unmount(container);
    });

    it("colors via res.color over the type color", () => {
      // Steel's own game data carries color: "gray", which wins over type.
      const steel = steelResource({ type: "rare", color: "#123456" });
      const container = mountRow(rawProps(steel));
      expect(cell(container, "resource-name").getAttribute("style")).toContain(
        "rgb(18, 52, 86)",
      );
      unmount(container);
    });
  });

  describe("hide toggles", () => {
    it("edit-mode checkbox click hides a non-wood resource via isHidden", () => {
      const steel = steelResource();
      const container = mountRow(
        baseProps({ resource: steel, isEditMode: true }),
      );
      click(container.querySelector("input[type=checkbox]"));
      expect(steel.isHidden).toBe(true);
      expect(steel.isHiddenFromCrafting).toBeUndefined();
      unmount(container);
    });

    it("edit-mode checkbox click hides wood via isHiddenFromCrafting", () => {
      const wood = game.resPool.get("wood");
      wood.unlocked = true;
      wood.visible = true;
      wood.isHiddenFromCrafting = false;
      game.workshop.getCraft("wood").unlocked = true;
      const container = mountRow(
        baseProps({ resource: wood, isEditMode: true }),
      );
      click(container.querySelector("input[type=checkbox]"));
      expect(wood.isHiddenFromCrafting).toBe(true);
      expect(wood.isHidden).toBe(false);
      unmount(container);
    });

    it("ctrl-click on the name hides the resource outside edit mode", () => {
      const steel = steelResource();
      const container = mountRow(baseProps({ resource: steel }));
      click(cell(container, "resource-name"), { ctrl: true });
      expect(steel.isHidden).toBe(true);
      unmount(container);
    });

    it("plain click on the name does nothing outside edit mode", () => {
      const steel = steelResource();
      const container = mountRow(baseProps({ resource: steel }));
      click(cell(container, "resource-name"));
      expect(steel.isHidden).toBe(false);
      unmount(container);
    });
  });

  describe("shortcut cells", () => {
    it("mounts the four standard shortcuts", () => {
      const container = mountRow(baseProps());
      const classes = Array.from(container.querySelectorAll(".craft-link")).map(
        (el) => el.className,
      );
      expect(classes.some((c) => c.includes("craft-1pc"))).toBe(true);
      expect(classes.some((c) => c.includes("craft-5pc"))).toBe(true);
      expect(classes.some((c) => c.includes("craft-10pc"))).toBe(true);
      expect(classes.some((c) => c.includes("all"))).toBe(true);
      unmount(container);
    });

    it("renders no shortcut cells in read-only mode", () => {
      const readSpy = jest.spyOn(game, "isReadOnly").mockReturnValue(true);
      const container = mountRow(baseProps());
      expect(container.querySelectorAll(".craft-link")).toHaveLength(0);
      // The rest of the row still renders.
      expect(cell(container, "resource-name").textContent).toBe(
        "$resources.steel.title$",
      );
      expect(readSpy).toHaveBeenCalled();
      unmount(container);
      readSpy.mockRestore();

      // And they come back outside read-only mode.
      const container2 = mountRow(baseProps());
      expect(container2.querySelectorAll(".craft-link").length).toBe(4);
      unmount(container2);
    });
  });
});
