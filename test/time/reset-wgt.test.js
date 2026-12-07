// Unit tests for classes.ui.WReset — the reset widget in the time tab's
// reset panel. The constructor builds the Reset button wired to game.reset;
// render emits the button container and the breakdown div; update composes
// the karma/paragon breakdown (plus the zebra line under ironWill).
import { classes, com } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

global.UIUtils = { attachTooltip: jest.fn(), hideTooltip: jest.fn() };

const newWidgetHarness = (overrides = {}) => {
  const game = createFakeGame({
    reset: jest.fn(),
    getResetPrestige: jest.fn(() => ({
      paragonPoints: 12,
      karmaKittens: 150,
    })),
    getUnlimitedDR: jest.fn((v) => v),
    karmaKittens: 100,
    getDisplayValueExt: jest.fn((v) => `${v}`),
    prestige: {
      getResetBonusBreakdown: jest.fn(() => ({
        happiness: 0.1,
        storage: 0.2,
        production: 0.3,
      })),
    },
    ironWill: false,
    _getBonusZebras: jest.fn(() => 3),
    ...overrides,
  });
  const sut = new classes.ui.WReset(game);
  sut.setGame(game);
  return { sut, game };
};

describe("classes.ui.WReset", () => {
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
    expectRegistered("classes.ui.WReset");
  });

  it("constructor adds the Reset button wired to game.reset", () => {
    const { sut, game } = newWidgetHarness();

    expect(sut.children.length).toBe(1);
    const btn = sut.children[0];
    expect(btn).toBeInstanceOf(com.nuclearunicorn.game.ui.ButtonModern);
    expect(btn.opts.name).toBe("$menu.reset$");

    // The handler closes over the game from construction:
    btn.opts.handler(btn);
    expect(game.reset).toHaveBeenCalledTimes(1);
  });

  it("setGame stores the game reference (the tab wiring calls it after construction)", () => {
    const { sut } = newWidgetHarness();
    const otherGame = createFakeGame({});

    sut.setGame(otherGame);

    expect(sut.game).toBe(otherGame);
  });

  it("render emits the button container and an empty breakdown div", () => {
    const { sut } = newWidgetHarness();
    const container = document.createElement("div");

    sut.render(container);

    const div = container.children[0];
    expect(div.children.length).toBe(2);
    expect(div.children[0].style.paddingTop).toBe("20px");
    expect(sut.resetDiv).toBe(div.children[1]);
    expect(sut.resetDiv.style.paddingTop).toBe("20px");
    expect(sut.resetDiv.innerHTML).toBe("");

    // Children (the button) render into the button container:
    expect(sut.children[0].domNode).toBeDefined();
    expect(sut.children[0].domNode.parentElement).toBe(div.children[0]);
  });

  it("update composes the karma and paragon breakdown", () => {
    const { sut, game } = newWidgetHarness();
    sut.render(document.createElement("div"));

    sut.update();

    const html = sut.resetDiv.innerHTML;
    // karmaKittens 150 - karmaKittens 100, striped at 5, floored to 2dp: 50.
    // bonus 0.1/0.2/0.3 render as their x100 percentages.
    expect(html).toBe(
      "$time.reset.instructional$" +
        '<br>$time.reset.karma$: 50 <span style="color:gray;">($time.reset.bonus.happiness$[10])</span>' +
        '<br>$time.reset.paragon$: 12 <span style="color:gray;">($time.reset.bonus.storage$[20], $time.reset.bonus.production$[30])</span>',
    );
    expect(game.prestige.getResetBonusBreakdown).toHaveBeenCalledWith(12, 50);
  });

  it("update appends the zebra line under ironWill", () => {
    const { sut } = newWidgetHarness({ ironWill: true });
    sut.render(document.createElement("div"));

    sut.update();

    expect(sut.resetDiv.innerHTML).toBe(
      "$time.reset.instructional$" +
        '<br>$time.reset.karma$: 50 <span style="color:gray;">($time.reset.bonus.happiness$[10])</span>' +
        '<br>$time.reset.paragon$: 12 <span style="color:gray;">($time.reset.bonus.storage$[20], $time.reset.bonus.production$[30])</span>' +
        "<br>$time.reset.zebra$: 3",
    );
  });

  it("update stripes the karma delta through getUnlimitedDR and floors it to 2dp", () => {
    // karmaKittens 150 - karmaKittens 100: pass the stripe (5) and observe the
    // floor by choosing values whose delta has sub-cent precision.
    const game = createFakeGame({
      reset: jest.fn(),
      getResetPrestige: jest.fn(() => ({
        paragonPoints: 0,
        karmaKittens: 123.456,
      })),
      // identity stripe keeps the arithmetic readable:
      getUnlimitedDR: jest.fn((v) => v),
      karmaKittens: 100,
      getDisplayValueExt: jest.fn((v) => `${v}`),
      prestige: {
        getResetBonusBreakdown: jest.fn(() => ({
          happiness: 0,
          storage: 0,
          production: 0,
        })),
      },
      ironWill: false,
      _getBonusZebras: jest.fn(() => 0),
    });
    const sut = new classes.ui.WReset(game);
    sut.setGame(game);
    sut.render(document.createElement("div"));

    sut.update();

    // floor((123.456 - 100) * 100) / 100 = 23.45:
    expect(sut.resetDiv.innerHTML).toContain("$time.reset.karma$: 23.45");
    // The stripe argument (5) is passed to both calls:
    expect(game.getUnlimitedDR).toHaveBeenCalledWith(100, 5);
    expect(game.getUnlimitedDR).toHaveBeenCalledWith(123.456, 5);
  });
});
