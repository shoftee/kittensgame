import { expectRegistered } from "@/test/helpers/dojo";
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
      stats: {
        getStat: jest.fn(() => statStore),
      },
    });
    controller = new SacrificeUnicornBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.religion.SacrificeUnicornBtnController");
  });

  it("owns the sacrifice name, description, and prices", () => {
    const model = controller.fetchModel({});
    expect(model.name).toBe("$religion.sacrificeBtn.label$");
    expect(model.description).toBe("$religion.sacrificeBtn.desc$");
    expect(model.prices).toEqual([{ name: "unicorns", val: 2500 }]);
  });

  it("gains tears scaled by the ziggurat count", () => {
    expect(controller.controllerOpts.gainedResource).toBe("tears");
    expect(controller.controllerOpts.gainMultiplier.call(controller)).toBe(4);
  });

  it("counts sacrificed unicorns through the stat on gain", () => {
    controller.controllerOpts.applyAtGain.call(controller, 2500);
    expect(statStore.val).toBe(2500);
  });

  it("uses the sacrifice log, filter, and overcap message ids", () => {
    expect(controller.controllerOpts.logTextID).toBe(
      "religion.sacrificeBtn.sacrifice.msg",
    );
    expect(controller.controllerOpts.logfilterID).toBe("unicornSacrifice");
    expect(controller.controllerOpts.overcapMsgID).toBe(
      "religion.sacrificeBtn.sacrifice.msg.overcap",
    );
  });
});
