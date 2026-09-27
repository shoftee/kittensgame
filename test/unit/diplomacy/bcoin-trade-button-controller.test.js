// Unit tests for classes.diplomacy.ui.BcoinTradeButtonController.
import { classes, com } from "@/test/helpers/namespaces";
import { expectRegistered, installDojoStubs } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

describe("classes.diplomacy.ui.BcoinTradeButtonController", () => {
  let restoreDojo;
  let game;
  let controller;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "classes");

    game = createFakeGame();
    controller = new classes.diplomacy.ui.BcoinTradeButtonController(game);
    game.diplomacy.buyBcoin = jest.fn();
    game.diplomacy.sellBcoin = jest.fn();
  });

  afterEach(() => {
    restoreDojo();
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.diplomacy.ui.BcoinTradeButtonController");
  });

  it("inherits from ButtonController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonController,
    );
  });

  describe("content", () => {
    it("owns the buy label and description", () => {
      const model = controller.fetchModel({ trade: "buy" });

      expect(model.name).toBe("$trade.bcoin.buy$");
      expect(model.description).toBe("$trade.bcoin.buy.desc$");
    });

    it("owns the sell label and description", () => {
      const model = controller.fetchModel({ trade: "sell" });

      expect(model.name).toBe("$trade.bcoin.sell$");
      expect(model.description).toBe("$trade.bcoin.sell.desc$");
    });
  });

  describe("clickHandler", () => {
    it("buys blackcoins for the buy button", () => {
      controller.clickHandler({ options: { trade: "buy" } }, {});

      expect(game.diplomacy.buyBcoin).toHaveBeenCalledTimes(1);
      expect(game.diplomacy.sellBcoin).not.toHaveBeenCalled();
    });

    it("sells blackcoins for the sell button", () => {
      controller.clickHandler({ options: { trade: "sell" } }, {});

      expect(game.diplomacy.sellBcoin).toHaveBeenCalledTimes(1);
      expect(game.diplomacy.buyBcoin).not.toHaveBeenCalled();
    });
  });
});
