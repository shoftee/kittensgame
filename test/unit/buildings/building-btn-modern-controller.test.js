// Unit tests for BuildingBtnModernController.
import { classes } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { BuildingBtnModernController } from "@/src/components/buildings/BuildingBtnModernController";
import { BuildingBtnController } from "@/src/components/BuildingBtnController";
import { BuildingStackableBtnController } from "@/src/components/BuildingStackableBtnController";
import { renderLabel } from "@/test/helpers/render-label";

describe("BuildingBtnModernController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    controller = new BuildingBtnModernController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.btn.BuildingBtnModernController");
  });

  it("registers the same class the classic tree constructs", () => {
    expect(classes.ui.btn.BuildingBtnModernController).toBe(
      BuildingBtnModernController,
    );
  });

  it("inherits from BuildingStackableBtnController", () => {
    expect(controller).toBeInstanceOf(BuildingStackableBtnController);
  });

  const rawMeta = (overrides = {}) => ({
    name: "warehouse",
    val: 3,
    on: 3,
    ...overrides,
  });

  describe("getMetadata", () => {
    it("returns the meta with building fields set", () => {
      const meta = rawMeta();
      const accessor = { meta, getMeta: () => meta };
      game.bld.getBuildingExt = jest.fn(() => accessor);
      game.bld.get = jest.fn(() => ({
        unlockable: true,
        unlocked: true,
        on: 4,
        val: 4,
      }));

      const result = controller.getMetadata({
        options: { building: "warehouse" },
      });

      expect(result).toBe(meta);
      expect(meta.unlockable).toBe(true);
      expect(meta.unlocked).toBe(true);
      expect(meta.on).toBe(4);
      expect(meta.val).toBe(4);
    });

    it("falls back to bld.on when val is missing on the building", () => {
      const meta = rawMeta();
      const accessor = { meta, getMeta: () => meta };
      game.bld.getBuildingExt = jest.fn(() => accessor);
      game.bld.get = jest.fn(() => ({ on: 7 }));

      const result = controller.getMetadata({
        options: { building: "warehouse" },
      });

      expect(result.val).toBe(7);
    });

    it("returns null when no building metadata accessor exists", () => {
      game.bld.getBuildingExt = jest.fn(() => null);
      const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

      expect(
        controller.getMetadata({ options: { building: "warehouse" } }),
      ).toBeNull();
      expect(warnSpy).toHaveBeenCalledWith(
        "Unable to get building metadata, invalid id or options:",
        "warehouse",
      );
    });
  });

  describe("getPrices", () => {
    it("delegates to game.bld.getPricesWithAccessor", () => {
      const prices = [{ name: "minerals", val: 50 }];
      const metaAccessor = { meta: rawMeta() };
      game.bld.getPricesWithAccessor = jest.fn(() => prices);

      const result = controller.getPrices({ metaAccessor });

      expect(result).toBe(prices);
      expect(game.bld.getPricesWithAccessor).toHaveBeenCalledWith(metaAccessor);
    });
  });

  describe("hasSellLink", () => {
    it("is true when hideSell is off", () => {
      game.opts.hideSell = false;
      expect(controller.hasSellLink({})).toBe(true);
    });

    it("is false when hideSell is on", () => {
      game.opts.hideSell = true;
      expect(controller.hasSellLink({})).toBe(false);
    });
  });

  describe("getName", () => {
    it("renders the magneto count with phantoms", () => {
      const meta = rawMeta({
        name: "magneto",
        on: 3,
        val: 5,
        getPhantomMagnetos: () => 2,
      });

      const name = renderLabel(controller.getName({ metadata: meta }));

      expect(name).toBe("$buildings.magneto.label$ (3+2/5)");
    });

    it("falls through to the inherited name when a magneto has no phantoms", () => {
      const inherited = jest.spyOn(
        BuildingStackableBtnController.prototype,
        "getName",
      );
      inherited.mockReturnValue("base-name");
      const meta = rawMeta({
        name: "magneto",
        on: 1,
        val: 1,
        getPhantomMagnetos: () => 0,
      });

      const name = renderLabel(controller.getName({ metadata: meta }));

      expect(name).toBe("base-name");
      expect(inherited).toHaveBeenCalled();
    });

    it("appends the kitten progress for a hut near the kitten cap", () => {
      game.village.sim = { nextKittenProgress: 0.5, maxKittens: 5 };
      const meta = rawMeta({ name: "hut", val: 1, on: 1 });

      const name = renderLabel(controller.getName({ metadata: meta }));

      expect(name).toContain("$buildings.hut.label$");
      expect(name).toContain("[50%]");
    });

    it("wraps the name in asterisks when almost limited", () => {
      const name = renderLabel(
        controller.getName({ metadata: rawMeta(), almostLimited: true }),
      );

      expect(name).toMatch(/^\* .+ \*$/);
    });
  });

  describe("initModel", () => {
    function stubBuilding() {
      const meta = rawMeta();
      game.bld.getBuildingExt = jest.fn(() => ({
        meta,
        getMeta: () => meta,
      }));
      game.bld.get = jest.fn(() => ({
        unlockable: true,
        unlocked: true,
        on: 3,
        val: 3,
      }));
    }

    it("reads almostLimited from fulfillment state keyed by building", () => {
      stubBuilding();
      game.fulfillment.get = jest.fn(() => ({ almostLimited: true }));

      const model = controller.initModel({ building: "warehouse" });

      expect(model.almostLimited).toBe(true);
      expect(game.fulfillment.get).toHaveBeenCalledWith("bld:warehouse");
    });

    it("leaves almostLimited false when fulfillment has no state", () => {
      stubBuilding();

      const model = controller.initModel({ building: "warehouse" });

      expect(model.almostLimited).toBe(false);
    });
  });

  describe("build", () => {
    it("records stats and telemetry for built quantity", () => {
      jest
        .spyOn(BuildingStackableBtnController.prototype, "build")
        .mockReturnValue(3);
      game.telemetry = { logEvent: jest.fn() };
      const model = {
        options: { building: "warehouse" },
        metadata: rawMeta(),
      };

      const buildingsConstructed = { val: 0 };
      game.stats = { getStat: jest.fn(() => buildingsConstructed) };

      controller.build(model, 3);

      expect(buildingsConstructed.val).toBe(3);
      expect(game.stats.getStat).toHaveBeenCalledWith("buildingsConstructed");
      expect(game.telemetry.logEvent).toHaveBeenCalledWith("building", {
        name: "warehouse",
        val: 3,
      });
    });

    it("skips stats when nothing was built", () => {
      const baseBuild = jest.spyOn(
        BuildingStackableBtnController.prototype,
        "build",
      );
      baseBuild.mockReturnValue(0);
      game.stats = { getStat: jest.fn(() => ({ val: 0 })) };
      game.telemetry = { logEvent: jest.fn() };
      const model = {
        options: { building: "warehouse" },
        metadata: rawMeta(),
      };

      controller.build(model, 3);

      expect(game.stats.getStat).not.toHaveBeenCalled();
      expect(game.telemetry.logEvent).not.toHaveBeenCalled();
    });
  });

  describe("sell", () => {
    it("records an undo event for the sold quantity", () => {
      jest.spyOn(BuildingBtnController.prototype, "sell").mockReturnValue(2);
      const undo = { addEvent: jest.fn() };
      game.registerUndoChange.mockReturnValue(undo);
      const model = {
        options: { building: "warehouse" },
        metadata: rawMeta(),
      };

      controller.sell({}, model);

      expect(undo.addEvent).toHaveBeenCalledWith(
        game.bld.id,
        { action: "sell", metaId: "warehouse", val: 2 },
        "$ui.undo.bld.sell$[2|$buildings.warehouse.label$]",
      );
    });

    it("records no undo event when nothing was sold", () => {
      jest.spyOn(BuildingBtnController.prototype, "sell").mockReturnValue(0);
      const undo = { addEvent: jest.fn() };
      game.registerUndoChange.mockReturnValue(undo);
      const model = {
        options: { building: "warehouse" },
        metadata: rawMeta(),
      };

      controller.sell({}, model);

      expect(undo.addEvent).not.toHaveBeenCalled();
    });
  });

  describe("decrementValue / incrementValue", () => {
    it("decrementValue mirrors val and on back onto the meta accessor", () => {
      jest
        .spyOn(BuildingBtnController.prototype, "decrementValue")
        .mockImplementation(() => {});
      const metaAccessor = { set: jest.fn() };
      const model = { metadata: rawMeta(), metaAccessor };

      controller.decrementValue(model);

      expect(metaAccessor.set).toHaveBeenCalledWith("val", 3);
      expect(metaAccessor.set).toHaveBeenCalledWith("on", 3);
    });

    it("incrementValue mirrors val and on back onto the meta accessor", () => {
      jest
        .spyOn(BuildingStackableBtnController.prototype, "incrementValue")
        .mockImplementation(() => {});
      const metaAccessor = { set: jest.fn() };
      const model = { metadata: rawMeta(), metaAccessor };

      controller.incrementValue(model);

      expect(metaAccessor.set).toHaveBeenCalledWith("val", 3);
      expect(metaAccessor.set).toHaveBeenCalledWith("on", 3);
    });
  });

  describe("getLinks", () => {
    it("returns the sell link, toggle dropdowns, and automation links in order", () => {
      const sellLink = { title: "$btn.sell.minor$" };
      const offLinks = [{ id: "off1", title: "-" }];
      const addLinks = [{ id: "add1", title: "+" }];
      const togglableOnOffLink = { title: "$btn.on.minor$" };
      const toggleAutomationLink = { title: "A" };

      const links = controller.getLinks({
        sellLink,
        togglable: true,
        offLinks,
        addLinks,
        togglableOnOffLink,
        toggleAutomationLink,
      });

      expect(links).toEqual([
        sellLink,
        offLinks,
        addLinks,
        togglableOnOffLink,
        toggleAutomationLink,
      ]);
    });

    it("inherits the base building-button assembly", () => {
      expect(controller.getLinks({})).toEqual([]);
    });
  });
});
