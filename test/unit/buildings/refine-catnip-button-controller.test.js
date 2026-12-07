// Unit tests for RefineCatnipButtonController (src/components/buildings) — the
// core Refine catnip button and its x100 bulk-refine link.
import { createFakeGame } from "@/test/helpers/fake-game";
import { ButtonController } from "@/src/components/ButtonController";
import { RefineCatnipButtonController } from "@/src/components/buildings/RefineCatnipButtonController";

describe("RefineCatnipButtonController", () => {
  let game;
  let controller;

  function catnipStore(value) {
    game.resPool.get = jest.fn((name) => ({
      name,
      title: name,
      value: name === "catnip" ? value : 0,
      maxValue: 5000,
      unlocked: true,
    }));
  }

  beforeEach(() => {
    game = createFakeGame();
    game.getResCraftRatio = jest.fn(() => 0);
    game.fulfillment.get = jest.fn(() => ({
      lines: [{ name: "catnip", val: 100 }],
    }));
    controller = new RefineCatnipButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is a module class", () => {
    expect(typeof RefineCatnipButtonController).toBe("function");
  });

  it("inherits from ButtonController", () => {
    expect(controller).toBeInstanceOf(ButtonController);
  });

  describe("fetchModel", () => {
    it("builds the x100 link", () => {
      catnipStore(10000);
      const model = controller.fetchModel({
        prices: [{ name: "catnip", val: 100 }],
      });

      expect(model.x100Link.title).toBe("x100");
      expect(model.x100Link.visible).toBe(true);
    });

    it("hides the x100 link below 100x the refine cost", () => {
      catnipStore(500);
      const model = controller.fetchModel({
        prices: [{ name: "catnip", val: 100 }],
      });

      expect(model.x100Link.visible).toBe(false);
    });
  });

  describe("getLinks", () => {
    it("returns the x100 link", () => {
      catnipStore(10000);
      const model = controller.fetchModel({
        prices: [{ name: "catnip", val: 100 }],
      });

      expect(controller.getLinks(model)).toEqual([model.x100Link]);
    });
  });
});
