import { createFakeGame } from "@/test/helpers/fake-game";
import { RefineTimeCrystalBtnController } from "@/src/components/religion/RefineTimeCrystalBtnController";

describe("RefineTimeCrystalBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      religion: {
        id: 2,
        getZU: jest.fn(() => ({
          getEffectiveValue: jest.fn(() => 2),
        })),
        _convert: jest.fn(() => true),
      },
    });
    game.fulfillment.getAffordableAmount = jest.fn(() => 4);
    controller = new RefineTimeCrystalBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("owns the refine name, description, and prices", () => {
    const model = controller.fetchModel({});
    expect(model.name).toBe("$religion.refineTCsBtn.label$");
    expect(model.description).toBe("$religion.refineTCsBtn.desc$");
    expect(model.prices).toEqual([{ name: "timeCrystal", val: 25 }]);
  });

  it("gains relics scaled by the refine ratio and black pyramid", () => {
    game.getEffect.mockReturnValue(0.5);
    expect(controller._gain()).toEqual({
      gainResName: "relic",
      gainPerBatch: 2,
    });
  });

  it("uses the tc refine log ids", () => {
    expect(controller._log()).toEqual({
      logTextID: "religion.refineTCsBtn.refine.msg",
      logfilterID: "tcRefine",
    });
  });

  it("is visible while the price is covered", () => {
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);

    jest.spyOn(controller, "hasResources").mockReturnValue(false);
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});
