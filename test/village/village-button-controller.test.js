// Unit tests for classes.village.ui.VillageButtonController — the shared base
// controller for the village tab's secondary buttons (hunt, festival).
import { classes } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

describe("classes.village.ui.VillageButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new classes.village.ui.VillageButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.village.ui.VillageButtonController");
  });

  it("inherits from ButtonModernController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonModernController,
    );
  });

  describe("defaults", () => {
    it("disables simple prices", () => {
      expect(controller.defaults().simplePrices).toBe(false);
    });

    it("enables the resource hover default", () => {
      expect(controller.defaults().hasResourceHover).toBe(true);
    });

    it("keeps the remaining base defaults", () => {
      const defaults = controller.defaults();
      expect(defaults.highlightUnavailable).toBe(false);
      expect(defaults.isInQueue).toBe(false);
      expect(defaults.refundPercentage).toBe(0.5);
    });
  });
});
