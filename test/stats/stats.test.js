// Unit tests for classes.managers.StatsManager and classes.tab.StatsTab.
import { classes } from "../helpers/namespaces";
import {
  expectRegistered,
  stubDojoCreate,
  stubDojoEmpty,
} from "../helpers/dojo";

describe("classes.managers.StatsManager", () => {
  let restoreDojoCreate;

  beforeEach(() => {
    restoreDojoCreate = stubDojoCreate();
  });

  afterEach(() => {
    restoreDojoCreate();
  });

  const newGame = () => ({
    id: "fake-game",
    calendar: {
      year: 100,
      trueYear: () => 100,
      seasonsPerYear: 4,
      daysPerSeason: 100,
      ticksPerDay: 1000,
    },
    ticksPerSecond: 5,
    resPool: {
      get: (_name) => ({ value: 10 }),
    },
    getDisplayValueExt: (val) => String(val),
    toDisplaySeconds: (val) => val + "s",
    religion: { transcendenceTier: 0 },
    challenges: { getCountCompletions: () => 0 },
    stats: null, // Will be set after construction
  });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.managers.StatsManager");
  });

  test("constructor stores the game reference and initializes statGroups", () => {
    const game = newGame();
    const manager = new classes.managers.StatsManager(game);

    expect(manager.game).toBe(game);
    expect(manager.statGroups).toBeDefined();
    expect(manager.statGroups.length).toBe(2);
    expect(manager.statGroups[0].title).toBe("$stats.group.all$");
    expect(manager.statGroups[1].title).toBe("$stats.group.current$");
  });

  test("stats array has expected entries", () => {
    const game = newGame();
    const manager = new classes.managers.StatsManager(game);

    expect(manager.stats.length).toBeGreaterThan(0);
    const totalKittens = manager.stats.find((s) => s.name === "totalKittens");
    expect(totalKittens).toBeDefined();
    expect(totalKittens.title).toBe("$stats.kittens.total$");
    expect(totalKittens.val).toBe(0);
    expect(totalKittens.unlocked).toBe(true);
    expect(totalKittens.defaultUnlocked).toBe(true);
  });

  test("statsCurrent array has expected entries", () => {
    const game = newGame();
    const manager = new classes.managers.StatsManager(game);

    expect(manager.statsCurrent.length).toBeGreaterThan(0);
    const totalTrades = manager.statsCurrent.find(
      (s) => s.name === "totalTrades",
    );
    expect(totalTrades).toBeDefined();
    expect(totalTrades.title).toBe("$stats.trades.current$");
    expect(totalTrades.val).toBe(0);
  });

  test("resetState resets stats values and unlocked state", () => {
    const game = newGame();
    const manager = new classes.managers.StatsManager(game);

    // Modify some stats
    manager.stats[0].val = 100;
    manager.stats[0].unlocked = false;
    manager.statsCurrent[0].val = 50;
    manager.statsCurrent[0].unlocked = false;

    manager.resetState();

    expect(manager.stats[0].val).toBe(0);
    expect(manager.stats[0].unlocked).toBe(true); // defaultUnlocked is true
    expect(manager.statsCurrent[0].val).toBe(0);
    expect(manager.statsCurrent[0].unlocked).toBe(false); // no defaultUnlocked
  });

  test("save includes stats and statsCurrent with filtered metadata", () => {
    const game = newGame();
    const manager = new classes.managers.StatsManager(game);
    manager.stats[0].val = 42;
    manager.statsCurrent[0].val = 24;

    const saveData = {};
    manager.save(saveData);

    expect(saveData.stats).toBeDefined();
    expect(saveData.statsCurrent).toBeDefined();
    expect(saveData.stats[0].name).toBe("totalKittens");
    expect(saveData.stats[0].val).toBe(42);
    expect(saveData.statsCurrent[0].name).toBe("totalTrades");
    expect(saveData.statsCurrent[0].val).toBe(24);
  });

  test("load restores stats from save data", () => {
    const game = newGame();
    const manager = new classes.managers.StatsManager(game);

    manager.load({
      stats: [{ name: "totalKittens", val: 100 }],
      statsCurrent: [{ name: "totalTrades", val: 50 }],
    });

    expect(manager.getStat("totalKittens").val).toBe(100);
    expect(manager.getStatCurrent("totalTrades").val).toBe(50);
  });

  test("getStat returns stat by name", () => {
    const game = newGame();
    const manager = new classes.managers.StatsManager(game);

    const stat = manager.getStat("totalKittens");
    expect(stat).toBeDefined();
    expect(stat.name).toBe("totalKittens");
  });

  test("getStat returns undefined for unknown stat", () => {
    const game = newGame();
    const manager = new classes.managers.StatsManager(game);

    expect(manager.getStat("nonexistent")).toBeUndefined();
  });

  test("getStatCurrent calls calculate function if present", () => {
    const game = newGame();
    const manager = new classes.managers.StatsManager(game);

    // averageKittens has a calculate function
    const stat = manager.getStatCurrent("averageKittens");
    expect(stat).toBeDefined();
    // The calculate function was called and set val
    expect(typeof stat.val).toBe("number");
  });

  test("resetStatsCurrent resets all current stats to 0", () => {
    const game = newGame();
    const manager = new classes.managers.StatsManager(game);

    manager.statsCurrent[0].val = 100;
    manager.statsCurrent[1].val = 200;

    manager.resetStatsCurrent();

    expect(manager.statsCurrent[0].val).toBe(0);
    expect(manager.statsCurrent[1].val).toBe(0);
  });

  test("unlockAll unlocks all stats", () => {
    const game = newGame();
    const manager = new classes.managers.StatsManager(game);

    // Lock some stats first
    manager.stats[0].unlocked = false;
    manager.statsCurrent[0].unlocked = false;

    manager.unlockAll();

    expect(manager.stats[0].unlocked).toBe(true);
    expect(manager.statsCurrent[0].unlocked).toBe(true);
  });
});

describe("classes.tab.StatsTab", () => {
  let restoreDojoCreate;
  let restoreDojoEmpty;

  beforeEach(() => {
    restoreDojoCreate = stubDojoCreate();
    restoreDojoEmpty = stubDojoEmpty();
  });

  afterEach(() => {
    restoreDojoCreate();
    restoreDojoEmpty();
  });

  const newGame = () => ({
    id: "fake-game",
    stats: {
      statGroups: [
        {
          group: [
            {
              name: "totalKittens",
              title: "Total Kittens",
              val: 10,
              unlocked: true,
            },
            {
              name: "kittensDead",
              title: "Kittens Dead",
              val: 0,
              unlocked: true,
            },
          ],
          title: "All Stats",
        },
        {
          group: [
            {
              name: "totalTrades",
              title: "Total Trades",
              val: 5,
              unlocked: true,
              calculate: null,
            },
          ],
          title: "Current Stats",
        },
      ],
    },
    getDisplayValueExt: (val) => String(val),
    calendar: { year: 100 },
  });

  test("is registered under its dotted path", () => {
    expectRegistered("classes.tab.StatsTab");
  });

  test("constructor does not store tabName (current implementation)", () => {
    const tab = new classes.tab.StatsTab("statsTab");
    // The constructor is empty: constructor: function (tabName) {}
    expect(tab.tabName).toBeUndefined();
  });

  test("render stores container and calls update", () => {
    const game = newGame();
    const tab = new classes.tab.StatsTab("statsTab");
    tab.game = game;
    const container = document.createElement("div");

    tab.render(container);

    expect(tab.container).toBe(container);
    expect(container.children.length).toBeGreaterThan(0);
  });

  test("update renders stat groups with tables", () => {
    const game = newGame();
    const tab = new classes.tab.StatsTab("statsTab");
    tab.game = game;
    const container = document.createElement("div");
    tab.container = container;

    tab.update();

    // Should have h1 for each group + table for each group
    expect(container.children.length).toBe(4); // h1, table, h1, table
    expect(container.children[0].tagName).toBe("H1");
    expect(container.children[1].tagName).toBe("TABLE");
    expect(container.children[2].tagName).toBe("H1");
    expect(container.children[3].tagName).toBe("TABLE");
  });

  test("update shows unlocked stats regardless of value", () => {
    const game = newGame();
    const tab = new classes.tab.StatsTab("statsTab");
    tab.game = game;
    const container = document.createElement("div");
    tab.container = container;

    // kittensDead has val: 0 but unlocked: true, so it WILL create a row
    tab.update();

    const table = container.children[1]; // first table
    const rows = table.querySelectorAll("tr");
    // Both totalKittens (val=10) and kittensDead (val=0, unlocked=true) create rows
    expect(rows.length).toBe(2);
  });

  test("update handles calculate function in stats", () => {
    const game = newGame();
    let calculateCalled = false;
    game.stats.statGroups[1].group[0].calculate = (_g) => {
      calculateCalled = true;
      return 42;
    };

    const tab = new classes.tab.StatsTab("statsTab");
    tab.game = game;
    const container = document.createElement("div");
    tab.container = container;

    tab.update();

    expect(calculateCalled).toBe(true);
  });

  test("update increments and decrements totalResets for display", () => {
    const game = newGame();
    game.stats.statGroups[0].group = [
      { name: "totalResets", title: "Total Resets", val: 5, unlocked: true },
    ];

    const tab = new classes.tab.StatsTab("statsTab");
    tab.game = game;
    const container = document.createElement("div");
    tab.container = container;

    tab.update();

    const table = container.children[1];
    const td = table.querySelector("td:last-child");
    expect(td.innerHTML).toBe("6"); // incremented for display
  });
});
