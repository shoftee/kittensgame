import { createFakeGame } from "@/test/helpers/fake-game";
import { TurnHolyGenocideOffButtonController } from "@/src/components/science/TurnHolyGenocideOffButtonController";

describe("TurnHolyGenocideOffButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      religion: {
        activeHolyGenocide: 0,
        getTU: jest.fn(() => ({ on: 0 })),
      },
    });
    controller = new TurnHolyGenocideOffButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is an ES module class", () => {
    expect(typeof TurnHolyGenocideOffButtonController).toBe("function");
  });

  it("owns its name and description", () => {
    const model = controller.fetchModel({});

    expect(model.name).toBe("$prestige.btn.turnHGOff.label$");
    expect(model.description).toBe("$prestige.btn.turnHGOff.desc$");
  });

  it("turns holy genocide off on click", () => {
    game.religion.turnHGOff = jest.fn();

    controller.clickHandler({}, {});

    expect(game.religion.turnHGOff).toHaveBeenCalledTimes(1);
  });

  it("is hidden while no holy genocide is running", () => {
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });

  it("is visible while an active holy genocide is in progress", () => {
    game.religion.activeHolyGenocide = 2;
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });

  it("is visible while the holy genocide upgrade is toggled on", () => {
    game.religion.getTU.mockReturnValue({ on: 1 });
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });
});
