// Unit tests for FulfillmentManager.
import { createFakeGame } from "@/test/helpers/fake-game";
import { FulfillmentManager } from "@/src/managers/fulfillment";

describe("FulfillmentManager", () => {
  let game;
  let manager;

  beforeEach(() => {
    game = createFakeGame();
    manager = new FulfillmentManager(game);
  });

  describe("computePriceFulfillment", () => {
    function setRes(name, { value = 0, maxValue = 0 } = {}) {
      game.resPool.get.mockImplementation((n) => ({
        name: n,
        title: n,
        value,
        maxValue,
      }));
    }

    it("marks a line enough when the resource covers the cost", () => {
      setRes("wood", { value: 100 });

      const f = manager.computePriceFulfillment([{ name: "wood", val: 100 }]);

      expect(f.lines[0].enough).toBe(true);
      expect(f.lines[0].shortfall).toBe(0);
      expect(f.affordable).toBe(true);
    });

    it("reports the shortfall when the resource falls short", () => {
      setRes("wood", { value: 40 });

      const f = manager.computePriceFulfillment([{ name: "wood", val: 100 }]);

      expect(f.lines[0].enough).toBe(false);
      expect(f.lines[0].have).toBe(40);
      expect(f.lines[0].shortfall).toBe(60);
      expect(f.affordable).toBe(false);
    });

    it("scales costs by the amt multiplier", () => {
      setRes("wood", { value: 150 });

      const f = manager.computePriceFulfillment(
        [{ name: "wood", val: 100 }],
        2,
      );

      expect(f.lines[0].val).toBe(200);
      expect(f.lines[0].enough).toBe(false);
      expect(f.lines[0].shortfall).toBe(50);
    });

    it("flags infinite prices", () => {
      setRes("wood", { value: 100 });

      const f = manager.computePriceFulfillment([
        { name: "wood", val: Infinity },
      ]);

      expect(f.lines[0].infinite).toBe(true);
      expect(f.lines[0].enough).toBe(false);
    });

    it("flags prices over the storage cap and base values over the cap", () => {
      setRes("minerals", { value: 50, maxValue: 80 });

      const over = manager.computePriceFulfillment([
        { name: "minerals", val: 100 },
      ]);
      expect(over.lines[0].valOverCap).toBe(true);

      const under = manager.computePriceFulfillment([
        { name: "minerals", val: 70, baseVal: 90 },
      ]);
      expect(under.lines[0].valOverCap).toBe(false);
      expect(under.lines[0].baseValOverCap).toBe(true);
    });

    it("is not over the cap when the resource has no cap", () => {
      setRes("oil", { value: 10, maxValue: 0 });

      const f = manager.computePriceFulfillment([{ name: "oil", val: 500 }]);

      expect(f.lines[0].valOverCap).toBe(false);
      expect(f.lines[0].baseValOverCap).toBe(false);
    });

    it("computes eta in ticks, independent of the UI rate", () => {
      setRes("wood", { value: 40 });
      game.getResourcePerTick.mockReturnValue(2);
      game.getTicksPerSecondUI.mockReturnValue(2);

      const f = manager.computePriceFulfillment([{ name: "wood", val: 100 }]);

      expect(f.lines[0].eta).toBe(30);
    });

    it("leaves eta at zero when enough or when the rate is not positive", () => {
      setRes("wood", { value: 100 });
      expect(
        manager.computePriceFulfillment([{ name: "wood", val: 50 }]).lines[0]
          .eta,
      ).toBe(0);

      setRes("wood", { value: 40 });
      game.getResourcePerTick.mockReturnValue(0);
      expect(
        manager.computePriceFulfillment([{ name: "wood", val: 50 }]).lines[0]
          .eta,
      ).toBe(0);
    });

    it("adds engineer production and consumption to the rate", () => {
      setRes("wood", { value: 40 });
      game.getResourcePerTick.mockReturnValue(2);
      game.workshop.getConsumptionEngineers.mockReturnValue({ wood: -1 });
      game.workshop.getEffectEngineer.mockImplementation((name, afterCraft) =>
        afterCraft ? 4 : 0.5,
      );

      const f = manager.computePriceFulfillment([{ name: "wood", val: 100 }]);

      // delta = 2 - 1 + 4 = 5; cycle = 2 ticks; eta = 60 / 5 = 12
      expect(f.lines[0].eta).toBe(12);
    });

    it("leaves eta at zero when engineers net the rate down", () => {
      setRes("wood", { value: 40 });
      game.getResourcePerTick.mockReturnValue(5);
      game.workshop.getConsumptionEngineers.mockReturnValue({ wood: -20 });

      const f = manager.computePriceFulfillment([{ name: "wood", val: 100 }]);

      expect(f.lines[0].eta).toBe(0);
    });

    it("rounds eta up to the next engineer craft cycle", () => {
      setRes("wood", { value: 40 });
      game.getResourcePerTick.mockReturnValue(2);
      game.workshop.getEffectEngineer.mockImplementation((name, afterCraft) =>
        afterCraft ? 3 : 0.1,
      );

      const f = manager.computePriceFulfillment([{ name: "wood", val: 100 }]);

      // raw eta = 60 / 5 = 12 ticks; cycle = 10 ticks -> ceil to 20
      expect(f.lines[0].eta).toBe(20);
    });

    it("is affordable only when every line is enough", () => {
      game.resPool.get.mockImplementation((n) => ({
        name: n,
        title: n,
        value: n === "wood" ? 100 : 1,
        maxValue: 0,
      }));

      const f = manager.computePriceFulfillment([
        { name: "wood", val: 50 },
        { name: "minerals", val: 50 },
      ]);

      expect(f.affordable).toBe(false);
      expect(f.lines[0].enough).toBe(true);
      expect(f.lines[1].enough).toBe(false);
    });

    it("derives storageLimited from cap and shortfall facts", () => {
      setRes("wood", { value: 40, maxValue: 80 });
      expect(
        manager.computePriceFulfillment([{ name: "wood", val: 100 }])
          .storageLimited,
      ).toBe(true);

      setRes("wood", { value: 40, maxValue: 80 });
      expect(
        manager.computePriceFulfillment([{ name: "wood", val: 60 }])
          .storageLimited,
      ).toBe(false);

      setRes("wood", { value: 120, maxValue: 80 });
      expect(
        manager.computePriceFulfillment([{ name: "wood", val: 100 }])
          .storageLimited,
      ).toBe(false);

      setRes("wood", { value: 40 });
      expect(
        manager.computePriceFulfillment([{ name: "wood", val: Infinity }])
          .storageLimited,
      ).toBe(true);
    });

    it("handles an empty or missing price list", () => {
      expect(manager.computePriceFulfillment([]).affordable).toBe(true);
      expect(manager.computePriceFulfillment(null).lines).toEqual([]);
    });
  });

  describe("getAffordableAmount", () => {
    function cost(gainPerBatch) {
      return {
        spendResName: "unicorns",
        spendResVal: 2500,
        gainResName: "tears",
        gainPerBatch,
      };
    }

    beforeEach(() => {
      game.resPool.get.mockImplementation((name) =>
        name === "unicorns"
          ? { name, value: 10000, maxValue: 0 }
          : { name, value: 0, maxValue: 100 },
      );
    });

    it("returns the spend-limited batch count when storage is roomier", () => {
      expect(manager.getAffordableAmount(cost(10))).toBe(4);
    });

    it("caps batches at the gain resource storage", () => {
      expect(manager.getAffordableAmount(cost(60))).toBe(2);
    });

    it("never goes below one batch once anything is affordable", () => {
      game.resPool.get.mockImplementation((name) =>
        name === "unicorns"
          ? { name, value: 10000, maxValue: 0 }
          : { name, value: 99, maxValue: 100 },
      );

      expect(manager.getAffordableAmount(cost(60))).toBe(1);
    });
  });

  describe("supply resolvers", () => {
    it("defaults chronoheat supply to temporal heat", () => {
      game.time.heat = 120;
      game.getEffect.mockImplementation((name) =>
        name === "heatMax" ? 100 : 0,
      );

      const f = manager.computePriceFulfillment([
        { name: "chronoheat", val: 150 },
      ]);

      expect(f.lines[0].have).toBe(120);
      expect(f.lines[0].enough).toBe(false);
      expect(f.lines[0].valOverCap).toBe(true);
      expect(f.storageLimited).toBe(true);
      expect(f.lines[0].eta).toBe(0);
    });

    it("defaults furnaceHeat supply to the blast furnace's stored heat", () => {
      game.time.getCFU = jest.fn(() => ({ heat: 250 }));

      const f = manager.computePriceFulfillment([
        { name: "furnaceHeat", val: 300 },
      ]);

      expect(f.lines[0].have).toBe(250);
      expect(f.lines[0].enough).toBe(false);
      expect(f.lines[0].valOverCap).toBe(false);
      expect(f.lines[0].eta).toBe(0);
    });

    it("isAffordable covers every line at the requested amount", () => {
      game.resPool.get.mockImplementation((name) => ({
        name,
        value: name === "timeCrystal" ? 30 : 5,
        maxValue: 0,
      }));
      const prices = [
        { name: "timeCrystal", val: 10 },
        { name: "void", val: 2 },
      ];

      expect(manager.isAffordable(prices)).toBe(true);
      expect(manager.isAffordable(prices, 2)).toBe(true);
      expect(manager.isAffordable(prices, 3)).toBe(false);
    });

    it("isAffordable honors the supply resolver", () => {
      const prices = [{ name: "furnaceHeat", val: 100 }];
      const supply = () => ({ value: 150, maxValue: 0 });

      expect(manager.isAffordable(prices, 1, supply)).toBe(true);
      expect(manager.isAffordable(prices, 2, supply)).toBe(false);
    });

    it("isAffordable accepts an empty price list", () => {
      expect(manager.isAffordable([])).toBe(true);
    });

    it("reads value and capacity from the supply resolver", () => {
      const f = manager.computePriceFulfillment(
        [{ name: "chronoheat", val: 100 }],
        1,
        () => ({ value: 250, maxValue: 500 }),
      );

      expect(f.lines[0].have).toBe(250);
      expect(f.lines[0].enough).toBe(true);
      expect(f.storageLimited).toBe(false);
    });

    it("flags caps and storage limits from the resolver capacity", () => {
      const f = manager.computePriceFulfillment(
        [{ name: "chronoheat", val: 100 }],
        1,
        () => ({ value: 0, maxValue: 50 }),
      );

      expect(f.lines[0].valOverCap).toBe(true);
      expect(f.storageLimited).toBe(true);
    });

    it("maxAffordableFor takes the tightest batch count across lines", () => {
      game.resPool.get.mockImplementation((name) => ({
        name,
        value: name === "coal" ? 420 : 260,
        maxValue: 0,
      }));

      expect(
        manager.maxAffordableFor([
          { name: "coal", val: 100 },
          { name: "iron", val: 100 },
        ]),
      ).toBe(2);
    });

    it("maxAffordableFor honors the supply resolver", () => {
      expect(
        manager.maxAffordableFor([{ name: "chronoheat", val: 100 }], () => ({
          value: 650,
          maxValue: Infinity,
        })),
      ).toBe(6);
    });

    it("maxAffordableFor is 0 for an empty price list", () => {
      expect(manager.maxAffordableFor([])).toBe(0);
    });
  });

  describe("update", () => {
    beforeEach(() => {
      game.bld = {
        buildingsData: [{ name: "field" }],
        getBuildingExt: jest.fn((name) => ({ meta: { name } })),
        getPricesWithAccessor: jest.fn(() => [{ name: "catnip", val: 60 }]),
      };
      game.science = {
        techs: [
          { name: "archery", prices: [{ name: "science", val: 100 }] },
          { name: "calendar" },
        ],
        policies: [
          { name: "liberty", prices: [{ name: "culture", val: 100 }] },
        ],
        getPrices: jest.fn((tech) => tech.prices),
      };
      game.workshop = {
        upgrades: [{ name: "saw", prices: [{ name: "wood", val: 30 }] }],
        zebraUpgrades: [
          { name: "zebraCircus", prices: [{ name: "catnip", val: 1000 }] },
        ],
        crafts: [
          { name: "panels", prices: [{ name: "wood", val: 10 }] },
          {
            name: "steel",
            prices: [
              { name: "coal", val: 100 },
              { name: "iron", val: 100 },
            ],
          },
        ],
        getCraftPrice: jest.fn((craft) => craft.prices),
        getConsumptionEngineers: jest.fn(() => ({})),
        getEffectEngineer: jest.fn(() => 0),
        get: jest.fn(() => ({ researched: false })),
      };
      game.religion = {
        religionUpgrades: [
          { name: "solarchant", val: 0, prices: [{ name: "faith", val: 25 }] },
        ],
        zigguratUpgrades: [
          { name: "unicornTomb", prices: [{ name: "ivory", val: 500 }] },
        ],
        transcendenceUpgrades: [
          {
            name: "blackObelisk",
            val: 0,
            prices: [{ name: "relic", val: 5 }],
          },
        ],
        pactsManager: {
          pacts: [
            {
              name: "pactOfCleansing",
              val: 0,
              prices: [{ name: "relic", val: 100 }],
            },
          ],
          getDebtPaymentPrice: jest.fn(() => 25),
        },
      };
      game.space = {
        programs: [
          { name: "orbitalLaunch", prices: [{ name: "oil", val: 15000 }] },
        ],
        planets: [
          {
            name: "cath",
            buildings: [
              {
                name: "spaceElevator",
                prices: [{ name: "titanium", val: 100 }],
              },
            ],
          },
        ],
      };
      game.time = {
        chronoforgeUpgrades: [
          { name: "nanohands", val: 0, prices: [{ name: "time", val: 50 }] },
        ],
        voidspaceUpgrades: [
          {
            name: "cryochambers",
            val: 0,
            prices: [{ name: "karma", val: 500 }],
          },
        ],
        getVSU: jest.fn(() => ({ fixPrices: [{ name: "time", val: 100 }] })),
      };
      game.diplomacy = {
        races: [
          {
            name: "sharks",
            embassyPrices: [{ name: "catnip", val: 100 }],
            embassyLevel: 0,
          },
        ],
      };

      manager.update();
    });

    it("stores fulfillment for every recipe family", () => {
      const keys = [
        "bld:field",
        "tech:archery",
        "policy:liberty",
        "upg:saw",
        "zebra:zebraCircus",
        "craft:panels",
        "ru:solarchant",
        "zu:unicornTomb",
        "tu:blackObelisk",
        "pact:pactOfCleansing",
        "program:orbitalLaunch",
        "spaceBld:spaceElevator",
        "cfu:nanohands",
        "vsu:cryochambers",
        "embassy:sharks",
        "action:upgradeHQ",
        "action:refineTears",
        "action:sendExplorers",
        "action:payDebt",
        "action:fixCryochambers",
      ];
      for (const key of keys) {
        expect(manager.get(key)).toBeDefined();
      }
    });

    it("skips recipes without prices", () => {
      expect(manager.get("tech:calendar")).toBeUndefined();
    });

    it("isStorageLimited reads the persisted flag for tracked recipes", () => {
      game.resPool.get.mockImplementation((name) => ({
        name,
        value: 10,
        maxValue: 20,
      }));

      manager.update();

      expect(manager.isStorageLimited("upg:saw")).toBe(true);

      game.resPool.get.mockImplementation((name) => ({
        name,
        value: 500,
        maxValue: 20,
      }));

      expect(manager.isStorageLimited("upg:saw")).toBe(true);
    });

    it("isStorageLimited returns false for null and untracked keys", () => {
      expect(manager.isStorageLimited(null)).toBe(false);
      expect(manager.isStorageLimited("tech:calendar")).toBe(false);
    });

    it("affordableAt checks the stored unit price against live resources", () => {
      game.resPool.get.mockImplementation((name) => ({
        name,
        value: 3000,
        maxValue: 0,
      }));

      expect(manager.affordableAt("upg:saw", 100)).toBe(true);
      expect(manager.affordableAt("upg:saw", 101)).toBe(false);
    });

    it("affordableAt is false for untracked keys", () => {
      expect(manager.affordableAt("tech:calendar", 1)).toBe(false);
    });

    it("maxAffordable returns the tightest batch count across lines", () => {
      game.resPool.get.mockImplementation((name) => ({
        name,
        value: name === "coal" ? 420 : 260,
        maxValue: 0,
      }));

      expect(manager.maxAffordable("craft:steel")).toBe(2);
    });

    it("maxAffordable is 0 for untracked recipes", () => {
      expect(manager.maxAffordable("craft:slab")).toBe(0);
    });

    it("stores synthetic action recipes", () => {
      expect(manager.get("action:refineTears").lines[0]).toMatchObject({
        name: "tears",
        val: 10000,
      });
      expect(manager.get("action:sendExplorers").lines[0]).toMatchObject({
        name: "manpower",
        val: 1000,
      });
      expect(manager.get("action:payDebt").lines[0]).toMatchObject({
        name: "necrocorn",
        val: 25,
      });
      expect(manager.get("action:fixCryochambers").lines[0]).toMatchObject({
        name: "time",
        val: 100,
      });
    });

    it("scales the upgrade HQ price by hqLevel", () => {
      game.village.map.hqLevel = 2;

      manager.update();

      expect(manager.get("action:upgradeHQ").lines[0].val).toBeCloseTo(
        250 * Math.pow(1.25, 2),
      );
    });

    it("reports per-line state from current resources", () => {
      game.resPool.get.mockImplementation((name) => ({
        name,
        value: 5,
        maxValue: 0,
      }));

      manager.update();

      const f = manager.get("upg:saw");
      expect(f.affordable).toBe(false);
      expect(f.lines[0]).toMatchObject({
        name: "wood",
        val: 30,
        have: 5,
        shortfall: 25,
      });
    });

    it("refreshes persisted state on each update", () => {
      expect(manager.get("upg:saw").affordable).toBe(true);

      game.resPool.get.mockImplementation((name) => ({
        name,
        value: 0,
        maxValue: 0,
      }));
      manager.update();

      expect(manager.get("upg:saw").affordable).toBe(false);
    });

    it("prices buildings through getPricesWithAccessor", () => {
      expect(game.bld.getPricesWithAccessor).toHaveBeenCalled();
      expect(manager.get("bld:field").lines[0].name).toBe("catnip");
    });

    function housingCapScenario(building, researched) {
      game.bld.buildingsData = [{ name: building }];
      game.science.policies = [{ name: "authocracy", researched, prices: [] }];
      game.bld.getPricesWithAccessor.mockImplementation(
        (_accessor, additional) =>
          additional
            ? [{ name: "wood", val: 1000 }]
            : [{ name: "wood", val: 60 }],
      );
      game.resPool.isStorageLimited.mockImplementation(
        (prices) => prices[0].val > 500,
      );

      manager.update();
    }

    it("flags housing whose next build would lose the autocracy bonus", () => {
      housingCapScenario("hut", true);

      expect(manager.get("bld:hut").almostLimited).toBe(true);
    });

    it("does not flag housing without authocracy researched", () => {
      housingCapScenario("hut", false);

      expect(manager.get("bld:hut").almostLimited).toBe(false);
    });

    it("does not flag non-housing buildings", () => {
      housingCapScenario("field", true);

      expect(manager.get("bld:field").almostLimited).toBe(false);
    });

    it("prices techs through science.getPrices", () => {
      expect(game.science.getPrices).toHaveBeenCalledWith(
        expect.objectContaining({ name: "archery" }),
      );
    });

    it("prices crafts through workshop.getCraftPrice", () => {
      expect(game.workshop.getCraftPrice).toHaveBeenCalledWith(
        expect.objectContaining({ name: "panels" }),
      );
    });

    it("prices religion upgrades through the stackable formula", () => {
      const row = game.religion.religionUpgrades[0];
      row.val = 2;
      row.priceRatio = 1.5;
      game.getEffect.mockImplementation((name) =>
        name === "religionUpgradesDiscount" ? -0.1 : 0,
      );

      manager.update();

      expect(manager.get("ru:solarchant").lines[0].val).toBeCloseTo(
        25 * Math.pow(1.5, 2) * 0.9,
      );
    });

    it("adds the necrocorn upfront to pact prices", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactNecrocornUpfrontCost" ? 5 : 0,
      );

      manager.update();

      expect(manager.get("pact:pactOfCleansing").lines[1]).toMatchObject({
        name: "necrocorn",
        val: 5,
      });
    });

    it("discounts cryochambers karma by the burned paragon ratio", () => {
      game.prestige.getBurnedParagonRatio.mockReturnValue(50);

      manager.update();

      expect(manager.get("vsu:cryochambers").lines[0].val).toBeCloseTo(250);
    });

    it("raises the ziggurat ivory price by the ivory ratio", () => {
      const row = game.religion.zigguratUpgrades[0];
      row.val = 2;
      row.prices = [
        { name: "ivory", val: 100 },
        { name: "catnip", val: 10 },
      ];
      game.getEffect.mockImplementation((name) =>
        name === "zigguratIvoryPriceRatio" ? 0.5 : 0,
      );

      manager.update();

      const lines = manager.get("zu:unicornTomb").lines;
      expect(lines[0].val).toBeCloseTo(100 * Math.pow(1.5, 2));
      expect(lines[1].val).toBeCloseTo(10);
    });

    it("scales space building prices and discounts oil", () => {
      const row = game.space.planets[0].buildings[0];
      row.val = 1;
      row.prices = [
        { name: "oil", val: 100 },
        { name: "ship", val: 10 },
      ];
      game.getEffect.mockImplementation((name) =>
        name === "oilReductionRatio" ? 0.5 : 0,
      );

      manager.update();

      const lines = manager.get("spaceBld:spaceElevator").lines;
      expect(lines[0].val).toBeCloseTo(100 * 1.05 * 0.5);
      expect(lines[1].val).toBeCloseTo(10 * 1.15);
    });

    it("reduces program oil and manpower prices", () => {
      game.space.programs[0].prices = [
        { name: "oil", val: 100 },
        { name: "manpower", val: 100 },
      ];
      game.getEffect.mockImplementation((name) =>
        name === "oilReductionRatio"
          ? 0.5
          : name === "catpowerReductionRatio"
            ? 0.2
            : 0,
      );

      manager.update();

      const lines = manager.get("program:orbitalLaunch").lines;
      expect(lines[0].val).toBeCloseTo(50);
      expect(lines[1].val).toBeCloseTo(80);
    });

    it("inflates orbitalLaunch prices in the black sky challenge", () => {
      game.challenges.isActive.mockImplementation(
        (challenge) => challenge === "blackSky",
      );
      game.space.programs[0].prices = [
        { name: "starchart", val: 100 },
        { name: "oil", val: 100 },
      ];

      manager.update();

      const lines = manager.get("program:orbitalLaunch").lines;
      expect(lines[0].val).toBe(0);
      expect(lines[1].val).toBe(1100);
    });

    it("adds unicorn tears challenge prices to workshop upgrades", () => {
      game.challenges.isActive.mockImplementation(
        (challenge) => challenge === "unicornTears",
      );
      game.challenges.getChallenge = jest.fn(() => ({
        sumPricesWeighted: jest.fn(() => 1e4),
      }));
      game.getEffect.mockImplementation((name) =>
        name === "workshopTearsPricesChallenge" ? 0.5 : 0,
      );

      manager.update();

      expect(manager.get("upg:saw").lines[1]).toMatchObject({
        name: "unicorns",
        val: Math.ceil(Math.pow(1e4, 2 / 3) * 0.5),
      });
    });

    it("scales policy prices by policyFakeBought", () => {
      const base = manager.get("policy:liberty").lines[0].val;

      game.getEffect.mockImplementation((name) =>
        name === "policyFakeBought" ? 1 : 0,
      );
      manager.update();

      expect(manager.get("policy:liberty").lines[0].val).toBeCloseTo(
        base * 1.25,
      );
    });

    it("prices embassies through EmbassyData", () => {
      expect(manager.get("embassy:sharks").lines[0]).toMatchObject({
        name: "catnip",
        val: 100,
      });
    });
  });
});
