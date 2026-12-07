// Unit tests for com.nuclearunicorn.game.ui.CrashBcoinButtonController.
// The controller sells bcoin by crashing it into time crystals: prices come
// from the crystal economy math in getPrices, and the button is only enabled
// when the current bcoin price exceeds the 550 mark.
import { com } from "../helpers/namespaces";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

describe("com.nuclearunicorn.game.ui.CrashBcoinButtonController", () => {
  let restoreDojo;
  let game;
  let controller;

  // Installs the full economy surface getPrices reads. The formula inputs are
  // all fixed here so the tests exercise the real math, not mocked returns.
  function installEconomy({ moonOutpost = 0, factory = 4 } = {}) {
    const building = (val) => ({ val });
    game.space = {
      getBuilding: jest.fn((name) =>
        building({ moonOutpost, spaceElevator: 5, orbitalArray: 2 }[name]),
      ),
    };
    game.bld.get = jest.fn((name) => building({ factory }[name]));
    game.getEffect = jest.fn(
      (effect) =>
        ({ tradeRatio: 0, shatterTCGain: 1, rrRatio: 0, heatPerTick: 1 })[
          effect
        ] ?? 0,
    );
    game.prestige.getBurnedParagonRatio = jest.fn(() => 0);
    game.diplomacy.get = jest.fn(() => ({ energy: 0 }));
    Object.assign(game.calendar, {
      ticksPerDay: 10,
      daysPerSeason: 400,
      seasonsPerYear: 4,
      getCryptoPrice: jest.fn(() => 600),
    });
    game.challenges = {
      getChallenge: jest.fn(() => ({ researched: false })),
    };
  }

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "classes");

    game = createFakeGame();
    controller = new com.nuclearunicorn.game.ui.CrashBcoinButtonController(
      game,
    );
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.CrashBcoinButtonController");
  });

  it("inherits from ButtonModernController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonModernController,
    );
  });

  describe("defaults", () => {
    it("sets hasResourceHover to true", () => {
      expect(controller.defaults().hasResourceHover).toBe(true);
    });

    it("sets simplePrices to true", () => {
      expect(controller.defaults().simplePrices).toBe(true);
    });
  });

  describe("updateEnabled", () => {
    it.each([550, 100])(
      "disables the button when the bcoin price is %i or less",
      (cryptoPrice) => {
        game.calendar.getCryptoPrice = jest.fn(() => cryptoPrice);
        const model = { enabled: true, prices: [] };

        controller.updateEnabled(model);

        expect(model.enabled).toBeFalsy();
      },
    );

    it("keeps the button enabled above the 550 bcoin mark", () => {
      game.calendar.getCryptoPrice = jest.fn(() => 551);
      const model = { enabled: true, prices: [] };

      controller.updateEnabled(model);

      expect(model.enabled).toBeTruthy();
    });
  });

  describe("getPrices", () => {
    it("charges the minimum price when there is no crystal production", () => {
      installEconomy({ moonOutpost: 0 });

      // The formula floors the per-tick cost at 256 before dividing by 8,
      // so 32 is the cheapest a crash can ever get.
      expect(controller.getPrices()).toEqual([
        { name: "timeCrystal", val: 32 },
      ]);
    });

    it("scales the price up to a power of two as the economy grows", () => {
      installEconomy({ moonOutpost: 1000 });

      const [{ val }] = controller.getPrices();

      expect(val).toBeGreaterThan(32);
      // Power of two:
      expect(Math.log2(val) % 1).toBe(0);
    });

    it("charges more once 1000Years halves the shatter cooldown", () => {
      installEconomy({ moonOutpost: 1000 });
      const before1000Years = controller.getPrices()[0].val;

      game.challenges.getChallenge = jest.fn((name) => ({
        researched: name === "1000Years",
      }));
      const after1000Years = controller.getPrices()[0].val;

      expect(after1000Years).toBeGreaterThan(before1000Years);
    });
  });

  describe("fetchExtendedModel", () => {
    it("attaches the time-crystal price models to the model", () => {
      installEconomy({ moonOutpost: 0 });
      game.resPool.get = jest.fn(() => ({
        value: 1000,
        maxValue: 0,
        title: "time crystal",
        name: "timeCrystal",
      }));
      const model = { prices: null };

      controller.fetchExtendedModel(model);

      expect(model.prices).toEqual([{ name: "timeCrystal", val: 32 }]);
      expect(model.priceModels[0].name).toBe("timeCrystal");
      expect(model.priceModels[0].hasResources).toBe(true);
    });
  });
});
