// Unit tests for ButtonTooltipController.
import { createFakeGame } from "@/test/helpers/fake-game";
import { ButtonTooltipController } from "@/src/tooltips/ButtonTooltipController";

describe("ButtonTooltipController", () => {
  let game;
  let tooltip;

  beforeEach(() => {
    game = createFakeGame();
    global.game = game;
    tooltip = new ButtonTooltipController();
  });

  afterEach(() => {
    delete global.game;
  });

  describe("effect hooks", () => {
    it("getFlavor returns undefined", () => {
      expect(tooltip.getFlavor({})).toBeUndefined();
    });

    it("getEffects returns undefined", () => {
      expect(tooltip.getEffects({})).toBeUndefined();
    });

    it("getTotalEffects returns undefined", () => {
      expect(tooltip.getTotalEffects({})).toBeUndefined();
    });

    it("projectEffectValue returns the value unchanged", () => {
      expect(tooltip.projectEffectValue({}, "foo", 7)).toBe(7);
    });
  });

  describe("createPriceLineModel", () => {
    it("delegates to buildPriceLineModel with model.simplePrices", () => {
      const model = { simplePrices: true };
      const price = { name: "wood", val: 10 };
      game.resPool.get.mockReturnValue({
        name: "wood",
        title: "Wood",
        value: 100,
        maxValue: 1000,
        craftable: false,
      });
      const line = tooltip.createPriceLineModel(model, price);
      expect(line.name).toBe("wood");
      expect(line.val).toBe(10);
      expect(line.hasResources).toBe(true);
    });

    it("marks a resource as not affordable when value is below cost", () => {
      const model = { simplePrices: false };
      game.resPool.get.mockReturnValue({
        name: "wood",
        title: "Wood",
        value: 5,
        maxValue: 1000,
        craftable: false,
      });
      const line = tooltip.createPriceLineModel(model, {
        name: "wood",
        val: 10,
      });
      expect(line.hasResources).toBe(false);
    });
  });

  describe("buildPriceLineModel", () => {
    it("shows an asterisk and hasLimitIssue for infinity-valued prices", () => {
      game.resPool.get.mockReturnValue({
        name: "minerals",
        title: "Minerals",
        value: 100,
        maxValue: 1000,
        craftable: false,
      });
      // simplePrices false with a shortfall puts us in the "value / price" branch
      // where the limit-issue asterisk is appended.
      const line = tooltip.buildPriceLineModel(
        { name: "minerals", val: Infinity },
        false,
      );
      expect(line.hasLimitIssue).toBe(true);
      expect(line.displayValue).toContain("*");
    });

    it("shows hasLimitIssue when price exceeds the resource cap", () => {
      game.resPool.get.mockReturnValue({
        name: "minerals",
        title: "Minerals",
        value: 5,
        maxValue: 8,
        craftable: false,
      });
      const line = tooltip.buildPriceLineModel(
        { name: "minerals", val: 10, baseVal: 10 },
        true,
      );
      expect(line.hasLimitIssue).toBe(true);
    });
  });

  describe("updateEffectModels", () => {
    it("leaves effectModels empty when getEffects has no entries", () => {
      jest.spyOn(tooltip, "getEffects").mockReturnValue({});
      const model = {
        multiplyEffects: false,
        metadata: { on: 0 },
        effectModels: null,
      };
      tooltip.updateEffectModels(model);
      expect(model.effectModels).toEqual([]);
    });

    it("builds effectModels from getEffects entries", () => {
      jest.spyOn(tooltip, "getEffects").mockReturnValue({
        productionRatio: 0.05,
      });
      game.getEffectMeta.mockReturnValue({ calculation: "linear" });
      game.getEffectDisplayParams.mockReturnValue({ name: "productionRatio" });
      const model = {
        multiplyEffects: false,
        metadata: { on: 0 },
        effectModels: null,
      };
      tooltip.updateEffectModels(model);
      expect(model.effectModels).toEqual([{ name: "productionRatio" }]);
    });

    it("shows the projected per-unit value when the multiplier is off", () => {
      jest.spyOn(tooltip, "getEffects").mockReturnValue({
        productionRatio: 0.05,
      });
      jest.spyOn(tooltip, "getTotalEffects").mockReturnValue({
        productionRatio: 5,
      });
      const model = {
        multiplyEffects: false,
        metadata: { on: 100 },
        effectModels: null,
      };
      tooltip.updateEffectModels(model);
      expect(game.getEffectDisplayParams).toHaveBeenCalledWith(
        "productionRatio",
        0.05,
        false,
      );
    });

    it("shows the whole-stack totals when the multiplier is on", () => {
      jest.spyOn(tooltip, "getEffects").mockReturnValue({
        productionRatio: 0.05,
      });
      jest.spyOn(tooltip, "getTotalEffects").mockReturnValue({
        productionRatio: 5,
      });
      game.ui.isEffectMultiplierEnabled.mockReturnValue(true);
      const model = {
        multiplyEffects: true,
        metadata: { on: 100 },
        effectModels: null,
      };
      tooltip.updateEffectModels(model);
      expect(game.getEffectDisplayParams).toHaveBeenCalledWith(
        "productionRatio",
        5,
        false,
      );
    });
  });
});
