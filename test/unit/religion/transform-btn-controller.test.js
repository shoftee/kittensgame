import { classes } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

describe("classes.ui.religion.TransformBtnController", () => {
  let game;
  let controller;

  class TestTransformController
    extends classes.ui.religion.TransformBtnController
  {
    _gain() {
      return { gainResName: "tears", gainPerBatch: 1 };
    }
    _log() {
      return {
        overcapMsgID: "religion.sacrificeBtn.sacrifice.msg.overcap",
        logTextID: "religion.sacrificeBtn.sacrifice.msg",
        logfilterID: "unicornSacrifice",
      };
    }
  }

  beforeEach(() => {
    game = createFakeGame({
      religion: {
        id: 2,
        _getCanAfford: jest.fn(() => 1000),
        _convert: jest.fn(() => true),
      },
      resPool: {
        get: jest.fn((name) => ({
          name,
          title: name,
          value: 5000,
          maxValue: 0,
        })),
        hasRes: jest.fn(() => true),
        isStorageLimited: jest.fn(() => false),
        addResEvent: jest.fn(),
        payPrices: jest.fn(),
        resources: [],
      },
      bld: { get: jest.fn(), refineCatnip: jest.fn() },
      stats: { getStat: jest.fn(() => ({ val: 0 })) },
      getEffect: jest.fn(() => 0),
    });
    game.opts.showNonApplicableButtons = true;
    controller = new TestTransformController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.religion.TransformBtnController");
  });

  describe("cost and log", () => {
    it("derives the cost from the model's price and the controller opts", () => {
      const model = { prices: [{ name: "unicorns", val: 500 }] };
      controller.getCanAfford(model);

      expect(game.religion._getCanAfford).toHaveBeenCalledWith({
        spendResName: "unicorns",
        spendResVal: 500,
        gainResName: "tears",
        gainPerBatch: 1,
      });
    });

    it("resolves gainPerBatch from _gain at conversion time", () => {
      jest
        .spyOn(controller, "_gain")
        .mockReturnValue({ gainResName: "tears", gainPerBatch: 36 });
      const model = { prices: [{ name: "unicorns", val: 500 }] };
      controller.getCanAfford(model);

      expect(game.religion._getCanAfford).toHaveBeenCalledWith(
        expect.objectContaining({ gainPerBatch: 36 }),
      );
    });

    it("returns whatever the engine says is affordable", () => {
      game.religion._getCanAfford.mockReturnValue(7);
      const model = { prices: [{ name: "unicorns", val: 500 }] };

      expect(controller.getCanAfford(model)).toBe(7);
    });
  });

  describe("buyItem", () => {
    function modelFor(enabled = true, val = 500) {
      return {
        options: { prices: [{ name: "unicorns", val }] },
        enabled,
        prices: [{ name: "unicorns", val }],
      };
    }

    it("hands one batch to the engine and reports success", () => {
      const result = controller.buyItem(modelFor(), {});

      expect(result).toEqual({ itemBought: true, reason: "paid-for" });
      expect(game.religion._convert).toHaveBeenCalledWith(
        expect.objectContaining({ spendResName: "unicorns", spendResVal: 500 }),
        1,
        {
          overcapMsgID: "religion.sacrificeBtn.sacrifice.msg.overcap",
          logTextID: "religion.sacrificeBtn.sacrifice.msg",
          logfilterID: "unicornSacrifice",
        },
      );
    });

    it("refuses to transform when unaffordable", () => {
      game.resPool.hasRes.mockReturnValue(false);

      const result = controller.buyItem(modelFor(), {});

      expect(result).toEqual({ itemBought: false, reason: "cannot-afford" });
      expect(game.religion._convert).not.toHaveBeenCalled();
    });

    it("refuses a disabled model without touching the engine", () => {
      const result = controller.buyItem(modelFor(false), {});

      expect(result).toEqual({ itemBought: false, reason: "not-enabled" });
      expect(game.religion._convert).not.toHaveBeenCalled();
    });

    it("transforms a bigger batch on shift-click", () => {
      controller.buyItem(modelFor(true, 100), { shiftKey: true });

      expect(game.religion._convert).toHaveBeenCalledWith(
        expect.anything(),
        10000,
        expect.anything(),
      );
    });

    it("transforms a batch of opts.batchSize on ctrl-click", () => {
      controller.buyItem(modelFor(true, 100), { ctrlKey: true });

      expect(game.religion._convert).toHaveBeenCalledWith(
        expect.anything(),
        game.opts.batchSize,
        expect.anything(),
      );
    });

    it("reports cannot-afford when the engine declines the conversion", () => {
      game.religion._convert.mockReturnValue(false);

      const result = controller.buyItem(modelFor(), {});

      expect(result).toEqual({ itemBought: false, reason: "cannot-afford" });
    });
  });

  describe("_transform", () => {
    it("passes the engine's verdict straight through", () => {
      game.religion._convert.mockReturnValue(false);
      const model = { prices: [{ name: "unicorns", val: 500 }] };

      expect(controller._transform(model, 2)).toBe(false);
    });
  });

  describe("transform / transformFixed", () => {
    it("divides the affordable count by the divider", () => {
      game.religion._getCanAfford.mockReturnValue(9);
      const model = { prices: [{ name: "unicorns", val: 100 }] };

      controller.transform(model, 2, null, () => {});

      expect(game.religion._convert).toHaveBeenCalledWith(
        expect.anything(),
        4,
        expect.anything(),
      );
    });

    it("reports success through the callback", () => {
      const model = { prices: [{ name: "unicorns", val: 100 }] };
      controller.transformFixed(model, 3, null, (bought, res) => {
        expect(bought).toBe(true);
        expect(res).toEqual({ reason: "paid-for" });
      });
    });

    it("reports cannot-afford without converting when asked for less than one", () => {
      const model = { prices: [{ name: "unicorns", val: 100 }] };
      controller.transformFixed(model, 0, null, (bought, res) => {
        expect(bought).toBe(false);
        expect(res).toEqual({ reason: "cannot-afford" });
      });
      expect(game.religion._convert).not.toHaveBeenCalled();
    });
  });

  describe("getLinks", () => {
    it("returns the all, half, and fifth links in render order", () => {
      const model = controller.fetchModel({
        prices: [{ name: "unicorns", val: 100 }],
      });

      expect(controller.getLinks(model)).toEqual([
        model.allLink,
        model.halfLink,
        model.fifthLink,
      ]);
    });
  });
});
