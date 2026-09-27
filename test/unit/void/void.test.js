// Unit tests for classes.managers.VoidManager — the manager backing the
// faction dashboard's void upgrades.
import { classes } from "@/test/helpers/namespaces";
import { expectRegistered, installDojoStubs } from "@/test/helpers/dojo";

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
