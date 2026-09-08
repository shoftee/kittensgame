// Unit tests for classes.diplomacy.ui.EldersPanel — the leviathans race
// panel: the feed button plus the blackcoin buy/sell/crash buttons gated by
// research and resources.
import { classes, com } from "../helpers/namespaces";
import { createFakeGame } from "../helpers/fake-game";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";

// ButtonModern's afterRender attaches its tooltip through the UIUtils global,
// which is module-closed in the game bundle and unreachable under the jest
// dojo mock; stub the surface the test can observe.
global.UIUtils = { attachTooltip: jest.fn(), hideTooltip: jest.fn() };

const ELDERS_RACE = { name: "leviathans", title: "Elders", standing: 0 };

function eldersHarness({
  blackchainResearched = false,
  blackcoinValue = 0,
  antimatterResearched = false,
  invisibleBlackHandResearched = false,
} = {}) {
  const game = createFakeGame({
    science: {
      get: jest.fn((id) => ({
        researched:
          id === "blackchain"
            ? blackchainResearched
            : id === "antimatter"
              ? antimatterResearched
              : false,
      })),
    },
    resPool: {
      get: jest.fn((name) => ({
        name,
        value: name === "blackcoin" ? blackcoinValue : 0,
      })),
      hasRes: jest.fn(() => true),
      payPrices: jest.fn(),
    },
    workshop: {
      get: jest.fn((id) => ({
        researched:
          id === "invisibleBlackHand" ? invisibleBlackHandResearched : false,
      })),
    },
    diplomacy: {
      get: jest.fn((name) => ({ name, energy: 0 })),
      getFinalStanding: jest.fn(() => 0),
      feedElders: jest.fn(),
      buyBcoin: jest.fn(),
      sellBcoin: jest.fn(),
    },
    // CrashBcoinButtonController.getPrices reads the full TC-economy surface
    space: {
      getBuilding: jest.fn(() => ({ val: 0 })),
    },
    calendar: {
      getCryptoPrice: jest.fn(() => 1100),
      correctCryptoPrice: jest.fn(),
      ticksPerDay: 10,
      daysPerSeason: 400,
      seasonsPerYear: 2,
    },
    challenges: {
      getChallenge: jest.fn(() => ({ researched: false })),
    },
    prestige: {
      getPerk: jest.fn(() => ({ researched: false })),
      getBurnedParagonRatio: jest.fn(() => 0),
    },
    bld: { get: jest.fn(() => ({ val: 0 })) },
    opts: { batchSize: 10, noConfirm: true },
  });
  const panel = new classes.diplomacy.ui.EldersPanel(ELDERS_RACE);
  panel.setGame(game);
  return { panel, game };
}

describe("classes.diplomacy.ui.EldersPanel", () => {
  let restoreDojo;

  beforeEach(() => {
    restoreDojo = installDojoStubs(
      "create",
      "style",
      "classes",
      "connect",
      "partial",
    );
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.diplomacy.ui.EldersPanel");
  });

  it("inherits from RacePanel", () => {
    const { panel } = eldersHarness();

    expect(panel).toBeInstanceOf(classes.diplomacy.ui.RacePanel);
    expect(panel.race).toBe(ELDERS_RACE);
  });

  describe("render", () => {
    it("always renders the feed button", () => {
      const { panel, game } = eldersHarness();

      panel.render(document.createElement("div"));

      expect(panel.feedBtn).toBeInstanceOf(
        com.nuclearunicorn.game.ui.ButtonModern,
      );
      // the feed handler is wired: firing it feeds the elders by one
      panel.feedBtn.onClick({ shiftKey: false, ctrlKey: false });
      expect(game.diplomacy.feedElders).toHaveBeenCalledWith(1);
    });

    it("the feed handler respects batch size modifiers", () => {
      const { panel, game } = eldersHarness();

      panel.render(document.createElement("div"));

      panel.feedBtn.onClick({ shiftKey: true, ctrlKey: false });
      expect(game.diplomacy.feedElders).toHaveBeenCalledWith(10000);

      panel.feedBtn.onClick({ shiftKey: false, ctrlKey: true });
      expect(game.diplomacy.feedElders).toHaveBeenCalledWith(10);
    });

    it("omits the bcoin buttons without the blackchain research or a blackcoin stash", () => {
      const { panel } = eldersHarness();

      panel.render(document.createElement("div"));

      expect(panel.buyBcoin).toBeUndefined();
      expect(panel.sellBcoin).toBeUndefined();
      expect(panel.crashBcoin).toBeUndefined();
    });

    it("renders buy and sell bcoin once blackchain is researched", () => {
      const { panel, game } = eldersHarness({ blackchainResearched: true });

      panel.render(document.createElement("div"));

      expect(panel.buyBcoin).toBeInstanceOf(
        com.nuclearunicorn.game.ui.ButtonModern,
      );
      expect(panel.sellBcoin).toBeInstanceOf(
        com.nuclearunicorn.game.ui.ButtonModern,
      );
      panel.buyBcoin.onClick({});
      panel.sellBcoin.onClick({});
      expect(game.diplomacy.buyBcoin).toHaveBeenCalledTimes(1);
      expect(game.diplomacy.sellBcoin).toHaveBeenCalledTimes(1);
    });

    it("renders buy and sell bcoin when the player owns blackcoin", () => {
      const { panel } = eldersHarness({ blackcoinValue: 3 });

      panel.render(document.createElement("div"));

      expect(panel.buyBcoin).toBeDefined();
      expect(panel.sellBcoin).toBeDefined();
    });

    it("renders the crash button when antimatter and invisibleBlackHand are researched", () => {
      const { panel, game } = eldersHarness({
        antimatterResearched: true,
        invisibleBlackHandResearched: true,
      });

      panel.render(document.createElement("div"));

      expect(panel.crashBcoin).toBeInstanceOf(
        com.nuclearunicorn.game.ui.ButtonModern,
      );
      // noConfirm path corrects the price directly instead of confirming
      panel.crashBcoin.onClick({});
      expect(game.calendar.correctCryptoPrice).toHaveBeenCalled();
    });

    it("prices the crash button in time crystals", () => {
      const { panel } = eldersHarness({
        antimatterResearched: true,
        invisibleBlackHandResearched: true,
      });

      panel.render(document.createElement("div"));

      const prices = panel.crashBcoin.controller.getPrices();
      expect(prices.length).toBe(1);
      expect(prices[0].name).toBe("timeCrystal");
      expect(prices[0].val).toBeGreaterThan(0);
    });

    it("the crash button uses a confirmation dialog when confirms are on", () => {
      const { panel, game } = eldersHarness({
        antimatterResearched: true,
        invisibleBlackHandResearched: true,
      });
      game.opts.noConfirm = false;

      panel.render(document.createElement("div"));
      panel.crashBcoin.onClick({});

      expect(game.ui.confirm).toHaveBeenCalled();
      // the correction happens only after the player accepts
      expect(game.calendar.correctCryptoPrice).not.toHaveBeenCalled();
      game.ui.confirm.mock.calls[0][2]();
      expect(game.calendar.correctCryptoPrice).toHaveBeenCalled();
    });
  });

  describe("update", () => {
    it("updates the feed and crash buttons", () => {
      const { panel } = eldersHarness({
        antimatterResearched: true,
        invisibleBlackHandResearched: true,
      });
      panel.render(document.createElement("div"));
      const feedSpy = jest.spyOn(panel.feedBtn, "update");
      const crashSpy = jest.spyOn(panel.crashBcoin, "update");

      panel.update();

      expect(feedSpy).toHaveBeenCalled();
      expect(crashSpy).toHaveBeenCalled();
    });

    it("survives update before render (no buttons yet)", () => {
      const { panel } = eldersHarness();

      expect(() => panel.update()).not.toThrow();
    });
  });
});
