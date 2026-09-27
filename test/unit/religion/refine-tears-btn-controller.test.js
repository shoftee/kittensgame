// Unit tests for classes.ui.religion.RefineTearsBtnController.
import { classes, com } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { captureUndoEvents } from "@/test/helpers/undo";

describe("classes.ui.religion.RefineTearsBtnController", () => {
  let game;
  let controller;

  // A real sorrow store object with value/maxValue/title/name the controller
  // inspects, served by game.resPool.get("sorrow").
  function sorrowStore(value, maxValue) {
    return {
      name: "sorrow",
      title: "Sorrow",
      value,
      maxValue,
      unlocked: true,
    };
  }

  // A tears store serving the price side.
  function tearsStore(value) {
    return {
      name: "tears",
      title: "Tears",
      value,
      maxValue: 999999,
      unlocked: true,
    };
  }

  // The refine button's model, pinned from the controller's owned content.
  function modelFor({ enabled = true } = {}) {
    const model = controller.fetchModel({});
    model.enabled = enabled;
    return model;
  }

  // Route game.resPool.get("sorrow"/"tears") to the given stores (defaulting
  // to roomy ones) so the controller reads real resource objects.
  function stubStores(
    sorrow = sorrowStore(0, 100),
    tears = tearsStore(100000),
  ) {
    game.resPool.get.mockImplementation((name) => {
      if (name === "sorrow") {
        return sorrow;
      }
      if (name === "tears") {
        return tears;
      }
      return { name, title: name, value: 100, maxValue: 1000, unlocked: true };
    });
  }

  beforeEach(() => {
    game = createFakeGame({
      religion: {
        id: 2,
        getZU: jest.fn(() => ({ unlocked: true })),
      },
    });
    stubStores();
    controller = new classes.ui.religion.RefineTearsBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.religion.RefineTearsBtnController");
  });

  it("inherits from ButtonController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.ButtonController,
    );
  });

  describe("defaults", () => {
    it("enables the resource hover default", () => {
      expect(controller.defaults().hasResourceHover).toBe(true);
    });

    it("keeps the base simplePrices default", () => {
      expect(controller.defaults().simplePrices).toBe(true);
    });
  });

  describe("updateVisible", () => {
    it("is visible once the black pyramid is unlocked", () => {
      game.religion.getZU = jest.fn(() => ({ unlocked: true }));
      const model = {};
      controller.updateVisible(model);
      expect(model.visible).toBe(true);
    });

    it("is hidden while the black pyramid is locked", () => {
      game.religion.getZU = jest.fn(() => ({ unlocked: false }));
      const model = {};
      controller.updateVisible(model);
      expect(model.visible).toBe(false);
    });
  });

  describe("fetchModel", () => {
    it("sets the five, twenty-five, and hundred links", () => {
      const model = controller.fetchModel({});

      expect(model.fiveLink).toBeDefined();
      expect(model.twentyFiveLink).toBeDefined();
      expect(model.hundredLink).toBeDefined();
      expect(model.fiveLink.title).toBe("x5");
      expect(model.twentyFiveLink.title).toBe("x25");
      expect(model.hundredLink.title).toBe("x100");
    });

    it("wires each link to refine its own quantity on click", () => {
      const model = controller.fetchModel({});
      const buyItemSpy = jest
        .spyOn(controller, "buyItem")
        .mockImplementation(() => {});

      model.hundredLink.handler({});
      expect(buyItemSpy).toHaveBeenCalledWith(model, {}, 100);
      model.twentyFiveLink.handler({});
      expect(buyItemSpy).toHaveBeenCalledWith(model, {}, 25);
      model.fiveLink.handler({});
      expect(buyItemSpy).toHaveBeenCalledWith(model, {}, 5);
    });

    it("owns the tears price table", () => {
      const model = controller.fetchModel({});
      expect(model.prices).toEqual([{ name: "tears", val: 10000 }]);
    });

    it("owns the button name and description", () => {
      const model = controller.fetchModel({});
      expect(model.name).toBe("$religion.refineTearsBtn.label$");
      expect(model.description).toBe("$religion.refineTearsBtn.desc$");
    });
  });

  describe("getLinks", () => {
    it("returns the hundred, twenty-five, and five links in render order", () => {
      const model = controller.fetchModel({});

      expect(controller.getLinks(model)).toEqual([
        model.hundredLink,
        model.twentyFiveLink,
        model.fiveLink,
      ]);
    });
  });

  describe("_newLink", () => {
    it("is visible when showNonApplicableButtons is on", () => {
      game.opts.showNonApplicableButtons = true;
      const link = controller._newLink(modelFor(), 5);
      expect(link.visible).toBe(true);
    });

    it("is visible when sorrow has room and the player can afford the count", () => {
      game.opts.showNonApplicableButtons = false;
      stubStores(sorrowStore(10, 100), tearsStore(1000000));
      const link = controller._newLink(modelFor(), 25);
      expect(link.visible).toBe(true);
    });

    it("is hidden when sorrow is nearly full", () => {
      stubStores(sorrowStore(90, 100), tearsStore(1000000));
      const link = controller._newLink(modelFor(), 25);
      expect(link.visible).toBe(false);
    });

    it("is hidden when the player cannot afford the count", () => {
      stubStores(sorrowStore(10, 100), tearsStore(10000)); // can afford only 1
      const link = controller._newLink(modelFor(), 25);
      expect(link.visible).toBe(false);
    });
  });

  describe("getCanAfford", () => {
    it("returns how many of the price the current store covers", () => {
      // 50000 tears / 10000 = 5
      stubStores(sorrowStore(0, 100), tearsStore(50000));
      expect(controller.getCanAfford(modelFor(), 5)).toBe(5);
    });
  });

  describe("buyItem", () => {
    it("rejects when resources are unavailable", () => {
      jest.spyOn(controller, "hasResources").mockReturnValue(false);
      const result = controller.buyItem(modelFor(), {}, 5);
      expect(result).toEqual({ itemBought: false, reason: "cannot-afford" });
    });

    it("rejects when the button is not enabled", () => {
      jest.spyOn(controller, "hasResources").mockReturnValue(true);
      const result = controller.buyItem(modelFor({ enabled: false }), {}, 5);
      expect(result).toEqual({ itemBought: false, reason: "not-enabled" });
    });

    it("rejects and messages when sorrow is full", () => {
      jest.spyOn(controller, "hasResources").mockReturnValue(true);
      stubStores(sorrowStore(100, 100), tearsStore(1000000)); // sorrow full
      const result = controller.buyItem(modelFor(), {}, 5);
      expect(result).toEqual({ itemBought: false, reason: "already-bought" });
      expect(game.msg).toHaveBeenCalledWith(
        "$religion.refineTearsBtn.refine.msg.failure$",
      );
    });

    it("refines once for a single count and records an undo event", () => {
      jest.spyOn(controller, "hasResources").mockReturnValue(true);
      stubStores(sorrowStore(50, 100), tearsStore(1000000)); // room available
      const undoEvents = captureUndoEvents(game);
      const refineSpy = jest
        .spyOn(controller, "refine")
        .mockImplementation(() => {});
      const payPriceSpy = jest
        .spyOn(
          com.nuclearunicorn.game.ui.ButtonController.prototype,
          "payPrice",
        )
        .mockImplementation(() => {});

      const result = controller.buyItem(modelFor(), {}, 1);

      expect(result).toEqual({ itemBought: true, reason: "paid-for" });
      expect(refineSpy).toHaveBeenCalledTimes(1);
      expect(payPriceSpy).toHaveBeenCalledTimes(1);
      expect(
        undoEvents.some(([, , label]) =>
          label.includes("ui.undo.religion.refine"),
        ),
      ).toBe(true);
    });

    it("uses the batch size with a ctrl-click for the refined count", () => {
      jest.spyOn(controller, "hasResources").mockReturnValue(true);
      stubStores(sorrowStore(0, 100), tearsStore(10000000));
      const refineSpy = jest
        .spyOn(controller, "refine")
        .mockImplementation(() => {});
      jest
        .spyOn(
          com.nuclearunicorn.game.ui.ButtonController.prototype,
          "payPrice",
        )
        .mockImplementation(() => {});

      // batchSize defaults to 10; ctrl-click triggers it.
      controller.buyItem(modelFor(), { ctrlKey: true }, null);

      expect(refineSpy).toHaveBeenCalledTimes(10);
    });

    it("defaults to a single refine without a count or ctrl", () => {
      jest.spyOn(controller, "hasResources").mockReturnValue(true);
      stubStores(sorrowStore(0, 100), tearsStore(1000000));
      const refineSpy = jest
        .spyOn(controller, "refine")
        .mockImplementation(() => {});
      jest
        .spyOn(
          com.nuclearunicorn.game.ui.ButtonController.prototype,
          "payPrice",
        )
        .mockImplementation(() => {});

      controller.buyItem(modelFor(), {}, null);

      expect(refineSpy).toHaveBeenCalledTimes(1);
    });

    it("defaults an omitted event to an empty object", () => {
      jest.spyOn(controller, "hasResources").mockReturnValue(true);
      stubStores(sorrowStore(0, 100), tearsStore(1000000));
      const refineSpy = jest
        .spyOn(controller, "refine")
        .mockImplementation(() => {});
      jest
        .spyOn(
          com.nuclearunicorn.game.ui.ButtonController.prototype,
          "payPrice",
        )
        .mockImplementation(() => {});

      // Event omitted entirely -> buyItem defaults it to {} and refines once.
      controller.buyItem(modelFor(), undefined, null);

      expect(refineSpy).toHaveBeenCalledTimes(1);
    });

    it("stops refining when sorrow reaches its cap", () => {
      const sorrow = sorrowStore(0, 3); // room for 3
      jest.spyOn(controller, "hasResources").mockReturnValue(true);
      stubStores(sorrow, tearsStore(1000000));
      const refineSpy = jest
        .spyOn(controller, "refine")
        .mockImplementation(() => {
          sorrow.value++;
        });
      jest
        .spyOn(
          com.nuclearunicorn.game.ui.ButtonController.prototype,
          "payPrice",
        )
        .mockImplementation(() => {});

      controller.buyItem(modelFor(), {}, 100);

      // At most maxValue refinements (3), then the cap stops the loop.
      expect(refineSpy).toHaveBeenCalledTimes(3);
    });
  });

  describe("refine", () => {
    it("increments the sorrow store", () => {
      const sorrow = sorrowStore(5, 100);
      stubStores(sorrow);
      controller.refine();
      expect(sorrow.value).toBe(6);
    });
  });
});
