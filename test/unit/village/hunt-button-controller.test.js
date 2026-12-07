// Unit tests for the HuntButtonController — the controller behind the
// village tab's hunt button and its x1/2/5 squad links.
import { createFakeGame } from "@/test/helpers/fake-game";
import { HuntButtonController } from "@/src/components/village/HuntButtonController";

function setCatpower(game, value) {
  game.resPool.get = jest.fn((name) => ({
    name,
    value: name === "manpower" ? value : 0,
    maxValue: 0,
    unlocked: true,
  }));
}

function setSquads(game, squads) {
  setCatpower(game, squads * 100);
}

function huntGame({ squads = 100, showNonApplicable = false } = {}) {
  const game = createFakeGame();
  setSquads(game, squads);
  game.village = {
    huntFifth: jest.fn(),
    huntHalf: jest.fn(),
    huntAll: jest.fn(),
    gainHuntRes: jest.fn(),
  };
  game.opts.showNonApplicableButtons = showNonApplicable;
  game.opts.usePercentageConsumptionValues = false;
  game.opts.batchSize = 10;
  game.resPool.payPrices = jest.fn();
  return game;
}

describe("HuntButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = huntGame();
    controller = new HuntButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("content", () => {
    it("owns its name and description", () => {
      const model = controller.fetchModel({});

      expect(model.name).toBe("$village.btn.hunters$");
      expect(model.description).toBe("$village.btn.hunters.desc$");
    });

    it("owns the manpower price", () => {
      const model = controller.fetchModel({});

      expect(model.prices).toEqual([{ name: "manpower", val: 100 }]);
    });

    it("applies the hunt catpower discount to the price", () => {
      game.getEffect = jest.fn(() => 25);

      const model = controller.fetchModel({});

      expect(model.prices).toEqual([{ name: "manpower", val: 75 }]);
    });
  });

  describe("fetchModel", () => {
    it("attaches fifth, half, and all links with their titles", () => {
      const model = controller.fetchModel({});

      expect(model.fifthLink.title).toBe("x20"); // floor(100 / 5)
      expect(model.halfLink.title).toBe("x50"); // floor(100 / 2)
      expect(model.allLink.title).toBe("$btn.all.minor$");
    });

    it("binds the link handlers to the village's hunt functions", () => {
      const model = controller.fetchModel({});

      model.fifthLink.handler();
      expect(game.village.huntFifth).toHaveBeenCalledTimes(1);

      model.halfLink.handler();
      expect(game.village.huntHalf).toHaveBeenCalledTimes(1);

      model.allLink.handler();
      expect(game.village.huntAll).toHaveBeenCalledTimes(1);
    });

    it("shows a link when more than one squad can be sent", () => {
      const model = controller.fetchModel({});

      expect(model.fifthLink.visible).toBe(true); // 20 squads
      expect(model.halfLink.visible).toBe(true); // 50 squads
      expect(model.allLink.visible).toBe(true); // 100 squads
    });

    it("hides the all link when only one squad can be sent in total", () => {
      setSquads(game, 1);
      const model = controller.fetchModel({});

      // Fractional links can never send more than the total: 0 squads.
      expect(model.fifthLink.visible).toBe(false);
      expect(model.halfLink.visible).toBe(false);
      expect(model.allLink.visible).toBe(false); // exactly 1 squad: no point
    });

    it("hides the fractional links when nothing can be hunted", () => {
      setSquads(game, 0);
      const model = controller.fetchModel({});

      expect(model.fifthLink.visible).toBe(false);
      expect(model.halfLink.visible).toBe(false);
      expect(model.allLink.visible).toBe(false);
    });

    it("shows unaffordable links when showNonApplicableButtons is on", () => {
      game.opts.showNonApplicableButtons = true;
      setSquads(game, 0);
      const model = controller.fetchModel({});

      expect(model.fifthLink.visible).toBe(true);
      expect(model.halfLink.visible).toBe(true);
      expect(model.allLink.visible).toBe(true);
    });

    it("renders percentage titles when usePercentageConsumptionValues is on", () => {
      game.opts.usePercentageConsumptionValues = true;
      const model = controller.fetchModel({});

      expect(model.fifthLink.title).toBe("20%");
      expect(model.halfLink.title).toBe("50%");
      expect(model.allLink.title).toBe("$btn.all.minor$");
      // Percentages move to the tooltip instead:
      expect(model.fifthLink.tooltip).toBe("x20");
      expect(model.halfLink.tooltip).toBe("x50");
    });
  });

  describe("buyItem", () => {
    let model;

    beforeEach(() => {
      model = { options: { prices: [{ name: "manpower", val: 100 }] } };
    });

    it("sends one squad by default, paying one price unit", () => {
      const result = controller.buyItem(model, {});

      expect(result).toEqual({ itemBought: true, reason: "paid-for" });
      expect(game.resPool.payPrices).toHaveBeenCalledWith([
        { name: "manpower", val: 100 },
      ]);
      expect(game.village.gainHuntRes).toHaveBeenCalledWith(1);
    });

    it("sends one squad when no event is passed at all", () => {
      const result = controller.buyItem(model, undefined);

      expect(result).toEqual({ itemBought: true, reason: "paid-for" });
      expect(game.village.gainHuntRes).toHaveBeenCalledWith(1);
    });

    it("sends batchSize squads on ctrl-click", () => {
      controller.buyItem(model, { ctrlKey: true });

      expect(game.village.gainHuntRes).toHaveBeenCalledWith(10);
      expect(game.resPool.payPrices).toHaveBeenCalledWith([
        { name: "manpower", val: 1000 },
      ]);
    });

    it("sends batchSize squads on meta-click", () => {
      controller.buyItem(model, { ctrlKey: false, metaKey: true });

      expect(game.village.gainHuntRes).toHaveBeenCalledWith(10);
    });

    it("sends unlimited squads on shift-click, capped by what the village can hunt", () => {
      controller.buyItem(model, { shiftKey: true });

      expect(game.village.gainHuntRes).toHaveBeenCalledWith(100);
      expect(game.resPool.payPrices).toHaveBeenCalledWith([
        { name: "manpower", val: 10000 },
      ]);
    });

    it("falls back to 10 squads on ctrl-click when batchSize is unset", () => {
      game.opts.batchSize = undefined;

      controller.buyItem(model, { ctrlKey: true });

      expect(game.village.gainHuntRes).toHaveBeenCalledWith(10);
    });

    it("refuses to hunt when the village cannot send a single squad", () => {
      setSquads(game, 0);

      const result = controller.buyItem(model, {});

      expect(result).toEqual({ itemBought: false, reason: "cannot-afford" });
      expect(game.resPool.payPrices).not.toHaveBeenCalled();
      expect(game.village.gainHuntRes).not.toHaveBeenCalled();
    });

    it("caps squads by the catpower on hand after the hunt discount", () => {
      setCatpower(game, 250);
      game.getEffect = jest.fn((name) =>
        name === "huntCatpowerDiscount" ? 25 : 0,
      );

      controller.buyItem(model, { shiftKey: true });

      expect(game.resPool.payPrices).toHaveBeenCalledWith([
        { name: "manpower", val: 225 },
      ]);
      expect(game.village.gainHuntRes).toHaveBeenCalledWith(3);
    });

    it("sends a single squad when the cap falls below batchSize on ctrl-click", () => {
      setSquads(game, 5);

      controller.buyItem(model, { ctrlKey: true });

      expect(game.village.gainHuntRes).toHaveBeenCalledWith(5);
    });
  });

  describe("payPriceMultiple", () => {
    it("pays every price scaled by the multiplier", () => {
      controller.getPrices = jest.fn(() => [
        { name: "manpower", val: 100 },
        { name: "catnip", val: 5 },
      ]);

      controller.payPriceMultiple({}, 3);

      expect(game.resPool.payPrices).toHaveBeenCalledWith([
        { name: "manpower", val: 300 },
        { name: "catnip", val: 15 },
      ]);
    });
  });

  describe("updateVisible", () => {
    it("shows the button with archery researched and no pacifism challenge", () => {
      game.science.get = jest.fn(() => ({ researched: true }));
      game.challenges.isActive = jest.fn(() => false);
      const model = { visible: false };

      controller.updateVisible(model);

      expect(model.visible).toBe(true);
    });

    it("hides the button before archery is researched", () => {
      game.science.get = jest.fn(() => ({ researched: false }));
      game.challenges.isActive = jest.fn(() => false);
      const model = { visible: true };

      controller.updateVisible(model);

      expect(model.visible).toBe(false);
    });

    it("hides the button while the pacifism challenge is active", () => {
      game.science.get = jest.fn(() => ({ researched: true }));
      game.challenges.isActive = jest.fn(() => true);
      const model = { visible: true };

      controller.updateVisible(model);

      expect(model.visible).toBe(false);
    });
  });

  describe("getLinks", () => {
    it("returns the all, half, and fifth links in render order", () => {
      const model = controller.fetchModel({});

      expect(controller.getLinks(model)).toEqual([
        model.allLink,
        model.halfLink,
        model.fifthLink,
      ]);
    });
  });
});
