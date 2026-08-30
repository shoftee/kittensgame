// Unit tests for com.nuclearunicorn.game.ui.ButtonController.
import { com } from "../helpers/namespaces";

describe("com.nuclearunicorn.game.ui.ButtonController", () => {
  let game;

  beforeEach(() => {
    game = createFakeGame();
  });

  test("is registered under its dotted path", () => {
    const ctor = com.nuclearunicorn.game.ui.ButtonController;
    expect(ctor).toBeDefined();
    expect(ctor.prototype.declaredClass).toBe(
      "com.nuclearunicorn.game.ui.ButtonController",
    );
  });

  describe("getName", () => {
    test("returns model.options.name when controllerOpts.getName is undefined", () => {
      const controller = new com.nuclearunicorn.game.ui.ButtonController(game);
      const model = { options: { name: "Test Button" } };
      const name = controller.getName(model);
      expect(name).toBe("Test Button");
    });

    test("returns controllerOpts.getName result when defined", () => {
      const controller = new com.nuclearunicorn.game.ui.ButtonController(game, {
        getName: () => "Custom Name",
      });
      const model = { options: { name: "Test Button" } };
      const name = controller.getName(model);
      expect(name).toBe("Custom Name");
    });
  });

  describe("getDescription", () => {
    test("returns model.options.description", () => {
      const controller = new com.nuclearunicorn.game.ui.ButtonController(game);
      const model = { options: { description: "A test button" } };
      const description = controller.getDescription(model);
      expect(description).toBe("A test button");
    });
  });

  describe("getType", () => {
    test("returns model.options.type", () => {
      const controller = new com.nuclearunicorn.game.ui.ButtonController(game);
      const model = { options: { type: "test" } };
      const type = controller.getType(model);
      expect(type).toBe("test");
    });
  });

  describe("getPrices", () => {
    test("returns model.options.prices when defined", () => {
      const controller = new com.nuclearunicorn.game.ui.ButtonController(game);
      const model = { options: { prices: [{ name: "wood", val: 10 }] } };
      const prices = controller.getPrices(model);
      expect(prices).toEqual([{ name: "wood", val: 10 }]);
    });

    test("returns empty array when model.options.prices is undefined", () => {
      const controller = new com.nuclearunicorn.game.ui.ButtonController(game);
      const model = { options: {} };
      const prices = controller.getPrices(model);
      expect(prices).toEqual([]);
    });

    test("returns empty array when model.options.prices is null", () => {
      const controller = new com.nuclearunicorn.game.ui.ButtonController(game);
      const model = { options: { prices: null } };
      const prices = controller.getPrices(model);
      expect(prices).toEqual([]);
    });
  });

  describe("hasResources", () => {
    test("returns true when all resources are available", () => {
      const controller = new com.nuclearunicorn.game.ui.ButtonController(game);
      const model = { options: { prices: [{ name: "wood", val: 10 }] } };
      jest.spyOn(game.resPool, "hasRes").mockReturnValue(true);
      const hasResources = controller.hasResources(model);
      expect(hasResources).toBe(true);
      expect(game.resPool.hasRes).toHaveBeenCalledWith([
        { name: "wood", val: 10 },
      ]);
    });

    test("returns false when any resource is missing", () => {
      const controller = new com.nuclearunicorn.game.ui.ButtonController(game);
      const model = { options: { prices: [{ name: "wood", val: 10 }] } };
      jest.spyOn(game.resPool, "hasRes").mockReturnValue(false);
      const hasResources = controller.hasResources(model);
      expect(hasResources).toBe(false);
    });
  });

  describe("updateEnabled", () => {
    test("sets model.enabled based on hasResources", () => {
      const controller = new com.nuclearunicorn.game.ui.ButtonController(game);
      const model = { options: { prices: [{ name: "wood", val: 10 }] } };
      jest.spyOn(controller, "hasResources").mockReturnValue(true);
      controller.updateEnabled(model);
      expect(model.enabled).toBe(true);
    });

    test("sets highlightUnavailable based on game.opts", () => {
      const controller = new com.nuclearunicorn.game.ui.ButtonController(game);
      const model = { options: { prices: [{ name: "wood", val: 10 }] } };
      game.opts.highlightUnavailable = true;
      jest.spyOn(controller, "hasResources").mockReturnValue(false);
      controller.updateEnabled(model);
      expect(model.highlightUnavailable).toBe(true);
    });
  });

  describe("updateVisible", () => {
    test("does nothing by default", () => {
      const controller = new com.nuclearunicorn.game.ui.ButtonController(game);
      const model = { options: { race: { name: "lizards" } }, visible: false };
      controller.updateVisible(model);
      expect(model.visible).toBe(false); // unchanged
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
    getDisplayValueExt: jest.fn((val) => String(val)),
    getResourcePerTick: jest.fn(),
    getTicksPerSecondUI: jest.fn(),
    toDisplaySeconds: jest.fn(),
    getResCraftRatio: jest.fn(),
    village: { getKittens: jest.fn() },
    workshop: { getCraft: jest.fn(), getCraftPrice: jest.fn() },
    science: { get: jest.fn() },
    religion: { getHasUnlockedUnicornSacrifice: jest.fn() },
    bld: { refineCatnip: jest.fn() },
    msg: jest.fn(),
    setUI: jest.fn(),
    resetState: jest.fn(),
    calculateAllEffects: jest.fn(),
    updateOptionsUI: jest.fn(),
    render: jest.fn(),
    ui: { render: jest.fn() },
  };
}
