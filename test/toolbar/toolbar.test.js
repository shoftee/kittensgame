// Unit tests for classes.ui.Toolbar (deprecated).
import { classes } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

// core.js's UIUtils global is not reachable under the jest dojo mock
// (settings.test.js mocks it the same way); render() uses it for tooltips.
global.UIUtils = {
  attachTooltip: jest.fn(),
};

describe("classes.ui.Toolbar", () => {
  let restoreDojo;
  let game;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "empty",
      "connect",
      "classes",
      "style",
    );
    global.UIUtils.attachTooltip.mockClear();
    game = createFakeGame({
      resPool: {
        get: jest.fn((name) => {
          if (name === "sorrow") {
            return { value: 0, maxValue: 100 };
          }
          if (name === "karma") {
            return { value: 0 };
          }
          if (name === "wrappingPaper") {
            return { value: 0 };
          }
          return { value: 0 };
        }),
        energyProd: 100,
        energyCons: 50,
        energyWinterProd: 80,
        getEnergyDelta: jest.fn(() => 1),
        resources: [
          { type: "common", name: "catnip", value: 100 },
          { type: "luxury", name: "ivory", value: 10 },
        ],
      },
      village: {
        getKittens: jest.fn(() => 10),
        happiness: 0.5,
        getUnhappiness: jest.fn(() => 0),
        maxKittens: 25,
        getEnvironmentEffect: jest.fn(() => 0),
      },
      calendar: { festivalDays: 0, season: 0 },
      science: { get: jest.fn(() => ({ researched: true })) },
    });
  });

  afterEach(() => {
    restoreDojo();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.Toolbar");
  });

  it("constructor stores game reference and initializes icons array", () => {
    const toolbar = new classes.ui.Toolbar(game);

    expect(toolbar.game).toBe(game);
    expect(toolbar.icons).toBeInstanceOf(Array);
    expect(toolbar.icons.length).toBe(3); // MOTD, Happiness, Energy
  });

  it("addIcon adds icon to icons array", () => {
    const toolbar = new classes.ui.Toolbar(game);
    const initialLength = toolbar.icons.length;
    const mockIcon = {
      render: jest.fn(),
      getOpts: () => ({ hasTooltip: true }),
      onClick: jest.fn(),
    };

    toolbar.addIcon(mockIcon);

    expect(toolbar.icons.length).toBe(initialLength + 1);
    expect(toolbar.icons[initialLength]).toBe(mockIcon);
  });

  it("update calls update on all icons when forceUpdate is true", () => {
    const toolbar = new classes.ui.Toolbar(game);
    // Replace real icons with mocks to avoid side effects
    const mockIcon1 = {
      update: jest.fn(),
      getOpts: () => ({ needUpdate: true, hasTooltip: true }),
    };
    const mockIcon2 = {
      update: jest.fn(),
      getOpts: () => ({ needUpdate: true, hasTooltip: true }),
    };
    const mockIcon3 = {
      update: jest.fn(),
      getOpts: () => ({ needUpdate: true, hasTooltip: true }),
    };
    toolbar.icons = [mockIcon1, mockIcon2, mockIcon3];

    toolbar.update(true);

    expect(mockIcon1.update).toHaveBeenCalled();
    expect(mockIcon2.update).toHaveBeenCalled();
    expect(mockIcon3.update).toHaveBeenCalled();
  });

  it("update only calls update on icons that needUpdate when forceUpdate is false", () => {
    const toolbar = new classes.ui.Toolbar(game);
    const mockIcon1 = {
      update: jest.fn(),
      getOpts: () => ({ needUpdate: true, hasTooltip: true }),
    };
    const mockIcon2 = {
      update: jest.fn(),
      getOpts: () => ({ needUpdate: false, hasTooltip: true }),
    };
    const mockIcon3 = {
      update: jest.fn(),
      getOpts: () => ({ needUpdate: true, hasTooltip: true }),
    };
    toolbar.icons = [mockIcon1, mockIcon2, mockIcon3];

    toolbar.update(false);

    expect(mockIcon1.update).toHaveBeenCalled();
    expect(mockIcon2.update).not.toHaveBeenCalled();
    expect(mockIcon3.update).toHaveBeenCalled();
  });

  describe("render", () => {
    it("empties the container and renders every icon into it", () => {
      const container = document.createElement("div");
      container.appendChild(document.createElement("span"));

      const toolbar = new classes.ui.Toolbar(game);
      toolbar.render(container);

      // One span.toolbarIcon per icon, appended after the container was emptied.
      const iconSpans = container.querySelectorAll("span.toolbarIcon");
      expect(iconSpans.length).toBe(toolbar.icons.length);
    });

    it("tags each icon container with its toolbar class", () => {
      const toolbar = new classes.ui.Toolbar(game);
      toolbar.render(document.createElement("div"));

      const iconContainers = toolbar.icons.map((icon) => icon.container);
      expect(iconContainers[0].classList.contains("motd")).toBe(true);
      expect(iconContainers[1].classList.contains("happiness")).toBe(true);
      expect(iconContainers[2].classList.contains("energy")).toBe(true);
    });

    it("attaches click handlers and tooltips for icons that want them", () => {
      const icon = {
        render: jest.fn(() => document.createElement("span")),
        getOpts: jest.fn(() => ({ hasTooltip: true, needUpdate: false })),
        onClick: jest.fn(),
        getTooltip: jest.fn(() => "tip"),
        update: jest.fn(),
      };
      const toolbar = new classes.ui.Toolbar(game);
      toolbar.icons = [icon];

      const connectSpy = jest.spyOn(dojo, "connect");

      toolbar.render(document.createElement("div"));

      expect(icon.render).toHaveBeenCalledTimes(1);
      // dojo.connect stub records (node, event, ctx, method) calls.
      expect(connectSpy).toHaveBeenCalled();
      connectSpy.mockRestore();
    });

    it("skips tooltip wiring for icons without hasTooltip", () => {
      const icon = {
        render: jest.fn(() => document.createElement("span")),
        getOpts: jest.fn(() => ({ hasTooltip: false, needUpdate: false })),
        onClick: jest.fn(),
        getTooltip: jest.fn(() => "tip"),
        update: jest.fn(),
      };
      const toolbar = new classes.ui.Toolbar(game);
      toolbar.icons = [icon];

      const connectSpy = jest.spyOn(dojo, "connect");

      toolbar.render(document.createElement("div"));

      expect(global.UIUtils.attachTooltip).not.toHaveBeenCalled();
      expect(connectSpy).not.toHaveBeenCalled();
      connectSpy.mockRestore();
    });

    it("forces an update after rendering", () => {
      const toolbar = new classes.ui.Toolbar(game);
      const updateSpy = jest.spyOn(toolbar, "update");

      toolbar.render(document.createElement("div"));

      expect(updateSpy).toHaveBeenCalledWith(true);
    });

    it("updateTooltip writes the provider's rendered html", () => {
      const toolbar = new classes.ui.Toolbar(game);
      const tooltip = document.createElement("div");

      toolbar.updateTooltip(null, tooltip, () => "rendered html");

      expect(tooltip.innerHTML).toBe("rendered html");
    });
  });

  it("update updates sorrow tooltip with value", () => {
    const toolbar = new classes.ui.Toolbar(game);
    toolbar.icons = []; // Avoid real icon updates

    const mockSorrow = { value: 50, maxValue: 100 };
    game.resPool.get.mockReturnValue(mockSorrow);

    // Mock the global $ function to track calls
    const mockSorrowEl = {
      html: jest.fn(),
      addClass: jest.fn(),
      removeClass: jest.fn(),
    };
    const original$ = global.$;
    global.$ = jest.fn((selector) => {
      if (selector === "#sorrowTooltip") {
        return mockSorrowEl;
      }
      return original$(selector);
    });

    toolbar.update(false);

    expect(mockSorrowEl.html).toHaveBeenCalledWith(
      expect.stringContaining("$resources.sorrow.short$: 50%"),
    );
    // When not max, it calls addClass("")
    expect(mockSorrowEl.addClass).toHaveBeenCalledWith("");

    expect(mockSorrowEl.removeClass).not.toHaveBeenCalled();

    global.$ = original$;
  });

  it("update adds max class to sorrow tooltip when at max", () => {
    const toolbar = new classes.ui.Toolbar(game);
    toolbar.icons = [];

    const mockSorrow = { value: 100, maxValue: 100 };
    game.resPool.get.mockReturnValue(mockSorrow);

    const mockSorrowEl = {
      html: jest.fn(),
      addClass: jest.fn(),
      removeClass: jest.fn(),
    };
    const original$ = global.$;
    global.$ = jest.fn((selector) => {
      if (selector === "#sorrowTooltip") {
        return mockSorrowEl;
      }
      return original$(selector);
    });

    toolbar.update(false);

    expect(mockSorrowEl.addClass).toHaveBeenCalledWith("max");
    expect(mockSorrowEl.removeClass).not.toHaveBeenCalled();

    global.$ = original$;
  });

  it("update clears sorrow tooltip when value is 0", () => {
    const toolbar = new classes.ui.Toolbar(game);
    toolbar.icons = [];

    const mockSorrow = { value: 0, maxValue: 100 };
    game.resPool.get.mockReturnValue(mockSorrow);

    const mockSorrowEl = {
      html: jest.fn(),
      addClass: jest.fn(),
      removeClass: jest.fn(),
    };
    const original$ = global.$;
    global.$ = jest.fn((selector) => {
      if (selector === "#sorrowTooltip") {
        return mockSorrowEl;
      }
      return original$(selector);
    });

    toolbar.update(false);

    expect(mockSorrowEl.html).toHaveBeenCalledWith("");
    // When value is 0, isMax is false, so it calls addClass("")
    expect(mockSorrowEl.addClass).toHaveBeenCalledWith("");
    expect(mockSorrowEl.removeClass).not.toHaveBeenCalled();

    global.$ = original$;
  });
});
