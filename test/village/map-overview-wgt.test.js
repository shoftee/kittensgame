// Unit tests for classes.village.ui.WMapOverview — the map-overview widget in
// the village tab's map panel. The constructor adds one BiomeBtn per biome of
// the active map aggregation plus the Upgrade HQ button; render emits the HQ
// button, the map selector (once a map is unlocked), the explorer HUD, and
// the exploration readout; update refreshes the HUD and the exploration info.
import { classes, com } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

global.UIUtils = {
  // Invoke the tooltip builder immediately so its branches are covered here.
  attachTooltip: jest.fn((_game, _el, _x, _y, builder) => builder()),
  hideTooltip: jest.fn(),
};

const newBiomes = () => [
  {
    name: "village",
    title: "Village",
    desc: "Improves exploration rate of all biomes",
    unlocked: true,
  },
  {
    name: "forest",
    title: "Forest",
    desc: "Trees and wolves",
    unlocked: true,
  },
];

const newMapHarness = (overrides = {}, { mapsUnlocked = true } = {}) => {
  const biomes = newBiomes();
  const game = createFakeGame({
    workshop: {
      get: jest.fn((id) => ({ id, researched: false })),
      getCraft: jest.fn(),
      getCraftPrice: jest.fn(),
    },
    village: {
      map: {
        getBiomes: jest.fn(() => biomes),
        getMap: jest.fn((name) => ({
          name,
          title: name,
          description: `the ${name} map`,
          unlocked: true,
        })),
        activeMapId: "cath",
        maps: [
          { name: "cath", unlocked: mapsUnlocked },
          { name: "swamp", unlocked: false },
        ],
        squad: { hp: 50, prevHp: 50, atk: 2, def: 1, agi: 1, str: 1 },
        energy: 10,
        getMaxHP: jest.fn(() => 100),
        getMaxEnergy: jest.fn(() => 20),
        updateSquadStats: jest.fn(),
        setMap: jest.fn(),
      },
      getBiome: jest.fn(
        (name) =>
          biomes.find((b) => b.name === name) || {
            name,
            title: name,
            val: 0,
            on: 0,
          },
      ),
      leader: null,
      getCombatLevel: jest.fn(() => 0),
      getCombatExpProgress: jest.fn(() => ({ current: 0, total: 100 })),
      getStyledName: jest.fn((k) => k.name),
    },
    getDisplayValueExt: jest.fn((v) => `${v}`),
    toDisplaySeconds: jest.fn((s) => `${s}s`),
    getTicksPerSecondUI: jest.fn(() => 5),
    ironWill: false,
    ...overrides,
  });
  const sut = new classes.village.ui.WMapOverview(game);
  sut.setGame(game);
  return { sut, game, biomes };
};

describe("classes.village.ui.WMapOverview", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "style",
      "classes",
      "connect",
      "partial",
      "place",
    );
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.village.ui.WMapOverview");
  });

  it("constructor adds one BiomeBtn per biome of the active map", () => {
    const { sut, biomes } = newMapHarness();

    expect(sut.children.length).toBe(biomes.length);
    sut.children.forEach((child, i) => {
      expect(child).toBeInstanceOf(classes.ui.village.BiomeBtn);
      expect(child.opts.id).toBe(biomes[i].name);
      expect(child.opts.name).toBe(biomes[i].title);
    });
  });

  it("constructor builds the Upgrade HQ button", () => {
    const { sut } = newMapHarness();

    expect(sut.upgradeHQBtn).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonModern,
    );
    expect(sut.upgradeHQBtn.opts.name).toBe("$village.btn.upgradeHQ$");
  });

  it("the Upgrade HQ handler is a no-op placeholder (hqLevel increment commented out)", () => {
    const { sut, game } = newMapHarness();

    expect(() => sut.upgradeHQBtn.opts.handler()).not.toThrow();
    expect(game.village.map.setMap).not.toHaveBeenCalled();
  });

  it("cancelExploration clears the current biome", () => {
    const { sut, game } = newMapHarness();
    game.village.map.currentBiome = "forest";

    sut.cancelExploration();

    expect(game.village.map.currentBiome).toBeNull();
  });

  it("the map selector's onchange applies the selected map and re-renders", () => {
    const { sut, game } = newMapHarness();
    sut.render(document.createElement("div"));

    // The onchange handler is dojo.connect'ed with the map as context; the
    // stubDojoCreate select node is inert, so drive the connected handler
    // through dojo.connect's recorded wiring via a synthetic event dispatch.
    const select = sut.mapsDiv.querySelector("select");
    const event = new Event("change", { bubbles: true });
    Object.defineProperty(event, "target", { value: { value: "swamp" } });
    select.dispatchEvent(event);

    expect(game.village.map.setMap).toHaveBeenCalledWith("swamp");
    expect(game.render).toHaveBeenCalled();
  });

  it("setGame stores the game reference", () => {
    const { sut } = newMapHarness();
    const otherGame = createFakeGame({});

    sut.setGame(otherGame);

    expect(sut.game).toBe(otherGame);
  });

  it("render emits the HQ button, the map selector for unlocked maps, and the HUD sections", () => {
    const { sut } = newMapHarness();
    const container = document.createElement("div");

    sut.render(container);

    const div = container.children[0];
    // The HQ button renders into its own container (first section); the
    // children loop (the biome buttons) renders into a separate container
    // created last:
    const hqContainer = div.children[0];
    expect(sut.upgradeHQBtn.domNode.parentElement).toBe(hqContainer);
    const childContainer = div.lastElementChild;
    sut.children.forEach((child) => {
      expect(child.domNode).toBeDefined();
      expect(child.domNode.parentElement).toBe(childContainer);
    });

    // Maps section with a select:
    expect(sut.mapsDiv).toBeDefined();
    expect(sut.mapsDiv.querySelector("select")).not.toBeNull();

    // Biome section and explorer HUD:
    expect(sut.teamDiv.innerHTML).toBe("Explorers: Supplies []");
    expect(sut.explorerDiv).toBeDefined();
    expect(sut.leaderDiv).toBeDefined();
    expect(sut.explorationDiv).toBeDefined();
    expect(sut.cancelExplorationLink).toBeDefined();
  });

  it("render skips the map selector when no map is unlocked", () => {
    const { sut } = newMapHarness({}, { mapsUnlocked: false });
    const container = document.createElement("div");

    sut.render(container);

    expect(sut.mapsDiv).toBeUndefined();
  });

  it("update shows the no-leader line and clears the exploration readout when idle", () => {
    const { sut } = newMapHarness();
    sut.render(document.createElement("div"));

    sut.update();

    expect(sut.leaderDiv.innerHTML).toContain("$village.census.lbl.leader$");
    expect(sut.leaderDiv.innerHTML).toContain("$village.census.lbl.noLeader$");
    expect(sut.explorationDiv.innerHTML).toBe("");
  });

  it("update composes the leader line when a leader is present", () => {
    const leader = { name: "Whiskers", combatExp: 10 };
    const { sut, game } = newMapHarness();
    game.village.leader = leader;
    sut.render(document.createElement("div"));

    sut.update();

    const html = sut.leaderDiv.innerHTML;
    expect(html).toContain("$village.census.lbl.leader$");
    expect(html).toContain("Whiskers");
    expect(html).toContain("Lvl");
    expect(html).toContain("Exp:");
    expect(game.village.getCombatLevel).toHaveBeenCalledWith(10);
    expect(game.village.getCombatExpProgress).toHaveBeenCalledWith(10);
  });

  it("update composes the fauna HUD once a biome with fauna is being explored", () => {
    const biome = {
      name: "forest",
      title: "Forest",
      cp: 0,
      fauna: [
        {
          title: "Wolf",
          level: 3,
          hp: 20,
          prevHp: 25,
          atk: 4,
          def: 2,
          agi: 3,
          str: 5,
          spd: 6,
        },
      ],
    };
    const { sut, game } = newMapHarness();
    game.village.map.currentBiome = "forest";
    game.village.getBiome = jest.fn(() => biome);
    game.village.map.toLevel = jest.fn(() => 100);
    game.village.map.getCPPerTick = jest.fn(() => 2);
    game.village.map.getHitRate = jest.fn(() => 42);
    sut.render(document.createElement("div"));

    sut.update();

    const html = sut.explorerRightDiv.innerHTML;
    expect(html).toContain("Wolf");
    expect(html).toContain("lvl.3");
    // fauna.prevHp (25) != fauna.hp (20) => flash-red and prevHp synced:
    expect(html).toContain("flash-red");
    expect(biome.fauna[0].prevHp).toBe(20);
    expect(html).toContain("ATK: 4");
  });

  it("the explorer tooltip reports hit and dodge chance against the biome fauna", () => {
    const biome = {
      name: "forest",
      title: "Forest",
      fauna: [{ hp: 20, atk: 4, def: 2 }],
    };
    const { sut, game } = newMapHarness();
    game.village.getBiome = jest.fn(() => biome);
    game.village.map.getHitRate = jest.fn(() => 42);
    game.village.map.currentBiome = "forest";
    sut.render(document.createElement("div"));

    // attachTooltip is stubbed to invoke the builder immediately; this
    // widget attaches exactly one tooltip, the explorer one (use the last
    // call since the mock accumulates across tests):
    const builder =
      UIUtils.attachTooltip.mock.calls[
        UIUtils.attachTooltip.mock.calls.length - 1
      ][4];
    expect(builder()).toBe("Hit chance: 42%<br>Dodge chance: 58%");
  });

  it("the explorer tooltip falls back to the no-combat text without fauna", () => {
    const { sut, game } = newMapHarness();
    // currentBiome set but the biome resolves without fauna:
    game.village.map.currentBiome = "forest";
    game.village.getBiome = jest.fn((name) => ({
      name,
      title: name,
      val: 0,
      on: 0,
      fauna: [],
    }));
    sut.render(document.createElement("div"));

    const builder =
      UIUtils.attachTooltip.mock.calls[
        UIUtils.attachTooltip.mock.calls.length - 1
      ][4];
    expect(builder()).toBe("You are currently not in combat");
  });

  it("update shows the exploration progress when a biome is being explored", () => {
    const biome = {
      name: "forest",
      title: "Forest",
      cp: 40,
      fauna: [],
    };
    const { sut, game } = newMapHarness();
    game.village.map.currentBiome = "forest";
    game.village.getBiome = jest.fn(() => biome);
    game.village.map.toLevel = jest.fn(() => 100);
    game.village.map.getCPPerTick = jest.fn(() => 2);
    sut.render(document.createElement("div"));

    sut.update();

    // cpRemaining 60 at 2cp/tick and 5 tps UI = 6s ETA, at 40% progress:
    expect(sut.explorationDiv.innerHTML).toContain("Currently exploring:");
    expect(sut.explorationDiv.innerHTML).toContain("[Forest]");
    expect(sut.explorationDiv.innerHTML).toContain("40%");
    expect(sut.explorationDiv.innerHTML).toContain("ETA: 6s");
  });

  it("update flashes the squad HP readout when HP dropped", () => {
    const { sut } = newMapHarness();
    sut.render(document.createElement("div"));
    sut.game.village.map.squad.prevHp = 80;
    sut.game.village.map.squad.hp = 50;

    sut.update();

    expect(sut.explorerLeftDiv.innerHTML).toContain("flash-red");
    // prevHp is reset to the current HP after the flash:
    expect(sut.game.village.map.squad.prevHp).toBe(50);
  });
});
