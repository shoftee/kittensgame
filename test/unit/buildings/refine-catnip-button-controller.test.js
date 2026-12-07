// Unit tests for classes.game.ui.RefineCatnipButtonController — the core
// Refine catnip button and its x100 bulk-refine link.
import { classes } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

describe("classes.game.ui.RefineCatnipButtonController", () => {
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
    controller = new classes.game.ui.RefineCatnipButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.game.ui.RefineCatnipButtonController");
  });

  it("inherits from ButtonController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonController,
    );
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
