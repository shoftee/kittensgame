// Unit tests for the VillageButtonController — the shared base controller for
// the village tab's secondary buttons (hunt, festival).
import { createFakeGame } from "@/test/helpers/fake-game";
import { VillageButtonController } from "@/src/components/village/VillageButtonController";

describe("VillageButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new VillageButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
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
