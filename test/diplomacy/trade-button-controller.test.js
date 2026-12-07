// Unit tests for com.nuclearunicorn.game.ui.TradeButtonController.
import { com } from "../helpers/namespaces";
import { expectRegistered, installDojoStubs } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

describe("com.nuclearunicorn.game.ui.TradeButtonController", () => {
  let restoreDojo;
  let game;
  let controller;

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

  it("inherits from ButtonModernController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonModernController,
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
});
