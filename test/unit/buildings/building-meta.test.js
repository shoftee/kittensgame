// Unit tests for classes.BuildingMeta.
import { classes } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";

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

  it("is registered under its dotted path", () => {
    expectRegistered("classes.BuildingMeta");
  });

  it("inherits from classes.Metadata", () => {
    expect(new classes.BuildingMeta({})).toBeInstanceOf(classes.Metadata);
  });

  describe("without stages", () => {
    it("getMeta returns the raw metadata object", () => {
      const meta = { name: "library" };
      const wrapper = new classes.BuildingMeta(meta);

      expect(wrapper.getMeta()).toBe(meta);
    });

    it("get reads attributes from the metadata", () => {
      const wrapper = new classes.BuildingMeta({ name: "hut", val: 2 });

      expect(wrapper.get("name")).toBe("hut");
      expect(wrapper.get("val")).toBe(2);
    });
  });

  describe("with stages", () => {
    it("getMeta merges base props with the current stage props", () => {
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

    it("getMeta clamps an out-of-range stage to the last stage", () => {
      const building = stagedBuilding();
      building.stage = 99;
      const wrapper = new classes.BuildingMeta(building);

      const merged = wrapper.getMeta();

      expect(merged.label).toBe("Solar farm");
      expect(building.stage).toBe(1);
    });

    it("get clamps an out-of-range stage to the last stage", () => {
      const building = stagedBuilding();
      building.stage = 99;
      const wrapper = new classes.BuildingMeta(building);

      expect(wrapper.get("label")).toBe("Solar farm");
      expect(building.stage).toBe(1);
    });

    it("get serves the cached merged copy once getMeta has run", () => {
      const building = stagedBuilding();
      const wrapper = new classes.BuildingMeta(building);

      const cached = wrapper.getMeta();
      building.effects.catnipDemandRatio = -1; // base mutations stay unseen

      expect(wrapper.get("effects")).toBe(cached.effects);
      expect(wrapper.get("effects").catnipDemandRatio).toBe(-0.005);
    });

    it("get falls back to base attributes the current stage does not define", () => {
      const wrapper = new classes.BuildingMeta(stagedBuilding());

      // unlockRatio lives on the base metadata, not in stage 0
      expect(wrapper.get("unlockRatio")).toBe(0.3);
      expect(wrapper.get("label")).toBe("Pasture");
    });

    it("stage attributes take precedence over base ones", () => {
      const wrapper = new classes.BuildingMeta(stagedBuilding());
      wrapper.set("stage", 1);

      expect(wrapper.get("label")).toBe("Solar farm");
      expect(wrapper.get("prices")).toEqual([{ name: "titanium", val: 250 }]);
    });

    it("the merged copy is cached per stage", () => {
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
    it("writes through to the current stage attribute", () => {
      const building = stagedBuilding();
      const wrapper = new classes.BuildingMeta(building);

      wrapper.set("priceRatio", 1.2);

      expect(building.stages[0].priceRatio).toBe(1.2);
    });

    it("writes to the base metadata when the attribute is not in the stage", () => {
      const building = stagedBuilding();
      const wrapper = new classes.BuildingMeta(building);

      wrapper.set("stage", 1);

      expect(building.stage).toBe(1);
      expect(wrapper.get("label")).toBe("Solar farm");
    });

    it("keeps the cached copy in sync for attributes the stage does not define", () => {
      const building = stagedBuilding();
      const wrapper = new classes.BuildingMeta(building);

      wrapper.getMeta(); // populate the cache
      wrapper.set("unlockRatio", 0.5);

      expect(building.unlockRatio).toBe(0.5);
      expect(wrapper.getMeta().unlockRatio).toBe(0.5);
    });

    it("invalidates the cached copy when the stage changes", () => {
      const wrapper = new classes.BuildingMeta(stagedBuilding());

      const first = wrapper.getMeta(); // populate the cache
      wrapper.set("stage", 1);
      const second = wrapper.getMeta();

      expect(second).not.toBe(first);
      expect(second.label).toBe("Solar farm");
    });
  });
});
