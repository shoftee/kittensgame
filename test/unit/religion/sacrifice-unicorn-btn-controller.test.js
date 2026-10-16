import { createFakeGame } from "@/test/helpers/fake-game";
import { SacrificeUnicornBtnController } from "@/src/components/religion/SacrificeUnicornBtnController";

describe("SacrificeUnicornBtnController", () => {
  let game;
  let controller;
  let statStore;

  beforeEach(() => {
    statStore = { val: 0 };
    game = createFakeGame({
      bld: {
        get: jest.fn((name) => ({ on: name === "ziggurat" ? 4 : 0 })),
      },
      religion: {
        _convert: jest.fn(() => true),
      },
      stats: {
        getStat: jest.fn(() => statStore),
      },
      resPool: {
        get: jest.fn((name) =>
          name === "unicorns"
            ? { name: "unicorns", title: "Unicorns", value: 2500, maxValue: 0 }
            : { name: "tears", title: "Tears", value: 0, maxValue: 0 },
        ),
        hasRes: jest.fn(() => true),
        isStorageLimited: jest.fn(() => false),
        addResEvent: jest.fn(),
        payPrices: jest.fn(),
        resources: [],
      },
    });
    game.fulfillment.getAffordableAmount = jest.fn(() => 4);
    controller = new SacrificeUnicornBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("owns the sacrifice name, description, and prices", () => {
    const model = controller.fetchModel({});
    expect(model.name).toBe("$religion.sacrificeBtn.label$");
    expect(model.description).toBe("$religion.sacrificeBtn.desc$");
    expect(model.prices).toEqual([{ name: "unicorns", val: 2500 }]);
  });

  it("gains tears scaled by the ziggurat count", () => {
    expect(controller._gain()).toEqual({
      gainResName: "tears",
      gainPerBatch: 4,
    });
  });

  it("credits sacrificed unicorns to the stat on gain", () => {
    const model = controller.fetchModel({});
    controller._transform(model, 1);
    expect(statStore.val).toBe(2500);
  });

  it("uses the sacrifice log, filter, and overcap message ids", () => {
    expect(controller._log()).toEqual({
      overcapMsgID: "religion.sacrificeBtn.sacrifice.msg.overcap",
      logTextID: "religion.sacrificeBtn.sacrifice.msg",
      logfilterID: "unicornSacrifice",
    });
  });
});
