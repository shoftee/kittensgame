// Unit tests for OrderOfTheSunBtnController — the controller behind the
// religion upgrades (RU) buttons in the Order of the Sun panel. It narrows
// ReligionBtnController to the worship upgrades, which are a one-time purchase
// until the Transcendence upgrade makes them repeatable.
import { expectRegistered } from "@/test/helpers/namespaces";
import { createFakeGame } from "@/test/helpers/fake-game";
import { ReligionBtnController } from "@/src/components/religion/ReligionBtnController";
import { OrderOfTheSunBtnController } from "@/src/components/religion/OrderOfTheSunBtnController";

function ruModel(overrides = {}) {
  return {
    options: { id: "goldenSpire" },
    metadata: {
      name: "goldenSpire",
      label: "Golden Spire",
      val: 0,
      on: 0,
      prices: [{ name: "gold", val: 150 }],
      faith: 750,
      ...overrides,
    },
  };
}

describe("OrderOfTheSunBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    game.religion.getRU = jest.fn();
    game.religion.id = 2;
    game.religion.faith = 100;
    game.village.getEffectLeader = jest.fn((_trait, prices) => prices);
    game.getEffect.mockReturnValue(0);
    game.getLimitedDR.mockReturnValue(0);
    controller = new OrderOfTheSunBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.OrderOfTheSunBtnController");
  });

  it("extends ReligionBtnController", () => {
    expect(controller).toBeInstanceOf(ReligionBtnController);
  });

  describe("getPrices", () => {
    it("reports the level a completed one-time upgrade paid, not the next level", () => {
      const model = ruModel({
        val: 1,
        on: 1,
        noStackable: true,
        priceRatio: 2.5,
      });

      const prices = controller.getPrices(model);

      expect(prices[0].val).toBeCloseTo(150);
    });

    it("reports the compounded next level once the upgrade is repeatable", () => {
      const model = ruModel({
        val: 1,
        on: 1,
        noStackable: false,
        priceRatio: 2.5,
      });

      const prices = controller.getPrices(model);

      expect(prices[0].val).toBeCloseTo(375);
    });

    it("still applies the religion upgrade discount", () => {
      game.getEffect.mockImplementation((name) =>
        name === "religionUpgradesDiscount" ? 0.2 : 0,
      );
      const model = ruModel({ val: 1, on: 1, noStackable: true });

      const prices = controller.getPrices(model);

      expect(prices[0].val).toBeCloseTo(180);
    });
  });

  describe("updateEnabled", () => {
    function limitedModel(overrides) {
      game.opts.highlightUnavailable = true;
      game.fulfillment.get = jest.fn(() => ({ storageLimited: true }));
      const model = ruModel(overrides);
      model.prices = [{ name: "gold", val: 375 }];
      return model;
    }

    it("never flags a completed one-time upgrade as resource limited", () => {
      const model = limitedModel({ val: 1, on: 1, noStackable: true });

      controller.updateEnabled(model);

      expect(game.fulfillment.get).toHaveBeenCalledWith("ru:goldenSpire");
      expect(model.resourceIsLimited).toBe(false);
      expect(model.enabled).toBe(false);
    });

    it("flags an unbuilt upgrade whose price exceeds a storage cap", () => {
      const model = limitedModel({ val: 0, on: 0, noStackable: true });

      controller.updateEnabled(model);

      expect(model.resourceIsLimited).toBe(true);
    });

    it("flags a repeatable upgrade whose next level exceeds a storage cap", () => {
      const model = limitedModel({ val: 1, on: 1, noStackable: false });

      controller.updateEnabled(model);

      expect(model.resourceIsLimited).toBe(true);
    });
  });
});
