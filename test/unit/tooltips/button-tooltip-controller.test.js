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

  describe("options", () => {
    it("defaults to hidden name, detailed prices, no effect multiplier", () => {
      expect(tooltip.showName({})).toBe(false);
      expect(tooltip.simplePrices({})).toBe(true);
      expect(tooltip.multiplyEffects({})).toBe(false);
    });

    it("shows the name when the showName option is set", () => {
      const named = new ButtonTooltipController({ showName: true });
      expect(named.showName({})).toBe(true);
    });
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
    it("delegates to buildPriceLineModel with the simplePrices option", () => {
      const model = {};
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
      const tooltip = new ButtonTooltipController({ simplePrices: false });
      game.resPool.get.mockReturnValue({
        name: "wood",
        title: "Wood",
        value: 5,
        maxValue: 1000,
        craftable: false,
      });
      const line = tooltip.createPriceLineModel(
        {},
        {
          name: "wood",
          val: 10,
        },
      );
      expect(line.hasResources).toBe(false);
    });
  });

  describe("buildPriceLineModel", () => {
    it("converts tick eta to seconds at display time", () => {
      game.resPool.get.mockReturnValue({
        name: "wood",
        title: "Wood",
        value: 40,
        maxValue: 1000,
        craftable: false,
      });
      game.getResourcePerTick.mockReturnValue(2);
      game.getTicksPerSecondUI.mockReturnValue(2);
      game.toDisplaySeconds.mockImplementation((s) => "[" + s + "]");

      const line = tooltip.buildPriceLineModel(
        { name: "wood", val: 100 },
        false,
      );

      // 60 short at 2/tick = 30 ticks; 2 UI ticks per second -> 15s
      expect(line.displayValue).toContain("[15]");
    });

    it("shows an asterisk for infinity-valued prices", () => {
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
      expect(line.displayValue).toContain("*");
    });

    it("shows an asterisk when price exceeds the resource cap", () => {
      game.resPool.get.mockReturnValue({
        name: "minerals",
        title: "Minerals",
        value: 5,
        maxValue: 8,
        craftable: false,
      });
      const line = tooltip.buildPriceLineModel(
        { name: "minerals", val: 10, baseVal: 10 },
        false,
      );
      expect(line.displayValue).toContain("*");
    });
  });

  describe("updateEffectModels", () => {
    it("leaves effectModels empty when getEffects has no entries", () => {
      jest.spyOn(tooltip, "getEffects").mockReturnValue({});
      const model = {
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
      const tooltip = new ButtonTooltipController({ multiplyEffects: true });
      jest.spyOn(tooltip, "getEffects").mockReturnValue({
        productionRatio: 0.05,
      });
      jest.spyOn(tooltip, "getTotalEffects").mockReturnValue({
        productionRatio: 5,
      });
      game.ui.isEffectMultiplierEnabled.mockReturnValue(true);
      const model = {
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
