// Unit tests for com.nuclearunicorn.game.ui.ButtonController.
import { com } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";

describe("com.nuclearunicorn.game.ui.ButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new com.nuclearunicorn.game.ui.ButtonController(game);
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.ButtonController");
  });

  describe("getName", () => {
    it("returns model.options.name when controllerOpts.getName is undefined", () => {
      const model = { options: { name: "Test Button" } };
      const name = controller.getName(model);
      expect(name).toBe("Test Button");
    });

    it("returns controllerOpts.getName result when defined", () => {
      const namedController = new com.nuclearunicorn.game.ui.ButtonController(
        game,
        { getName: () => "Custom Name" },
      );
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
});

describe("com.nuclearunicorn.game.ui.ButtonModernController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new com.nuclearunicorn.game.ui.ButtonModernController(game);
  });

  test("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.ButtonModernController");
  });

  describe("defaults", () => {
    test("sets simplePrices to true", () => {
      expect(controller.defaults().simplePrices).toBe(true);
    });

    test("sets hasResourceHover to false", () => {
      expect(controller.defaults().hasResourceHover).toBe(false);
    });

    test("sets tooltipName to false", () => {
      expect(controller.defaults().tooltipName).toBe(false);
    });
  });

  describe("effect accessors", () => {
    test("getFlavor returns undefined", () => {
      expect(controller.getFlavor({})).toBeUndefined();
    });

    test("getEffects returns undefined", () => {
      expect(controller.getEffects({})).toBeUndefined();
    });

    test("getTotalEffects returns undefined", () => {
      expect(controller.getTotalEffects({})).toBeUndefined();
    });

    test("getNextEffectValue returns undefined", () => {
      expect(controller.getNextEffectValue({}, "foo")).toBeUndefined();
    });
  });

  describe("createPriceLineModel", () => {
    test("delegates to _createPriceLineModel with model.simplePrices", () => {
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

    test("marks a resource as not affordable when value is below cost", () => {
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
    test("shows an asterisk and hasLimitIssue for infinity-valued prices", () => {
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

    test("shows hasLimitIssue when price exceeds the resource cap", () => {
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
    test("leaves effectModels empty when getEffects has no entries", () => {
      jest.spyOn(controller, "getEffects").mockReturnValue({});
      const model = {
        multiplyEffects: false,
        metadata: { on: 0 },
        effectModels: null,
      };
      controller.updateEffectModels(model);
      expect(model.effectModels).toEqual([]);
    });

    test("builds effectModels from getEffects entries", () => {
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
  });
});

function createFakeGame() {
  return {
    resPool: {
      get: jest.fn((_name) => ({ value: 100, maxValue: 1000, unlocked: true })),
      hasRes: jest.fn(),
      isStorageLimited: jest.fn(),
    },
    opts: { highlightUnavailable: false },
    getEffect: jest.fn(),
    getEffectMeta: jest.fn(),
    getEffectDisplayParams: jest.fn(),
    getLimitedDR: jest.fn((effect) => effect),
    calendar: {
      cycleEffectsBasics: jest.fn(),
    },
    getDisplayValueExt: jest.fn((val) => String(val)),
    getResourcePerTick: jest.fn(),
    getTicksPerSecondUI: jest.fn(() => 1),
    toDisplaySeconds: jest.fn(),
    getResCraftRatio: jest.fn(),
    village: { getKittens: jest.fn() },
    workshop: { getCraft: jest.fn(), getCraftPrice: jest.fn() },
    science: { get: jest.fn(), getPolicy: jest.fn() },
    religion: { getHasUnlockedUnicornSacrifice: jest.fn() },
    bld: { get: jest.fn(), refineCatnip: jest.fn() },
    msg: jest.fn(),
    ui: {
      render: jest.fn(),
      isEffectMultiplierEnabled: jest.fn(() => false),
      confirm: jest.fn(),
      unlockScheme: jest.fn(),
    },
    upgrade: jest.fn(),
    unlock: jest.fn(),
    onLeavingIW: jest.fn(),
    setUI: jest.fn(),
    resetState: jest.fn(),
    calculateAllEffects: jest.fn(),
    updateOptionsUI: jest.fn(),
    render: jest.fn(),
  };
}
