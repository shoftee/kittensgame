// Unit tests for classes.ui.WChronoforge — the chronoforge widget on the time
// tab. The constructor builds the shatter and use-heat buttons plus one
// BuildingStackableBtn per registered chronoforge upgrade, all sharing a
// single ChronoforgeBtnController; render emits the padded button container;
// the children loop (inherited from the mixin base) renders and updates them.
import { classes, com } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

global.UIUtils = { attachTooltip: jest.fn(), hideTooltip: jest.fn() };

const newCFUs = () => [
  {
    name: "blastFurnace",
    label: "$time.cfu.blastFurnace.label$",
    description: "$time.cfu.blastFurnace.desc$",
    prices: [{ name: "timeCrystal", val: 5 }],
    unlocked: true,
    researched: false,
    val: 0,
    on: 0,
  },
  {
    name: "timeBoiler",
    label: "$time.cfu.timeBoiler.label$",
    description: "$time.cfu.timeBoiler.desc$",
    prices: [{ name: "timeCrystal", val: 10 }],
    unlocked: false,
    researched: false,
    val: 0,
    on: 0,
  },
];

const newWidgetHarness = () => {
  const cfus = newCFUs();
  const game = createFakeGame({
    workshop: {
      get: jest.fn((id) => ({ id, researched: false })),
      getCraft: jest.fn(),
      getCraftPrice: jest.fn(),
    },
    calendar: {
      darkFutureYears: jest.fn(() => 0),
      festivalDays: 0,
      season: 0,
      cycleEffectsBasics: jest.fn(),
    },
    challenges: {
      getChallenge: jest.fn(() => ({ researched: false })),
      isActive: jest.fn(() => false),
    },
    time: {
      chronoforgeUpgrades: cfus,
      getCFU: jest.fn((name) => cfus.find((cfu) => cfu.name === name)),
    },
  });
  const widget = new classes.ui.WChronoforge(game);
  return { widget, game, cfus };
};

describe("classes.ui.WChronoforge", () => {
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
    expectRegistered("classes.ui.WChronoforge");
  });

  it("constructor adds the shatter button, the use-heat button, and one button per chronoforge upgrade", () => {
    const { widget, cfus } = newWidgetHarness();

    expect(widget.children.length).toBe(2 + cfus.length);
    expect(widget.children[0]).toBeInstanceOf(classes.ui.time.ShatterTCBtn);
    expect(widget.children[1]).toBeInstanceOf(classes.ui.time.UseHeatBtn);
    for (let i = 0; i < cfus.length; i++) {
      const child = widget.children[2 + i];
      expect(child).toBeInstanceOf(
        com.nuclearunicorn.game.ui.BuildingStackableBtn,
      );
      expect(child.opts.id).toBe(cfus[i].name);
    }
  });

  it("the shatter and use-heat buttons carry their labels and prices", () => {
    const { widget } = newWidgetHarness();

    const shatter = widget.children[0];
    expect(shatter.opts.name).toBe("$time.shatter.tc$");
    expect(shatter.opts.description).toBe("$time.shatter.tc.desc$");
    expect(shatter.opts.prices).toEqual([{ name: "timeCrystal", val: 1 }]);

    const useHeat = widget.children[1];
    expect(useHeat.opts.name).toBe("$time.use.heat$");
    expect(useHeat.opts.prices).toBeUndefined();
  });

  it("constructor wires one shared ChronoforgeBtnController across the upgrade buttons", () => {
    const { widget } = newWidgetHarness();

    const controllers = widget.children
      .slice(2)
      .map((child) => child.controller);
    expect(controllers[0]).toBeInstanceOf(
      classes.ui.time.ChronoforgeBtnController,
    );
    expect(new Set(controllers).size).toBe(1);
  });

  it("setGame stores the game reference (the tab wiring calls it after construction)", () => {
    const game = createFakeGame({
      challenges: {
        getChallenge: jest.fn(() => ({ researched: false })),
        isActive: jest.fn(() => false),
      },
      workshop: {
        get: jest.fn((id) => ({ id, researched: false })),
        getCraft: jest.fn(),
        getCraftPrice: jest.fn(),
      },
      calendar: {
        darkFutureYears: jest.fn(() => 0),
        festivalDays: 0,
        season: 0,
        cycleEffectsBasics: jest.fn(),
      },
      time: { chronoforgeUpgrades: [] },
    });
    const widget = new classes.ui.WChronoforge(game);
    const otherGame = createFakeGame({ time: { chronoforgeUpgrades: [] } });

    widget.setGame(otherGame);

    expect(widget.game).toBe(otherGame);
  });

  it("render emits the padded button container and children render into it", () => {
    const { widget } = newWidgetHarness();
    const container = document.createElement("div");

    widget.render(container);

    expect(container.children.length).toBe(1);
    const div = container.children[0];
    // The button container is the single padded child of the widget div.
    expect(div.children.length).toBe(1);
    expect(div.children[0].style.paddingTop).toBe("20px");
    widget.children.forEach((child) => {
      expect(child.domNode).toBeDefined();
      expect(child.domNode.parentElement).toBe(div.children[0]);
    });
  });

  it("update propagates to children", () => {
    const { widget } = newWidgetHarness();
    widget.render(document.createElement("div"));

    const updateSpy = jest.spyOn(widget.children[0], "update");
    widget.update();

    expect(updateSpy).toHaveBeenCalledTimes(1);
  });
});
