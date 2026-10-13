import { createFakeGame } from "@/test/helpers/fake-game";
import BuildingData from "@/src/data/building-data";

describe("BuildingData", () => {
  let game;

  beforeEach(() => {
    game = createFakeGame();
  });

  const withWorkshop = (researched) => {
    game.workshop.get = jest.fn((name) => ({
      researched: researched.includes(name),
    }));
  };

  describe("getLabel", () => {
    it("returns the label of a plain building", () => {
      expect(BuildingData.getLabel("field")).toBe("$buildings.field.label$");
    });

    it("returns the selected stage's label for a staged building", () => {
      expect(BuildingData.getLabel("pasture", 0)).toBe(
        "$buildings.pasture.label$",
      );
      expect(BuildingData.getLabel("pasture", 1)).toBe(
        "$buildings.solarfarm.label$",
      );
    });

    it("defaults to stage 0 when the stage is omitted", () => {
      expect(BuildingData.getLabel("aqueduct")).toBe(
        "$buildings.aqueduct.label$",
      );
    });

    it("returns undefined for a stage beyond the staged building", () => {
      expect(BuildingData.getLabel("pasture", 5)).toBeUndefined();
    });

    it("returns undefined for an unknown building", () => {
      expect(BuildingData.getLabel("nonexistent")).toBeUndefined();
    });
  });

  describe("getDescription", () => {
    it("returns the static description of a plain building", () => {
      expect(BuildingData.getDescription("barn", undefined, game)).toBe(
        "$buildings.barn.desc$",
      );
    });

    it("returns the selected stage's description for a staged building", () => {
      expect(BuildingData.getDescription("warehouse", 0, game)).toBe(
        "$buildings.warehouse.desc$",
      );
    });

    it("returns undefined for an unknown building", () => {
      expect(
        BuildingData.getDescription("nonexistent", undefined, game),
      ).toBeUndefined();
    });

    it("returns undefined for a stage beyond the staged building", () => {
      expect(BuildingData.getDescription("pasture", 5, game)).toBeUndefined();
    });

    it("appends the spaceport automation hint once freightful exchange is researched", () => {
      withWorkshop([]);
      expect(BuildingData.getDescription("warehouse", 1, game)).toBe(
        "$buildings.spaceport.desc$",
      );
      withWorkshop(["freightfulExchange"]);
      expect(BuildingData.getDescription("warehouse", 1, game)).toBe(
        "$buildings.spaceport.desc$<br>$buildings.spaceport.desc.automation$",
      );
    });

    it("shows the calciner automation percentage from the steel ratio effect", () => {
      game.getEffect = jest.fn(() => 0);
      expect(BuildingData.getDescription("calciner", undefined, game)).toBe(
        "$buildings.calciner.desc$",
      );
      game.getEffect = jest.fn(() => 0.5);
      expect(BuildingData.getDescription("calciner", undefined, game)).toBe(
        "$buildings.calciner.desc$<br>$buildings.calciner.desc.automation$[50]",
      );
    });

    const gated = [
      [
        "steamworks",
        "factoryAutomation",
        "$buildings.steamworks.desc.automation$",
      ],
      ["oilWell", "pumpjack", "$buildings.oilWell.desc.automation$"],
      ["factory", "carbonSequestration", "$buildings.factory.desc.automation$"],
      ["reactor", "thoriumReactors", "$buildings.reactor.desc.automation$"],
      ["accelerator", "energyRifts", "$buildings.accelerator.desc2$"],
    ];

    it.each(gated)(
      "appends the %s automation line once %s is researched",
      (name, upgrade, extra) => {
        withWorkshop([]);
        expect(BuildingData.getDescription(name, undefined, game)).toBe(
          `$buildings.${name}.desc$`,
        );
        withWorkshop([upgrade]);
        expect(BuildingData.getDescription(name, undefined, game)).toBe(
          `$buildings.${name}.desc$<br>${extra}`,
        );
      },
    );

    describe("magneto phantoms", () => {
      it("shows only the base description when no phantoms are available", () => {
        game.bld.get = jest.fn(() => ({ getMaxPhantoms: () => 0 }));
        expect(BuildingData.getDescription("magneto", undefined, game)).toBe(
          "$buildings.magneto.desc$",
        );
      });

      it("appends the phantom count when phantoms are available", () => {
        game.bld.get = jest.fn(() => ({ getMaxPhantoms: () => 3 }));
        expect(BuildingData.getDescription("magneto", undefined, game)).toBe(
          "$buildings.magneto.desc$<br>$buildings.magneto.phantoms$[3]",
        );
      });

      it("treats a meta without getMaxPhantoms as no phantoms", () => {
        game.bld.get = jest.fn(() => ({}));
        expect(BuildingData.getDescription("magneto", undefined, game)).toBe(
          "$buildings.magneto.desc$",
        );
      });
    });

    describe("atheism challenge", () => {
      it("swaps the chapel description under atheism", () => {
        game.challenges.isActive = jest.fn(() => false);
        expect(BuildingData.getDescription("chapel", undefined, game)).toBe(
          "$buildings.chapel.desc$",
        );
        game.challenges.isActive = jest.fn(() => true);
        expect(BuildingData.getDescription("chapel", undefined, game)).toBe(
          "$buildings.chapel.desc.atheism$",
        );
      });

      it("swaps the temple description and flavor under atheism", () => {
        game.challenges.isActive = jest.fn(() => false);
        expect(BuildingData.getDescription("temple", undefined, game)).toBe(
          "$buildings.temple.desc$",
        );
        expect(BuildingData.getFlavor("temple", undefined, game)).toBe(
          "$buildings.temple.flavor$",
        );
        game.challenges.isActive = jest.fn(() => true);
        expect(BuildingData.getDescription("temple", undefined, game)).toBe(
          "$buildings.temple.desc.atheism$",
        );
        expect(BuildingData.getFlavor("temple", undefined, game)).toBe(
          "$buildings.temple.flavor.atheism$",
        );
      });
    });
  });

  describe("getFlavor", () => {
    it("returns the static flavor of a plain building", () => {
      expect(BuildingData.getFlavor("field", undefined, game)).toBe(
        "$buildings.field.flavor$",
      );
    });

    it("returns the stage 0 flavor of a staged building", () => {
      expect(BuildingData.getFlavor("pasture", 0, game)).toBe(
        "$buildings.pasture.flavor$",
      );
    });

    it("returns undefined for a stage without flavor", () => {
      expect(BuildingData.getFlavor("pasture", 1, game)).toBeUndefined();
    });

    it("returns undefined for a building without flavor", () => {
      expect(BuildingData.getFlavor("mint", undefined, game)).toBeUndefined();
    });

    it("returns undefined for an unknown building", () => {
      expect(
        BuildingData.getFlavor("nonexistent", undefined, game),
      ).toBeUndefined();
    });
  });

  describe("getFilterTitle", () => {
    it("titles every filter", () => {
      expect(BuildingData.getFilterTitle("all")).toBe("$ui.filter.all$");
      expect(BuildingData.getFilterTitle("available")).toBe(
        "$ui.filter.available$",
      );
      expect(BuildingData.getFilterTitle("allEnabled")).toBe(
        "$ui.filter.enabled$",
      );
      expect(BuildingData.getFilterTitle("togglable")).toBe(
        "$ui.filter.togglable$",
      );
      expect(BuildingData.getFilterTitle("iw")).toBe("$ui.filter.ironWill$");
    });
  });

  describe("getGroups", () => {
    it("returns every group with its title in table order", () => {
      withWorkshop([]);
      const groups = BuildingData.getGroups(game);
      expect(groups.map((group) => group.name)).toEqual([
        "food",
        "population",
        "science",
        "storage",
        "resource",
        "industry",
        "culture",
        "other",
        "megastructures",
        "zebraBuildings",
      ]);
      expect(groups[0].title).toBe("$buildings.group.food$");
    });

    it("adds the accelerator to storage once energy rifts are researched", () => {
      withWorkshop([]);
      expect(
        BuildingData.getGroups(game).find((group) => group.name === "storage")
          .buildings,
      ).toEqual(["barn", "warehouse", "harbor"]);
      withWorkshop(["energyRifts"]);
      expect(
        BuildingData.getGroups(game).find((group) => group.name === "storage")
          .buildings,
      ).toEqual(["barn", "warehouse", "harbor", "accelerator"]);
    });

    it("lists every group member in buildingsOrder exactly once", () => {
      withWorkshop(["energyRifts"]);
      const members = BuildingData.getGroups(game).flatMap(
        (group) => group.buildings,
      );
      for (const name of members) {
        expect(
          BuildingData.buildingsOrder.filter((n) => n === name).length,
        ).toBeGreaterThan(0);
      }
      expect(new Set(BuildingData.buildingsOrder).size).toBe(
        BuildingData.buildingsOrder.length,
      );
    });
  });
});
