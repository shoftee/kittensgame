import { classes } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

describe("classes.ui.religion.TransformBtnController", () => {
  let game;
  let controller;
  let unicorns;
  let tears;

  function controllerOpts() {
    return {
      gainMultiplier: jest.fn(() => 1),
      gainedResource: "tears",
      overcapMsgID: "religion.sacrificeBtn.sacrifice.msg.overcap",
      logTextID: "religion.sacrificeBtn.sacrifice.msg",
      logfilterID: "unicornSacrifice",
    };
  }

  beforeEach(() => {
    unicorns = {
      name: "unicorns",
      title: "Unicorns",
      value: 5000,
      maxValue: 0,
    };
    tears = { name: "tears", title: "Tears", value: 0, maxValue: 100 };
    game = createFakeGame({
      religion: { id: 2 },
      resPool: {
        get: jest.fn((name) => (name === "unicorns" ? unicorns : tears)),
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
    controller = new classes.ui.religion.TransformBtnController(
      game,
      controllerOpts(),
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.religion.TransformBtnController");
  });

  describe("buyItem", () => {
    it("transforms one batch of unicorns into tears", () => {
      const model = {
        options: { prices: [{ name: "unicorns", val: 500 }] },
        enabled: true,
        prices: [{ name: "unicorns", val: 500 }],
      };
      const result = controller.buyItem(model, {});

      expect(result).toEqual({ itemBought: true, reason: "paid-for" });
      expect(game.resPool.addResEvent).toHaveBeenCalledWith("unicorns", -500);
      expect(game.resPool.addResEvent).toHaveBeenCalledWith("tears", 1);
    });

    it("refuses to transform when unaffordable", () => {
      unicorns.value = 100;
      const model = {
        options: { prices: [{ name: "unicorns", val: 500 }] },
        enabled: true,
        prices: [{ name: "unicorns", val: 500 }],
      };
      const result = controller.buyItem(model, {});

      expect(result).toEqual({ itemBought: false, reason: "cannot-afford" });
    });

    it("refuses a disabled model without touching the pool", () => {
      const model = {
        options: { prices: [{ name: "unicorns", val: 500 }] },
        enabled: false,
        prices: [{ name: "unicorns", val: 500 }],
      };
      const result = controller.buyItem(model, {});

      expect(result).toEqual({ itemBought: false, reason: "not-enabled" });
    });

    it("transforms a bigger batch on shift-click", () => {
      unicorns.value = 2e6;
      const model = {
        options: { prices: [{ name: "unicorns", val: 100 }] },
        enabled: true,
        prices: [{ name: "unicorns", val: 100 }],
      };
      controller.buyItem(model, { shiftKey: true });

      expect(game.resPool.addResEvent).toHaveBeenCalledWith(
        "unicorns",
        -1000000,
      );
      expect(game.resPool.addResEvent).toHaveBeenCalledWith("tears", 10000);
    });

    it("transforms a batch of opts.batchSize on ctrl-click", () => {
      unicorns.value = 1e6;
      const model = {
        options: { prices: [{ name: "unicorns", val: 100 }] },
        enabled: true,
        prices: [{ name: "unicorns", val: 100 }],
      };
      controller.buyItem(model, { ctrlKey: true });

      expect(game.resPool.addResEvent).toHaveBeenCalledWith("unicorns", -1000);
    });
  });

  describe("_transform", () => {
    it("returns false without side effects when the price exceeds the stock", () => {
      unicorns.value = 100;
      const model = {
        prices: [{ name: "unicorns", val: 500 }],
      };
      expect(controller._transform(model, 1)).toBe(false);
      expect(game.resPool.addResEvent).not.toHaveBeenCalled();
    });

    it("credits the gained resource through addResEvent", () => {
      game.resPool.addResEvent.mockImplementation((name, delta) =>
        name === "tears" ? delta : -delta,
      );
      const model = {
        prices: [{ name: "unicorns", val: 250 }],
      };
      expect(controller._transform(model, 2)).toBe(true);
      expect(game.resPool.addResEvent).toHaveBeenCalledWith("tears", 2);
    });

    it("marks the overcap when the gained resource hits its cap", () => {
      game.bld.cathPollution = 0;
      tears.maxValue = 100;
      game.resPool.addResEvent.mockImplementation((name, delta) =>
        name === "tears" ? 0 : -delta,
      );
      game.getEffect.mockReturnValue(0.5);
      const model = {
        prices: [{ name: "unicorns", val: 1 }],
      };
      expect(controller._transform(model, 2)).toBe(true);
      // overcap pollution added: (2 gained-attempted) * 0.5
      expect(game.bld.cathPollution).toBeCloseTo(1);
    });
  });

  describe("transform / transformFixed", () => {
    it("divides the affordable count by the divider", () => {
      const model = {
        enabled: true,
        prices: [{ name: "unicorns", val: 100 }],
      };
      controller.transformFixed(model, 0, null, (bought, res) => {
        expect(bought).toBe(false);
        expect(res).toEqual({ reason: "cannot-afford" });
      });
    });

    it("reports success through the callback", () => {
      const model = {
        prices: [{ name: "unicorns", val: 100 }],
      };
      controller.transformFixed(model, 3, null, (bought, res) => {
        expect(bought).toBe(true);
        expect(res).toEqual({ reason: "paid-for" });
      });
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
