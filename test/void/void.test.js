// Unit tests for classes.managers.VoidManager and classes.ui.RorshachWgt.
import { classes } from "../helpers/namespaces";
import { expectRegistered, stubDojoCreate } from "../helpers/dojo";

describe("classes.managers.VoidManager", () => {
  let restoreDojoCreate;

  beforeEach(() => {
    restoreDojoCreate = stubDojoCreate();
  });

  afterEach(() => {
    restoreDojoCreate();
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

    expect(manager.getVU("nonexistent")).toBeUndefined();
  });
});

describe("classes.ui.RorshachWgt", () => {
  let restoreDojoCreate;

  beforeEach(() => {
    restoreDojoCreate = stubDojoCreate();
  });

  afterEach(() => {
    restoreDojoCreate();
  });

  const newGame = () => ({
    id: "fake-game",
    void: { faction: "testFaction" },
    telemetry: { guid: "test-guid" },
  });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.ui.RorshachWgt");
  });

  test("constructor does NOT store game reference (current implementation)", () => {
    const game = newGame();
    const widget = new classes.ui.RorshachWgt(game);

    // The constructor is empty: constructor: function (game) {}
    // IGameAware mixin should provide game property, but it's not set in constructor
    expect(widget.game).toBeNull();
  });

  test("render creates DOM elements and stores factionDashboard", () => {
    const game = newGame();
    const widget = new classes.ui.RorshachWgt(game);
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

  test("update sets innerHTML on factionDashboard", () => {
    const game = newGame();
    const widget = new classes.ui.RorshachWgt(game);
    const container = document.createElement("div");

    widget.render(container);
    widget.update();

    expect(widget.factionDashboard.innerHTML).toBe("");
  });

  test("implements IChildrenAware and IGameAware mixins", () => {
    const game = newGame();
    const widget = new classes.ui.RorshachWgt(game);

    // Check that mixins are applied (they add certain methods/properties)
    expect(typeof widget.render).toBe("function");
    expect(typeof widget.update).toBe("function");
    // Note: IGameAware mixin would normally set this.game, but constructor doesn't call it
  });
});
