// Unit tests for classes.BuildingMeta.
import { classes } from "../helpers/namespaces";

describe("classes.BuildingMeta", () => {
  // Modeled after the real pasture -> solar farm definition (js/buildings.js)
  const stagedBuilding = () => ({
    name: "pasture",
    unlockRatio: 0.3,
    stage: 0,
    stages: [
      {
        label: "Pasture",
        prices: [
          { name: "catnip", val: 100 },
          { name: "wood", val: 10 },
        ],
        priceRatio: 1.15,
        effects: { catnipDemandRatio: -0.005 },
        stageUnlocked: true,
      },
      {
        label: "Solar farm",
        prices: [{ name: "titanium", val: 250 }],
        priceRatio: 1.15,
        effects: { energyProduction: 2 },
        stageUnlocked: false,
      },
    ],
    effects: {},
  });

  test("inherits from classes.Metadata", () => {
    expect(new classes.BuildingMeta({}).isInstanceOf(classes.Metadata)).toBe(
      true,
    );
  });

  describe("without stages", () => {
    test("getMeta returns the raw metadata object", () => {
      const meta = { name: "library" };
      const wrapper = new classes.BuildingMeta(meta);

      expect(wrapper.getMeta()).toBe(meta);
    });

    test("get reads attributes from the metadata", () => {
      const wrapper = new classes.BuildingMeta({ name: "hut", val: 2 });

      expect(wrapper.get("name")).toBe("hut");
      expect(wrapper.get("val")).toBe(2);
    });
  });

  describe("with stages", () => {
    test("getMeta merges base props with the current stage props", () => {
      const wrapper = new classes.BuildingMeta(stagedBuilding());

      const merged = wrapper.getMeta();
      expect(merged.name).toBe("pasture");
      expect(merged.label).toBe("Pasture");
      expect(merged.prices).toEqual([
        { name: "catnip", val: 100 },
        { name: "wood", val: 10 },
      ]);
      // base props not defined in the stage are preserved
      expect(merged.unlockRatio).toBe(0.3);
      // stage props win over base ones
      expect(merged.effects).toEqual({ catnipDemandRatio: -0.005 });
    });

    test("getMeta clamps an out-of-range stage to the last stage", () => {
      const building = stagedBuilding();
      building.stage = 99;
      const wrapper = new classes.BuildingMeta(building);

      expect(wrapper.get("label")).toBe("Solar farm");
      expect(building.stage).toBe(1);
    });

    test("stage attributes take precedence over base ones", () => {
      const wrapper = new classes.BuildingMeta(stagedBuilding());
      wrapper.set("stage", 1);

      expect(wrapper.get("label")).toBe("Solar farm");
      expect(wrapper.get("prices")).toEqual([{ name: "titanium", val: 250 }]);
    });

    test("the merged copy is cached per stage", () => {
      const building = stagedBuilding();
      const wrapper = new classes.BuildingMeta(building);

      const first = wrapper.getMeta();
      building.effects.catnipDemand = -1; // mutations don't leak into the cached copy
      expect(wrapper.getMeta()).toBe(first);

      building.stage = 1;
      const second = wrapper.getMeta();
      expect(second).not.toBe(first);
      expect(second.label).toBe("Solar farm");
    });
  });

  describe("set", () => {
    test("writes through to the current stage attribute", () => {
      const building = stagedBuilding();
      const wrapper = new classes.BuildingMeta(building);

      wrapper.set("priceRatio", 1.2);

      expect(building.stages[0].priceRatio).toBe(1.2);
    });

    test("writes to the base metadata when the attribute is not in the stage", () => {
      const building = stagedBuilding();
      const wrapper = new classes.BuildingMeta(building);

      wrapper.set("stage", 1);

      expect(building.stage).toBe(1);
      expect(wrapper.get("label")).toBe("Solar farm");
    });
  });
});
