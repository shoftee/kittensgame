// Unit tests for the space button controllers: SpaceProgramBtnController
// and PlanetBuildingBtnController.
import { classes, com } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { PlanetBuildingBtnController } from "@/src/components/space/PlanetBuildingBtnController";

describe("com.nuclearunicorn.game.ui.SpaceProgramBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      space: {
        id: 7,
        hideResearched: false,
        getProgram: jest.fn(),
      },
      challenges: {
        isActive: jest.fn(() => false),
        get: jest.fn(),
      },
    });
    controller = new com.nuclearunicorn.game.ui.SpaceProgramBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.SpaceProgramBtnController");
  });

  it("reports its type as spaceMission", () => {
    expect(controller.getType()).toBe("spaceMission");
  });

  it("caches the program metadata on the model", () => {
    const program = { name: "moonProgram", unlocked: true, val: 0, on: 0 };
    game.space.getProgram.mockReturnValue(program);
    const model = { options: { id: "moonProgram" } };

    expect(controller.getMetadata(model)).toBe(program);
    expect(controller.getMetadata(model)).toBe(program);
    expect(game.space.getProgram).toHaveBeenCalledTimes(1);
  });

  it("returns the metadata prices untouched when no reductions apply", () => {
    const model = {
      metadata: {
        name: "moonProgram",
        prices: [
          { name: "oil", val: 100 },
          { name: "manpower", val: 100 },
        ],
      },
    };
    const prices = controller.getPrices(model);
    expect(prices[0].val).toBe(100);
    expect(prices[1].val).toBe(100);
  });

  it("reduces oil and manpower prices by their ratios", () => {
    game.getEffect.mockImplementation((name) =>
      name === "oilReductionRatio"
        ? 0.3
        : name === "catpowerReductionRatio"
          ? 0.5
          : 0,
    );
    game.getLimitedDR.mockImplementation((effect, cap) =>
      Math.min(effect, cap),
    );
    const model = {
      metadata: {
        name: "moonProgram",
        prices: [
          { name: "oil", val: 100 },
          { name: "manpower", val: 100 },
        ],
      },
    };
    const prices = controller.getPrices(model);
    expect(prices[0].val).toBeCloseTo(70); // 100 * (1 - 0.3)
    expect(prices[1].val).toBeCloseTo(50); // 100 * (1 - 0.5)
  });

  it("zeroes starcharts and inflates the rest during blackSky orbitalLaunch", () => {
    game.challenges.isActive.mockImplementation((name) => name === "blackSky");
    const model = {
      metadata: {
        name: "orbitalLaunch",
        prices: [
          { name: "starchart", val: 100 },
          { name: "oil", val: 100 },
        ],
      },
    };
    const prices = controller.getPrices(model);
    expect(prices[0].val).toBe(0);
    expect(prices[1].val).toBe(1100);
  });

  it("hides programs whose required tech is missing", () => {
    game.science.get.mockReturnValue({ researched: false });
    const model = {
      metadata: {
        name: "moonProgram",
        unlocked: true,
        requiredTech: ["astronomy"],
      },
    };
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });

  it("shows unlocked programs whose tech is researched", () => {
    const model = {
      metadata: {
        name: "moonProgram",
        unlocked: true,
        requiredTech: ["astronomy"],
      },
    };
    controller.updateVisible(model);
    expect(model.visible).toBe(true);
  });

  it("hides a finished no-stackable program when the panel hides researched ones", () => {
    game.space.hideResearched = true;
    const model = {
      metadata: {
        name: "moonProgram",
        unlocked: true,
        on: 1,
        noStackable: true,
      },
    };
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });

  it("disables a mission in progress", () => {
    const model = {
      metadata: { name: "moonProgram", val: 1, on: 0 },
      enabled: true,
    };
    controller.updateEnabled(model);
    expect(model.enabled).toBe(false);
  });

  it("labels a not-started mission with its plain label", () => {
    const name = controller.getName({
      metadata: { label: "Moon Program", val: 0 },
    });
    expect(name).toBe("Moon Program");
  });

  it("labels a running mission as in progress", () => {
    const name = controller.getName({
      metadata: { label: "Moon Program", val: 1, on: 0 },
    });
    expect(name).toContain("Moon Program");
    expect(name).not.toBe("Moon Program");
  });

  it("labels a finished mission as complete", () => {
    const name = controller.getName({
      metadata: { label: "Moon Program", val: 1, on: 1 },
    });
    expect(name).toContain("Moon Program");
  });

  it("refuses to buy an already-running program", () => {
    const model = {
      metadata: { name: "moonProgram", val: 1, on: 0 },
    };
    expect(controller.buyItem(model, {})).toEqual({
      itemBought: false,
      reason: "already-bought",
    });
  });
});

describe("PlanetBuildingBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new PlanetBuildingBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.space.PlanetBuildingBtnController");
  });

  it("registers the same class the classic tree constructs", () => {
    expect(classes.ui.space.PlanetBuildingBtnController).toBe(
      PlanetBuildingBtnController,
    );
  });

  it("reports its type as spaceBuilding", () => {
    expect(controller.getType()).toBe("spaceBuilding");
  });

  describe("fetchModel", () => {
    function fetchBuilding(val) {
      game.space = {
        getBuilding: jest.fn(() => ({
          name: "spaceElevator",
          label: "Space Elevator",
          val,
          on: val,
          unlocked: true,
          prices: [{ name: "titanium", val: 7000 }],
        })),
      };
      return controller.fetchModel({ id: "spaceElevator" });
    }

    it("builds a sellLink segment for a built space building", () => {
      const model = fetchBuilding(1);

      expect(model.sellLink).toBeDefined();
      expect(model.sellLink.title).toBe("$btn.sell.minor$");
    });

    it("leaves sellLink unset while the building is unbuilt", () => {
      const model = fetchBuilding(0);

      expect(model.sellLink).toBeUndefined();
    });
  });
});
