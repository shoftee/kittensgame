// Unit tests for classes.ui.WCryptotheology — the transcendence-upgrades
// widget. The constructor builds one BuildingStackableBtn per registered
// transcendence upgrade; render emits the info span and the button container;
// the children loop (inherited from the mixin base) renders and updates them.
import { classes, com } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

global.UIUtils = { attachTooltip: jest.fn(), hideTooltip: jest.fn() };

const newTUs = () => [
  {
    name: "blackObelisk",
    label: "$religion.tu.blackObelisk.label$",
    description: "$religion.tu.blackObelisk.desc$",
    prices: [{ name: "faith", val: 10 }],
    unlocked: true,
    researched: false,
    on: 0,
    val: 0,
  },
  {
    name: "goldenObelisk",
    label: "$religion.tu.goldenObelisk.label$",
    description: "$religion.tu.goldenObelisk.desc$",
    prices: [{ name: "faith", val: 25 }],
    unlocked: false,
    researched: false,
    on: 0,
    val: 0,
  },
];

const newWidgetHarness = () => {
  const tus = newTUs();
  const game = createFakeGame({
    religion: {
      transcendenceUpgrades: tus,
      getTU: jest.fn((name) => tus.find((tu) => tu.name === name)),
    },
  });
  const widget = new classes.ui.WCryptotheology(game);
  return { widget, game, tus };
};

describe("classes.ui.WCryptotheology", () => {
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
    expectRegistered("classes.ui.WCryptotheology");
  });

  it("constructor adds one child button per transcendence upgrade", () => {
    const { widget, tus } = newWidgetHarness();

    expect(widget.children.length).toBe(tus.length);
    widget.children.forEach((child, i) => {
      expect(child).toBeInstanceOf(
        com.nuclearunicorn.game.ui.BuildingStackableBtn,
      );
      expect(child.opts.id).toBe(tus[i].name);
      expect(child.opts.name).toBe(tus[i].label);
      expect(child.opts.description).toBe(tus[i].description);
    });
  });

  it("constructor wires a TranscendenceBtnController shared across children", () => {
    const { widget } = newWidgetHarness();

    const controllers = widget.children.map((c) => c.controller);
    expect(controllers[0]).toBeInstanceOf(
      classes.ui.TranscendenceBtnController,
    );
    // A single controller instance is reused by every button.
    expect(new Set(controllers).size).toBe(1);
  });

  it("render emits the cryptotheology info span and button container", () => {
    const { widget } = newWidgetHarness();
    const container = document.createElement("div");

    widget.render(container);

    expect(container.children.length).toBe(1);
    const div = container.children[0];
    expect(div.children[0].id).toBe("cryptotheologyInfo");
    expect(div.children[0].innerHTML).toBe(
      "$religion.panel.cryptotheology.info$",
    );
    // Children render into the second div (the button container).
    expect(widget.children[0].domNode.parentElement).toBe(div.children[1]);
  });

  it("render propagates to children", () => {
    const { widget } = newWidgetHarness();
    const container = document.createElement("div");

    widget.render(container);

    widget.children.forEach((child) => {
      expect(child.domNode).toBeDefined();
    });
  });

  it("update propagates to children", () => {
    const { widget, game } = newWidgetHarness();
    widget.render(document.createElement("div"));

    const updateSpy = jest.spyOn(widget.children[0], "update");
    widget.update();

    expect(updateSpy).toHaveBeenCalledTimes(1);
    expect(game.render).not.toHaveBeenCalled();
  });
});
