// Unit tests for classes.diplomacy.ui.EmbassyButtonController and EmbassyButton.
import { com, classes } from "../helpers/namespaces";
import {
  expectRegistered,
  stubDojoCreate,
  stubDojoClasses,
} from "../helpers/dojo";

describe("classes.diplomacy.ui.EmbassyButtonController", () => {
  let restoreDojoCreate;
  let restoreDojoClasses;
  let game;
  let controller;

  beforeEach(() => {
    restoreDojoCreate = stubDojoCreate();
    restoreDojoClasses = stubDojoClasses();

    game = createFakeGame();
    controller = new classes.diplomacy.ui.EmbassyButtonController(game);
  });

  afterEach(() => {
    restoreDojoCreate();
    restoreDojoClasses();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.diplomacy.ui.EmbassyButtonController");
  });

  it("inherits from BuildingStackableBtnController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.BuildingStackableBtnController,
    );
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
      const effects = controller.getEffects({ options: { race } });
      expect(effects.raceSpecificStanding).toBe(3 * 100);
    });

    it("is empty for a race with standing and no researched policies", () => {
      const race = { name: "sharks", standing: 0.5, embassyLevel: 2 };
      game.science.getPolicy.mockReturnValue({ researched: false });
      const effects = controller.getEffects({ options: { race } });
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
      const effects = controller.getEffects({ options: { race } });
      expect(effects.productionRatio).toBe(0.1);
    });

    it("includes spider geology effects for spiders", () => {
      const race = { name: "spiders", standing: 0.5, embassyLevel: 2 };
      game.science.getPolicy.mockImplementation((name) => ({
        researched: name === "spiderRelationsGeologists",
        effects: { geologistBonus: 0.2 },
      }));
      const effects = controller.getEffects({ options: { race } });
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
      const effects = controller.getEffects({ options: { race } });
      expect(effects.raceSpecificStanding).toBe(300);
      expect(effects.productionRatio).toBe(0.1);
    });
  });

  describe("getTotalEffects", () => {
    it("returns undefined so normal getEffects is used", () => {
      expect(controller.getTotalEffects({})).toBeUndefined();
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
      const race = { embassyLevel: 2 };
      const model = {
        options: { race, prices: [{ name: "culture", val: 100 }] },
      };
      game.getEffect.mockReturnValue(0); // no cost reduction/fake bought
      const prices = controller.getPrices(model);
      expect(prices[0].name).toBe("culture");
      expect(prices[0].val).toBeCloseTo(100 * Math.pow(1.15, 2));
    });

    it("applies the embassy cost reduction", () => {
      const race = { embassyLevel: 0 };
      const model = {
        options: { race, prices: [{ name: "culture", val: 100 }] },
      };
      game.getEffect
        .mockReturnValueOnce(0.5) // embassyCostReduction
        .mockReturnValueOnce(0); // embassyFakeBought
      const prices = controller.getPrices(model);
      expect(prices[0].val).toBeCloseTo(50);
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
        .spyOn(
          com.nuclearunicorn.game.ui.BuildingStackableBtnController.prototype,
          "buyItem",
        )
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
        .spyOn(
          com.nuclearunicorn.game.ui.BuildingStackableBtnController.prototype,
          "build",
        )
        .mockReturnValue(counter);
      const undoEvents = [];
      game.registerUndoChange.mockImplementation(() => ({
        addEvent: jest.fn((...args) => undoEvents.push(args)),
      }));
      const race = { title: "Sharks", embassyLevel: 0 };
      const model = { options: { race } };
      controller.build(model, opts);
      return { undoEvents, race };
    }

    it("registers an undo event with the single-embassy label when one is built", () => {
      const { undoEvents } = buildWithCounter(1);
      expect(game.diplomacy.triggerOnEmbassyCountChanged).toHaveBeenCalled();
      expect(
        undoEvents.some(([, , label]) => label.includes("one.embassy")),
      ).toBe(true);
    });

    it("registers an undo event with the many-embassies label when several are built", () => {
      const { undoEvents } = buildWithCounter(3);
      expect(
        undoEvents.some(([, , label]) => label.includes("many.embassies")),
      ).toBe(true);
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

describe("classes.diplomacy.ui.EmbassyButton", () => {
  it("is registered under its dotted path", () => {
    expectRegistered("classes.diplomacy.ui.EmbassyButton");
  });

  it("stores the race from options", () => {
    const restore = stubDojoCreate();
    try {
      const game = createFakeGame();
      const button = new classes.diplomacy.ui.EmbassyButton(
        {
          race: { title: "Sharks", pinned: false, embassyLevel: 1 },
          controller: new classes.diplomacy.ui.EmbassyButtonController(game),
        },
        game,
      );
      expect(button.race.title).toBe("Sharks");
    } finally {
      restore();
    }
  });
});

function createFakeGame() {
  return {
    msg: jest.fn(),
    resPool: {
      get: jest.fn((_name) => ({
        value: 100,
        maxValue: 1000,
        unlocked: true,
        title: "Resource",
      })),
      hasRes: jest.fn(() => true),
      isStorageLimited: jest.fn(() => false),
      addResEvent: jest.fn(),
    },
    opts: { batchSize: 10, noConfirm: true, highlightUnavailable: false },
    devMode: false,
    science: {
      get: jest.fn(() => ({ researched: true })),
      getPolicy: jest.fn(() => ({ researched: false, effects: {} })),
    },
    getEffect: jest.fn(() => 0),
    getEffectMeta: jest.fn(() => ({ calculation: "linear" })),
    getEffectDisplayParams: jest.fn((name) => ({ name })),
    getLimitedDR: jest.fn((effect) => effect),
    getDisplayValueExt: jest.fn((val) => String(val)),
    getResourcePerTick: jest.fn(),
    getTicksPerSecondUI: jest.fn(() => 1),
    toDisplaySeconds: jest.fn(),
    getResCraftRatio: jest.fn(),
    calendar: { cycleEffectsBasics: jest.fn() },
    village: { getKittens: jest.fn() },
    workshop: { getCraft: jest.fn(), getCraftPrice: jest.fn() },
    religion: { getHasUnlockedUnicornSacrifice: jest.fn() },
    bld: { get: jest.fn(), refineCatnip: jest.fn() },
    upgrade: jest.fn(),
    unlock: jest.fn(),
    onLeavingIW: jest.fn(),
    registerUndoChange: jest.fn(() => ({ addEvent: jest.fn() })),
    render: jest.fn(),
    diplomacy: {
      triggerOnEmbassyCountChanged: jest.fn(),
      getResourceTradeChance: jest.fn(() => 0.5),
      getSpiceTradeChance: jest.fn(() => 0.5),
      getAmbassadorEffect: jest.fn(() => 0),
      id: 1,
    },
    stats: { getStatCurrent: jest.fn(() => ({ val: 0 })) },
    ui: {
      render: jest.fn(),
      isEffectMultiplierEnabled: jest.fn(() => false),
      confirm: jest.fn(),
      unlockScheme: jest.fn(),
    },
  };
}
