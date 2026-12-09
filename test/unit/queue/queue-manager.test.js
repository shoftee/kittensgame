// Unit tests for QueueManager — the build-queue state machine:
// cap math, item stacking, manual add/remove/reorder, queue options per
// source, the eta estimator, and the automatic purchase pass (update).
import { createFakeGame } from "@/test/helpers/fake-game";
import { FulfillmentManager } from "@/src/managers/fulfillment";
import { ZebraUpgradeButtonController } from "@/src/components/workshop/ZebraUpgradeButtonController";
import { OrderOfTheSunBtnController } from "@/src/components/religion/OrderOfTheSunBtnController";
import { SpaceProgramBtnController } from "@/src/components/space/SpaceProgramBtnController";
import { UpgradeButtonController } from "@/src/components/workshop/UpgradeButtonController";
import { ZigguratBtnController } from "@/src/components/religion/ZigguratBtnController";
import { TechButtonController } from "@/src/components/science/TechButtonController";
import { PactsBtnController } from "@/src/components/religion/PactsBtnController";
import { PlanetBuildingBtnController } from "@/src/components/space/PlanetBuildingBtnController";
import { EmbassyButtonController } from "@/src/components/trade/EmbassyButtonController";
import { FixCryochamberBtnController } from "@/src/components/time/FixCryochamberBtnController";
import { BuildingBtnModernController } from "@/src/components/buildings/BuildingBtnModernController";
import { ChronoforgeBtnController } from "@/src/components/time/ChronoforgeBtnController";
import { StagingBldBtnController } from "@/src/components/buildings/StagingBldBtnController";
import { VoidSpaceBtnController } from "@/src/components/time/VoidSpaceBtnController";
import { TranscendenceBtnController } from "@/src/components/religion/TranscendenceBtnController";
import { PolicyBtnController } from "@/src/components/science/PolicyBtnController";
import { QueueManager } from "@/src/managers/QueueManager";

// ---- fake game covering the manager's surface -------------------------------

function queueHarness() {
  const game = createFakeGame({
    // Panel-free manager: constructor only stores game
    bld: {
      getBuildingExt: jest.fn(() => ({ meta: { on: 0 } })),
    },
    space: {
      getBuilding: jest.fn(() => ({ effects: {} })),
    },
    calendar: {
      ticksPerDay: 10,
    },
    workshop: {
      get: jest.fn(() => ({ researched: false })),
      getConsumptionEngineers: jest.fn(() => ({})),
      getEffectEngineer: jest.fn(() => 0),
    },
    resPool: {
      get: jest.fn((name) => ({
        name,
        value: 1000000,
        maxValue: 1000000,
      })),
      isStorageLimited: jest.fn(() => false),
      payPrices: jest.fn(),
      addResEvent: jest.fn(),
    },
    getResourcePerTick: jest.fn(() => 10),
    getEffect: jest.fn(() => 0),
    getUnlockByName: jest.fn((_name, _type) => ({
      name,
      label: `$${name}$`,
      prices: [],
    })),
  });
  game.fulfillment = new FulfillmentManager(game);
  const sut = new QueueManager(game);
  // The game boots with resetState(); without it cap is 0 and adds no-op.
  sut.resetState();
  return { sut, game };
}

// A controllable queue element model/controller for update() tests
function stubControllerAndModel(sut, model, itemBought, reason) {
  const buyItem = jest.fn(() => ({ itemBought, reason }));
  sut.getQueueElementControllerAndModel = jest.fn(() => ({
    controller: { buyItem },
    model,
  }));
  return buyItem;
}

describe("QueueManager", () => {
  it("constructor stores the game", () => {
    const { sut, game } = queueHarness();

    expect(sut.game).toBe(game);
  });

  describe("prototype-shared queues must be per-instance", () => {
    it("fresh instances do not share queueItems or source state", () => {
      const a = queueHarness().sut;
      const b = queueHarness().sut;
      a.addToQueue("field", "buildings", "N/A");
      a.unlockQueueSource("tech");

      expect(b.queueItems).toEqual([]);
      expect(b.queueSources.tech).toBe(false);
    });
  });

  describe("resetState", () => {
    it("restores the default cap, sort flag, items and sources", () => {
      const { sut } = queueHarness();
      sut.addToQueue("field", "buildings", "N/A");
      sut.alphabeticalSort = false;
      sut.cap = 99;

      sut.resetState();

      expect(sut.cap).toBe(3);
      expect(sut.alphabeticalSort).toBe(true);
      expect(sut.queueItems).toEqual([]);
      expect(sut.queueSources.buildings).toBe(true);
      expect(sut.queueSources.tech).toBe(false);
      expect(sut.queueSourcesArr).toEqual([
        { name: "buildings", label: "$buildings.tabName$" },
      ]);
    });
  });

  describe("cap", () => {
    it("counts ai cores, entangler hash rate, the base cap and effects", () => {
      const { sut, game } = queueHarness();
      game.bld.getBuildingExt = jest.fn(() => ({ meta: { on: 5 } }));
      game.space.getBuilding = jest.fn(() => ({
        effects: { hashRateLevel: 2 },
      }));
      game.getEffect = jest.fn((effect) =>
        effect === "queueCap" ? 1 : effect === "queueCapRatio" ? 0.5 : 0,
      );

      // (5 + 2 + 3 + 1) * 1.5 = 16.5 → floor 16
      expect(sut.calculateCap()).toBe(16);
    });

    it("update() refreshes the cap", () => {
      const { sut, game } = queueHarness();
      game.bld.getBuildingExt = jest.fn(() => ({ meta: { on: 4 } }));
      game.space.getBuilding = jest.fn(() => ({
        effects: { hashRateLevel: 0 },
      }));

      sut.update();

      expect(sut.cap).toBe(7); // 4 + base 3
    });
  });

  describe("addToQueue / queueLength", () => {
    it("stacks consecutive identical items into one entry", () => {
      const { sut } = queueHarness();
      sut.addToQueue("field", "buildings", "N/A");
      sut.addToQueue("field", "buildings", "N/A");

      expect(sut.queueItems.length).toBe(1);
      expect(sut.queueLength()).toBe(2);
    });

    it("counts each item's value toward the length", () => {
      const { sut } = queueHarness();
      sut.cap = 20; // headroom so the batch isn't clamped by the cap
      sut.addToQueue("field", "buildings", "N/A", { ctrlKey: true }); // batch 10

      expect(sut.queueItems.length).toBe(1);
      expect(sut.queueLength()).toBe(10);
    });

    it("never queues past the cap", () => {
      const { sut } = queueHarness();
      // cap 3; a shift-add fills the whole cap
      sut.addToQueue("field", "buildings", "N/A", { shiftKey: true });

      expect(sut.queueLength()).toBe(3);
    });

    it("ignores empty adds", () => {
      const { sut } = queueHarness();
      const errorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      sut.addToQueue("", "buildings", "N/A");
      sut.addToQueue("field", "", "N/A");

      expect(sut.queueItems.length).toBe(0);
      errorSpy.mockRestore();
    });

    it("does not stack non-stackable types", () => {
      const { sut } = queueHarness();
      sut.addToQueue("calendar", "tech", "N/A");
      sut.addToQueue("calendar", "tech", "N/A");

      expect(sut.queueItems.length).toBe(1);
      expect(sut.queueLength()).toBe(1);
    });

    it("defaults a missing label to $name$", () => {
      const { sut } = queueHarness();

      sut.addToQueue("field", "buildings");

      expect(sut.queueItems[0].label).toBe("$field$");
    });
  });

  describe("remove / reorder", () => {
    it("remove decrements the group and drops it at zero", () => {
      const { sut } = queueHarness();
      sut.cap = 20;
      sut.addToQueue("field", "buildings", "N/A", { ctrlKey: true }); // value 10
      sut.addToQueue("pasture", "buildings", "N/A");

      expect(sut.remove(0, 1)).toBe(true);
      expect(sut.queueItems.length).toBe(2);
      expect(sut.queueItems[0].value).toBe(9);
      expect(sut.remove(0, 9)).toBe(true);
      expect(sut.queueItems.length).toBe(1);
      expect(sut.queueItems[0].name).toBe("pasture");
    });

    it("remove rejects out-of-range indexes", () => {
      const { sut } = queueHarness();
      const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

      expect(sut.remove(-1, 1)).toBe(false);
      expect(sut.remove(5, 1)).toBe(false);
      warnSpy.mockRestore();
    });

    it("pushBack swaps an item with its successor", () => {
      const { sut } = queueHarness();
      sut.addToQueue("field", "buildings", "N/A");
      sut.addToQueue("pasture", "buildings", "N/A");

      expect(sut.pushBack(0)).toBe(true);
      expect(sut.queueItems[0].name).toBe("pasture");
      expect(sut.queueItems[1].name).toBe("field");
    });

    it("pushBack rejects the last index", () => {
      const { sut } = queueHarness();
      sut.addToQueue("field", "buildings", "N/A");
      const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

      expect(sut.pushBack(0)).toBe(false);
      warnSpy.mockRestore();
    });

    it("pushFront swaps an item with its predecessor", () => {
      const { sut } = queueHarness();
      sut.addToQueue("field", "buildings", "N/A");
      sut.addToQueue("pasture", "buildings", "N/A");

      expect(sut.pushFront(1)).toBe(true);
      expect(sut.queueItems[0].name).toBe("pasture");
    });

    it("pushFront rejects index 0", () => {
      const { sut } = queueHarness();
      sut.addToQueue("field", "buildings", "N/A");
      const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

      expect(sut.pushFront(0)).toBe(false);
      warnSpy.mockRestore();
    });
  });

  describe("queue sources", () => {
    it("unlockQueueSource flips the flag and appends to the list", () => {
      const { sut } = queueHarness();
      sut.resetState();

      sut.unlockQueueSource("tech");

      expect(sut.queueSources.tech).toBe(true);
      expect(sut.queueSourcesArr).toContainEqual({
        name: "tech",
        label: "$techs.panel.label$",
      });
    });

    it("unlocking an already-unlocked source does nothing", () => {
      const { sut } = queueHarness();
      sut.resetState();
      sut.unlockQueueSource("tech");
      const length = sut.queueSourcesArr.length;

      // queueSources[tech] is now true, not false → no double push
      sut.unlockQueueSource("tech");

      expect(sut.queueSourcesArr.length).toBe(length);
    });
  });

  describe("getQueueOptions", () => {
    it("returns unlocked buildings with their stage labels", () => {
      const { sut, game } = queueHarness();
      game.bld = {
        buildingsData: [
          { name: "field", unlocked: true },
          {
            name: "pasture",
            unlocked: true,
            stages: [{}, {}],
            stage: 1,
          },
          { name: "hidden", unlocked: false },
        ],
      };

      const options = sut.getQueueOptionsUnsorted("buildings");

      expect(options).toEqual([
        { name: "field", label: "$buildings.field.label$" },
        { name: "pasture", label: "$buildings.solarfarm.label$" },
      ]);
    });

    it("alphabetical mode sorts by label, unsorted mode preserves order", () => {
      const { sut, game } = queueHarness();
      game.bld = {
        buildingsData: [
          { name: "field", unlocked: true },
          { name: "aqueduct", unlocked: true },
        ],
      };

      sut.alphabeticalSort = false;
      expect(sut.getQueueOptions("buildings")[0].label).toBe(
        "$buildings.field.label$",
      );

      sut.alphabeticalSort = true;
      expect(sut.getQueueOptions("buildings")[0].label).toBe(
        "$buildings.aqueduct.label$",
      );
    });

    it("tech options exclude researched techs", () => {
      const { sut, game } = queueHarness();
      game.science.techs = [
        { name: "calendar", unlocked: true, researched: true },
        { name: "mining", unlocked: true, researched: false },
      ];

      expect(sut.getQueueOptionsUnsorted("tech")).toEqual([
        { name: "mining", label: "$science.mining.label$" },
      ]);
    });

    it("religion options hide unaffordable and already-bought stackables", () => {
      const { sut, game } = queueHarness();
      game.challenges.getChallenge = jest.fn(() => ({ active: false }));
      game.religion = {
        faith: 100,
        religionUpgrades: [
          { name: "sun", label: "Sun", val: 0, faith: 200 }, // unaffordable
          { name: "moon", label: "Moon", val: 1, faith: 10, noStackable: true }, // bought
          { name: "star", label: "Star", val: 3, faith: 10 }, // owned but stackable
        ],
      };

      expect(sut.getQueueOptionsUnsorted("religion")).toEqual([
        { name: "star", label: "Star" },
      ]);
    });

    it("religion options are empty under atheism", () => {
      const { sut, game } = queueHarness();
      game.challenges.getChallenge = jest.fn(() => ({ active: true }));
      game.religion = {
        faith: 9999,
        religionUpgrades: [{ name: "sun", label: "Sun", val: 0, faith: 10 }],
      };

      expect(sut.getQueueOptionsUnsorted("religion")).toEqual([]);
    });

    it("embassy options include the cheapest shortcut with the treaties perk", () => {
      const { sut, game } = queueHarness();
      game.prestige.getPerk = jest.fn((perk) => ({
        researched: perk === "treaties",
      }));
      game.diplomacy.races = [
        {
          name: "lizards",
          title: "Lizards",
          unlocked: true,
          embassyPrices: [],
        },
        { name: "sharks", title: "Sharks", unlocked: false, embassyPrices: [] },
      ];

      const options = sut.getQueueOptionsUnsorted("embassies");

      expect(options[0].name).toBe("cheapest");
      expect(options[1].name).toBe("lizards");
      expect(options.some((o) => o.name === "sharks")).toBe(false);
    });

    it("chronoforge options respect limitBuild", () => {
      const { sut, game } = queueHarness();
      game.time = {
        chronoforgeUpgrades: [
          {
            name: "temporalPress",
            label: "Press",
            unlocked: true,
            val: 1,
            limitBuild: 2,
          },
          {
            name: "ressourceRetrieval",
            label: "Retrieval",
            unlocked: true,
            val: 100,
            limitBuild: 100,
          },
          { name: "blastFurnace", label: "Furnace", unlocked: true },
        ],
      };

      const options = sut.getQueueOptionsUnsorted("chronoforge");

      // ressourceRetrieval hit its limit; blastFurnace has none
      expect(options.map((o) => o.name)).toEqual([
        "temporalPress",
        "blastFurnace",
      ]);
    });

    it("voidSpace options expose Fix Cryochamber only when unlocked and used", () => {
      const { sut, game } = queueHarness();
      game.workshop.get = jest.fn((id) => ({
        researched: id === "chronoforge",
      }));
      game.time = {
        voidspaceUpgrades: [
          {
            name: "usedCryochambers",
            label: "Cryochambers",
            unlocked: true,
            val: 2,
          },
          { name: "voidRift", label: "Rift", unlocked: true },
        ],
      };

      const options = sut.getQueueOptionsUnsorted("voidSpace");

      expect(options).toEqual([
        { name: "usedCryochambers", label: "$time.fixCryochambers.label$" },
        { name: "voidRift", label: "Rift" },
      ]);
    });

    it("an unknown type returns an empty list", () => {
      const { sut } = queueHarness();

      expect(sut.getQueueOptionsUnsorted("mystery")).toEqual([]);
    });
  });

  describe("getFirstItemEtaDay", () => {
    it("returns [0, false] for an empty queue", () => {
      const { sut } = queueHarness();

      expect(sut.getFirstItemEtaDay()).toEqual([0, false]);
    });

    it("returns [0, true] for a null (invalid) first item", () => {
      const { sut } = queueHarness();
      sut.queueItems.push(null);

      expect(sut.getFirstItemEtaDay()).toEqual([0, true]);
    });

    it("estimates days from the slowest resource", () => {
      const { sut, game } = queueHarness();
      sut.resetState();
      sut.addToQueue("field", "buildings", "N/A");
      game.workshop.getConsumptionEngineers = jest.fn(() => ({}));
      game.workshop.getEffectEngineer = jest.fn(() => 0);
      sut.getQueueElementModel = jest.fn(() => ({
        prices: [
          { name: "wood", val: 1000 },
          { name: "minerals", val: 500 },
        ],
      }));
      game.resPool.get = jest.fn((name) => ({
        name,
        value: name === "wood" ? 500 : 500,
        maxValue: 100000,
      }));
      game.getResourcePerTick = jest.fn((name) => (name === "wood" ? 5 : 50));

      const [eta, computed] = sut.getFirstItemEtaDay();

      expect(computed).toBe(true);
      // wood: (1000-500)/5 = 100 ticks / 10 ticks-per-day = 10 days
      // minerals: (500-500)/50 = 0
      expect(eta).toBe(10);
    });

    it("reports no-eta when storage can never hold the price", () => {
      const { sut, game } = queueHarness();
      sut.resetState();
      sut.addToQueue("field", "buildings", "N/A");
      sut.getQueueElementModel = jest.fn(() => ({
        prices: [{ name: "wood", val: 1000 }],
      }));
      game.resPool.get = jest.fn(() => ({
        name: "wood",
        value: 0,
        maxValue: 100,
      }));

      expect(sut.getFirstItemEtaDay()).toEqual([0, false]);
    });

    it("reports no-eta when the resource is only shrinking", () => {
      const { sut, game } = queueHarness();
      sut.resetState();
      sut.addToQueue("field", "buildings", "N/A");
      game.workshop.getConsumptionEngineers = jest.fn(() => ({ wood: -20 }));
      game.workshop.getEffectEngineer = jest.fn(() => 0);
      sut.getQueueElementModel = jest.fn(() => ({
        prices: [{ name: "wood", val: 1000 }],
      }));
      game.resPool.get = jest.fn(() => ({
        name: "wood",
        value: 0,
        maxValue: 100000,
      }));
      game.getResourcePerTick = jest.fn(() => 5);

      // delta = 5 - 20 < 0 → never affordable
      expect(sut.getFirstItemEtaDay()).toEqual([0, false]);
    });
  });

  describe("update: automatic purchase pass", () => {
    it("drops the first item when the buy succeeds", () => {
      const { sut } = queueHarness();
      sut.resetState();
      sut.addToQueue("field", "buildings", "N/A");
      const buyItem = stubControllerAndModel(
        sut,
        { prices: [] },
        true,
        "item-is-free",
      );
      const publish = jest.fn();
      global.publish = publish;

      sut.update();

      expect(buyItem).toHaveBeenCalled();
      expect(sut.queueItems.length).toBe(0);
      expect(publish).toHaveBeenCalledWith("ui/update", sut.game);
      delete global.publish;
    });

    it("skips blocked/already-bought items instead of waiting", () => {
      const { sut } = queueHarness();
      sut.resetState();
      sut.addToQueue("calendar", "tech", "N/A");
      stubControllerAndModel(sut, { prices: [] }, false, "already-bought");
      global.publish = jest.fn();

      sut.update();

      expect(sut.queueItems.length).toBe(0);
      delete global.publish;
    });

    it("keeps unaffordable items queued", () => {
      const { sut } = queueHarness();
      sut.resetState();
      sut.addToQueue("field", "buildings", "N/A");
      stubControllerAndModel(sut, { prices: [] }, false, "cannot-afford");
      global.publish = jest.fn();

      sut.update();

      expect(sut.queueItems.length).toBe(1);
      delete global.publish;
    });

    it("drops null queue items with a warning", () => {
      const { sut } = queueHarness();
      sut.resetState();
      sut.queueItems.push(null);
      const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
      global.publish = jest.fn();

      sut.update();

      expect(sut.queueItems.length).toBe(0);
      expect(warnSpy).toHaveBeenCalledWith("null queue item, skipping");
      warnSpy.mockRestore();
      delete global.publish;
    });

    it("drops items whose type has no controller support", () => {
      const { sut } = queueHarness();
      sut.resetState();
      sut.queueItems.push({ name: "mystery", type: "no-such-type" });
      const errorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});
      global.publish = jest.fn();

      sut.update();

      expect(sut.queueItems.length).toBe(0);
      expect(errorSpy).toHaveBeenCalledWith(
        "mystery of no-such-type queing is not supported!",
      );
      errorSpy.mockRestore();
      delete global.publish;
    });
  });

  describe("_isReasonToSkipItem", () => {
    it("classifies skip reasons and wait reasons", () => {
      const { sut } = queueHarness();

      for (const skip of [
        "paid-for",
        "item-is-free",
        "dev-mode",
        "already-bought",
        "blocked",
        "player-denied",
      ]) {
        expect(sut._isReasonToSkipItem(skip)).toBe(true);
      }
      expect(sut._isReasonToSkipItem("cannot-afford")).toBe(false);
    });
  });

  describe("dropLastItem", () => {
    it("decrements multi-value groups and shifts single items", () => {
      const { sut } = queueHarness();
      sut.resetState();
      sut.cap = 20;
      sut.addToQueue("field", "buildings", "N/A", { ctrlKey: true }); // 10
      sut.dropLastItem();
      expect(sut.queueItems[0].value).toBe(9);

      sut.queueItems[0].value = 1;
      global.publish = jest.fn();
      sut.dropLastItem();
      expect(sut.queueItems.length).toBe(0);
      expect(global.publish).toHaveBeenCalledWith("ui/update", sut.game);
      delete global.publish;
    });
  });

  describe("onDeltagrade", () => {
    it("relabels building queue entries after a deltagrade", () => {
      const { sut, game } = queueHarness();
      sut.resetState();
      sut.addToQueue("pasture", "buildings", "N/A");
      game.bld = {
        getBuildingExt: jest.fn(() => ({
          meta: {
            name: "pasture",
            stages: [{}, {}],
            stage: 1,
          },
        })),
      };

      sut.onDeltagrade("pasture");

      expect(sut.queueItems[0].label).toBe("$buildings.solarfarm.label$");
    });

    it("ignores entries for other items and non-building types", () => {
      const { sut } = queueHarness();
      sut.resetState();
      sut.queueItems.push(
        { name: "field", type: "buildings", label: "N/A" },
        { name: "calendar", type: "tech", label: "N/A" },
      );

      sut.onDeltagrade("pasture");

      expect(sut.queueItems[0].label).toBe("N/A");
      expect(sut.queueItems[1].label).toBe("N/A");
    });
  });

  describe("remaining arms", () => {
    it("eta rounds to engineer production cycles when engineers contribute", () => {
      const { sut, game } = queueHarness();
      sut.resetState();
      sut.addToQueue("field", "buildings", "N/A");
      game.workshop.getConsumptionEngineers = jest.fn(() => ({ wood: 1 }));
      // produced: (name, producedFlag) — perTick when true, cycle-length when false
      game.workshop.getEffectEngineer = jest.fn((name, perTick) =>
        perTick ? 2 : 0.5,
      );
      sut.getQueueElementModel = jest.fn(() => ({
        prices: [{ name: "wood", val: 1000 }],
      }));
      game.resPool.get = jest.fn(() => ({
        name: "wood",
        value: 0,
        maxValue: 100000,
      }));
      game.getResourcePerTick = jest.fn(() => 5);

      const [eta, computed] = sut.getFirstItemEtaDay();

      expect(computed).toBe(true);
      expect(Number.isInteger(eta)).toBe(true);
    });

    it("updateQueueSourcesArr appends missing sources", () => {
      const { sut } = queueHarness();
      sut.resetState();
      sut.queueSources.tech = true;
      sut.queueSources.upgrades = true;

      sut.updateQueueSourcesArr();

      const names = sut.queueSourcesArr.map((s) => s.name);
      expect(names).toContain("buildings");
      expect(names).toContain("tech");
      expect(names).toContain("upgrades");
    });

    it("updateQueueSourcesArr does not duplicate existing entries", () => {
      const { sut } = queueHarness();
      sut.resetState();
      const before = sut.queueSourcesArr.length;

      sut.updateQueueSourcesArr();

      expect(sut.queueSourcesArr.length).toBe(before);
    });

    it("addToQueue is a no-op when the queue is already at cap", () => {
      const { sut } = queueHarness();
      sut.resetState();
      sut.addToQueue("field", "buildings", "N/A");
      sut.addToQueue("pasture", "buildings", "N/A");
      sut.addToQueue("aqueduct", "buildings", "N/A");
      expect(sut.queueLength()).toBe(3);

      sut.addToQueue("library", "buildings", "N/A");

      expect(sut.queueLength()).toBe(3);
    });

    it("stacked adds top off the last group instead of exceeding the cap", () => {
      const { sut } = queueHarness();
      sut.addToQueue("field", "buildings", "N/A", { shiftKey: true }); // fills cap 3
      const valueBefore = sut.queueItems[0].value;

      sut.addToQueue("field", "buildings", "N/A");

      expect(sut.queueItems[0].value).toBe(valueBefore);
    });

    it("spaceBuilding options come from the space buildings map", () => {
      const { sut, game } = queueHarness();
      game.space.spaceBuildingsMap = { moonOutpost: "moonOutpost" };
      game.space.getBuilding = jest.fn(() => ({
        name: "moonOutpost",
        label: "Moon Outpost",
        unlocked: true,
      }));

      expect(sut.getQueueOptionsUnsorted("spaceBuilding")).toEqual([
        { name: "moonOutpost", label: "Moon Outpost" },
      ]);
    });

    it("upgrades options exclude researched ones", () => {
      const { sut, game } = queueHarness();
      game.workshop.upgrades = [
        {
          name: "miningDrill",
          label: "Drill",
          unlocked: true,
          researched: true,
        },
        {
          name: "astrophysicists",
          label: "Astro",
          unlocked: true,
          researched: false,
        },
      ];

      expect(sut.getQueueOptionsUnsorted("upgrades")).toEqual([
        { name: "astrophysicists", label: "Astro" },
      ]);
    });

    it("update drops items whose metadata cannot be resolved", () => {
      const { sut, game } = queueHarness();
      sut.resetState();
      sut.addToQueue("ghost", "buildings", "N/A");
      game.getUnlockByName = jest.fn(() => null);
      const errorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});
      global.publish = jest.fn();

      sut.update();

      expect(sut.queueItems.length).toBe(0);
      expect(errorSpy).toHaveBeenCalled();
      errorSpy.mockRestore();
      delete global.publish;
    });
  });

  describe("remaining option sources and model plumbing", () => {
    it("zigguratUpgrades options only include unlocked entries", () => {
      const { sut, game } = queueHarness();
      game.religion = {
        zigguratUpgrades: [
          { name: "marker", label: "Marker", unlocked: true },
          { name: "hidden", label: "Hidden", unlocked: false },
        ],
      };

      expect(sut.getQueueOptionsUnsorted("zigguratUpgrades")).toEqual([
        { name: "marker", label: "Marker" },
      ]);
    });

    it("transcendenceUpgrades options only include unlocked entries", () => {
      const { sut, game } = queueHarness();
      game.religion = {
        transcendenceUpgrades: [
          { name: "metaphysics", label: "Meta", unlocked: true },
          { name: "hidden", label: "Hidden", unlocked: false },
        ],
      };

      expect(sut.getQueueOptionsUnsorted("transcendenceUpgrades")).toEqual([
        { name: "metaphysics", label: "Meta" },
      ]);
    });

    it("zebraUpgrades options exclude researched ones", () => {
      const { sut, game } = queueHarness();
      game.workshop.zebraUpgrades = [
        {
          name: "bloodRitual",
          label: "Blood",
          unlocked: true,
          researched: true,
        },
        { name: "sunlight", label: "Sun", unlocked: true, researched: false },
      ];

      expect(sut.getQueueOptionsUnsorted("zebraUpgrades")).toEqual([
        { name: "sunlight", label: "Sun" },
      ]);
    });

    it("spaceMission options exclude completed programs", () => {
      const { sut, game } = queueHarness();
      game.space.programs = [
        { name: "orbitalLaunch", label: "Launch", unlocked: true, val: 1 },
        { name: "moonMission", label: "Moon", unlocked: true, val: 0 },
      ];

      expect(sut.getQueueOptionsUnsorted("spaceMission")).toEqual([
        { name: "moonMission", label: "Moon" },
      ]);
    });

    it("policies options exclude researched and blocked ones", () => {
      const { sut, game } = queueHarness();
      game.science.policies = [
        { name: "liberty", unlocked: true, researched: true, blocked: false },
        { name: "tradition", unlocked: true, researched: false, blocked: true },
        {
          name: "diplomacy",
          unlocked: true,
          researched: false,
          blocked: false,
        },
      ];

      expect(sut.getQueueOptionsUnsorted("policies")).toEqual([
        { name: "diplomacy", label: "$policy.diplomacy.label$" },
      ]);
    });

    it("getQueueElementModel resolves a model through the controller", () => {
      const { sut } = queueHarness();
      const model = { prices: [] };
      sut.getQueueElementControllerAndModel = jest.fn(() => ({
        controller: {},
        model,
      }));

      expect(
        sut.getQueueElementModel({ name: "field", type: "buildings" }),
      ).toBe(model);
    });

    it("getQueueElementModel returns undefined for unresolvable items", () => {
      const { sut, game } = queueHarness();
      game.getUnlockByName = jest.fn(() => null);
      const errorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      expect(
        sut.getQueueElementModel({ name: "ghost", type: "buildings" }),
      ).toBeUndefined();
      errorSpy.mockRestore();
    });

    it("getQueueElementControllerAndModel wires a tech controller", () => {
      const { sut, game } = queueHarness();
      game.getUnlockByName = jest.fn(() => ({
        name: "mining",
        label: "Mining",
        prices: [],
      }));
      game.science.getPrices = jest.fn(() => []);

      const result = sut.getQueueElementControllerAndModel({
        name: "mining",
        type: "tech",
      });

      expect(result.controller).toBeDefined();
      expect(result.model.isInQueue).toBe(true);
    });

    it("getQueueElementControllerAndModel returns null for a non-queue type", () => {
      const { sut, game } = queueHarness();
      game.getUnlockByName = jest.fn(() => ({
        name: "clearSeason",
        label: "Clear season",
        prices: [],
      }));

      expect(
        sut.getQueueElementControllerAndModel({
          name: "clearSeason",
          type: "challenges",
        }),
      ).toBeNull();
    });

    it("getQueueElementControllerAndModel returns null for an invalid item", () => {
      const { sut, game } = queueHarness();
      game.getUnlockByName = jest.fn(() => null);
      const errorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      expect(
        sut.getQueueElementControllerAndModel({
          name: "ghost",
          type: "buildings",
        }),
      ).toBeNull();
      errorSpy.mockRestore();
    });
  });

  describe("getQueueElementControllerAndModel: per-type wiring", () => {
    // Each queue type routes to a different controller class. A stubbed
    // fetchModel keeps the focus on the wiring (right controller, right
    // props) rather than re-testing each controller's model math.
    // Controllers' real fetchModel pulls a big per-family surface; the wiring
    // test only cares WHICH controller gets built, so stub fetchModel on each
    // controller prototype for the duration of a call.
    const CONTROLLER_CLASSES = [
      () => PolicyBtnController,
      () => TechButtonController,
      () => SpaceProgramBtnController,
      () => PlanetBuildingBtnController,
      () => VoidSpaceBtnController,
      () => ChronoforgeBtnController,
      () => ZigguratBtnController,
      () => OrderOfTheSunBtnController,
      () => TranscendenceBtnController,
      () => PactsBtnController,
      () => UpgradeButtonController,
      () => ZebraUpgradeButtonController,
      () => EmbassyButtonController,
      () => StagingBldBtnController,
      () => BuildingBtnModernController,
    ];

    function stubFetchModels() {
      const restores = CONTROLLER_CLASSES.map((getCtor) => {
        const ctor = getCtor();
        if (!ctor || !ctor.prototype) {
          return () => {};
        }
        const original = ctor.prototype.fetchModel;
        ctor.prototype.fetchModel = function (props) {
          return {
            isInQueue: true,
            id: props.id,
            name: props.name,
            race: props.race,
            prices: props.prices || [],
            metadata: { prices: [] },
            recalculateCheapestRace: props.recalculateCheapestRace,
          };
        };
        return () => {
          ctor.prototype.fetchModel = original;
        };
      });
      return () => restores.forEach((restore) => restore());
    }

    function wireType(type, unlockMeta, extraSetup) {
      const { sut, game } = queueHarness();
      game.getUnlockByName = jest.fn(() => unlockMeta);
      if (extraSetup) {
        extraSetup(game);
      }
      const restore = stubFetchModels();
      const result = sut.getQueueElementControllerAndModel({
        name: unlockMeta.name,
        type,
      });
      restore();
      return { sut, game, result };
    }

    const cases = [
      [
        "policies",
        "liberty",
        { name: "liberty", label: "Liberty", prices: [] },
      ],
      ["tech", "mining", { name: "mining", label: "Mining", prices: [] }],
      [
        "spaceMission",
        "orbitalLaunch",
        { name: "orbitalLaunch", label: "Launch" },
      ],
      ["spaceBuilding", "moonOutpost", { name: "moonOutpost", label: "Moon" }],
      [
        "chronoforge",
        "temporalPress",
        { name: "temporalPress", label: "Press" },
      ],
      ["zigguratUpgrades", "marker", { name: "marker", label: "Marker" }],
      ["religion", "sun", { name: "sun", label: "Sun" }],
      [
        "transcendenceUpgrades",
        "metaphysics",
        { name: "metaphysics", label: "Meta" },
      ],
      ["pacts", "fractured", { name: "fractured", label: "Fractured" }],
      ["upgrades", "miningDrill", { name: "miningDrill", label: "Drill" }],
      ["zebraUpgrades", "bloodRitual", { name: "bloodRitual", label: "Blood" }],
    ];

    cases.forEach(([type, name, meta]) => {
      it(`wires the ${type} controller`, () => {
        // stub fetchModel on the controller prototypes the switch constructs
        const { result } = wireType(type, meta, (game) => {
          game.science.getPrices = jest.fn(() => []);
        });

        expect(result.controller).toBeDefined();
        expect(result.model.isInQueue).toBe(true);
        expect(result.model.id).toBe(name);
      });
    });

    it("wires the embassies controller with race props", () => {
      const race = { name: "lizards", embassyPrices: [] };
      const { result } = wireType("embassies", race);

      expect(result.controller).toBeDefined();
      expect(result.model.isInQueue).toBe(true);
      expect(result.model.race).toBe(race);
      expect(result.model.recalculateCheapestRace).toBe(false);
    });

    it("flags the cheapest-embassy item for recalculation", () => {
      const race = { name: "cheapest", embassyPrices: [] };
      const { result } = wireType("embassies", race);

      expect(result.model.recalculateCheapestRace).toBe(true);
    });

    it("routes staged buildings through StagingBldBtnController", () => {
      const { result } = wireType(
        "buildings",
        {
          name: "pasture",
          label: "Pasture",
          prices: [],
          stages: [{ label: "Pasture" }, { label: "Solar farm" }],
        },
        (game) => {
          game.bld.get = jest.fn(() => ({ unlockable: false }));
        },
      );

      expect(result.controller).toBeDefined();
      expect(result.model.isInQueue).toBe(true);
    });

    it("routes plain buildings through BuildingBtnModernController", () => {
      const { result } = wireType(
        "buildings",
        { name: "field", label: "Field", prices: [] },
        (game) => {
          game.bld.get = jest.fn(() => ({ unlockable: false }));
        },
      );

      expect(result.controller).toBeDefined();
      expect(result.model.isInQueue).toBe(true);
    });

    it("the usedCryochambers voidSpace item swaps in the FixCryochamber controller", () => {
      const { sut, game } = queueHarness();
      game.getUnlockByName = jest.fn((name) => ({
        name,
        label: `$${name}$`,
        prices: [],
      }));
      game.time = {
        getVSU: jest.fn(() => ({
          name: "usedCryochambers",
          label: "Used Cryochamber",
          prices: [],
          fixPrices: [{ name: "timeCrystal", val: 100 }],
          val: 1,
          on: 1,
          unlocked: true,
          effects: {},
        })),
      };

      const result = sut.getQueueElementControllerAndModel({
        name: "usedCryochambers",
        type: "voidSpace",
      });

      expect(result.controller).toBeInstanceOf(FixCryochamberBtnController);
      expect(result.model.prices).toEqual([{ name: "timeCrystal", val: 100 }]);
      expect(result.model.isInQueue).toBe(true);
      expect(result.model.name).toBe("$time.fixCryochambers.label$");
    });
  });

  describe("final arms", () => {
    it("addToQueue returns early when the cap leaves no room", () => {
      const { sut } = queueHarness();
      sut.resetState();
      // fill the cap exactly, then a stacked add finds amtToQueue < 1
      sut.addToQueue("field", "buildings", "N/A", { shiftKey: true });
      expect(sut.queueLength()).toBe(3);

      sut.addToQueue("field", "buildings", "N/A"); // amtToQueue clamps to 0

      expect(sut.queueLength()).toBe(3);
    });

    it("update drops items whose controller or model is missing", () => {
      const { sut } = queueHarness();
      sut.resetState();
      sut.addToQueue("field", "buildings", "N/A");
      sut.getQueueElementControllerAndModel = jest.fn(() => ({
        controller: null,
        model: null,
      }));
      const errorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});
      global.publish = jest.fn();

      sut.update();

      expect(sut.queueItems.length).toBe(0);
      expect(errorSpy).toHaveBeenCalledWith(
        "field of buildings queing is not supported!",
      );
      errorSpy.mockRestore();
      delete global.publish;
    });
  });

  describe("defensive arms", () => {
    it("update reports an invalid buy result and leaves the queue alone", () => {
      const { sut } = queueHarness();
      sut.resetState();
      sut.addToQueue("field", "buildings", "N/A");
      const buyItem = jest.fn(() => ({ itemBought: "yes", reason: null }));
      sut.getQueueElementControllerAndModel = jest.fn(() => ({
        controller: { buyItem },
        model: { prices: [] },
      }));
      const errorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      sut.update();

      expect(errorSpy).toHaveBeenCalledWith(
        "Invalid result after attempting to buy item via queue",
        { reason: null },
      );
      expect(sut.queueItems.length).toBe(1);
      errorSpy.mockRestore();
    });

    it("a stacked add is a no-op once the cap has shrunk below the queue", () => {
      const { sut } = queueHarness();
      sut.resetState();
      sut.cap = 5;
      sut.addToQueue("field", "buildings", "N/A", { ctrlKey: true }); // value 10 → clamped to 5
      expect(sut.queueLength()).toBe(5);

      // simulate the cap shrinking below the current queue length
      sut.cap = 2;
      sut.addToQueue("field", "buildings", "N/A");

      // queueLength() >= cap → early guard returns; queue untouched
      expect(sut.queueLength()).toBe(5);
    });
  });

  describe("setAlphabeticalSort", () => {
    it("sets the sort flag to the given value", () => {
      const { sut } = queueHarness();

      sut.setAlphabeticalSort(false);
      expect(sut.alphabeticalSort).toBe(false);

      sut.setAlphabeticalSort(true);
      expect(sut.alphabeticalSort).toBe(true);
    });
  });
});
