import { createFakeGame } from "@/test/helpers/fake-game";
import { SacrificeAlicornsBtnController } from "@/src/components/religion/SacrificeAlicornsBtnController";

describe("SacrificeAlicornsBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      religion: {
        _convert: jest.fn(() => true),
      },
      resPool: {
        get: jest.fn((name) =>
          name === "alicorn"
            ? { name: "alicorn", title: "Alicorns", value: 25, maxValue: 0 }
            : {
                name: "timeCrystal",
                title: "Time Crystal",
                value: 0,
                maxValue: 0,
              },
        ),
        hasRes: jest.fn(() => true),
        isStorageLimited: jest.fn(() => false),
        addResEvent: jest.fn(),
        payPrices: jest.fn(),
        resources: [],
      },
    });
    game.fulfillment.getAffordableAmount = jest.fn(() => 4);
    controller = new SacrificeAlicornsBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("owns the alicorn sacrifice name, description, and prices", () => {
    const model = controller.fetchModel({});
    expect(model.name).toBe("$religion.sacrificeAlicornsBtn.label$");
    expect(model.description).toBe("$religion.sacrificeAlicornsBtn.desc$");
    expect(model.prices).toEqual([{ name: "alicorn", val: 25 }]);
  });

  it("gains time crystals boosted by the tc refine ratio", () => {
    game.getEffect.mockReturnValue(0.5);
    expect(controller._gain()).toEqual({
      gainResName: "timeCrystal",
      gainPerBatch: 1.5,
    });
  });

  it("unlocks the alicorn-scaled ziggurat upgrades on gain", () => {
    const model = controller.fetchModel({});
    controller._transform(model, 1);
    expect(game.upgrade).toHaveBeenCalledWith({
      zigguratUpgrades: ["skyPalace", "unicornUtopia", "sunspire"],
    });
  });

  it("uses the alicorn sacrifice log ids", () => {
    expect(controller._log()).toEqual({
      logTextID: "religion.sacrificeAlicornsBtn.sacrifice.msg",
      logfilterID: "alicornSacrifice",
    });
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
