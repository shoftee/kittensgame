// Unit tests for classes.ui.WPacts — the pacts widget on the religion tab.
// The constructor builds one BuildingStackableBtn per registered pact sharing
// a single PactsBtnController; render emits the three pact-text spans and the
// button container; update refreshes the spans on the updateInterval throttle.
import { classes, com } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

global.UIUtils = { attachTooltip: jest.fn(), hideTooltip: jest.fn() };

const newPacts = () => [
  {
    name: "pactOfCleansing",
    label: "$religion.pact.pactOfCleansing.label$",
    description: "$religion.pact.pactOfCleansing.desc$",
    prices: [{ name: "necrocorn", val: 5 }],
    effects: { globalStorageRatio: 0.01 },
    unlocked: true,
    researched: false,
    val: 0,
    on: 0,
  },
  {
    name: "pactOfDestruction",
    label: "$religion.pact.pactOfDestruction.label$",
    description: "$religion.pact.pactOfDestruction.desc$",
    prices: [{ name: "necrocorn", val: 10 }],
    effects: { productionRatio: 0.01 },
    unlocked: false,
    researched: false,
    val: 0,
    on: 0,
  },
];

const newWidgetHarness = () => {
  const pacts = newPacts();
  const game = createFakeGame({
    getEffect: jest.fn(() => 0),
    religion: {
      pactsManager: {
        pacts,
        getPactsTextSum: jest.fn(() => "sum-text"),
        getPactsTextDeficit: jest.fn(() => "deficit-text"),
        getPactsTextKarmaPunishment: jest.fn(() => "karma-text"),
      },
      getPact: jest.fn((name) => pacts.find((p) => p.name === name)),
    },
  });
  const sut = new classes.ui.WPacts(game);
  sut.setGame(game);
  return { sut, game, pacts };
};

describe("classes.ui.WPacts", () => {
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
    expectRegistered("classes.ui.WPacts");
  });

  it("constructor adds one child button per registered pact", () => {
    const { sut, pacts } = newWidgetHarness();

    expect(sut.children.length).toBe(pacts.length);
    sut.children.forEach((child, i) => {
      expect(child).toBeInstanceOf(
        com.nuclearunicorn.game.ui.BuildingStackableBtn,
      );
      expect(child.opts.id).toBe(pacts[i].name);
      expect(child.opts.name).toBe(pacts[i].label);
      expect(child.opts.description).toBe(pacts[i].description);
    });
  });

  it("constructor wires one shared PactsBtnController across children", () => {
    const { sut } = newWidgetHarness();

    const controllers = sut.children.map((c) => c.controller);
    expect(controllers[0]).toBeInstanceOf(
      com.nuclearunicorn.game.ui.PactsBtnController,
    );
    expect(new Set(controllers).size).toBe(1);
  });

  it("render emits the three pact-text spans from the pacts manager and resets the tick counter", () => {
    const { sut } = newWidgetHarness();
    const container = document.createElement("div");

    sut.render(container);

    const div = container.children[0];
    // The button container div is created between the first and second span:
    const spanSum = div.querySelector("#pactsTextSum");
    const spanDeficit = div.querySelector("#pactsTextDeficit");
    const spanKarma = div.querySelector("#pactsTextKarmaPunishment");
    expect(spanSum.innerHTML).toBe("sum-text");
    expect(spanDeficit.innerHTML).toBe("deficit-text");
    expect(spanKarma.innerHTML).toBe("karma-text");
    expect(sut.ticksSinceUpdate).toBe(0);
  });

  it("render puts the child buttons into the button container", () => {
    const { sut } = newWidgetHarness();
    const container = document.createElement("div");

    sut.render(container);

    const div = container.children[0];
    const btnsContainer = div.children[1];
    sut.children.forEach((child) => {
      expect(child.domNode).toBeDefined();
      expect(child.domNode.parentElement).toBe(btnsContainer);
    });
  });

  it("update does not refresh the spans before the update interval elapses", () => {
    const { sut, game } = newWidgetHarness();
    const manager = game.religion.pactsManager;
    sut.render(document.createElement("div"));

    sut.ticksSinceUpdate = 0;
    sut.update();

    expect(sut.ticksSinceUpdate).toBe(1);
    expect(manager.getPactsTextSum).toHaveBeenCalledTimes(1); // render only
  });

  it("update refreshes the spans and resets the counter once the interval elapses", () => {
    const { sut, game } = newWidgetHarness();
    const manager = game.religion.pactsManager;
    sut.render(document.createElement("div"));

    sut.ticksSinceUpdate = sut.updateInterval;
    sut.update();

    expect(sut.ticksSinceUpdate).toBe(0);
    // render + the throttled refresh:
    expect(manager.getPactsTextSum).toHaveBeenCalledTimes(2);
    expect(manager.getPactsTextDeficit).toHaveBeenCalledTimes(2);
    expect(manager.getPactsTextKarmaPunishment).toHaveBeenCalledTimes(2);
    expect(sut.spanPactsInfo.innerHTML).toBe("sum-text");
    expect(sut.spanDeficitInfo.innerHTML).toBe("deficit-text");
    expect(sut.spanDeficitKarma.innerHTML).toBe("karma-text");
  });
});
