// Unit tests for com.nuclearunicorn.game.ui.TechButtonController — the
// controller behind tech buttons in the science tab.
// Written test-first to pin behavior before the ES2015 class conversion.
import { com } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { TechButtonController } from "@/src/components/science/TechButtonController";

function techModel(overrides = {}) {
  return {
    options: { id: "archery" },
    metadata: {
      name: "archery",
      label: "Archery",
      unlocked: true,
      researched: false,
      prices: [{ name: "science", val: 50 }],
      ...overrides,
    },
  };
}

describe("com.nuclearunicorn.game.ui.TechButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    game.science.hideResearched = false;
    game.science.get = jest.fn();
    game.science.getPrices = jest.fn((tech) =>
      tech.prices.map((p) => ({ ...p })),
    );
    controller = new TechButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.TechButtonController");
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
    it("reports its type as tech", () => {
      expect(controller.getType()).toBe("tech");
    });
  });

  describe("getMetadata", () => {
    it("caches the tech metadata from game.science", () => {
      const tech = techModel().metadata;
      game.science.get.mockReturnValue(tech);
      const model = { options: { id: "archery" } };

      expect(controller.getMetadata(model)).toBe(tech);
      expect(controller.getMetadata(model)).toBe(tech);
      expect(game.science.get).toHaveBeenCalledTimes(1);
    });
  });

  describe("getPrices", () => {
    it("delegates pricing to game.science.getPrices with the tech metadata", () => {
      const model = techModel();

      const prices = controller.getPrices(model);

      expect(game.science.getPrices).toHaveBeenCalledWith(model.metadata);
      expect(prices).toEqual([{ name: "science", val: 50 }]);
    });
  });

  describe("updateVisible", () => {
    it("shows an unlocked tech", () => {
      const model = techModel();
      controller.updateVisible(model);
      expect(model.visible).toBe(true);
    });

    it("hides a locked tech", () => {
      const model = techModel({ unlocked: false });
      controller.updateVisible(model);
      expect(model.visible).toBe(false);
    });

    it("hides a researched tech when the panel hides researched ones", () => {
      game.science.hideResearched = true;
      const model = techModel({ researched: true });
      controller.updateVisible(model);
      expect(model.visible).toBe(false);
    });
  });
});
