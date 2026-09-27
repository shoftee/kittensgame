// Unit tests for com.nuclearunicorn.game.ui.BuildingNotStackableBtnController
// — the base for one-shot research buttons (techs, policies, workshop
// upgrades, perks). Written test-first to pin behavior before the ES2015
// class conversion.
import { com } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";

// The class itself is abstract-ish (no getType override), so tests drive it
// through a minimal concrete subclass, the same way the game uses it.
function makeController(game) {
  const Controller =
    com.nuclearunicorn.game.ui.BuildingNotStackableBtnController;
  return new Controller(game);
}

function modelFor(metadata) {
  return {
    options: { id: metadata.name },
    metadata: { name: "testUpgrade", label: "Test Upgrade", ...metadata },
  };
}

describe("com.nuclearunicorn.game.ui.BuildingNotStackableBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    game.resPool.payPrices = jest.fn();
    controller = makeController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered(
      "com.nuclearunicorn.game.ui.BuildingNotStackableBtnController",
    );
  });

  it("inherits from BuildingBtnController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.BuildingBtnController,
    );
  });

  describe("getName", () => {
    it("renders a bare label for an unresearched upgrade", () => {
      const name = controller.getName(modelFor({ researched: false }));

      expect(name).toContain("Test Upgrade");
      expect(name).not.toContain("$btn.complete.capital$");
    });

    it("marks a researched upgrade as complete", () => {
      const name = controller.getName(modelFor({ researched: true }));

      expect(name).toContain("Test Upgrade");
      expect(name).toContain("$btn.complete.capital$");
    });
  });

  describe("getDescription", () => {
    it("returns the metadata description", () => {
      const model = modelFor({ description: "Does things" });
      expect(controller.getDescription(model)).toBe("Does things");
    });

    it("appends the effect description once the upgrade is researched", () => {
      const model = modelFor({
        description: "Does things",
        effectDesc: "+10% output",
        researched: true,
      });

      const description = controller.getDescription(model);

      expect(description).toContain("Does things");
      expect(description).toContain("$res.effect$: +10% output");
    });

    it("omits the effect description while unresearched", () => {
      const model = modelFor({
        description: "Does things",
        effectDesc: "+10% output",
        researched: false,
      });

      expect(controller.getDescription(model)).toBe("Does things");
    });

    it("falls back to empty string when there is no description", () => {
      expect(controller.getDescription(modelFor({}))).toBe("");
    });
  });

  describe("getPrices", () => {
    it("returns a deep copy that can be mutated without touching the metadata", () => {
      const model = modelFor({
        prices: [{ name: "science", val: 100 }],
      });

      const prices = controller.getPrices(model);
      prices[0].val = 999;

      expect(model.metadata.prices[0].val).toBe(100);
    });
  });

  describe("updateEnabled", () => {
    it("leaves an affordable, unresearched upgrade enabled", () => {
      game.resPool.hasRes.mockReturnValue(true);
      const model = modelFor({ researched: false });
      model.enabled = true;

      controller.updateEnabled(model);

      expect(model.enabled).toBe(true);
    });

    it("disables a researched upgrade", () => {
      game.resPool.hasRes.mockReturnValue(true);
      const model = modelFor({ researched: true });
      model.enabled = true;

      controller.updateEnabled(model);

      expect(model.enabled).toBe(false);
    });

    it("disables an upgrade the player can't afford", () => {
      game.resPool.hasRes.mockReturnValue(false);
      const model = modelFor({ researched: false });
      model.enabled = true;

      controller.updateEnabled(model);

      expect(model.enabled).toBe(false);
    });
  });

  describe("buyItem", () => {
    it("refuses purchases in read-only mode", () => {
      game.isReadOnly.mockReturnValue(true);
      const model = modelFor({ prices: [{ name: "science", val: 10 }] });

      expect(controller.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "read-only",
      });
      expect(game.resPool.payPrices).not.toHaveBeenCalled();
    });

    it("refuses an already-researched upgrade", () => {
      const model = modelFor({ researched: true });

      expect(controller.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "already-bought",
      });
      expect(game.resPool.payPrices).not.toHaveBeenCalled();
    });

    it("allows repurchase in dev mode", () => {
      game.devMode = true;
      const model = modelFor({ researched: true });

      expect(controller.buyItem(model, {}).reason).toBe("dev-mode");
    });

    it("refuses when the player can't afford it", () => {
      game.resPool.hasRes.mockReturnValue(false);
      const model = modelFor({ prices: [{ name: "science", val: 10 }] });

      expect(controller.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "cannot-afford",
      });
      expect(game.resPool.payPrices).not.toHaveBeenCalled();
    });

    it("buys in dev mode even when unaffordable (but still pays)", () => {
      game.devMode = true;
      game.resPool.hasRes.mockReturnValue(false);
      const handler = jest.fn();
      const model = modelFor({ handler });
      const expectedPrices = [{ name: "science", val: 10 }];
      model.prices = expectedPrices;

      const result = controller.buyItem(model, {});

      expect(result).toEqual({ itemBought: true, reason: "dev-mode" });
      expect(game.resPool.payPrices).toHaveBeenCalledWith(expectedPrices);
      expect(model.metadata.researched).toBe(true);
      expect(handler).toHaveBeenCalled();
    });

    it("pays, marks researched, and re-renders on success", () => {
      game.resPool.hasRes.mockReturnValue(true);
      const model = modelFor({ prices: [{ name: "science", val: 10 }] });
      const expectedPrices = controller.getPrices(model); // the button's fetched price list
      model.prices = expectedPrices;

      const result = controller.buyItem(model, {});

      expect(result).toEqual({ itemBought: true, reason: "paid-for" });
      expect(game.resPool.payPrices).toHaveBeenCalledWith(expectedPrices);
      expect(model.metadata.researched).toBe(true);
      expect(game.render).toHaveBeenCalled();
    });

    it("charges the price in dev mode too", () => {
      game.devMode = true;
      game.resPool.hasRes.mockReturnValue(true);
      const model = modelFor({ prices: [{ name: "science", val: 10 }] });
      const expectedPrices = controller.getPrices(model);
      model.prices = expectedPrices;

      controller.buyItem(model, {});

      expect(game.resPool.payPrices).toHaveBeenCalledWith(expectedPrices);
    });
  });

  describe("onPurchase", () => {
    it("marks the upgrade researched", () => {
      const model = modelFor({ researched: false });

      controller.onPurchase(model);

      expect(model.metadata.researched).toBe(true);
    });

    it("runs the metadata handler with the game and metadata", () => {
      const handler = jest.fn();
      const model = modelFor({ handler });

      controller.onPurchase(model);

      expect(handler).toHaveBeenCalledWith(game, model.metadata);
    });

    it("unlocks and upgrades what the metadata declares", () => {
      const unlocks = { policies: ["civil"] };
      const upgrades = { buildings: ["library"] };
      const model = modelFor({ unlocks, upgrades });

      controller.onPurchase(model);

      expect(game.unlock).toHaveBeenCalledWith(unlocks);
      expect(game.upgrade).toHaveBeenCalledWith(upgrades);
    });

    it("does nothing extra when there is no handler, unlocks, or upgrades", () => {
      const model = modelFor({});

      expect(() => controller.onPurchase(model)).not.toThrow();
      expect(game.unlock).not.toHaveBeenCalled();
      expect(game.upgrade).not.toHaveBeenCalled();
    });
  });
});
