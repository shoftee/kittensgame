import { classes } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

describe("classes.ui.religion.SacrificeAlicornsBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new classes.ui.religion.SacrificeAlicornsBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.religion.SacrificeAlicornsBtnController");
  });

  it("owns the alicorn sacrifice name, description, and prices", () => {
    const model = controller.fetchModel({});
    expect(model.name).toBe("$religion.sacrificeAlicornsBtn.label$");
    expect(model.description).toBe("$religion.sacrificeAlicornsBtn.desc$");
    expect(model.prices).toEqual([{ name: "alicorn", val: 25 }]);
  });

  it("gains time crystals boosted by the tc refine ratio", () => {
    game.getEffect.mockReturnValue(0.5);
    expect(controller.controllerOpts.gainedResource).toBe("timeCrystal");
    expect(controller.controllerOpts.gainMultiplier.call(controller)).toBe(1.5);
  });

  it("unlocks the alicorn-scaled ziggurat upgrades on gain", () => {
    controller.controllerOpts.applyAtGain.call(controller, 0);
    expect(game.upgrade).toHaveBeenCalledWith({
      zigguratUpgrades: ["skyPalace", "unicornUtopia", "sunspire"],
    });
  });

  it("uses the alicorn sacrifice log ids", () => {
    expect(controller.controllerOpts.logTextID).toBe(
      "religion.sacrificeAlicornsBtn.sacrifice.msg",
    );
    expect(controller.controllerOpts.logfilterID).toBe("alicornSacrifice");
  });

  it("is visible while alicorns remain and time crystals are unlocked", () => {
    jest.spyOn(controller, "hasResources").mockReturnValue(false);
    game.resPool.get.mockImplementation((name) =>
      name === "alicorn"
        ? { value: 1, maxValue: 1000, unlocked: true }
        : { value: 0, maxValue: 1000, unlocked: true },
    );
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });

  it("is hidden without alicorns or the price covered", () => {
    jest.spyOn(controller, "hasResources").mockReturnValue(false);
    game.resPool.get.mockImplementation((name) =>
      name === "alicorn"
        ? { value: 0, maxValue: 1000, unlocked: true }
        : { value: 0, maxValue: 1000, unlocked: false },
    );
    const model = {};
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});
