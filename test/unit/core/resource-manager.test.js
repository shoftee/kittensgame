// Unit tests for the ResourceManager's price fulfillment rules.
import { expectRegistered, installDojoStubs } from "@/test/helpers/dojo";
import { classes } from "@/test/helpers/namespaces";

describe("ResourceManager", () => {
  let restoreDojo;
  let game;
  let resources;

  beforeEach(() => {
    restoreDojo = installDojoStubs();
    game = {
      workshop: {
        getCraft: jest.fn(() => ({ unlocked: false, isLimited: false })),
      },
    };
    resources = new classes.managers.ResourceManager(game);
  });

  afterEach(() => {
    restoreDojo();
  });

  it("is registered under its classic path", () => {
    expectRegistered("classes.managers.ResourceManager");
  });

  function setRes(name, value, maxValue) {
    const res = resources.get(name);
    res.value = value;
    if (maxValue !== undefined) {
      res.maxValue = maxValue;
    }
    return res;
  }

  describe("hasRes", () => {
    it("is true when every priced resource covers its cost", () => {
      setRes("wood", 100);
      setRes("minerals", 50);

      expect(
        resources.hasRes([
          { name: "wood", val: 100 },
          { name: "minerals", val: 50 },
        ]),
      ).toBe(true);
    });

    it("is false when any priced resource falls short", () => {
      setRes("wood", 100);
      setRes("minerals", 49);

      expect(
        resources.hasRes([
          { name: "wood", val: 100 },
          { name: "minerals", val: 50 },
        ]),
      ).toBe(false);
    });

    it("scales every cost by the amt multiplier", () => {
      setRes("wood", 150);

      expect(resources.hasRes([{ name: "wood", val: 100 }], 1)).toBe(true);
      expect(resources.hasRes([{ name: "wood", val: 100 }], 2)).toBe(false);
    });

    it("is true for an empty price list", () => {
      expect(resources.hasRes([])).toBe(true);
    });
  });

  describe("isStorageLimited", () => {
    it("is true for an infinite price", () => {
      setRes("minerals", 1000, 1000);

      expect(
        resources.isStorageLimited([{ name: "minerals", val: Infinity }]),
      ).toBe(true);
    });

    it("is true when the price exceeds the cap while the player is under it", () => {
      setRes("minerals", 50, 100);

      expect(resources.isStorageLimited([{ name: "minerals", val: 150 }])).toBe(
        true,
      );
    });

    it("is false when the player already holds more than the price", () => {
      setRes("minerals", 200, 100);

      expect(resources.isStorageLimited([{ name: "minerals", val: 150 }])).toBe(
        false,
      );
    });

    it("is false when the price fits within the cap", () => {
      setRes("minerals", 10, 100);

      expect(resources.isStorageLimited([{ name: "minerals", val: 100 }])).toBe(
        false,
      );
    });

    it("is true for a short craftable resource whose craft is unlocked and limited", () => {
      setRes("bloodstone", 0);
      game.workshop.getCraft.mockReturnValue({
        unlocked: true,
        isLimited: true,
      });

      expect(
        resources.isStorageLimited([{ name: "bloodstone", val: 10 }]),
      ).toBe(true);
    });

    it("is false for a short craftable resource whose craft is unlocked but not limited", () => {
      setRes("bloodstone", 0);
      game.workshop.getCraft.mockReturnValue({
        unlocked: true,
        isLimited: false,
      });

      expect(
        resources.isStorageLimited([{ name: "bloodstone", val: 10 }]),
      ).toBe(false);
    });

    it("is false for a short craftable resource whose craft is locked", () => {
      setRes("bloodstone", 0);

      expect(
        resources.isStorageLimited([{ name: "bloodstone", val: 10 }]),
      ).toBe(false);
    });

    it("is false when the craftable resource already covers the price", () => {
      setRes("bloodstone", 10);

      expect(
        resources.isStorageLimited([{ name: "bloodstone", val: 10 }]),
      ).toBe(false);
    });

    it("is false for an empty price list", () => {
      expect(resources.isStorageLimited([])).toBe(false);
    });
  });
});
