// Unit tests for classes.ui.Toolbar (deprecated).
import { classes } from "../helpers/namespaces";
import {
  expectRegistered,
  stubDojoCreate,
  stubDojoEmpty,
  stubDojoConnect,
  stubDojoClasses,
  stubDojoStyle,
} from "../helpers/dojo";

describe("classes.ui.Toolbar", () => {
  let restoreDojoCreate;
  let restoreDojoEmpty;
  let restoreDojoConnect;
  let restoreDojoClasses;
  let restoreDojoStyle;
  let game;

  beforeEach(() => {
    restoreDojoCreate = stubDojoCreate();
    restoreDojoEmpty = stubDojoEmpty();
    restoreDojoConnect = stubDojoConnect();
    restoreDojoClasses = stubDojoClasses();
    restoreDojoStyle = stubDojoStyle();

    game = createFakeGame();
  });

  afterEach(() => {
    restoreDojoCreate();
    restoreDojoEmpty();
    restoreDojoConnect();
    restoreDojoClasses();
    restoreDojoStyle();
  });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.ui.Toolbar");
  });

  test("constructor stores game reference and initializes icons array", () => {
    const toolbar = new classes.ui.Toolbar(game);

    expect(toolbar.game).toBe(game);
    expect(toolbar.icons).toBeInstanceOf(Array);
    expect(toolbar.icons.length).toBe(3); // MOTD, Happiness, Energy
  });

  test("addIcon adds icon to icons array", () => {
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

  test("update calls update on all icons when forceUpdate is true", () => {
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

  test("update only calls update on icons that needUpdate when forceUpdate is false", () => {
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

  test("update updates sorrow tooltip with value", () => {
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

  test("update adds max class to sorrow tooltip when at max", () => {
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

  test("update clears sorrow tooltip when value is 0", () => {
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

function createFakeGame() {
  return {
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
    server: {
      showMotd: false,
      motdTitle: "",
      motdContent: "",
      motdFreshMessage: false,
    },
    village: {
      getKittens: jest.fn(() => 10),
      happiness: 0.5,
      getUnhappiness: jest.fn(() => 0),
      maxKittens: 25,
      getEnvironmentEffect: jest.fn(() => 0),
    },
    calendar: {
      festivalDays: 0,
      season: 0,
    },
    science: {
      get: jest.fn(() => ({ researched: true })),
    },
    getEffect: jest.fn(() => 0),
    getDisplayValueExt: jest.fn((val) => String(val)),
  };
}
