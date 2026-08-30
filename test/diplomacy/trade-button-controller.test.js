// Unit tests for com.nuclearunicorn.game.ui.TradeButtonController.
import { com } from "../helpers/namespaces";
import {
  expectRegistered,
  stubDojoCreate,
  stubDojoClasses,
} from "../helpers/dojo";

describe("com.nuclearunicorn.game.ui.TradeButtonController", () => {
  let restoreDojoCreate;
  let restoreDojoClasses;
  let game;
  let controller;

  beforeEach(() => {
    restoreDojoCreate = stubDojoCreate();
    restoreDojoClasses = stubDojoClasses();

    game = createFakeGame();
    controller = new com.nuclearunicorn.game.ui.TradeButtonController(game);
  });

  afterEach(() => {
    restoreDojoCreate();
    restoreDojoClasses();
  });

  test("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.TradeButtonController");
  });

  test("inherits from ButtonModernController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonModernController,
    );
  });

  describe("defaults", () => {
    test("sets hasResourceHover to true", () => {
      const defaults = controller.defaults();
      expect(defaults.hasResourceHover).toBe(true);
    });

    test("sets simplePrices to false", () => {
      const defaults = controller.defaults();
      expect(defaults.simplePrices).toBe(false);
    });
  });
});

function createFakeGame() {
  return {
    msg: jest.fn(),
    resPool: {
      get: jest.fn((_name) => ({ value: 100, maxValue: 1000, unlocked: true })),
    },
    opts: { batchSize: 10 },
    workshop: { get: jest.fn() },
    diplomacy: {
      get: jest.fn((name) => ({
        name: name,
        autoPinned: false,
        pinned: false,
      })),
    },
  };
}
