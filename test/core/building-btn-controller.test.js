// Unit tests for com.nuclearunicorn.game.ui.BuildingBtnController.
import { com } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";

describe("com.nuclearunicorn.game.ui.BuildingBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new com.nuclearunicorn.game.ui.BuildingBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.BuildingBtnController");
  });

  function modelFor(metadata, metaAccessor) {
    return {
      options: { building: metadata.name },
      metadata,
      metaAccessor: metaAccessor || { meta: {} },
    };
  }

  describe("getMetadata", () => {
    it("returns the building meta from game.bld", () => {
      const meta = { name: "mine", on: 1, val: 2 };
      game.bld.get.mockReturnValue(meta);
      expect(controller.getMetadata({ options: { building: "mine" } })).toBe(
        meta,
      );
      expect(game.bld.get).toHaveBeenCalledWith("mine");
    });

    it("returns null when no building is set", () => {
      expect(controller.getMetadata({ options: {} })).toBeNull();
    });
  });

  describe("fetchModel", () => {
    function fetchWithMeta(meta) {
      game.bld.get.mockReturnValue(meta);
      return controller.fetchModel({ building: meta.name });
    }

    it("sets hasSellLink false (default)", () => {
      const meta = {
        name: "mine",
        val: 2,
        on: 2,
        unlocked: true,
        togglable: false,
      };
      const result = fetchWithMeta(meta);
      expect(result.hasSellLink).toBe(false);
      expect(result.showSellLink).toBe(false);
    });

    it("sets showSellLink when metadata has a value and a sell link", () => {
      jest.spyOn(controller, "hasSellLink").mockReturnValue(true);
      game.bld.get.mockReturnValue({
        name: "mine",
        val: 2,
        on: 2,
        unlocked: true,
        togglable: false,
      });
      const result = controller.fetchModel({ building: "mine" });
      expect(result.showSellLink).toBe(true);
    });

    it("sets togglableOnOffLink for on/off buildings", () => {
      const meta = {
        name: "mine",
        val: 2,
        on: 2,
        unlocked: true,
        togglableOnOff: true,
      };
      const result = fetchWithMeta(meta);
      expect(result.togglableOnOffLink).toBeDefined();
      expect(result.togglableOnOffLink.cssClass).toBe("bld-on");
    });

    it("sets on the model from metadata", () => {
      const meta = { name: "mine", val: 2, on: 5, unlocked: true };
      const result = fetchWithMeta(meta);
      expect(result.on).toBe(5);
    });
  });

  describe("getDescription / getFlavor", () => {
    it("getDescription returns the building description", () => {
      const model = modelFor({
        name: "mine",
        description: "Digs minerals",
      });
      expect(controller.getDescription(model)).toBe("Digs minerals");
    });

    it("getDescription returns empty string when undefined", () => {
      const model = modelFor({ name: "mine" });
      expect(controller.getDescription(model)).toBe("");
    });

    it("getFlavor returns the building flavor", () => {
      const model = modelFor({ name: "mine", flavor: "Shiny" });
      expect(controller.getFlavor(model)).toBe("Shiny");
    });
  });

  describe("on / off toggles", () => {
    it("on increments the working count", () => {
      const meta = { name: "mine", val: 5, on: 2 };
      const model = modelFor(meta);
      controller.on(model);
      expect(meta.on).toBe(3);
      expect(game.upgrade).toHaveBeenCalled();
    });

    it("on caps the working count at val", () => {
      const meta = { name: "mine", val: 5, on: 5 };
      const model = modelFor(meta);
      controller.on(model);
      expect(meta.on).toBe(5);
    });

    it("off decrements the working count", () => {
      const meta = { name: "mine", val: 5, on: 3 };
      const model = modelFor(meta);
      controller.off(model);
      expect(meta.on).toBe(2);
      expect(game.upgrade).toHaveBeenCalled();
    });

    it("offAll zeroes the working count", () => {
      const meta = { name: "mine", val: 5, on: 4 };
      const model = modelFor(meta);
      controller.offAll(model);
      expect(meta.on).toBe(0);
    });
  });

  describe("updateVisible", () => {
    it("shows a building when unlocked", () => {
      const model = modelFor({ name: "mine", unlocked: true });
      controller.updateVisible(model);
      expect(model.visible).toBe(true);
    });

    it("shows a locked building in dev mode", () => {
      game.devMode = true;
      const model = modelFor({ name: "mine", unlocked: false });
      controller.updateVisible(model);
      expect(model.visible).toBe(true);
    });

    it("hides a locked building outside dev mode", () => {
      game.devMode = false;
      const model = modelFor({ name: "mine", unlocked: false });
      controller.updateVisible(model);
      expect(model.visible).toBe(false);
    });
  });

  describe("handleTogglableOnOffClick", () => {
    it("turns a running building off", () => {
      const meta = { name: "mine", val: 5, on: 5 };
      const model = modelFor(meta);
      controller.handleTogglableOnOffClick(model);
      expect(meta.on).toBe(0);
    });

    it("turns an off building on", () => {
      const meta = { name: "mine", val: 5, on: 0 };
      const model = modelFor(meta);
      controller.handleTogglableOnOffClick(model);
      expect(meta.on).toBe(5);
    });
  });

  describe("handleToggleAutomationLinkClick", () => {
    it("flips the automation flag and upgrades the building", () => {
      const meta = { name: "mine", isAutomationEnabled: false };
      const model = modelFor(meta);
      controller.handleToggleAutomationLinkClick(model);
      expect(meta.isAutomationEnabled).toBe(true);
      expect(game.upgrade).toHaveBeenCalled();
    });
  });
});

describe("com.nuclearunicorn.game.ui.BuildingStackableBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new com.nuclearunicorn.game.ui.BuildingStackableBtnController(
      game,
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered(
      "com.nuclearunicorn.game.ui.BuildingStackableBtnController",
    );
  });

  function modelFor(metadata) {
    return {
      options: { building: metadata.name },
      metadata,
      metaAccessor: { meta: {} },
    };
  }

  describe("defaults", () => {
    it("sets simplePrices to false", () => {
      expect(controller.defaults().simplePrices).toBe(false);
    });

    it("sets multiplyEffects to true", () => {
      expect(controller.defaults().multiplyEffects).toBe(true);
    });
  });

  describe("getPrices", () => {
    it("scales prices by the priceRatio and existing count", () => {
      const meta = {
        name: "mine",
        val: 2,
        priceRatio: 1.15,
        prices: [{ name: "minerals", val: 100 }],
      };
      // no cost reductions: both getEffect mock to 0 and getLimitedDR to 0
      game.getEffect.mockReturnValue(0);
      const prices = controller.getPrices(modelFor(meta));
      // 100 * 1.15^2 * 1 * 1 = 132.25
      expect(prices.length).toBe(1);
      expect(prices[0].name).toBe("minerals");
      expect(prices[0].val).toBeCloseTo(100 * Math.pow(1.15, 2));
    });

    it("applies the building cost reduction", () => {
      const meta = {
        name: "mine",
        val: 0,
        priceRatio: 1.15,
        prices: [{ name: "minerals", val: 100 }],
      };
      // mineCostReduction = 0.5 → priceModifier = 0.5; mineralsCostReduction = 0
      game.getEffect
        .mockReturnValueOnce(0.5) // mineCostReduction
        .mockReturnValueOnce(0); // mineralsCostReduction
      game.getLimitedDR.mockReturnValueOnce(0.5);
      const prices = controller.getPrices(modelFor(meta));
      expect(prices[0].val).toBeCloseTo(50);
    });
  });

  describe("updateEnabled", () => {
    // updateEnabled chains to ButtonController.updateEnabled which calls
    // hasResources(model) → getPrices(model); mock hasResources so the chain
    // completes without a real price list, leaving us to assert the
    // stackable-specific disabled logic.
    function controllerWithMeta(meta) {
      const freshController =
        new com.nuclearunicorn.game.ui.BuildingStackableBtnController(game);
      jest.spyOn(freshController, "hasResources").mockReturnValue(true);
      const model = modelFor(meta);
      model.enabled = true;
      return { controller: freshController, model };
    }

    it("disables the button once the build limit is reached", () => {
      const { controller, model } = controllerWithMeta({
        name: "mine",
        val: 5,
        limitBuild: 5,
      });
      controller.updateEnabled(model);
      expect(model.enabled).toBe(false);
    });

    it("leaves the button enabled below the build limit", () => {
      const { controller, model } = controllerWithMeta({
        name: "mine",
        val: 3,
        limitBuild: 5,
      });
      controller.updateEnabled(model);
      expect(model.enabled).toBe(true);
    });
  });

  describe("getName", () => {
    it("renders a bare label when the building count is zero", () => {
      const meta = { name: "mine", val: 0, label: "Mine" };
      const name = controller.getName(modelFor(meta));
      expect(name).toContain("Mine");
      expect(name).not.toContain("amt");
    });

    it("renders the count when togglable and on differs from val", () => {
      const meta = {
        name: "mine",
        val: 5,
        on: 2,
        label: "Mine",
        togglable: true,
      };
      const name = controller.getName(modelFor(meta));
      expect(name).toContain("2/5");
    });
  });

  describe("incrementValue", () => {
    it("increments val and on for a normal stacked building", () => {
      const meta = { name: "mine", val: 3, on: 1 };
      controller.incrementValue(modelFor(meta));
      expect(meta.val).toBe(4);
      expect(meta.on).toBe(2);
    });

    it("does not increment on for a togglable building that's fully off", () => {
      // val > 0 with on == 0: the newly built one stays off.
      const meta = { name: "mine", val: 2, on: 0, togglable: true };
      controller.incrementValue(modelFor(meta));
      expect(meta.val).toBe(3);
      expect(meta.on).toBe(0);
    });
  });
});

function createFakeGame() {
  return {
    resPool: {
      get: jest.fn((_name) => ({
        value: 100,
        maxValue: 1000,
        unlocked: true,
      })),
      hasRes: jest.fn(),
      isStorageLimited: jest.fn(),
      addResEvent: jest.fn(),
    },
    opts: { highlightUnavailable: false, noConfirm: true, batchSize: 10 },
    devMode: false,
    getEffect: jest.fn(() => 0),
    getEffectMeta: jest.fn(() => ({ calculation: "linear" })),
    getEffectDisplayParams: jest.fn(),
    getLimitedDR: jest.fn((effect) => effect),
    calendar: { cycleEffectsBasics: jest.fn() },
    getDisplayValueExt: jest.fn((val) => String(val)),
    getResourcePerTick: jest.fn(),
    getTicksPerSecondUI: jest.fn(() => 1),
    toDisplaySeconds: jest.fn(),
    getResCraftRatio: jest.fn(),
    village: { getKittens: jest.fn() },
    workshop: { getCraft: jest.fn(), getCraftPrice: jest.fn() },
    science: { get: jest.fn(), getPolicy: jest.fn() },
    religion: { getHasUnlockedUnicornSacrifice: jest.fn() },
    bld: { get: jest.fn(), refineCatnip: jest.fn() },
    msg: jest.fn(),
    upgrade: jest.fn(),
    unlock: jest.fn(),
    onLeavingIW: jest.fn(),
    render: jest.fn(),
    ui: {
      render: jest.fn(),
      isEffectMultiplierEnabled: jest.fn(() => false),
      confirm: jest.fn(),
      unlockScheme: jest.fn(),
    },
  };
}
