// Unit tests for classes.ui.WTimeControl — the time-control widget on the
// time tab. The constructor adds the accelerate button; render builds the
// flux span (with its tooltip) and the button container; update composes the
// temporal-flux readout and, once the chronoforge is researched, the heat
// readout (over-limit heat wrapped in a red span).
import { classes } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

global.UIUtils = {
  // The real attachTooltip defers the tooltip builder until hover; invoke it
  // immediately so the tooltip-content branches are covered here.
  attachTooltip: jest.fn((_game, _el, _x, _y, builder) => builder()),
  hideTooltip: jest.fn(),
};

const newWidgetHarness = (overrides = {}) => {
  const game = createFakeGame({
    resPool: {
      get: jest.fn((name) =>
        name === "temporalFlux"
          ? {
              name,
              value: overrides.fluxValue ?? 100,
              maxValue: 3000,
            }
          : { name, value: 0 },
      ),
      hasRes: jest.fn(() => true),
      isStorageLimited: jest.fn(() => false),
      payPrices: jest.fn(),
      addResEvent: jest.fn(),
    },
    ticksPerSecond: 5,
    toDisplaySeconds: jest.fn((s) => `${s}s`),
    getDisplayValueExt: jest.fn((v) => `${v}`),
    getEffect: jest.fn(() => 0),
    workshop: {
      get: jest.fn((id) => ({ id, researched: false })),
      getCraft: jest.fn(),
      getCraftPrice: jest.fn(),
    },
    time: { heat: 0 },
    ...overrides,
  });
  const sut = new classes.ui.WTimeControl(game);
  sut.setGame(game);
  return { sut, game };
};

describe("classes.ui.WTimeControl", () => {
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
    expectRegistered("classes.ui.WTimeControl");
  });

  it("constructor adds the accelerate button as its only child", () => {
    const { sut } = newWidgetHarness();

    expect(sut.children.length).toBe(1);
    expect(sut.children[0]).toBeInstanceOf(classes.ui.time.AccelerateTimeBtn);
  });

  it("render builds the flux span with a tooltip and children render into the button container", () => {
    const { sut } = newWidgetHarness();
    const container = document.createElement("div");

    sut.render(container);

    const div = container.children[0];
    expect(sut.timeSpan.tagName).toBe("SPAN");
    expect(sut.timeSpan.parentElement).toBe(div);
    expect(UIUtils.attachTooltip).toHaveBeenCalled();

    const btnsContainer = div.children[1];
    expect(btnsContainer.style.paddingTop).toBe("20px");
    sut.children.forEach((child) => {
      expect(child.domNode).toBeDefined();
      expect(child.domNode.parentElement).toBe(btnsContainer);
    });
  });

  it("update composes the flux readout with remaining seconds", () => {
    const { sut } = newWidgetHarness();
    sut.render(document.createElement("div"));

    sut.update();

    // value 100 / max 3000 at 5 tps: 20s remaining, 600s for the max.
    expect(sut.timeSpan.innerHTML).toBe("$time.flux$: 100 / 3000 (20s / 600s)");
  });

  it("update shows a sub-second remainder in whole seconds", () => {
    const { sut } = newWidgetHarness({ fluxValue: 4 });
    sut.render(document.createElement("div"));

    sut.update();

    // 4/5 tick remaining < 1s renders as "0" + the seconds unit:
    expect(sut.timeSpan.innerHTML).toBe(
      "$time.flux$: 4 / 3000 (0$unit.s$ / 600s)",
    );
  });

  it("update omits the heat readout when the chronoforge is unresearched", () => {
    const { sut } = newWidgetHarness();
    sut.render(document.createElement("div"));

    sut.update();

    expect(sut.timeSpan.innerHTML).not.toContain("$time.heat$");
  });

  it("update appends the heat readout once the chronoforge is researched", () => {
    const gameOverrides = {
      workshop: {
        get: jest.fn((id) => ({ id, researched: id === "chronoforge" })),
        getCraft: jest.fn(),
        getCraftPrice: jest.fn(),
      },
      // heatMax 100, heatPerTick 2 => 10 heat/sec at 5 tps:
      getEffect: jest.fn((name) =>
        name === "heatMax" ? 100 : name === "heatPerTick" ? 2 : 0,
      ),
      time: { heat: 42 },
    };
    const { sut } = newWidgetHarness(gameOverrides);
    sut.render(document.createElement("div"));

    sut.update();

    expect(sut.timeSpan.innerHTML).toBe(
      "$time.flux$: 100 / 3000 (20s / 600s)<br>$time.heat$: 42 / 100 (4.2s / 10s)",
    );
  });

  it("update wraps over-limit heat in a red span", () => {
    const gameOverrides = {
      workshop: {
        get: jest.fn((id) => ({ id, researched: id === "chronoforge" })),
        getCraft: jest.fn(),
        getCraftPrice: jest.fn(),
      },
      getEffect: jest.fn((name) =>
        name === "heatMax" ? 100 : name === "heatPerTick" ? 2 : 0,
      ),
      time: { heat: 150 },
    };
    const { sut } = newWidgetHarness(gameOverrides);
    sut.render(document.createElement("div"));

    sut.update();

    // The red span wraps the current heat, over-limit (150 > heatMax 100).
    // jsdom normalizes the attribute quotes to double quotes on innerHTML:
    expect(sut.timeSpan.innerHTML).toContain(
      '$time.heat$: <span style="color:red;">150</span> / 100',
    );
  });
});
