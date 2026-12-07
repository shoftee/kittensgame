// Unit tests for BuildingBtnController.
import { stubDojoDeferred } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { BuildingBtnController } from "@/src/components/BuildingBtnController";
import { BuildingStackableBtnController } from "@/src/components/BuildingStackableBtnController";
import { captureUndoEvents, undoHasLabel } from "@/test/helpers/undo";
import { renderLabel } from "@/test/helpers/render-label";

// Build a controller model for a building. Used by both controller suites.
function modelFor(metadata, metaAccessor) {
  return {
    options: { building: metadata.name },
    metadata,
    metaAccessor: metaAccessor || { meta: {} },
  };
}

// Both controllers are abstract now; getMetadata is what subclasses supply.
// This stands in for one, the way BuildingBtnModernController does in the game.
class TestBuildingBtnController extends BuildingBtnController {
  getMetadata(model) {
    if (model.options.building) {
      return this.game.bld.get(model.options.building) ?? null;
    }
    return null;
  }
}

class TestBuildingStackableBtnController extends BuildingStackableBtnController {
  getMetadata(model) {
    if (model.options.building) {
      return this.game.bld.get(model.options.building) ?? null;
    }
    return null;
  }
}

describe("BuildingBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new TestBuildingBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is a constructor", () => {
    expect(typeof BuildingBtnController).toBe("function");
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

    it("builds a sellLink segment when showSellLink is set", () => {
      jest.spyOn(controller, "hasSellLink").mockReturnValue(true);
      game.bld.get.mockReturnValue({
        name: "mine",
        val: 2,
        on: 2,
        unlocked: true,
        togglable: false,
      });
      const result = controller.fetchModel({ building: "mine" });

      expect(result.sellLink.title).toBe("$btn.sell.minor$");
      expect(result.sellLink.handler).toBeDefined();
    });

    it("wires the sellLink handler to controller.sell with the model", () => {
      jest.spyOn(controller, "hasSellLink").mockReturnValue(true);
      game.bld.get.mockReturnValue({
        name: "mine",
        val: 2,
        on: 2,
        unlocked: true,
        togglable: false,
      });
      const result = controller.fetchModel({ building: "mine" });
      const sellSpy = jest.spyOn(controller, "sell").mockReturnValue(1);

      result.sellLink.handler({});

      expect(sellSpy).toHaveBeenCalledWith({}, result);
    });

    it("wires the sellLink tooltip to the tooltip controller's getSellTooltip", () => {
      jest.spyOn(controller, "hasSellLink").mockReturnValue(true);
      game.bld.get.mockReturnValue({
        name: "mine",
        val: 2,
        on: 2,
        unlocked: true,
        togglable: false,
      });
      const sellSpy = jest
        .spyOn(controller.getTooltipController(), "getSellTooltip")
        .mockReturnValue(null);
      const result = controller.fetchModel({ building: "mine" });

      result.sellLink.tooltipPayload();

      expect(sellSpy).toHaveBeenCalledWith(result);
    });

    it("leaves sellLink unset while the building has no value", () => {
      jest.spyOn(controller, "hasSellLink").mockReturnValue(true);
      game.bld.get.mockReturnValue({
        name: "mine",
        val: 0,
        on: 0,
        unlocked: true,
        togglable: false,
      });
      const result = controller.fetchModel({ building: "mine" });

      expect(result.sellLink).toBeUndefined();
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
  });

  describe("getDescription / getFlavor", () => {
    it("getDescription returns the building description", () => {
      const model = modelFor({
        name: "mine",
        description: "Digs minerals",
      });
      expect(controller.getDescription(model)).toBe("Digs minerals");
    });

    it("getDescription returns undefined when the metadata has no description", () => {
      const model = modelFor({ name: "mine" });
      expect(controller.getDescription(model)).toBeUndefined();
    });

    it("getFlavor returns the building flavor", () => {
      const model = modelFor({ name: "mine", flavor: "Shiny" });
      expect(controller.getTooltipController().getFlavor(model)).toBe("Shiny");
    });
  });

  describe("on / off toggles", () => {
    it("on increments the working count", () => {
      const meta = { name: "mine", val: 5, on: 2 };
      const model = modelFor(meta);
      const changed = [];
      const handle = subscribe("buildings/buildingChanged", (name) =>
        changed.push(name),
      );
      controller.on(model);
      unsubscribe(handle);
      expect(meta.on).toBe(3);
      expect(changed).toEqual(["mine"]);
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
      const changed = [];
      const handle = subscribe("buildings/buildingChanged", (name) =>
        changed.push(name),
      );
      controller.off(model);
      unsubscribe(handle);
      expect(meta.on).toBe(2);
      expect(changed).toEqual(["mine"]);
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

  describe("getLinks", () => {
    it("returns no links when the model has none", () => {
      expect(controller.getLinks({})).toEqual([]);
    });

    it("sells first, then toggles and automates", () => {
      const sellLink = { title: "$btn.sell.minor$" };
      const togglableOnOffLink = { title: "$btn.on.minor$" };
      const toggleAutomationLink = { title: "A" };
      const links = controller.getLinks({
        sellLink,
        togglableOnOffLink,
        toggleAutomationLink,
      });

      expect(links).toEqual([
        sellLink,
        togglableOnOffLink,
        toggleAutomationLink,
      ]);
    });

    it("includes the off/add dropdowns only when the building is togglable", () => {
      const offLinks = [{ id: "off1", title: "-" }];
      const addLinks = [{ id: "add1", title: "+" }];

      expect(controller.getLinks({ offLinks, addLinks })).toEqual([]);

      expect(
        controller.getLinks({ togglable: true, offLinks, addLinks }),
      ).toEqual([offLinks, addLinks]);
    });

    it("skips undefined link fields", () => {
      expect(
        controller.getLinks({
          sellLink: undefined,
          toggleAutomationLink: undefined,
        }),
      ).toEqual([]);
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

describe("BuildingStackableBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    stubDojoDeferred();
    controller = new TestBuildingStackableBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is a constructor", () => {
    expect(typeof BuildingStackableBtnController).toBe("function");
  });

  describe("fetchModel", () => {
    function fetchTogglable(meta) {
      game.bld.get.mockReturnValue(meta);
      return controller.fetchModel({ building: meta.name });
    }

    it("attaches off and add toggling links for a togglable building", () => {
      const model = fetchTogglable({
        name: "mine",
        label: "Mine",
        val: 5,
        on: 2,
        togglable: true,
        unlocked: true,
        prices: [],
      });

      expect(model.offLinks.map((link) => link.title)).toEqual([
        "-",
        "-25",
        "-$btn.all.minor$",
      ]);
      expect(model.addLinks.map((link) => link.title)).toEqual([
        "+",
        "+25",
        "+$btn.all.minor$",
      ]);
    });

    it("highlights the add link only while the building is below its val", () => {
      const below = fetchTogglable({
        name: "mine",
        label: "Mine",
        val: 5,
        on: 2,
        togglable: true,
        unlocked: true,
        prices: [],
      });
      expect(below.addLinks[0].cssClass).toBe("enabled");

      const capped = fetchTogglable({
        name: "mine",
        label: "Mine",
        val: 5,
        on: 5,
        togglable: true,
        unlocked: true,
        prices: [],
      });
      expect(capped.addLinks[0].cssClass).toBeUndefined();
    });

    it("leaves the model free of toggling links when not togglable", () => {
      const model = fetchTogglable({
        name: "mine",
        label: "Mine",
        val: 5,
        on: 5,
        unlocked: true,
        prices: [],
      });

      expect(model.offLinks).toBeUndefined();
      expect(model.addLinks).toBeUndefined();
    });

    it("off/add link handlers toggle the building's active count", () => {
      const meta = {
        name: "mine",
        label: "Mine",
        val: 5,
        on: 2,
        togglable: true,
        unlocked: true,
        prices: [],
      };
      const model = fetchTogglable(meta);

      model.offLinks[0].handler();
      expect(meta.on).toBe(1);

      model.addLinks[0].handler();
      expect(meta.on).toBe(2);
    });

    it("off25 and add25 links step in batches of 25", () => {
      const meta = {
        name: "mine",
        label: "Mine",
        val: 50,
        on: 30,
        togglable: true,
        unlocked: true,
        prices: [],
      };
      const model = fetchTogglable(meta);

      model.offLinks[1].handler();
      expect(meta.on).toBe(5);

      model.addLinks[1].handler();
      expect(meta.on).toBe(30);
    });

    it("offAll and addAll links set the full active range", () => {
      const meta = {
        name: "mine",
        label: "Mine",
        val: 5,
        on: 2,
        togglable: true,
        unlocked: true,
        prices: [],
      };
      const model = fetchTogglable(meta);

      model.offLinks[2].handler();
      expect(meta.on).toBe(0);

      model.addLinks[2].handler();
      expect(meta.on).toBe(5);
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

    it("honors a per-resource priceRatio via priceRules", () => {
      const meta = {
        name: "mine",
        val: 2,
        priceRatio: 1.15,
        priceRules: true,
        prices: [
          { name: "minerals", val: 100 },
          { name: "wood", val: 100, priceRatio: 1.1 },
        ],
      };
      game.getEffect.mockReturnValue(0);
      game.getLimitedDR.mockReturnValue(0);

      const prices = controller.getPrices(modelFor(meta));

      // minerals uses the default ratio, wood its own
      expect(prices[0].val).toBeCloseTo(100 * Math.pow(1.15, 2));
      expect(prices[1].val).toBeCloseTo(100 * Math.pow(1.1, 2));
    });

    it("honors per-resource cost reduction", () => {
      const meta = {
        name: "mine",
        val: 1,
        priceRatio: 1,
        prices: [{ name: "wood", val: 100 }],
      };
      // mineCostReduction = 0 (no effect), woodCostReduction = 0.25
      game.getEffect
        .mockReturnValueOnce(0) // mineCostReduction
        .mockReturnValueOnce(0.25); // woodCostReduction
      game.getLimitedDR.mockImplementation((effect) => effect);

      const prices = controller.getPrices(modelFor(meta));

      expect(prices[0].val).toBeCloseTo(75);
    });

    it("defaults the price ratio to 1 when the metadata omits it", () => {
      const meta = {
        name: "mine",
        val: 3,
        prices: [{ name: "minerals", val: 100 }],
      };
      game.getEffect.mockReturnValue(0);
      game.getLimitedDR.mockReturnValue(0);

      const prices = controller.getPrices(modelFor(meta));

      expect(prices[0].val).toBeCloseTo(100);
    });
  });

  describe("updateEnabled", () => {
    // updateEnabled chains to ButtonController.updateEnabled which calls
    // hasResources(model) → getPrices(model); mock hasResources so the chain
    // completes without a real price list, leaving us to assert the
    // stackable-specific disabled logic.
    function controllerWithMeta(meta) {
      const freshController = new TestBuildingStackableBtnController(game);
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

    it("disables a finished no-stackable building", () => {
      const { controller, model } = controllerWithMeta({
        name: "moonProgram",
        val: 1,
        on: 1,
        noStackable: true,
      });
      controller.updateEnabled(model);
      expect(model.enabled).toBe(false);
    });

    it("stays enabled for a stackable building that's on", () => {
      const { controller, model } = controllerWithMeta({
        name: "mine",
        val: 5,
        on: 3,
      });
      controller.updateEnabled(model);
      expect(model.enabled).toBe(true);
    });

    it("disables a running no-stackable mission", () => {
      const { controller, model } = controllerWithMeta({
        name: "moonProgram",
        val: 1,
        on: 1,
        noStackable: true,
      });
      controller.updateEnabled(model);
      expect(model.enabled).toBe(false);
    });
  });

  describe("getName", () => {
    it("renders a bare label when the building count is zero", () => {
      const meta = { name: "mine", val: 0, label: "Mine" };
      const name = renderLabel(controller.getName(modelFor(meta)));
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
      const name = renderLabel(controller.getName(modelFor(meta)));
      expect(name).toContain("2/5");
    });

    it("marks a finished no-stackable mission as complete", () => {
      const meta = {
        name: "moonProgram",
        val: 1,
        label: "Moon Program",
        noStackable: true,
      };
      const name = renderLabel(controller.getName(modelFor(meta)));
      expect(name).toContain("$btn.complete$");
    });

    it("renders the count for a togglableOnOff building", () => {
      const meta = {
        name: "steamworks",
        val: 4,
        on: 4,
        label: "Steamworks",
        togglableOnOff: true,
      };
      const name = renderLabel(controller.getName(modelFor(meta)));
      expect(name).toContain("(4)");
    });

    it("flags counts of 10000 or more with the small class", () => {
      const meta = {
        name: "mine",
        val: 12000,
        on: 11000,
        label: "Mine",
        togglable: true,
      };
      const name = renderLabel(controller.getName(modelFor(meta)));
      expect(name).toContain('class="amt small"');
    });

    it("falls through to the on-count for a togglable building fully on", () => {
      const meta = {
        name: "mine",
        val: 5,
        on: 5,
        label: "Mine",
        togglable: true,
      };
      const name = renderLabel(controller.getName(modelFor(meta)));
      expect(name).toContain("(5)");
      expect(name).not.toContain("5/5");
    });

    it("renders a bare label for a not-yet-run no-stackable mission", () => {
      const meta = {
        name: "moonProgram",
        val: 0,
        label: "Moon Program",
        noStackable: true,
      };
      const name = renderLabel(controller.getName(modelFor(meta)));
      expect(name).toContain("Moon Program");
      expect(name).not.toContain("$btn.complete$");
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

    it("does not increment on for the first togglableOnOff building without paragon", () => {
      game.resPool.get.mockImplementation((name) => ({
        name,
        value: 0, // no paragon
      }));
      const meta = { name: "steamworks", val: 0, on: 0, togglableOnOff: true };
      controller.incrementValue(modelFor(meta));
      expect(meta.val).toBe(1);
      expect(meta.on).toBe(0);
    });

    it("turns on the first togglableOnOff building when paragon is present", () => {
      game.resPool.get.mockImplementation((name) => ({
        name,
        value: 10, // has paragon
      }));
      const meta = { name: "steamworks", val: 0, on: 0, togglableOnOff: true };
      controller.incrementValue(modelFor(meta));
      expect(meta.val).toBe(1);
      expect(meta.on).toBe(1);
    });

    it("keeps togglableOnOff buildings off when they were all off", () => {
      game.resPool.get.mockImplementation((name) => ({
        name,
        value: 10,
      }));
      const meta = { name: "steamworks", val: 2, on: 0, togglableOnOff: true };
      controller.incrementValue(modelFor(meta));
      expect(meta.val).toBe(3);
      expect(meta.on).toBe(0);
    });
  });

  describe("buyItem confirmations", () => {
    // These tests drive the two deferred-based confirmation branches of
    // buyItem: the iron-will break confirmation and the buy-all confirmation.
    function affordableSetup(meta) {
      const freshController = new TestBuildingStackableBtnController(game);
      jest.spyOn(freshController, "hasResources").mockReturnValue(true);
      const model = modelFor(meta);
      model.enabled = true;
      return { controller: freshController, model };
    }

    it("asks for confirmation when ironWill would be broken", () => {
      game.ironWill = true;
      game.science.get.mockReturnValue({ name: "archery", researched: true });
      const { controller: freshController, model } = affordableSetup({
        name: "hut",
        val: 0,
        on: 0,
        effects: { maxKittens: 2 },
      });

      const result = freshController.buyItem(model, {});

      expect(result.reason).toBe("require-confirmation");
      expect(result.def).toBeDefined();
      expect(game.ui.confirm).toHaveBeenCalledTimes(1);
      // Nothing built before the player confirms.
      expect(model.metadata.val).toBe(0);
    });

    it("builds when the iron-will confirmation is accepted", () => {
      game.ironWill = true;
      game.science.get.mockReturnValue({ name: "archery", researched: true });
      const { controller: freshController, model } = affordableSetup({
        name: "hut",
        val: 0,
        on: 0,
        effects: { maxKittens: 2 },
        prices: [{ name: "wood", val: 10 }],
        priceRatio: 1,
      });

      freshController.buyItem(model, {});
      const onConfirm = game.ui.confirm.mock.calls[0][2];
      onConfirm();

      expect(model.metadata.val).toBe(1);
    });

    it("builds nothing when the iron-will confirmation is denied", () => {
      game.ironWill = true;
      game.science.get.mockReturnValue({ name: "archery", researched: true });
      const { controller: freshController, model } = affordableSetup({
        name: "hut",
        val: 0,
        on: 0,
        effects: { maxKittens: 2 },
      });

      freshController.buyItem(model, {});
      const onDeny = game.ui.confirm.mock.calls[0][3];
      onDeny();

      expect(model.metadata.val).toBe(0);
    });

    it("buys everything at once on shift-click without confirmation when noConfirm is on", () => {
      game.opts.noConfirm = true;
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });
      // Enough minerals for the whole run: hasResources stays true.

      const result = freshController.buyItem(model, { shiftKey: true });

      expect(result.itemBought).toBe(true);
      expect(model.metadata.val).toBe(10000); // the buy-all cap
    });

    it("asks for confirmation on shift-click when noConfirm is off", () => {
      game.opts.noConfirm = false;
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      const result = freshController.buyItem(model, { shiftKey: true });

      expect(result.reason).toBe("require-confirmation");
      expect(game.ui.confirm).toHaveBeenCalledTimes(1);
      expect(model.metadata.val).toBe(0);
    });

    it("builds the batch size on ctrl-click", () => {
      game.opts.noConfirm = true;
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      freshController.buyItem(model, { ctrlKey: true });

      expect(model.metadata.val).toBe(game.opts.batchSize);
    });

    it("builds exactly one on a plain click", () => {
      game.opts.noConfirm = true;
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      freshController.buyItem(model, {});

      expect(model.metadata.val).toBe(1);
    });

    it("refuses purchases in read-only mode", () => {
      game.isReadOnly.mockReturnValue(true);
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 0,
        on: 0,
      });

      expect(freshController.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "read-only",
      });
      expect(model.metadata.val).toBe(0);
    });

    it("allows purchases in dev mode even when unaffordable and disabled", () => {
      game.devMode = true;
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });
      jest.spyOn(freshController, "hasResources").mockReturnValue(false);
      model.enabled = false;

      const result = freshController.buyItem(model, {});

      expect(result.itemBought).toBe(true);
      expect(model.metadata.val).toBe(1);
    });

    it("reports already-bought for a capped limitBuild building", () => {
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 5,
        on: 0,
        limitBuild: 5,
      });
      model.enabled = false;

      expect(freshController.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "already-bought",
      });
    });

    it("reports already-bought for a finished no-stackable building", () => {
      const { controller: freshController, model } = affordableSetup({
        name: "moonProgram",
        val: 1,
        on: 1,
        noStackable: true,
      });
      model.enabled = false;

      expect(freshController.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "already-bought",
      });
    });

    it("reports not-enabled for a disabled building without a specific reason", () => {
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 5,
        on: 0,
      });
      model.enabled = false;

      expect(freshController.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "not-enabled",
      });
    });

    it("reports already-bought for a running no-stackable mission with on set but val spent", () => {
      // on > 0 with noStackable: the mission already ran; hit the second
      // already-bought arm inside the disabled branch.
      const { controller: freshController, model } = affordableSetup({
        name: "moonProgram",
        val: 1,
        on: 2,
        noStackable: true,
      });
      model.enabled = false;

      expect(freshController.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "already-bought",
      });
    });

    it("reports cannot-afford without dev mode", () => {
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 0,
        on: 0,
      });
      jest.spyOn(freshController, "hasResources").mockReturnValue(false);

      expect(freshController.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "cannot-afford",
      });
    });

    it("treats a missing event as an empty object when building", () => {
      game.opts.noConfirm = true;
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      freshController.buyItem(model, null);

      expect(model.metadata.val).toBe(1);
    });

    it("builds the default batch size of 10 on ctrl-click when opts.batchSize is unset", () => {
      game.opts.noConfirm = true;
      const originalBatchSize = game.opts.batchSize;
      game.opts.batchSize = undefined;
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      freshController.buyItem(model, { ctrlKey: true });

      game.opts.batchSize = originalBatchSize;
      expect(model.metadata.val).toBe(10);
    });

    it("builds nothing when the building is disabled", () => {
      game.opts.noConfirm = true;
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });
      model.enabled = false;

      freshController.build(model, 1);

      expect(model.metadata.val).toBe(0);
    });

    it("builds nothing when the resources run out mid-build", () => {
      game.opts.noConfirm = true;
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });
      // Affordable exactly once: the while loop drains resources after the
      // first increment and stops with counter==1.
      let afford = 1;
      freshController.hasResources.mockReset();
      freshController.hasResources.mockImplementation(() => afford-- > 0);

      const built = freshController.build(model, 5);

      expect(built).toBe(1);
      expect(model.metadata.val).toBe(1);
    });

    it("builds nothing when limitBuild is already saturated", () => {
      game.opts.noConfirm = true;
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 5,
        on: 5,
        limitBuild: 5,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      const built = freshController.build(model, 3);

      expect(built).toBe(0);
      expect(model.metadata.val).toBe(5);
    });

    it("buyItemAll forces the buy-all path", () => {
      game.opts.noConfirm = true;
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      freshController.buyItemAll(model, {});

      expect(model.metadata.val).toBe(10000);
    });

    it("buy-all confirmation builds when accepted", () => {
      game.opts.noConfirm = false;
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      freshController.buyItemAll(model, {});
      const onConfirm = game.ui.confirm.mock.calls[0][2];
      onConfirm();

      expect(model.metadata.val).toBe(10000);
    });

    it("buy-all confirmation builds nothing when denied", () => {
      game.opts.noConfirm = false;
      const { controller: freshController, model } = affordableSetup({
        name: "mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      freshController.buyItemAll(model, {});
      const onDeny = game.ui.confirm.mock.calls[0][3];
      onDeny();

      expect(model.metadata.val).toBe(0);
    });
  });

  describe("build side effects", () => {
    function buildSetup(meta) {
      const freshController = new TestBuildingStackableBtnController(game);
      jest.spyOn(freshController, "hasResources").mockReturnValue(true);
      const model = modelFor(meta);
      model.enabled = true;
      model.prices = [];
      return { controller: freshController, model };
    }

    it("announces multi-builds with a notice message", () => {
      const { controller: freshController, model } = buildSetup({
        name: "mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      freshController.build(model, 3);

      expect(game.msg).toHaveBeenCalledWith(
        expect.stringContaining("3"),
        "notice",
      );
    });

    it("stays silent for single builds", () => {
      const { controller: freshController, model } = buildSetup({
        name: "mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      freshController.build(model, 1);

      expect(game.msg).not.toHaveBeenCalled();
    });

    it("respects limitBuild, clamping the requested amount", () => {
      const { controller: freshController, model } = buildSetup({
        name: "mine",
        val: 0,
        on: 0,
        limitBuild: 2,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      const built = freshController.build(model, 5);

      expect(built).toBe(2);
      expect(model.metadata.val).toBe(2);
    });

    it("recomputes effects and cycles calendar basics when the metadata declares calculateEffects", () => {
      const calculateEffects = jest.fn();
      const { controller: freshController, model } = buildSetup({
        name: "harbor",
        val: 0,
        on: 0,
        calculateEffects,
        effects: { quantity: 1 },
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      freshController.build(model, 1);

      expect(calculateEffects).toHaveBeenCalledWith(model.metadata, game);
      expect(game.calendar.cycleEffectsBasics).toHaveBeenCalledWith(
        model.metadata.effects,
        "harbor",
      );
    });

    it("unlocks what the metadata declares and runs its updateEffects", () => {
      const updateEffects = jest.fn();
      const { controller: freshController, model } = buildSetup({
        name: "mine",
        val: 0,
        on: 0,
        unlocks: { policies: ["civil"] },
        updateEffects,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      freshController.build(model, 1);

      expect(game.unlock).toHaveBeenCalledWith({ policies: ["civil"] });
      expect(updateEffects).toHaveBeenCalledWith(model.metadata, game);
    });

    it("unlocks a scheme once the build count reaches its threshold", () => {
      const { controller: freshController, model } = buildSetup({
        name: "mine",
        val: 4,
        on: 4,
        unlockScheme: { name: "ironWill", threshold: 5 },
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      freshController.build(model, 1);

      expect(game.ui.unlockScheme).toHaveBeenCalledWith("ironWill");
    });

    it("does not unlock a scheme below its threshold", () => {
      const { controller: freshController, model } = buildSetup({
        name: "mine",
        val: 0,
        on: 0,
        unlockScheme: { name: "ironWill", threshold: 5 },
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });

      freshController.build(model, 1);

      expect(game.ui.unlockScheme).not.toHaveBeenCalled();
    });

    it("breaks iron will and re-enables the zebra outpost when the metadata declares breakIronWill", () => {
      game.ironWill = true;
      game.diplomacy.onLeavingIW = jest.fn();
      const liberty = { calculateEffects: jest.fn() };
      game.science.getPolicy.mockImplementation((name) =>
        name === "liberty" ? liberty : { researched: false },
      );
      const zebraOutpost = {
        calculateEffects: jest.fn(),
        jammed: true,
      };
      game.bld.getBuildingExt = jest.fn(() => ({ meta: zebraOutpost }));

      const { controller: freshController, model } = buildSetup({
        name: "hut",
        val: 0,
        on: 0,
        breakIronWill: true,
        prices: [{ name: "wood", val: 10 }],
        priceRatio: 1,
      });

      freshController.build(model, 1);

      expect(game.ironWill).toBe(false);
      expect(liberty.calculateEffects).toHaveBeenCalled();
      expect(zebraOutpost.calculateEffects).toHaveBeenCalled();
      expect(zebraOutpost.jammed).toBe(false);
      expect(game.upgrade).toHaveBeenCalledWith({
        policies: ["sharkRelationsBotanists"],
        upgrades: ["huntingArmor", "bolas", "compositeBow"],
      });
      expect(game.diplomacy.onLeavingIW).toHaveBeenCalled();
    });
  });

  describe("getLinks", () => {
    function fetchTogglable(meta) {
      game.bld.get.mockReturnValue(meta);
      return controller.fetchModel({ building: meta.name });
    }

    it("returns the off/add dropdown links for a togglable building", () => {
      const model = fetchTogglable({
        name: "mine",
        label: "Mine",
        val: 5,
        on: 2,
        togglable: true,
        unlocked: true,
        prices: [],
      });

      const links = controller.getLinks(model);

      expect(links).toEqual([model.offLinks, model.addLinks]);
    });

    it("returns no links when the building is not togglable", () => {
      const model = fetchTogglable({
        name: "mine",
        label: "Mine",
        val: 5,
        on: 5,
        unlocked: true,
        prices: [],
      });

      expect(controller.getLinks(model)).toEqual([]);
    });
  });

  describe("undo events", () => {
    class UndoableBuildingBtnController extends TestBuildingStackableBtnController {
      undoSystemId() {
        return game.bld.id;
      }

      undoBuildAction() {
        return "buildTest";
      }

      undoSellAction() {
        return "sellTest";
      }
    }

    function buildWith(counter) {
      const freshController = new UndoableBuildingBtnController(game);
      jest.spyOn(freshController, "hasResources").mockReturnValue(counter > 0);
      const model = modelFor({
        name: "mine",
        label: "Mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });
      model.enabled = true;
      model.prices = [];
      const undoEvents = captureUndoEvents(game);

      freshController.build(model, counter);

      return undoEvents;
    }

    function sellWith(sold) {
      const freshController = new UndoableBuildingBtnController(game);
      jest.spyOn(BuildingBtnController.prototype, "sell").mockReturnValue(sold);
      const model = modelFor({ name: "mine", label: "Mine" });
      const undoEvents = captureUndoEvents(game);

      freshController.sell({}, model);

      return undoEvents;
    }

    it("registers an undo event naming the metadata row and count", () => {
      const undoEvents = buildWith(3);

      expect(undoEvents).toHaveLength(1);
      expect(undoEvents[0][0]).toBe(game.bld.id);
      expect(undoEvents[0][1]).toEqual({
        action: "buildTest",
        metaId: "mine",
        val: 3,
      });
    });

    it("labels the undo event with the metadata label and the count", () => {
      const undoEvents = buildWith(3);

      expect(undoHasLabel(undoEvents, "Mine")).toBe(true);
    });

    it("skips the undo event when nothing was built", () => {
      expect(buildWith(0)).toHaveLength(0);
    });

    it("registers a sell undo event when selling", () => {
      const undoEvents = sellWith(2);

      expect(undoEvents).toHaveLength(1);
      expect(undoEvents[0][1]).toEqual({
        action: "sellTest",
        metaId: "mine",
        val: 2,
      });
    });

    it("skips the sell undo event when nothing was sold", () => {
      expect(sellWith(0)).toHaveLength(0);
    });

    it("registers no undo events without a system id", () => {
      const freshController = new TestBuildingStackableBtnController(game);
      jest.spyOn(freshController, "hasResources").mockReturnValue(true);
      const model = modelFor({
        name: "mine",
        label: "Mine",
        val: 0,
        on: 0,
        prices: [{ name: "minerals", val: 10 }],
        priceRatio: 1,
      });
      model.enabled = true;
      model.prices = [];
      const undoEvents = captureUndoEvents(game);

      freshController.build(model, 3);

      expect(undoEvents).toHaveLength(0);
    });
  });
});
