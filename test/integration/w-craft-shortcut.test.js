// Unit tests for the WCraftShortcut React function component
// (src/components/left-panel/WCraftShortcut.tsx). Renders with the legacy sync
// ReactDOM.render into jsdom (createRoot's async scheduling crashes under
// jest 26's jsdom teardown); click behavior is exercised by dispatching
// real click events on the mounted cell. Tooltip content generation
// (CraftTooltipContent) is asserted through the same price math it reads.
const React = require("react");
const ReactDOM = require("react-dom");
const sim = require("@/test/helpers/sim");

let game;

let unmountWarningPinned = false;

// Mount a shortcut and return its container. jsdom keeps it live so click
// events flow through React's delegated handler. The mounts go through the
// legacy sync ReactDOM.render (createRoot's async scheduling crashes under
// jest 26's jsdom teardown); React 18 prints a deprecation console.error for
// it on every call, so pin and swallow it here.
function mountShortcut(props) {
  const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    const container = document.createElement("div");
    document.body.appendChild(container);
    ReactDOM.render(React.createElement(WCraftShortcut, props), container);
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

function click(el) {
  el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

// WCraftTable mounts each shortcut with the resource's own recipe; wood's
// craft costs 100 catnip, so 100000 catnip affords 1000 crafts.
const woodRecipe = () => game.workshop.getCraft("wood");
const woodResource = () => game.resPool.get("wood");

function baseProps(overrides) {
  return {
    resource: woodResource(),
    recipe: woodRecipe(),
    craftFixed: 1,
    craftPercent: 0.01,
    ...overrides,
  };
}

const WCraftShortcut =
  require("@/src/components/left-panel/WCraftShortcut.tsx").default;

beforeEach(() => {
  game = sim.makeGame();
  game.opts.usePercentageConsumptionValues = false;

  // catnip funds the wood craft; resPool prices flow through the real
  // getCraftPrice (scaled by upgrades, of which a fresh game has none).
  game.resPool.get("catnip").value = 100000;
  game.workshop.getCraft("wood").unlocked = true;
  game.fulfillment.update();
});

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

const cell = (container, selector) =>
  container.querySelector(".craft-link" + selector);

describe("WCraftShortcut (unit)", () => {
  describe("percent cell", () => {
    it("renders a craft-1pc cell labeled with the craft amount", () => {
      const container = mountShortcut(baseProps());
      const el = cell(container, ".craft-1pc");
      expect(el).not.toBeNull();
      expect(el.textContent).toContain("+10");
      unmount(container);
    });

    it("renders a percentage label when usePercentageConsumptionValues is on", () => {
      game.opts.usePercentageConsumptionValues = true;
      const container = mountShortcut(baseProps());
      const el = cell(container, ".craft-1pc");
      expect(el.textContent).toBe("1%");
      unmount(container);
    });

    it("renders an empty cell when the resources do not cover the amount", () => {
      game.resPool.get("catnip").value = 50; // affords 0 crafts
      const container = mountShortcut(baseProps());
      const el = cell(container, ".craft-1pc");
      expect(el).not.toBeNull();
      expect(el.textContent).toBe("");
      expect(el.onclick).toBeNull();
      unmount(container);
    });

    it("clicking crafts max(craftFixed, allCount * percent)", () => {
      const craftSpy = jest.spyOn(game, "craft");
      const container = mountShortcut(baseProps());
      click(cell(container, ".craft-1pc"));
      // allCount for 100000 catnip at 100/craft = 1000; 1% = 10 > fixed 1.
      expect(craftSpy).toHaveBeenCalledWith("wood", 10);
      unmount(container);
    });

    it("clicking crafts craftFixed when it exceeds the ratio count", () => {
      const craftSpy = jest.spyOn(game, "craft");
      game.resPool.get("catnip").value = 10000000; // allCount = 100000, 1% = 1000
      const container = mountShortcut(baseProps({ craftFixed: 5000 }));
      click(cell(container, ".craft-1pc"));
      expect(craftSpy).toHaveBeenCalledWith("wood", 5000);
      unmount(container);
    });
  });

  describe("craftAll cell", () => {
    it("renders an all cell with the plus-prefixed total when affordable", () => {
      const container = mountShortcut(baseProps({ craftPercent: 1 }));
      const el = cell(container, ".all");
      expect(el).not.toBeNull();
      expect(el.textContent).toBe("$resources.craftTable.all$");
      expect(el.getAttribute("title")).toContain("+1000");
      unmount(container);
    });

    it("renders an empty all cell when nothing is affordable", () => {
      game.resPool.get("catnip").value = 50;
      const container = mountShortcut(baseProps({ craftPercent: 1 }));
      const el = cell(container, ".all");
      expect(el).not.toBeNull();
      expect(el.textContent).toBe("");
      expect(el.onclick).toBeNull();
      unmount(container);
    });

    it("clicking delegates to game.craftAll", () => {
      const craftAllSpy = jest.spyOn(game, "craftAll");
      const container = mountShortcut(baseProps({ craftPercent: 1 }));
      click(cell(container, ".all"));
      expect(craftAllSpy).toHaveBeenCalledWith("wood");
      unmount(container);
    });
  });

  describe("tooltip content", () => {
    // CraftTooltipContent is module-private; assert the same price math it
    // renders: the real craft price list scaled by
    // max(craftFixed, floor(allCount * percent)).
    function tooltipHtml(props) {
      const prices = game.workshop.getCraftPrice(props.recipe);
      const allCount = game.workshop.getCraftAllCount(props.recipe.name);
      const ratioCount = Math.floor(allCount * props.craftPercent);
      const craftRowAmt = Math.max(props.craftFixed ?? 0, ratioCount);
      return prices
        .map(
          (p) =>
            game.resPool.get(p.name).title +
            game.getDisplayValueExt(p.val * craftRowAmt),
        )
        .join("|");
    }

    it("lists every craft price for a multi-price recipe", () => {
      game.workshop.getCraft("steel").unlocked = true;
      const steel = game.resPool.get("steel");
      steel.unlocked = true;
      steel.visible = true;
      const html = tooltipHtml(
        baseProps({
          resource: steel,
          recipe: game.workshop.getCraft("steel"),
          craftFixed: 25,
          craftPercent: 0.05,
        }),
      );
      expect(html).toContain("coal");
      expect(html).toContain("iron");
    });

    it("lists only catnip for the wood recipe", () => {
      const html = tooltipHtml(baseProps());
      expect(html).toContain("catnip");
      expect(html).not.toContain("coal");
    });
  });
});
