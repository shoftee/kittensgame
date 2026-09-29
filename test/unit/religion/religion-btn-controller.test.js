// Unit tests for ReligionBtnController — the
// controller behind religion-upgrade (RU) buttons.
// Written test-first to pin behavior before the ES2015 class conversion.
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { com } from "@/test/helpers/namespaces";
import { captureUndoEvents } from "@/test/helpers/undo";
import { ReligionBtnController } from "@/src/components/religion/ReligionBtnController";

function ruModel(overrides = {}) {
  return {
    options: { id: "sanctuary" },
    metadata: {
      name: "sanctuary",
      label: "Sanctuary",
      val: 0,
      on: 0,
      prices: [{ name: "faith", val: 100 }],
      faith: 10,
      ...overrides,
    },
  };
}

describe("ReligionBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    game.religion.getRU = jest.fn();
    game.religion.id = 2;
    game.religion.faith = 100;
    game.village.getEffectLeader = jest.fn((_trait, prices) => prices);
    controller = new ReligionBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.ReligionBtnController");
  });

  it("inherits from BuildingStackableBtnController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.BuildingStackableBtnController,
    );
  });

  describe("defaults", () => {
    it("hides the tooltip name", () => {
      expect(controller.defaults().tooltipName).toBe(false);
    });
  });

  describe("getType", () => {
    it("reports its type as religion", () => {
      expect(controller.getType()).toBe("religion");
    });
  });

  describe("getMetadata", () => {
    it("caches the RU metadata on the model", () => {
      const meta = ruModel().metadata;
      game.religion.getRU.mockReturnValue(meta);
      const model = { options: { id: "sanctuary" } };

      expect(controller.getMetadata(model)).toBe(meta);
      expect(controller.getMetadata(model)).toBe(meta);
      expect(game.religion.getRU).toHaveBeenCalledTimes(1);
    });
  });

  describe("hasSellLink", () => {
    it("shows the sell link when selling is on, stacking allowed, and val above 1", () => {
      game.opts.hideSell = false;
      const model = ruModel({ noStackable: false, val: 2 });

      expect(controller.hasSellLink(model)).toBe(true);
    });

    it("hides the sell link when selling is off", () => {
      game.opts.hideSell = true;
      const model = ruModel({ noStackable: false, val: 2 });

      expect(controller.hasSellLink(model)).toBe(false);
    });

    it("hides the sell link for no-stackable upgrades", () => {
      const model = ruModel({ noStackable: true, val: 5 });
      expect(controller.hasSellLink(model)).toBe(false);
    });

    it("hides the sell link while val is 1 or less", () => {
      const model = ruModel({ noStackable: false, val: 1 });
      expect(controller.hasSellLink(model)).toBe(false);
    });
  });

  describe("fetchModel", () => {
    function fetchUpgrade(overrides = {}) {
      const meta = ruModel(overrides).metadata;
      game.religion.getRU.mockReturnValue(meta);
      return controller.fetchModel({ id: "sanctuary" });
    }

    it("builds a sellLink segment for a sellable upgrade", () => {
      const model = fetchUpgrade({ noStackable: false, val: 2 });

      expect(model.sellLink).toBeDefined();
      expect(model.sellLink.title).toBe("$btn.sell.minor$");
    });

    it("wires the sellLink handler to controller.sell with the model", () => {
      const model = fetchUpgrade({ noStackable: false, val: 2 });
      const sellSpy = jest.spyOn(controller, "sell").mockReturnValue(1);

      model.sellLink.handler({});

      expect(sellSpy).toHaveBeenCalledWith({}, model);
    });

    it("leaves sellLink unset while val is 1 or less", () => {
      const model = fetchUpgrade({ noStackable: false, val: 1 });

      expect(model.sellLink).toBeUndefined();
    });

    it("leaves sellLink unset for no-stackable upgrades", () => {
      const model = fetchUpgrade({ noStackable: true, val: 5 });

      expect(model.sellLink).toBeUndefined();
    });
  });

  describe("getPrices", () => {
    it("applies the religion upgrade discount to faith and gold prices", () => {
      game.getEffect.mockImplementation((name) =>
        name === "religionUpgradesDiscount" ? 0.2 : 0,
      );
      game.getLimitedDR.mockReturnValue(0);
      const model = ruModel({
        prices: [
          { name: "faith", val: 100 },
          { name: "gold", val: 50 },
          { name: "gold", val: 25 },
        ],
      });
      // Dedup names so both faith and gold arms are exercised:
      model.metadata.prices = [
        { name: "faith", val: 100 },
        { name: "gold", val: 50 },
      ];

      const prices = controller.getPrices(model);

      expect(prices[0].val).toBeCloseTo(120); // 100 * 1.2
      expect(prices[1].val).toBeCloseTo(60); // 50 * 1.2
    });

    it("leaves non-faith/gold prices untouched", () => {
      game.getEffect.mockReturnValue(0.2);
      game.getLimitedDR.mockReturnValue(0);
      const model = ruModel({ prices: [{ name: "iron", val: 100 }] });

      const prices = controller.getPrices(model);

      expect(prices[0].val).toBeCloseTo(100);
    });

    it("passes the result through the wise leader effect", () => {
      game.getEffect.mockReturnValue(0);
      game.village.getEffectLeader = jest.fn((_trait, prices) => [
        ...prices,
        { name: "trait", val: "wise" },
      ]);
      const model = ruModel({ prices: [{ name: "faith", val: 100 }] });

      const prices = controller.getPrices(model);

      expect(game.village.getEffectLeader).toHaveBeenCalledWith(
        "wise",
        expect.anything(),
      );
      expect(prices[prices.length - 1]).toEqual({
        name: "trait",
        val: "wise",
      });
    });
  });

  describe("updateVisible", () => {
    it("shows the upgrade once it has been built", () => {
      const model = ruModel({ on: 1, faith: 1000 });
      game.religion.faith = 0;

      controller.updateVisible(model);

      expect(model.visible).toBe(true);
    });

    it("shows the upgrade when the player has enough faith", () => {
      const model = ruModel({ on: 0, faith: 10 });
      game.religion.faith = 50;

      controller.updateVisible(model);

      expect(model.visible).toBe(true);
    });

    it("hides the upgrade when it's unbuilt and faith is too low", () => {
      const model = ruModel({ on: 0, faith: 10 });
      game.religion.faith = 5;

      controller.updateVisible(model);

      expect(model.visible).toBe(false);
    });
  });

  describe("build", () => {
    it("registers a buildRU undo event", () => {
      const undoEvents = captureUndoEvents(game);
      const meta = ruModel().metadata;
      const model = ruModel({ priceRatio: 1, prices: [] });
      model.metadata = meta;
      model.prices = [];
      model.enabled = true;
      jest.spyOn(controller, "hasResources").mockReturnValue(true);

      controller.build(model, 1);

      const buildEvents = undoEvents.filter(
        ([, data]) => data.action === "buildRU",
      );
      expect(buildEvents.length).toBe(1);
      expect(buildEvents[0][1]).toMatchObject({
        action: "buildRU",
        metaId: "sanctuary",
        val: 1,
      });
    });

    it("skips undo when nothing was built", () => {
      const undoEvents = captureUndoEvents(game);
      const model = ruModel({ priceRatio: 1, prices: [] });
      model.enabled = false;

      controller.build(model, 1);

      expect(undoEvents.length).toBe(0);
    });
  });

  describe("sell", () => {
    it("registers a sellRU undo event when upgrades were sold", () => {
      const undoEvents = captureUndoEvents(game);
      jest.spyOn(controller, "sellInternal").mockReturnValue(2);
      const model = ruModel({ label: "Sanctuary", val: 2, noStackable: false });
      model.metadata.val = 2;

      controller.sell({}, model);

      const sellEvents = undoEvents.filter(
        ([, data]) => data.action === "sellRU",
      );
      expect(sellEvents.length).toBe(1);
      expect(sellEvents[0][1]).toMatchObject({
        action: "sellRU",
        metaId: "sanctuary",
        val: 2,
      });
    });

    it("registers nothing when no upgrades were sold", () => {
      const undoEvents = captureUndoEvents(game);
      jest.spyOn(controller, "sellInternal").mockReturnValue(0);
      const model = ruModel({ val: 1, noStackable: false });
      model.metadata.val = 1;

      controller.sell({}, model);

      expect(undoEvents.length).toBe(0);
    });
  });
});
