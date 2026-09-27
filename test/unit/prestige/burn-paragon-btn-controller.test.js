import { createFakeGame } from "@/test/helpers/fake-game";
import { BurnParagonBtnController } from "@/src/components/science/BurnParagonBtnController";

describe("BurnParagonBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new BurnParagonBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is an ES module class", () => {
    expect(typeof BurnParagonBtnController).toBe("function");
  });

  it("owns its name and description", () => {
    const model = controller.fetchModel({});

    expect(model.name).toBe("$prestige.btn.burnParagon.label$");
    expect(model.description).toBe("$prestige.btn.burnParagon.desc$");
  });

  it("discards the paragon on click", () => {
    game.discardParagon = jest.fn();

    controller.clickHandler({}, {});

    expect(game.discardParagon).toHaveBeenCalledTimes(1);
  });

  it("is visible when the player has paragon to burn", () => {
    game.resPool.get.mockImplementation((name) => ({
      name,
      value: name === "paragon" ? 10 : 0,
    }));
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });

  it("is hidden when the player has no paragon", () => {
    game.resPool.get.mockImplementation((name) => ({
      name,
      value: 0,
    }));
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});
