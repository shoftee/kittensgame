// Unit tests for classes.managers.VoidManager and classes.ui.WRorshach —
// the faction-dashboard widget on the space tab. The widget constructor is
// deliberately empty (the game reference arrives via setGame from the tab
// wiring), render builds the dashboard span, update blanks it.
import { classes } from "../helpers/namespaces";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

describe("classes.managers.VoidManager", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create");
  });

  afterEach(() => {
    restoreDojo();
  });

  const newGame = () => ({
    id: "fake-game",
    calendar: { day: 0 },
  });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.managers.VoidManager");
  });

  test("constructor stores the game reference", () => {
    const game = newGame();
    const manager = new classes.managers.VoidManager(game);

    expect(manager.game).toBe(game);
    expect(manager.faction).toBeNull();
  });

  test("voidUpgrades metadata is registered", () => {
    const game = newGame();
    const manager = new classes.managers.VoidManager(game);

    const vu = manager.getVU("spaceCathedral");
    expect(vu).toBeDefined();
    expect(vu.name).toBe("spaceCathedral");
    expect(vu.label).toBe("$void.spaceCathedral.label$");
    expect(vu.description).toBe("$void.spaceCathedral.desc$");
    expect(vu.prices).toEqual([{ name: "relic", val: 1 }]);
    expect(vu.researched).toBe(false);
  });

  test("save includes void upgrades and faction", () => {
    const game = newGame();
    const manager = new classes.managers.VoidManager(game);
    manager.faction = "testFaction";

    const saveData = {};
    manager.save(saveData);

    expect(saveData.void).toBeDefined();
    expect(saveData.void.faction).toBe("testFaction");
    expect(saveData.void.vu).toBeDefined();
    expect(Array.isArray(saveData.void.vu)).toBe(true);
  });

  test("load restores faction from save data", () => {
    const game = newGame();
    const manager = new classes.managers.VoidManager(game);

    manager.load({ void: { faction: "loadedFaction" } });

    expect(manager.faction).toBe("loadedFaction");
  });

  test("load throws on null/undefined saveData (current implementation)", () => {
    const game = newGame();
    const manager = new classes.managers.VoidManager(game);
    manager.faction = "original";

    // Current implementation doesn't guard against null/undefined saveData
    expect(() => manager.load(null)).toThrow();
    expect(() => manager.load(undefined)).toThrow();
    // Empty object is handled gracefully
    manager.load({});
    expect(manager.faction).toBe("original");
  });

  test("update and resetState are safe no-ops", () => {
    const game = newGame();
    const manager = new classes.managers.VoidManager(game);

    expect(() => manager.update()).not.toThrow();
    expect(() => manager.resetState()).not.toThrow();
  });

  test("getVU returns undefined for unknown upgrade", () => {
    const game = newGame();
    const manager = new classes.managers.VoidManager(game);
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    expect(manager.getVU("nonexistent")).toBeUndefined();
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});

describe("classes.ui.WRorshach", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create");
  });

  afterEach(() => {
    restoreDojo();
  });

  const newGame = () => ({
    id: "fake-game",
    void: { faction: "testFaction" },
    telemetry: { guid: "test-guid" },
  });

  const newWidget = () => {
    const widget = new classes.ui.WRorshach();
    widget.setGame(newGame());
    return widget;
  };

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.WRorshach");
  });

  it("starts with an empty children list from IChildrenAware", () => {
    const widget = newWidget();

    expect(widget.children).toEqual([]);
  });

  it("constructor does not touch the game reference", () => {
    const widget = new classes.ui.WRorshach();

    expect(widget.game).toBeNull();
  });

  it("setGame stores the game reference", () => {
    const game = newGame();
    const widget = new classes.ui.WRorshach();

    widget.setGame(game);

    expect(widget.game).toBe(game);
  });

  it("render creates DOM elements and stores factionDashboard", () => {
    const widget = newWidget();
    const container = document.createElement("div");

    widget.render(container);

    expect(container.children.length).toBe(1);
    const div = container.children[0];
    expect(div.tagName).toBe("DIV");
    expect(div.children.length).toBe(1);
    const span = div.children[0];
    expect(span.tagName).toBe("SPAN");
    expect(widget.factionDashboard).toBe(span);
  });

  it("update blanks the faction dashboard", () => {
    const widget = newWidget();
    const container = document.createElement("div");

    widget.render(container);
    widget.factionDashboard.innerHTML = "stale content";
    widget.update();

    expect(widget.factionDashboard.innerHTML).toBe("");
  });

  it("addChild pushes to the children list", () => {
    const widget = newWidget();
    const child = { render: jest.fn(), update: jest.fn() };

    widget.addChild(child);

    expect(widget.children).toEqual([child]);
  });

  it("addChild throws on a null child", () => {
    const widget = newWidget();

    expect(() => widget.addChild(null)).toThrow("Child can't be null");
  });

  it("render does not propagate to children (the mixin's render is fully overridden)", () => {
    const widget = newWidget();
    const child = { render: jest.fn(), update: jest.fn() };
    widget.addChild(child);
    const container = document.createElement("div");

    widget.render(container);

    expect(child.render).not.toHaveBeenCalled();
  });
});
