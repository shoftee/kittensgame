// Unit tests for EmbassyButtonController and EmbassyButton.
import { expectRegistered, installDojoStubs } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { captureUndoEvents, undoHasLabel } from "@/test/helpers/undo";
import { EmbassyButtonController } from "@/src/components/trade/EmbassyButtonController";
import { BuildingStackableBtnController } from "@/src/components/BuildingStackableBtnController";

describe("EmbassyButtonController", () => {
  let restoreDojo;
  let game;
  let controller;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "classes");

    game = createFakeGame();
    global.game = game;
    controller = new EmbassyButtonController(game);
  });

  afterEach(() => {
    delete global.game;
    restoreDojo();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.diplomacy.ui.EmbassyButtonController");
  });

  it("inherits from BuildingStackableBtnController", () => {
    expect(controller).toBeInstanceOf(BuildingStackableBtnController);
  });

  describe("defaults", () => {
    it("sets simplePrices to false", () => {
      expect(controller.defaults().simplePrices).toBe(false);
    });
  });

  describe("initModel", () => {
    it("sets tooltipName true when isInQueue is set", () => {
      const model = controller.initModel({ isInQueue: true, race: {} });
      expect(model.tooltipName).toBe(true);
    });

    it("sets tooltipName false by default", () => {
      const model = controller.initModel({ race: {} });
      expect(model.tooltipName).toBe(false);
    });
  });

  describe("getEffects", () => {
    it("includes raceSpecificStanding for neutral races with lizard diplomats", () => {
      const race = { name: "sharks", standing: 0, embassyLevel: 3 };
      game.science.getPolicy.mockImplementation((name) => ({
        researched: name === "lizardRelationsDiplomats",
      }));
      game.getEffect.mockReturnValue(100);
      const effects = controller
        .getTooltipController()
        .getEffects({ options: { race } });
      expect(effects.raceSpecificStanding).toBe(3 * 100);
    });

    it("is empty for a race with standing and no researched policies", () => {
      const race = { name: "sharks", standing: 0.5, embassyLevel: 2 };
      game.science.getPolicy.mockReturnValue({ researched: false });
      const effects = controller
        .getTooltipController()
        .getEffects({ options: { race } });
      expect(effects).toEqual({});
    });

    it("includes naga architecture effects for nagas", () => {
      const race = { name: "nagas", standing: 0.5, embassyLevel: 2 };
      game.science.getPolicy.mockReturnValue({
        researched: false,
      });
      game.science.getPolicy.mockImplementation((name) => ({
        researched: name === "nagaRelationsArchitects",
        effects: { productionRatio: 0.1 },
      }));
      const effects = controller
        .getTooltipController()
        .getEffects({ options: { race } });
      expect(effects.productionRatio).toBe(0.1);
    });

    it("includes spider geology effects for spiders", () => {
      const race = { name: "spiders", standing: 0.5, embassyLevel: 2 };
      game.science.getPolicy.mockImplementation((name) => ({
        researched: name === "spiderRelationsGeologists",
        effects: { geologistBonus: 0.2 },
      }));
      const effects = controller
        .getTooltipController()
        .getEffects({ options: { race } });
      expect(effects.geologistBonus).toBe(0.2);
    });

    it("combines race standing and policy effects when both apply", () => {
      const race = { name: "nagas", standing: 0, embassyLevel: 3 };
      game.science.getPolicy.mockImplementation((name) => ({
        researched:
          name === "lizardRelationsDiplomats" ||
          name === "nagaRelationsArchitects",
        effects: { productionRatio: 0.1 },
      }));
      game.getEffect.mockReturnValue(100);
      const effects = controller
        .getTooltipController()
        .getEffects({ options: { race } });
      expect(effects.raceSpecificStanding).toBe(300);
      expect(effects.productionRatio).toBe(0.1);
    });
  });

  describe("getTotalEffects", () => {
    it("returns undefined so normal getEffects is used", () => {
      expect(
        controller.getTooltipController().getTotalEffects({}),
      ).toBeUndefined();
    });
  });

  describe("getMetadata", () => {
    it("builds metadata from the race embassy level and queue state", () => {
      const model = {
        options: { race: { title: "Sharks", embassyLevel: 4 } },
        isInQueue: false,
      };
      const meta = controller.getMetadata(model);
      expect(meta.val).toBe(4);
      expect(meta.on).toBe(4);
      expect(meta.label).toBe("$trade.embassy.label$");
    });

    it("uses the queue item label when in queue", () => {
      const model = {
        options: { race: { title: "Sharks", embassyLevel: 0 } },
        isInQueue: true,
      };
      const meta = controller.getMetadata(model);
      expect(meta.label).toBe("$trade.embassy.queue.item$[Sharks]");
    });

    it("caches the metadata", () => {
      const model = {
        options: { race: { title: "Sharks", embassyLevel: 0 } },
      };
      const first = controller.getMetadata(model);
      const second = controller.getMetadata(model);
      expect(second).toBe(first);
    });
  });

  describe("getPrices", () => {
    it("scales prices by cost reduction and 1.15^embassyLevel", () => {
      const race = {
        embassyLevel: 2,
        embassyPrices: [{ name: "culture", val: 100 }],
      };
      const model = { options: { race } };
      game.getEffect.mockReturnValue(0); // no cost reduction/fake bought
      const prices = controller.getPrices(model);
      expect(prices[0].name).toBe("culture");
      expect(prices[0].val).toBeCloseTo(100 * Math.pow(1.15, 2));
    });

    it("applies the embassy cost reduction", () => {
      const race = {
        embassyLevel: 0,
        embassyPrices: [{ name: "culture", val: 100 }],
      };
      const model = { options: { race } };
      game.getEffect
        .mockReturnValueOnce(0.5) // embassyCostReduction
        .mockReturnValueOnce(0); // embassyFakeBought
      const prices = controller.getPrices(model);
      expect(prices[0].val).toBeCloseTo(50);
    });
  });

  describe("fetchModel", () => {
    function raceWith(overrides = {}) {
      return {
        embassyLevel: 3,
        embassyPrices: [{ name: "culture", val: 100 }],
        ...overrides,
      };
    }

    it("attaches the unpinned indicator", () => {
      const race = raceWith({ pinned: false });
      const model = controller.fetchModel({ race });

      expect(model.pinLink.title).toBe("[ ]");
      expect(model.pinLink.tooltip).toBe("$trade.embassy.unpinned$");
    });

    it("attaches the pinned indicator", () => {
      const race = raceWith({ pinned: true });
      const model = controller.fetchModel({ race });

      expect(model.pinLink.title).toBe("[v]");
      expect(model.pinLink.tooltip).toBe("$trade.embassy.pinned$");
    });

    it("pins a race with embassies when the link is clicked", () => {
      const race = raceWith({ pinned: false });
      const model = controller.fetchModel({ race });

      model.pinLink.handler();

      expect(race.pinned).toBe(true);
    });

    it("does not pin a race with zero embassies", () => {
      const race = raceWith({ pinned: false, embassyLevel: 0 });
      const model = controller.fetchModel({ race });

      model.pinLink.handler();

      expect(race.pinned).toBe(false);
    });
  });

  describe("getLinks", () => {
    it("returns the pin link", () => {
      const race = {
        embassyLevel: 3,
        embassyPrices: [{ name: "culture", val: 100 }],
        pinned: false,
      };
      const model = controller.fetchModel({ race });

      expect(controller.getLinks(model)).toEqual([model.pinLink]);
    });
  });

  describe("incrementValue / decrementValue", () => {
    it("incrementValue bumps the race embassy level", () => {
      const race = { embassyLevel: 2 };
      const model = { options: { race }, metadata: { val: 2, on: 2 } };
      controller.incrementValue(model);
      expect(race.embassyLevel).toBe(3);
      expect(model.metadata.val).toBe(3);
    });

    it("decrementValue lowers the race embassy level", () => {
      const race = { embassyLevel: 3 };
      const model = { options: { race }, metadata: { val: 3, on: 3 } };
      controller.decrementValue(model);
      expect(race.embassyLevel).toBe(2);
    });
  });

  describe("hasSellLink", () => {
    it("always returns false", () => {
      expect(controller.hasSellLink({})).toBe(false);
    });
  });

  describe("updateVisible", () => {
    it("is visible only when writing is researched", () => {
      game.science.get.mockReturnValue({ researched: true });
      const model = {};
      controller.updateVisible(model);
      expect(model.visible).toBe(true);
    });

    it("is hidden when writing is not researched", () => {
      game.science.get.mockReturnValue({ researched: false });
      const model = {};
      controller.updateVisible(model);
      expect(model.visible).toBe(false);
    });
  });

  describe("buyItem", () => {
    it("rejects an un-unlocked race without a trade", () => {
      const race = { unlocked: false };
      const result = controller.buyItem({ options: { race, prices: [] } }, {});
      expect(result.itemBought).toBe(false);
      expect(result.reason).toBe("not-unlocked");
    });

    it("rejects when writing isn't researched", () => {
      game.science.get.mockReturnValue({ researched: false });
      const race = { unlocked: true };
      const result = controller.buyItem({ options: { race, prices: [] } }, {});
      expect(result.itemBought).toBe(false);
      expect(result.reason).toBe("not-unlocked");
    });

    it("buys through the base controller once the embassy is unlocked", () => {
      const race = { unlocked: true };
      game.science.get.mockReturnValue({ researched: true });
      // Defer to the base buyItem (which charges prices and builds).
      const spy = jest
        .spyOn(BuildingStackableBtnController.prototype, "buyItem")
        .mockReturnValue({ itemBought: true, reason: "success" });
      const result = controller.buyItem({ options: { race, prices: [] } }, {});
      expect(spy).toHaveBeenCalled();
      expect(result.itemBought).toBe(true);
    });
  });

  describe("build", () => {
    // build defers to BuildingBtnModernController.build (super), then triggers
    // the embassy-count change and registers an undo event.
    function buildWithCounter(counter, opts = {}) {
      jest
        .spyOn(BuildingStackableBtnController.prototype, "build")
        .mockReturnValue(counter);
      const undoEvents = captureUndoEvents(game);
      const race = { title: "Sharks", embassyLevel: 0 };
      const model = { options: { race } };
      controller.build(model, opts);
      return { undoEvents, race };
    }

    it("registers an undo event with the single-embassy label when one is built", () => {
      const { undoEvents } = buildWithCounter(1);
      expect(game.diplomacy.triggerOnEmbassyCountChanged).toHaveBeenCalled();
      expect(undoHasLabel(undoEvents, "one.embassy")).toBe(true);
    });

    it("registers an undo event with the many-embassies label when several are built", () => {
      const { undoEvents } = buildWithCounter(3);
      expect(undoHasLabel(undoEvents, "many.embassies")).toBe(true);
    });

    it("skips triggers and undo when nothing is built", () => {
      const { undoEvents } = buildWithCounter(0);
      expect(
        game.diplomacy.triggerOnEmbassyCountChanged,
      ).not.toHaveBeenCalled();
      expect(undoEvents).toHaveLength(0);
    });
  });
});
