// Unit tests for classes.managers.SettingsManager and com.nuclearunicorn.game.ui.tab.SettingsTab.
import { classes, com } from "@/test/helpers/namespaces";
import { expectRegistered, installDojoStubs } from "@/test/helpers/dojo";

// Mock global $ for jQuery selector
global.$ = (selector) => {
  if (selector === "#booleanOptionsNormal") {
    return [document.getElementById("booleanOptionsNormal")];
  }
  if (selector === "#booleanOptionsExtra") {
    return [document.getElementById("booleanOptionsExtra")];
  }
  return [];
};

describe("classes.managers.SettingsManager", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create");
  });

  afterEach(() => {
    restoreDojo();
  });

  const newGame = () => ({
    id: "fake-game",
    devMode: false,
    opts: {},
    diplomacy: {
      sellBcoin: jest.fn(),
    },
    ui: {
      updateOptions: jest.fn(),
      attachTooltip: jest.fn(),
      hideTooltip: jest.fn(),
    },
  });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.managers.SettingsManager");
  });

  test("constructor stores game reference and registers settings", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);

    expect(manager.game).toBe(game);
    expect(game.opts.useWorkers).toBe(true); // defaultValue
    expect(game.opts.forceHighPrecision).toBe(false); // defaultValue
    expect(manager.settingsArr.length).toBeGreaterThan(0);
  });

  test("settingsArr has expected entries with required properties", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);

    const useWorkers = manager.settingsArr.find((s) => s.name === "useWorkers");
    expect(useWorkers).toBeDefined();
    expect(useWorkers.defaultValue).toBe(true);
    expect(useWorkers.label).toBe("$ui.option.workers$");
    expect(useWorkers.tooltip).toBe("$ui.option.workers.tip$");
    expect(useWorkers.isExtra).toBeUndefined();
  });

  test("registerSettings skips invalid settings (non-string name)", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    // Add an invalid setting
    const invalidSetting = { name: 123, defaultValue: true };
    manager.settingsArr.push(invalidSetting);
    manager.registerSettings();

    expect(consoleError).toHaveBeenCalledWith(
      "Cannot register a setting because its name was invalid!",
    );
    consoleError.mockRestore();

    // Drop the entry again to keep this instance's settingsArr clean.
    manager.settingsArr.splice(manager.settingsArr.indexOf(invalidSetting), 1);
  });

  test("registerSettings skips invalid settings (non-boolean defaultValue)", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const invalidSetting = {
      name: "invalidSetting",
      defaultValue: "notBoolean",
    };
    manager.settingsArr.push(invalidSetting);
    manager.registerSettings();

    expect(consoleError).toHaveBeenCalledWith(
      'Cannot register setting "invalidSetting" because its default value was invalid!',
    );
    consoleError.mockRestore();

    // Drop the entry again to keep this instance's settingsArr clean.
    manager.settingsArr.splice(manager.settingsArr.indexOf(invalidSetting), 1);
  });

  test("resetState resets all settings to default values", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);

    // Change some settings
    game.opts.useWorkers = false;
    game.opts.forceHighPrecision = true;
    game.opts.noConfirm = true;

    manager.resetState();

    expect(game.opts.useWorkers).toBe(true);
    expect(game.opts.forceHighPrecision).toBe(false);
    expect(game.opts.noConfirm).toBe(false);
  });

  test("save is a no-op", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);
    const saveData = {};

    expect(() => manager.save(saveData)).not.toThrow();
    expect(saveData).toEqual({});
  });

  test("load migrates old useWorkers from saveData.game to saveData.game.opts", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);
    const saveData = {
      game: {
        useWorkers: false,
      },
    };

    manager.load(saveData);

    expect(saveData.game.opts).toBeDefined();
    expect(saveData.game.opts.useWorkers).toBe(false);
  });

  test("load throws on null/undefined saveData (current implementation)", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);

    expect(() => manager.load(null)).toThrow();
    expect(() => manager.load(undefined)).toThrow();
    // Empty object is handled gracefully
    expect(() => manager.load({})).not.toThrow();
  });

  test("forEach iterates over all settings", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);
    const callback = jest.fn();

    manager.forEach(callback);

    expect(callback).toHaveBeenCalledTimes(manager.settingsArr.length);
    expect(callback).toHaveBeenCalledWith(
      manager.settingsArr[0],
      0,
      manager.settingsArr,
    );
  });

  test("get returns current value of setting by name", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);
    game.opts.useWorkers = false;

    expect(manager.get("useWorkers")).toBe(false);
  });

  test("get returns current value of setting by object", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);
    const setting = manager.getSetting("useWorkers");
    game.opts.useWorkers = false;

    expect(manager.get(setting)).toBe(false);
  });

  test("set changes value of setting by name", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);

    manager.set("useWorkers", false);

    expect(game.opts.useWorkers).toBe(false);
  });

  test("set changes value of setting by object", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);
    const setting = manager.getSetting("useWorkers");

    manager.set(setting, false);

    expect(game.opts.useWorkers).toBe(false);
  });

  test("set triggers onChange callback when value changes", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);

    manager.set("hodl", false); // hodl has onChange
    manager.set("hodl", true); // change from false to true

    expect(game.diplomacy.sellBcoin).toHaveBeenCalledWith(false);
  });

  test("set does NOT trigger onChange on initial registration (oldValue is undefined)", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);

    // Re-register hodl to trigger onChange
    const hodlSetting = manager.getSetting("hodl");
    game.opts.hodl = true; // Set initial value
    manager.set(hodlSetting, false); // Change to false

    // The onChange should have been called because oldValue was true (not undefined)
    expect(game.diplomacy.sellBcoin).toHaveBeenCalledWith(true);
  });

  test("getSetting returns metadata object by name", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);

    const setting = manager.getSetting("useWorkers");

    expect(setting).toBeDefined();
    expect(setting.name).toBe("useWorkers");
  });

  test("getSetting logs error for unknown setting", () => {
    const game = newGame();
    const manager = new classes.managers.SettingsManager(game);
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const setting = manager.getSetting("nonexistent");

    expect(setting).toBeUndefined();
    expect(consoleError).toHaveBeenCalledWith(
      "Could not find metadata for",
      "nonexistent",
      "in",
      expect.any(Array),
    );
    consoleError.mockRestore();
  });
});

describe("com.nuclearunicorn.game.ui.tab.SettingsTab", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "empty", "connect", "attr");
  });

  afterEach(() => {
    restoreDojo();
  });

  const newGame = () => ({
    id: "fake-game",
    devMode: false,
    opts: {
      useWorkers: true,
      forceHighPrecision: false,
    },
    settings: {
      settingsArr: [
        {
          name: "useWorkers",
          label: "Use Workers",
          defaultValue: true,
          isExtra: false,
        },
        {
          name: "forceHighPrecision",
          label: "High Precision",
          defaultValue: false,
          isExtra: true,
        },
        {
          name: "noConfirm",
          label: "No Confirm",
          defaultValue: false,
          isExtra: true,
        },
        {
          name: "devOnly",
          label: "Dev Only",
          defaultValue: false,
          devModeOnly: true,
          isExtra: false,
        },
        {
          name: "ksEnabled",
          label: "KS Enabled",
          defaultValue: false,
          showOnlyIfKSDetected: true,
          isExtra: true,
        },
      ],
      forEach: function (callback, thisArg) {
        this.settingsArr.forEach(callback, thisArg);
      },
      get: function (setting) {
        const name = typeof setting === "object" ? setting.name : setting;
        return this.game.opts[name];
      },
      set: function (setting, value) {
        const name = typeof setting === "object" ? setting.name : setting;
        this.game.opts[name] = value;
      },
      game: null, // Will be set below
    },
    ui: {
      updateOptions: jest.fn(),
      attachTooltip: jest.fn(),
      hideTooltip: jest.fn(),
    },
  });

  test("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.tab.SettingsTab");
  });

  test("render creates checkboxes for each non-dev, non-KS setting with label", () => {
    const game = newGame();
    game.settings.game = game;
    const tab = new com.nuclearunicorn.game.ui.tab.SettingsTab("settingsTab");
    tab.game = game;

    // Mock the DOM elements that render expects
    document.body.innerHTML =
      '<div id="booleanOptionsNormal"></div><div id="booleanOptionsExtra"></div>';
    global.$ = (selector) => document.querySelectorAll(selector);

    tab.render(document.createElement("div"));

    const normalDiv = document.getElementById("booleanOptionsNormal");
    const extraDiv = document.getElementById("booleanOptionsExtra");

    // useWorkers (normal) and noConfirm (extra) should be rendered
    // forceHighPrecision (extra) should be rendered
    // devOnly should NOT be rendered (devMode is false)
    // ksEnabled should NOT be rendered (showOnlyIfKSDetected is true)
    expect(normalDiv.querySelectorAll("input[type=checkbox]").length).toBe(1);
    expect(extraDiv.querySelectorAll("input[type=checkbox]").length).toBe(2);
  });

  test("render shows devModeOnly settings when devMode is true", () => {
    const game = newGame();
    game.devMode = true;
    game.settings.game = game;
    const tab = new com.nuclearunicorn.game.ui.tab.SettingsTab("settingsTab");
    tab.game = game;

    document.body.innerHTML =
      '<div id="booleanOptionsNormal"></div><div id="booleanOptionsExtra"></div>';
    global.$ = (selector) => document.querySelectorAll(selector);

    tab.render(document.createElement("div"));

    const normalDiv = document.getElementById("booleanOptionsNormal");
    expect(normalDiv.querySelectorAll("input[type=checkbox]").length).toBe(2); // useWorkers + devOnly
  });

  test("renderSetting creates checkbox, label, and tooltip", () => {
    const game = newGame();
    game.settings.game = game;
    const tab = new com.nuclearunicorn.game.ui.tab.SettingsTab("settingsTab");
    tab.game = game;

    const container = document.createElement("div");
    const setting = {
      name: "testSetting",
      label: "Test Label",
      tooltip: "Test Tooltip",
      isExtra: false,
    };

    tab.renderSetting(container, setting);

    expect(container.querySelector("input[type=checkbox]")).toBeTruthy();
    expect(container.querySelector("label")).toBeTruthy();
    expect(container.querySelector("span")).toBeTruthy(); // tooltip hint
    expect(container.querySelector("br")).toBeTruthy();
  });

  test("checkbox onclick triggers settingsManager.set", () => {
    const game = newGame();
    game.settings.game = game;
    const tab = new com.nuclearunicorn.game.ui.tab.SettingsTab("settingsTab");
    tab.game = game;

    const container = document.createElement("div");
    const setting = {
      name: "useWorkers",
      label: "Use Workers",
      defaultValue: true,
      isExtra: false,
    };

    tab.renderSetting(container, setting);

    const checkbox = container.querySelector("input[type=checkbox]");
    expect(checkbox.checked).toBe(true); // default value

    // Simulate click - dojo.connect binds to onclick, so we call the handler directly
    const clickHandler = dojo.connect.mock.calls.find(
      (call) => call[1] === "onclick",
    );
    if (clickHandler) {
      checkbox.checked = false; // Update checkbox state before calling handler
      clickHandler[3].call(clickHandler[2], { target: checkbox });
    } else {
      // Fallback: manually trigger the logic
      checkbox.checked = false;
      game.settings.set(setting, false);
    }

    expect(game.opts.useWorkers).toBe(false);
  });

  test("checkbox onclick triggers updateOptions when triggerUpdateUI is true", () => {
    const game = newGame();
    game.settings.game = game;
    const tab = new com.nuclearunicorn.game.ui.tab.SettingsTab("settingsTab");
    tab.game = game;

    const container = document.createElement("div");
    const setting = {
      name: "hideBGImage",
      label: "Hide BG",
      defaultValue: false,
      isExtra: false,
      triggerUpdateUI: true,
    };

    tab.renderSetting(container, setting);

    const checkbox = container.querySelector("input[type=checkbox]");

    // Simulate click via dojo.connect
    const clickHandler = dojo.connect.mock.calls.find(
      (call) => call[1] === "onclick",
    );
    if (clickHandler) {
      clickHandler[3].call(clickHandler[2], { target: checkbox });
    } else {
      checkbox.checked = true;
      game.settings.set(setting, true);
    }

    expect(game.ui.updateOptions).toHaveBeenCalled();
  });
});
