// Unit tests for com.nuclearunicorn.game.ui.UpgradeButtonController — the
// controller behind workshop (regular) upgrade buttons.
// Written test-first to pin behavior before the ES2015 class conversion.
import { com } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { UpgradeButtonController } from "@/src/components/workshop/UpgradeButtonController";

describe("com.nuclearunicorn.game.ui.UpgradeButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    game.workshop.get = jest.fn();
    game.workshop.hideResearched = false;
    game.challenges = {
      isActive: jest.fn(() => false),
      getChallenge: jest.fn(),
    };
    game.village.getEffectLeader = jest.fn((_trait, prices) => prices);
    controller = new UpgradeButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.UpgradeButtonController");
  });

  it("inherits from BuildingNotStackableBtnController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.BuildingNotStackableBtnController,
    );
  });

  describe("defaults", () => {
    it("shows the tooltip name and full prices", () => {
      const defaults = controller.defaults();
      expect(defaults.tooltipName).toBe(true);
      expect(defaults.simplePrices).toBe(false);
    });
  });

  describe("getType", () => {
    it("reports its type as upgrades", () => {
      expect(controller.getType()).toBe("upgrades");
    });
  });

  describe("getMetadata", () => {
    it("caches the upgrade metadata from game.workshop", () => {
      const upgrade = { name: "carbonSequestration", unlocked: true };
      game.workshop.get.mockReturnValue(upgrade);
      const model = { options: { id: "carbonSequestration" } };

      expect(controller.getMetadata(model)).toBe(upgrade);
      expect(controller.getMetadata(model)).toBe(upgrade);
      expect(game.workshop.get).toHaveBeenCalledTimes(1);
    });
  });

  describe("getPrices", () => {
    function modelWithPrices(prices) {
      return {
        metadata: { name: "coalFurnace", prices, val: 0 },
        options: { id: "coalFurnace" },
      };
    }

    it("passes base prices through the scientist leader effect", () => {
      game.village.getEffectLeader = jest.fn((trait, prices) => [
        ...prices,
        { name: "trait", val: trait },
      ]);
      const model = modelWithPrices([{ name: "science", val: 100 }]);

      const prices = controller.getPrices(model);

      expect(game.village.getEffectLeader).toHaveBeenCalledWith(
        "scientist",
        expect.anything(),
      );
      expect(prices).toEqual([
        { name: "science", val: 100 },
        { name: "trait", val: "scientist" },
      ]);
    });

    it("leaves prices untouched when the unicornTears challenge is inactive", () => {
      const model = modelWithPrices([{ name: "science", val: 100 }]);

      expect(controller.getPrices(model)).toEqual([
        { name: "science", val: 100 },
      ]);
      expect(game.challenges.getChallenge).not.toHaveBeenCalled();
    });

    it("adds a unicorn price for early-game weights (under 1M)", () => {
      game.challenges.isActive.mockReturnValue(true);
      game.getEffect.mockReturnValue(1); // challenge multiplier
      game.challenges.getChallenge.mockReturnValue({
        sumPricesWeighted: jest.fn(() => 2500), // Celestial Mechanics
      });
      const model = modelWithPrices([{ name: "science", val: 100 }]);

      const prices = controller.getPrices(model);

      // ceil(2500^(2/3) * 1) = ceil(184.2) = 185
      expect(prices).toEqual([
        { name: "science", val: 100 },
        { name: "unicorns", val: 185 },
      ]);
    });

    it("adds no extra price for zero-weight early-game upgrades", () => {
      game.challenges.isActive.mockReturnValue(true);
      game.getEffect.mockReturnValue(1);
      game.challenges.getChallenge.mockReturnValue({
        sumPricesWeighted: jest.fn(() => 0),
      });
      const model = modelWithPrices([{ name: "science", val: 100 }]);

      expect(controller.getPrices(model)).toEqual([
        { name: "science", val: 100 },
      ]);
    });

    it("adds a tears price for mid-game weights (1M..100M)", () => {
      game.challenges.isActive.mockReturnValue(true);
      game.getEffect.mockReturnValue(1);
      game.challenges.getChallenge.mockReturnValue({
        sumPricesWeighted: jest.fn(() => 1_000_000),
      });
      const model = modelWithPrices([{ name: "science", val: 100 }]);

      const prices = controller.getPrices(model);

      // ceil((1M - 990k)/1000) = 10
      expect(prices).toEqual([
        { name: "science", val: 100 },
        { name: "tears", val: 10 },
      ]);
    });

    it("adds no challenge price when the challenge multiplier is zero", () => {
      game.challenges.isActive.mockReturnValue(true);
      game.getEffect.mockReturnValue(0); // multiplier outside (0,1): challenge not repeated yet
      const model = modelWithPrices([{ name: "science", val: 100 }]);

      expect(controller.getPrices(model)).toEqual([
        { name: "science", val: 100 },
      ]);
      // The weight never had to be computed.
      expect(game.challenges.getChallenge).not.toHaveBeenCalled();
    });

    it("adds a tears price for late-game weights (100M+)", () => {
      game.challenges.isActive.mockReturnValue(true);
      game.getEffect.mockReturnValue(1);
      game.challenges.getChallenge.mockReturnValue({
        sumPricesWeighted: jest.fn(() => 100_000_000),
      });
      const model = modelWithPrices([{ name: "science", val: 100 }]);

      const prices = controller.getPrices(model);

      // ceil((log10(100M) - 7) * 100000) = 100000
      expect(prices).toEqual([
        { name: "science", val: 100 },
        { name: "tears", val: 100000 },
      ]);
    });

    it("scales the challenge price by the challenge multiplier", () => {
      game.challenges.isActive.mockReturnValue(true);
      game.getEffect.mockReturnValue(0.5); // multiplier in [0,1)
      game.challenges.getChallenge.mockReturnValue({
        sumPricesWeighted: jest.fn(() => 1_000_000),
      });
      const model = modelWithPrices([{ name: "science", val: 100 }]);

      const prices = controller.getPrices(model);

      // ceil(10 * 0.5) = 5
      expect(prices[1]).toEqual({ name: "tears", val: 5 });
    });
  });

  describe("updateVisible", () => {
    it("shows an unlocked upgrade", () => {
      const model = { metadata: { unlocked: true, researched: false } };
      controller.updateVisible(model);
      expect(model.visible).toBe(true);
    });

    it("hides a locked upgrade", () => {
      const model = { metadata: { unlocked: false, researched: false } };
      controller.updateVisible(model);
      expect(model.visible).toBe(false);
    });

    it("hides a researched upgrade when the panel hides researched ones", () => {
      game.workshop.hideResearched = true;
      const model = { metadata: { unlocked: true, researched: true } };
      controller.updateVisible(model);
      expect(model.visible).toBe(false);
    });
  });

  describe("onPurchase", () => {
    it("marks the carbonSequestration achievement when pollution is zero", () => {
      game.bld = { cathPollution: 0 };
      game.achievements = {
        unlockAchievement: jest.fn(),
        unlockStarAchievement: jest.fn(),
      };
      const model = { metadata: { name: "carbonSequestration" } };

      controller.onPurchase(model);

      expect(game.achievements.unlockAchievement).toHaveBeenCalledWith(
        "betterSafeThanSorry",
      );
      expect(game.achievements.unlockStarAchievement).not.toHaveBeenCalled();
    });

    it("awards the star variant when the game started without chronospheres", () => {
      game.bld = { cathPollution: 0 };
      game.startedWithoutChronospheres = true;
      game.achievements = {
        unlockAchievement: jest.fn(),
        unlockStarAchievement: jest.fn(),
      };
      const model = { metadata: { name: "carbonSequestration" } };

      controller.onPurchase(model);

      expect(game.achievements.unlockStarAchievement).toHaveBeenCalledWith(
        "betterSafeThanSorry",
      );
    });

    it("marks the upgrade researched and runs its handler", () => {
      const handler = jest.fn();
      const model = {
        metadata: { name: "coalFurnace", researched: false, handler },
      };

      controller.onPurchase(model);

      expect(model.metadata.researched).toBe(true);
      expect(handler).toHaveBeenCalledWith(game, model.metadata);
    });

    it("skips the achievement when pollution has already accumulated", () => {
      game.bld = { cathPollution: 5 };
      game.achievements = {
        unlockAchievement: jest.fn(),
        unlockStarAchievement: jest.fn(),
      };
      const model = { metadata: { name: "carbonSequestration" } };

      controller.onPurchase(model);

      expect(game.achievements.unlockAchievement).not.toHaveBeenCalled();
      expect(model.metadata.researched).toBe(true);
    });
  });
});
