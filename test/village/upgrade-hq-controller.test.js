// Unit tests for classes.village.ui.map.UpgradeHQController — the controller
// behind the map's upgrade-HQ button.
// Written test-first to pin behavior before the ES2015 class conversion.
import { classes } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

function mapStub(hqLevel = 1) {
  return {
    hqLevel,
  };
}

// Matches the real upgradeHQ button definition (js/village.js), which passes
// its prices through options; the stackable controller reads them from there.
function hqModel() {
  return {
    options: {
      id: "upgradeHQ",
      prices: [{ name: "manpower", val: 250 }],
    },
    metadata: null, // built lazily by the controller
    enabled: true,
  };
}

describe("classes.village.ui.map.UpgradeHQController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    game.village = {
      map: mapStub(1),
      getKittens: jest.fn(() => 10),
    };
    game.ui.render = jest.fn();
    controller = new classes.village.ui.map.UpgradeHQController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.village.ui.map.UpgradeHQController");
  });

  it("inherits from BuildingStackableBtnController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.BuildingStackableBtnController,
    );
  });

  describe("defaults", () => {
    it("disables simple prices", () => {
      expect(controller.defaults().simplePrices).toBe(false);
    });
  });

  describe("getMetadata", () => {
    it("synthesizes metadata from the map's HQ level and caches it", () => {
      const model = hqModel();

      const meta = controller.getMetadata(model);

      expect(meta.label).toContain("$village.btn.upgradeHQ$");
      expect(meta.val).toBe(1);
      expect(meta.on).toBe(1);

      // Second call returns the cached object, not a new one.
      game.village.map.hqLevel = 5;
      expect(controller.getMetadata(model)).toBe(meta);
    });
  });

  describe("getPrices", () => {
    it("scales the option prices by 1.25 per HQ level", () => {
      const model = hqModel();
      model.options.prices = [{ name: "wood", val: 100 }];

      const prices = controller.getPrices(model);

      // hqLevel 1 → 100 * 1.25
      expect(prices[0].val).toBeCloseTo(125);
    });

    it("does not mutate the option prices", () => {
      const model = hqModel();
      model.options.prices = [{ name: "wood", val: 100 }];

      controller.getPrices(model);

      expect(model.options.prices[0].val).toBe(100);
    });
  });

  describe("buyItem", () => {
    it("re-renders the UI before delegating to the base flow", () => {
      const model = hqModel();
      model.metadata = controller.getMetadata(model);
      model.metadata.prices = [];
      jest.spyOn(controller, "hasResources").mockReturnValue(true);

      controller.buyItem(model, {});

      expect(game.ui.render).toHaveBeenCalled();
    });

    it("bumps the HQ level when the purchase succeeds", () => {
      const model = hqModel();
      model.metadata = controller.getMetadata(model);
      model.metadata.prices = [];
      jest.spyOn(controller, "hasResources").mockReturnValue(true);

      controller.buyItem(model, {});

      expect(game.village.map.hqLevel).toBe(2);
    });
  });

  describe("incrementValue", () => {
    it("raises the map HQ level alongside the model value", () => {
      const model = hqModel();
      model.metadata = controller.getMetadata(model);

      controller.incrementValue(model);

      expect(model.metadata.val).toBe(2);
      expect(game.village.map.hqLevel).toBe(2);
    });
  });

  describe("hasSellLink", () => {
    it("never offers a sell link", () => {
      expect(controller.hasSellLink(hqModel())).toBe(false);
    });
  });

  describe("updateVisible", () => {
    it("is always visible", () => {
      const model = hqModel();

      controller.updateVisible(model);

      expect(model.visible).toBe(true);
    });
  });
});
