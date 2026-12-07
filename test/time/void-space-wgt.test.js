// Unit tests for classes.ui.WVoidSpace — the void-space widget in the time
// tab's void-space panel. The constructor builds the Fix Cryochamber button
// plus one stackable button per registered void-space upgrade sharing a
// single VoidSpaceBtnController; render emits the padded button container;
// update is the mixin's child loop.
import { classes, com } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

global.UIUtils = { attachTooltip: jest.fn(), hideTooltip: jest.fn() };

const newVSUs = () => [
  {
    name: "cryochambers",
    label: "$time.vsu.cryochambers.label$",
    description: "$time.vsu.cryochambers.desc$",
    prices: [
      { name: "karma", val: 1 },
      { name: "timeCrystal", val: 2 },
      { name: "void", val: 100 },
    ],
    unlocked: true,
    researched: false,
    val: 0,
    on: 0,
  },
  {
    name: "usedCryochambers",
    label: "$time.vsu.usedCryochambers.label$",
    description: "$time.vsu.usedCryochambers.desc$",
    prices: [],
    fixPrices: [
      { name: "temporalFlux", val: 3000 },
      { name: "timeCrystal", val: 100 },
      { name: "void", val: 500 },
    ],
    unlocked: false,
    researched: false,
    val: 0,
    on: 0,
  },
];

const newWidgetHarness = () => {
  const vsus = newVSUs();
  const game = createFakeGame({
    challenges: {
      getChallenge: jest.fn(() => ({ researched: false })),
      isActive: jest.fn(() => false),
    },
    calendar: {
      darkFutureYears: jest.fn(() => 0),
      festivalDays: 0,
      season: 0,
      cycleEffectsBasics: jest.fn(),
    },
    workshop: {
      get: jest.fn((id) => ({ id, researched: false })),
      getCraft: jest.fn(),
      getCraftPrice: jest.fn(),
    },
    time: {
      voidspaceUpgrades: vsus,
      getVSU: jest.fn((name) => vsus.find((v) => v.name === name)),
    },
    prestige: {
      getBurnedParagonRatio: jest.fn(() => 0),
    },
  });
  const sut = new classes.ui.WVoidSpace(game);
  sut.setGame(game);
  return { sut, game, vsus };
};

describe("classes.ui.WVoidSpace", () => {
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
    expectRegistered("classes.ui.WVoidSpace");
  });

  it("constructor adds the fix button and one button per void-space upgrade", () => {
    const { sut, vsus } = newWidgetHarness();

    expect(sut.children.length).toBe(1 + vsus.length);
    expect(sut.children[0]).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonModern,
    );
    expect(sut.children[0].opts.name).toBe("$time.fixCryochambers.label$");
    for (let i = 0; i < vsus.length; i++) {
      const child = sut.children[1 + i];
      expect(child).toBeInstanceOf(
        com.nuclearunicorn.game.ui.BuildingStackableBtn,
      );
      expect(child.opts.id).toBe(vsus[i].name);
    }
  });

  it("constructor wires one shared VoidSpaceBtnController across the upgrade buttons", () => {
    const { sut } = newWidgetHarness();

    const controllers = sut.children.slice(1).map((c) => c.controller);
    expect(controllers[0]).toBeInstanceOf(
      classes.ui.time.VoidSpaceBtnController,
    );
    expect(new Set(controllers).size).toBe(1);
  });

  it("setGame stores the game reference (the tab wiring calls it after construction)", () => {
    const { sut } = newWidgetHarness();
    const otherGame = createFakeGame({ time: { voidspaceUpgrades: [] } });

    sut.setGame(otherGame);

    expect(sut.game).toBe(otherGame);
  });

  it("render emits the padded button container and children render into it", () => {
    const { sut } = newWidgetHarness();
    const container = document.createElement("div");

    sut.render(container);

    expect(container.children.length).toBe(1);
    const div = container.children[0];
    expect(div.children.length).toBe(1);
    expect(div.children[0].style.paddingTop).toBe("20px");
    sut.children.forEach((child) => {
      expect(child.domNode).toBeDefined();
      expect(child.domNode.parentElement).toBe(div.children[0]);
    });
  });

  it("update propagates to children", () => {
    const { sut } = newWidgetHarness();
    sut.render(document.createElement("div"));

    const updateSpy = jest.spyOn(sut.children[0], "update");
    sut.update();

    expect(updateSpy).toHaveBeenCalledTimes(1);
  });
});
