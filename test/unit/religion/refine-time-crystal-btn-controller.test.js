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
      },
    });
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
    expect(controller.controllerOpts.gainedResource).toBe("relic");
    expect(controller.controllerOpts.gainMultiplier.call(controller)).toBe(2);
  });

  it("uses the tc refine log ids", () => {
    expect(controller.controllerOpts.logTextID).toBe(
      "religion.refineTCsBtn.refine.msg",
    );
    expect(controller.controllerOpts.logfilterID).toBe("tcRefine");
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
