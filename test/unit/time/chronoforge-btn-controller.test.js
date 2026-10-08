// Unit tests for classes.ui.time.ChronoforgeBtnController — the controller
// behind chronoforge-upgrade (CFU) buttons.
// Written test-first to pin behavior before the ES2015 class conversion.
import { classes } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { captureUndoEvents } from "@/test/helpers/undo";
import { ChronoforgeBtnController } from "@/src/components/time/ChronoforgeBtnController";
import { BuildingStackableBtnController } from "@/src/components/BuildingStackableBtnController";
import { renderLabel } from "@/test/helpers/render-label";

function cfuModel(overrides = {}) {
  return {
    options: { id: "blastFurnace" },
    metadata: {
      name: "blastFurnace",
      label: "Blast Furnace",
      val: 0,
      on: 0,
      delayTicks: 0,
      heat: 0,
      prices: [],
      ...overrides,
    },
  };
}

describe("ChronoforgeBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({ time: { id: 4, getCFU: jest.fn() } });
    game.ticksPerSecond = 5;
    controller = new ChronoforgeBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.time.ChronoforgeBtnController");
  });

  it("registers the same class the classic tree constructs", () => {
    expect(classes.ui.time.ChronoforgeBtnController).toBe(
      ChronoforgeBtnController,
    );
  });

  it("inherits from BuildingStackableBtnController", () => {
    expect(controller).toBeInstanceOf(BuildingStackableBtnController);
  });

  describe("getMetadata", () => {
    it("caches the CFU metadata on the model", () => {
      const meta = cfuModel().metadata;
      game.time.getCFU.mockReturnValue(meta);
      const model = { options: { id: "blastFurnace" } };

      expect(controller.getMetadata(model)).toBe(meta);
      expect(controller.getMetadata(model)).toBe(meta);
      expect(game.time.getCFU).toHaveBeenCalledTimes(1);
    });
  });

  describe("getType", () => {
    it("reports its type as chronoforge", () => {
      expect(controller.getType()).toBe("chronoforge");
    });
  });

  describe("getName", () => {
    it("returns the plain label for an upgrade without delay or heat", () => {
      const model = cfuModel({ label: "Blast Furnace" });

      expect(renderLabel(controller.getName(model))).toContain("Blast Furnace");
      expect(renderLabel(controller.getName(model))).not.toContain("%]");
    });

    it("prefixes a seconds delay while automation is off", () => {
      game.getDisplayValueExt.mockImplementation((val) => String(val));
      const model = cfuModel({ label: "Temporal Press", delayTicks: 50 });

      const name = renderLabel(controller.getName(model));

      // 50 ticks / 5 tps = 10 seconds
      expect(name).toContain("10$unit.s$");
      expect(name).toContain("Temporal Press");
    });

    it("prefixes a clock emoji while automation is on", () => {
      const model = cfuModel({
        label: "Temporal Press",
        delayTicks: 50,
        isAutomationEnabled: true,
      });

      const name = renderLabel(controller.getName(model));

      const expectedEmoji = String.fromCodePoint(0x1f550 + 50 - 1);
      expect(name).toContain(expectedEmoji);
      expect(name).toContain("Temporal Press");
    });

    it("appends the heat percentage when heat is present", () => {
      game.getDisplayValueExt.mockImplementation((val) => String(val));
      const model = cfuModel({ label: "Blast Furnace", heat: 250 });

      const name = renderLabel(controller.getName(model));

      expect(name).toContain("[250%]");
    });
  });

  describe("handleToggleAutomationLinkClick", () => {
    it("flips the automation flag and upgrades the chronoforge", () => {
      const model = cfuModel({ isAutomationEnabled: false });

      controller.handleToggleAutomationLinkClick(model);

      expect(model.metadata.isAutomationEnabled).toBe(true);
      expect(game.upgrade).toHaveBeenCalledWith({
        chronoforge: ["blastFurnace"],
      });
    });
  });

  describe("build", () => {
    it("registers a buildCFU undo event", () => {
      const undoEvents = captureUndoEvents(game);
      const model = cfuModel({
        priceRatio: 1,
        prices: [{ name: "timeCrystal", val: 1 }],
      });
      model.enabled = true;
      jest.spyOn(controller, "hasResources").mockReturnValue(true);

      controller.build(model, 1);

      const buildEvents = undoEvents.filter(
        ([, data]) => data.action === "buildCFU",
      );
      expect(buildEvents.length).toBe(1);
      expect(buildEvents[0][1]).toMatchObject({
        action: "buildCFU",
        metaId: "blastFurnace",
        val: 1,
      });
    });

    it("skips undo when nothing was built", () => {
      const undoEvents = captureUndoEvents(game);
      const model = cfuModel();
      model.enabled = false;

      controller.build(model, 1);

      expect(undoEvents.length).toBe(0);
    });
  });
});
