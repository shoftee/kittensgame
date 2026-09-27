// Unit tests for com.nuclearunicorn.game.ui.TradeButtonController.
import { com } from "@/test/helpers/namespaces";
import { expectRegistered, installDojoStubs } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

describe("com.nuclearunicorn.game.ui.TradeButtonController", () => {
  let restoreDojo;
  let game;
  let controller;

  function raceWith() {
    return {
      name: "lizards",
      buys: [{ name: "minerals", val: 1000 }],
    };
  }

  function installDiplomacy({ maxTradeAmt = 100 } = {}) {
    game.diplomacy.getTradeVolume = jest.fn(() => 1);
    game.diplomacy.getManpowerCost = jest.fn(() => 50);
    game.diplomacy.getGoldCost = jest.fn(() => 15);
    game.diplomacy.getMaxTradeAmt = jest.fn(() => maxTradeAmt);
    game.diplomacy.hasMultipleResources = jest.fn(() => true);
    game.diplomacy.getDisplayTradeValue = jest.fn((val) => String(val));
    game.diplomacy.trade = jest.fn();
    game.diplomacy.tradeAll = jest.fn();
    game.diplomacy.tradeMultiple = jest.fn();
  }

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "classes");

    game = createFakeGame();
    controller = new com.nuclearunicorn.game.ui.TradeButtonController(game);
  });

  afterEach(() => {
    restoreDojo();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.TradeButtonController");
  });

  it("inherits from ButtonController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonController,
    );
  });

  describe("defaults", () => {
    it("sets hasResourceHover to true", () => {
      const defaults = controller.defaults();
      expect(defaults.hasResourceHover).toBe(true);
    });

    it("sets simplePrices to false", () => {
      const defaults = controller.defaults();
      expect(defaults.simplePrices).toBe(false);
    });
  });

  describe("content", () => {
    beforeEach(() => {
      installDiplomacy();
    });

    it("owns its name and description", () => {
      const model = controller.fetchModel({ race: raceWith() });

      expect(model.name).toBe("$trade.send.caravan$");
      expect(model.description).toBe("$trade.send.caravan.desc$");
    });

    it("owns the trade prices from the race buys and costs", () => {
      const model = controller.fetchModel({ race: raceWith() });

      expect(model.prices).toEqual([
        { name: "manpower", val: 50 },
        { name: "gold", val: 15 },
        { name: "minerals", val: 1000 },
      ]);
    });
  });

  describe("fetchModel", () => {
    beforeEach(() => {
      installDiplomacy();
    });

    it("attaches the all, half, and fifth links with their titles", () => {
      const model = controller.fetchModel({ race: raceWith() });

      expect(model.allLink.title).toBe("$btn.all.minor$");
      expect(model.halfLink.title).toBe("x50");
      expect(model.fifthLink.title).toBe("x20");
    });

    it("uses the other scale as each link's tooltip", () => {
      const model = controller.fetchModel({ race: raceWith() });

      expect(model.allLink.tooltip).toBe("x100");
      expect(model.halfLink.tooltip).toBe("50%");
      expect(model.fifthLink.tooltip).toBe("20%");
    });

    it("binds the links to tradeAll and tradeMultiple", () => {
      const race = raceWith();
      const model = controller.fetchModel({ race });

      model.allLink.handler();
      expect(game.diplomacy.tradeAll).toHaveBeenCalledTimes(1);

      model.halfLink.handler();
      expect(game.diplomacy.tradeMultiple).toHaveBeenCalledWith(race, 50);

      model.fifthLink.handler();
      expect(game.diplomacy.tradeMultiple).toHaveBeenCalledWith(race, 20);
    });

    it("shows all three links when the amounts are affordable", () => {
      const model = controller.fetchModel({ race: raceWith() });

      expect(model.allLink.visible).toBe(true);
      expect(model.halfLink.visible).toBe(true);
      expect(model.fifthLink.visible).toBe(true);
    });

    it("hides the half and fifth links when unaffordable", () => {
      game.diplomacy.hasMultipleResources = jest.fn(() => false);
      const model = controller.fetchModel({ race: raceWith() });

      expect(model.allLink.visible).toBe(true);
      expect(model.halfLink.visible).toBe(false);
      expect(model.fifthLink.visible).toBe(false);
    });

    it("shows unaffordable links when showNonApplicableButtons is on", () => {
      game.opts.showNonApplicableButtons = true;
      game.diplomacy.hasMultipleResources = jest.fn(() => false);
      const model = controller.fetchModel({ race: raceWith() });

      expect(model.halfLink.visible).toBe(true);
      expect(model.fifthLink.visible).toBe(true);
    });
  });

  describe("getLinks", () => {
    it("returns the all, half, and fifth links in render order", () => {
      installDiplomacy();
      const model = controller.fetchModel({ race: raceWith() });

      expect(controller.getLinks(model)).toEqual([
        model.allLink,
        model.halfLink,
        model.fifthLink,
      ]);
    });
  });

  describe("clickHandler", () => {
    it("sends a single caravan for the race", () => {
      installDiplomacy();
      const race = raceWith();

      controller.clickHandler({ options: { race } }, {});

      expect(game.diplomacy.trade).toHaveBeenCalledWith(race);
    });
  });
});
