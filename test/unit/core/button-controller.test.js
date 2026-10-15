// Unit tests for ButtonController.
import { com } from "@/test/helpers/namespaces";
import { createFakeGame } from "@/test/helpers/fake-game";
import { renderLabel } from "@/test/helpers/render-label";
import { ButtonController } from "@/src/components/ButtonController";

describe("ButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new ButtonController(game);
  });

  it("has no classic dotted path", () => {
    expect(typeof ButtonController).toBe("function");
    expect(com.nuclearunicorn.game.ui.ButtonController).toBeUndefined();
  });

  describe("getName", () => {
    it("wraps model.options.name in a label when controllerOpts.getName is undefined", () => {
      const model = { options: { name: "Test Button" } };
      const name = renderLabel(controller.getName(model));
      expect(name).toBe(
        '<div class="label"><span class="label-content">Test Button</span></div>',
      );
    });

    it("returns controllerOpts.getName result when defined", () => {
      const namedController = new ButtonController(game, {
        getName: () => "Custom Name",
      });
      const model = { options: { name: "Test Button" } };
      const name = namedController.getName(model);
      expect(name).toBe("Custom Name");
    });
  });

  describe("getDescription", () => {
    it("returns model.options.description", () => {
      const model = { options: { description: "A test button" } };
      const description = controller.getDescription(model);
      expect(description).toBe("A test button");
    });
  });

  describe("getType", () => {
    it("returns model.options.type", () => {
      const model = { options: { type: "test" } };
      const type = controller.getType(model);
      expect(type).toBe("test");
    });
  });

  describe("getPrices", () => {
    it("returns model.options.prices when defined", () => {
      const model = { options: { prices: [{ name: "wood", val: 10 }] } };
      const prices = controller.getPrices(model);
      expect(prices).toEqual([{ name: "wood", val: 10 }]);
    });

    it("returns empty array when model.options.prices is undefined", () => {
      const model = { options: {} };
      const prices = controller.getPrices(model);
      expect(prices).toEqual([]);
    });

    it("returns empty array when model.options.prices is null", () => {
      const model = { options: { prices: null } };
      const prices = controller.getPrices(model);
      expect(prices).toEqual([]);
    });
  });

  describe("hasResources", () => {
    it("returns true when all resources are available", () => {
      const model = { options: { prices: [{ name: "wood", val: 10 }] } };
      jest.spyOn(game.resPool, "hasRes").mockReturnValue(true);
      const hasResources = controller.hasResources(model);
      expect(hasResources).toBe(true);
      expect(game.resPool.hasRes).toHaveBeenCalledWith([
        { name: "wood", val: 10 },
      ]);
    });

    it("returns false when any resource is missing", () => {
      const model = { options: { prices: [{ name: "wood", val: 10 }] } };
      jest.spyOn(game.resPool, "hasRes").mockReturnValue(false);
      const hasResources = controller.hasResources(model);
      expect(hasResources).toBe(false);
    });
  });

  describe("updateEnabled", () => {
    it("sets model.enabled based on hasResources", () => {
      const model = { options: { prices: [{ name: "wood", val: 10 }] } };
      jest.spyOn(controller, "hasResources").mockReturnValue(true);
      controller.updateEnabled(model);
      expect(model.enabled).toBe(true);
    });

    it("sets highlightUnavailable based on game.opts", () => {
      const model = { options: { prices: [{ name: "wood", val: 10 }] } };
      game.opts.highlightUnavailable = true;
      jest.spyOn(controller, "hasResources").mockReturnValue(false);
      controller.updateEnabled(model);
      expect(model.highlightUnavailable).toBe(true);
    });
  });

  describe("updateVisible", () => {
    it("does nothing by default", () => {
      const model = { options: { race: { name: "lizards" } }, visible: false };
      controller.updateVisible(model);
      expect(model.visible).toBe(false); // unchanged
    });
  });

  describe("defaults", () => {
    it("sets simplePrices to true", () => {
      expect(controller.defaults().simplePrices).toBe(true);
    });

    it("sets hasResourceHover to false", () => {
      expect(controller.defaults().hasResourceHover).toBe(false);
    });

    it("sets tooltipName to false", () => {
      expect(controller.defaults().tooltipName).toBe(false);
    });
  });

  describe("effect accessors", () => {
    it("getFlavor returns undefined", () => {
      expect(controller.getFlavor({})).toBeUndefined();
    });

    it("getEffects returns undefined", () => {
      expect(controller.getEffects({})).toBeUndefined();
    });

    it("getTotalEffects returns undefined", () => {
      expect(controller.getTotalEffects({})).toBeUndefined();
    });

    it("projectEffectValue returns the value unchanged", () => {
      expect(controller.projectEffectValue({}, "foo", 7)).toBe(7);
    });
  });

  describe("getLinks", () => {
    it("returns no links by default", () => {
      expect(controller.getLinks({})).toEqual([]);
    });
  });

  describe("createPriceLineModel", () => {
    it("delegates to _createPriceLineModel with model.simplePrices", () => {
      const model = { simplePrices: true };
      const price = { name: "wood", val: 10 };
      game.resPool.get.mockReturnValue({
        name: "wood",
        title: "Wood",
        value: 100,
        maxValue: 1000,
        craftable: false,
      });
      const line = controller.createPriceLineModel(model, price);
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
      const line = controller.createPriceLineModel(model, {
        name: "wood",
        val: 10,
      });
      expect(line.hasResources).toBe(false);
    });
  });

  describe("_createPriceLineModel", () => {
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
      const line = controller._createPriceLineModel(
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
      const line = controller._createPriceLineModel(
        { name: "minerals", val: 10, baseVal: 10 },
        true,
      );
      expect(line.hasLimitIssue).toBe(true);
    });
  });

  describe("updateEffectModels", () => {
    it("leaves effectModels empty when getEffects has no entries", () => {
      jest.spyOn(controller, "getEffects").mockReturnValue({});
      const model = {
        multiplyEffects: false,
        metadata: { on: 0 },
        effectModels: null,
      };
      controller.updateEffectModels(model);
      expect(model.effectModels).toEqual([]);
    });

    it("builds effectModels from getEffects entries", () => {
      jest.spyOn(controller, "getEffects").mockReturnValue({
        productionRatio: 0.05,
      });
      game.getEffectMeta.mockReturnValue({ calculation: "linear" });
      game.getEffectDisplayParams.mockReturnValue({ name: "productionRatio" });
      const model = {
        multiplyEffects: false,
        metadata: { on: 0 },
        effectModels: null,
      };
      controller.updateEffectModels(model);
      expect(model.effectModels).toEqual([{ name: "productionRatio" }]);
    });

    it("shows the projected per-unit value when the multiplier is off", () => {
      jest.spyOn(controller, "getEffects").mockReturnValue({
        productionRatio: 0.05,
      });
      jest.spyOn(controller, "getTotalEffects").mockReturnValue({
        productionRatio: 5,
      });
      const model = {
        multiplyEffects: false,
        metadata: { on: 100 },
        effectModels: null,
      };
      controller.updateEffectModels(model);
      expect(game.getEffectDisplayParams).toHaveBeenCalledWith(
        "productionRatio",
        0.05,
        false,
      );
    });

    it("shows the whole-stack totals when the multiplier is on", () => {
      jest.spyOn(controller, "getEffects").mockReturnValue({
        productionRatio: 0.05,
      });
      jest.spyOn(controller, "getTotalEffects").mockReturnValue({
        productionRatio: 5,
      });
      game.ui.isEffectMultiplierEnabled.mockReturnValue(true);
      const model = {
        multiplyEffects: true,
        metadata: { on: 100 },
        effectModels: null,
      };
      controller.updateEffectModels(model);
      expect(game.getEffectDisplayParams).toHaveBeenCalledWith(
        "productionRatio",
        5,
        false,
      );
    });
  });
});
