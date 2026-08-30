// Unit tests for classes.ui.btn.StagingBldBtnController.
import { classes } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

describe("classes.ui.btn.StagingBldBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame({
      time: { queue: { onDeltagrade: jest.fn() } },
    });
    controller = new classes.ui.btn.StagingBldBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.btn.StagingBldBtnController");
  });

  it("inherits from BuildingBtnModernController", () => {
    expect(controller).toBeInstanceOf(
      classes.ui.btn.BuildingBtnModernController,
    );
  });

  describe("getStageLinks", () => {
    function linksFor(stages, stage) {
      const model = { metadata: { stages, stage } };
      return controller.getStageLinks(model);
    }

    it("shows only an upgrade link before any tier is bought", () => {
      const links = linksFor(
        [{ label: "Warehouse" }, { label: "Spaceport", stageUnlocked: true }],
        0,
      );
      expect(links.map((l) => l.title)).toEqual(["^"]);
      expect(links.every((l) => l.enabled)).toBe(true);
    });

    it("shows no links when the next tier is not yet unlocked", () => {
      const links = linksFor(
        [{ label: "Warehouse" }, { label: "Spaceport" }],
        0,
      );
      expect(links).toEqual([]);
    });

    it("shows a downgrade link for a bought tier and an upgrade link for an unlocked later tier", () => {
      const links = linksFor(
        [
          { label: "A" },
          { label: "B", stageUnlocked: true },
          { label: "C", stageUnlocked: true },
        ],
        1,
      );
      expect(links.map((l) => l.title)).toEqual(["v", "^"]);
    });

    it("shows only downgrade links once the building is at its final stage", () => {
      const links = linksFor(
        [{ label: "Warehouse" }, { label: "Spaceport", stageUnlocked: true }],
        1,
      );
      expect(links.map((l) => l.title)).toEqual(["v"]);
    });

    it("emits one downgrade link per bought tier", () => {
      const links = linksFor(
        [
          { label: "A" },
          { label: "B", stageUnlocked: true },
          { label: "C", stageUnlocked: true },
        ],
        2,
      );
      expect(links.map((l) => l.title)).toEqual(["v", "v"]);
    });

    it("hides downgrade links when hideDowngrade is set", () => {
      game.opts.hideDowngrade = true;
      const links = linksFor(
        [{ label: "Warehouse" }, { label: "Spaceport", stageUnlocked: true }],
        1,
      );
      expect(links.map((l) => l.title)).toEqual([]);
    });

    it("treats a missing stage as the base tier", () => {
      const model = {
        metadata: {
          stages: [
            { label: "Warehouse" },
            { label: "Spaceport", stageUnlocked: true },
          ],
        },
      };
      const links = controller.getStageLinks(model);
      expect(links.map((l) => l.title)).toEqual(["^"]);
    });
  });

  describe("getEffects", () => {
    it("returns the current stage effects when present", () => {
      const model = {
        metadata: {
          stages: [
            { label: "Base", effects: { catnipMax: 0 } },
            { label: "Next", effects: { energyProduction: 2 } },
          ],
          stage: 1,
        },
      };
      expect(controller.getEffects(model)).toEqual({ energyProduction: 2 });
    });

    it("falls back to the building effects when the current stage has none", () => {
      const model = {
        metadata: {
          stages: [{ label: "Base" }],
          stage: 0,
          effects: { catnipMax: 50 },
        },
      };
      expect(controller.getEffects(model)).toEqual({ catnipMax: 50 });
    });
  });

  describe("getDescription", () => {
    it("returns the current stage description when the building is staged", () => {
      const model = {
        metadata: { stages: [{}, { description: "A launch pad" }] },
        metaAccessor: {
          meta: {
            stages: [
              { label: "Warehouse" },
              { label: "Spaceport", description: "A launch pad" },
            ],
            stage: 1,
          },
        },
      };
      expect(controller.getDescription(model)).toBe("A launch pad");
    });

    it("returns an empty string when the current stage has no description", () => {
      const model = {
        metadata: { stages: [{}, {}] },
        metaAccessor: {
          meta: {
            stages: [{ label: "Warehouse" }, { label: "Spaceport" }],
            stage: 0,
          },
        },
      };
      expect(controller.getDescription(model)).toBe("");
    });

    it("returns the building description for an unstaged building", () => {
      const model = { metadata: { description: "Stores goods" } };
      jest.spyOn(controller, "getIsNextStageUnlocked").mockReturnValue(false);
      expect(controller.getDescription(model)).toBe("Stores goods");
    });

    it("returns an empty string when no description exists", () => {
      const model = { metadata: {} };
      jest.spyOn(controller, "getIsNextStageUnlocked").mockReturnValue(false);
      expect(controller.getDescription(model)).toBe("");
    });
  });

  describe("fetchModel", () => {
    // The real fetchModel chain reads build metadata via
    // BuildingBtnModernController.getMetadata (game.bld.getBuildingExt +
    // getMeta) then the base fetchModel, so stub those to stand in for a
    // staged warehouse and reach the StagingBldBtnController additions.
    // `automationFlag` sets the stage-hack flag read by this controller
    // (metaAccessor.meta.isAutomationEnabled).
    function fetchWithMeta({ automationFlag, bld }) {
      // The base chain reads metaAccessor.meta.stages[.stage].description, so
      // the accessor meta needs a current stage with a description.
      const meta = {
        stages: [
          { label: "Warehouse", description: "Stores goods" },
          {
            label: "Spaceport",
            description: "A launch pad",
            stageUnlocked: true,
          },
        ],
        stage: 0,
      };
      if (automationFlag !== undefined) {
        meta.isAutomationEnabled = automationFlag;
      }
      const accessor = { meta, getMeta: () => meta };
      game.bld.getBuildingExt = jest.fn(() => accessor);
      game.bld.get = jest.fn(() => bld);
      game.bld.getPricesWithAccessor = jest.fn(() => [
        { name: "minerals", val: 100 },
      ]);
      jest.spyOn(controller, "getStageLinks").mockReturnValue([{ title: "^" }]);
      return controller.fetchModel({ building: "warehouse" });
    }

    it("populates model.stageLinks from getStageLinks", () => {
      const model = fetchWithMeta({
        bld: { unlocked: true, unlockable: false, on: 0, val: 0 },
      });
      expect(model.stageLinks).toEqual([{ title: "^" }]);
      expect(controller.getStageLinks).toHaveBeenCalledWith(model);
    });

    it("builds no toggleAutomationLink when the flag is not boolean", () => {
      const model = fetchWithMeta({
        bld: { unlocked: true, unlockable: false, on: 0, val: 0 },
      });
      expect(model.toggleAutomationLink).toBeUndefined();
    });

    it("builds an automation link labelled A with auto-on when enabled and units exist", () => {
      const model = fetchWithMeta({
        automationFlag: true,
        bld: { unlocked: true, unlockable: false, on: 2, val: 2 },
      });
      const link = model.toggleAutomationLink;
      expect(link).toBeDefined();
      expect(link.title).toBe("A");
      expect(link.cssClass).toBe("auto-on");
      expect(link.enabled).toBe(true);
    });

    it("builds an automation link labelled * with auto-off when disabled", () => {
      const model = fetchWithMeta({
        automationFlag: false,
        bld: { unlocked: true, unlockable: false, on: 2, val: 2 },
      });
      const link = model.toggleAutomationLink;
      expect(link).toBeDefined();
      expect(link.title).toBe("*");
      expect(link.cssClass).toBe("auto-off");
      expect(link.enabled).toBe(true);
    });

    it("builds a disabled automation link when no units are built", () => {
      const model = fetchWithMeta({
        automationFlag: true,
        bld: { unlocked: true, unlockable: false, on: 0, val: 0 },
      });
      const link = model.toggleAutomationLink;
      expect(link).toBeDefined();
      expect(link.enabled).toBe(false);
    });

    it("builds a toggle handler that flips automation on click", () => {
      const handlerSpy = jest
        .spyOn(controller, "handleToggleAutomationLinkClick")
        .mockImplementation(() => {});
      const model = fetchWithMeta({
        automationFlag: false,
        bld: { unlocked: true, unlockable: false, on: 1, val: 1 },
      });
      model.toggleAutomationLink.handler({});
      expect(handlerSpy).toHaveBeenCalledWith(model);
    });
  });

  describe("getTotalEffects", () => {
    it("returns the cached total effects from the raw metadata", () => {
      const raw = { totalEffectsCached: { energyConsumption: -5 } };
      jest.spyOn(controller, "getMetadataRaw").mockReturnValue(raw);
      expect(controller.getTotalEffects({})).toEqual({
        energyConsumption: -5,
      });
    });
  });

  describe("getMetadataRaw", () => {
    it("returns the building metadata from game.bld.get", () => {
      const raw = { name: "warehouse", stage: 0 };
      game.bld.get.mockReturnValue(raw);
      expect(
        controller.getMetadataRaw({ metadata: { name: "warehouse" } }),
      ).toBe(raw);
      expect(game.bld.get).toHaveBeenCalledWith("warehouse");
    });
  });

  describe("handleToggleAutomationLinkClick", () => {
    it("flips isAutomationEnabled on metadata and the meta accessor", () => {
      const meta = { name: "warehouse", isAutomationEnabled: false };
      const metaAccessor = { meta: { isAutomationEnabled: false } };
      const model = { metadata: meta, metaAccessor };
      controller.handleToggleAutomationLinkClick(model);
      expect(meta.isAutomationEnabled).toBe(true);
      expect(metaAccessor.meta.isAutomationEnabled).toBe(true);
      expect(game.upgrade).toHaveBeenCalled();
    });
  });

  describe("upgrade / downgrade", () => {
    const model = { metaAccessor: { meta: { val: 0 } } };

    it("upgrade advances the stage directly when noConfirm is set", () => {
      jest.spyOn(controller, "deltagrade").mockImplementation(() => {});
      controller.upgrade(model);
      expect(controller.deltagrade).toHaveBeenCalledWith(model, +1);
    });

    it("downgrade returns the stage directly when noConfirm is set", () => {
      jest.spyOn(controller, "deltagrade").mockImplementation(() => {});
      controller.downgrade(model);
      expect(controller.deltagrade).toHaveBeenCalledWith(model, -1);
    });

    it("upgrade asks for confirmation when noConfirm is not set", () => {
      game.opts.noConfirm = false;
      model.metaAccessor.meta.val = 1;
      jest.spyOn(controller, "deltagrade").mockImplementation(() => {});
      controller.upgrade(model);
      expect(game.ui.confirm).toHaveBeenCalled();
      expect(controller.deltagrade).not.toHaveBeenCalled();
    });

    it("upgrade calls deltagrade once the confirmation is accepted", () => {
      game.opts.noConfirm = false;
      model.metaAccessor.meta.val = 1;
      jest.spyOn(controller, "deltagrade").mockImplementation(() => {});
      controller.upgrade(model);
      // resolve the confirmation with the confirm callback
      const callback = game.ui.confirm.mock.calls[0][2];
      callback();
      expect(controller.deltagrade).toHaveBeenCalledWith(model, +1);
    });

    it("downgrade calls deltagrade once the confirmation is accepted", () => {
      game.opts.noConfirm = false;
      model.metaAccessor.meta.val = 1;
      jest.spyOn(controller, "deltagrade").mockImplementation(() => {});
      controller.downgrade(model);
      const callback = game.ui.confirm.mock.calls[0][2];
      callback();
      expect(controller.deltagrade).toHaveBeenCalledWith(model, -1);
    });
  });

  describe("deltagrade", () => {
    // Capture the undo events deltagrade registers. The fake game's
    // registerUndoChange returns a fresh { addEvent: jest.fn() } each call, so
    // replace it with one that records every addEvent invocation.
    function captureUndoEvents() {
      const undoEvents = [];
      game.registerUndoChange.mockImplementation(() => ({
        addEvent: jest.fn((...args) => undoEvents.push(args)),
      }));
      return undoEvents;
    }

    it("upgrades the stage and resets the building count", () => {
      const raw = {
        name: "warehouse",
        stage: 0,
        val: 3,
        on: 3,
        stages: [{ label: "Warehouse" }, { label: "Spaceport" }],
      };
      jest.spyOn(controller, "getMetadataRaw").mockReturnValue(raw);
      jest.spyOn(controller, "sellInternal").mockImplementation(() => {});
      const model = {
        options: { building: "warehouse" },
        metadata: { name: "warehouse" },
      };
      const undoEvents = captureUndoEvents();

      controller.deltagrade(model, +1);

      expect(raw.stage).toBe(1);
      expect(raw.val).toBe(0);
      expect(raw.on).toBe(0);
      expect(controller.sellInternal).toHaveBeenCalledWith(model, 0, false);
      expect(game.time.queue.onDeltagrade).toHaveBeenCalledWith("warehouse");
      expect(game.upgrade).toHaveBeenCalled();
      expect(game.render).toHaveBeenCalled();
      // The undo registration uses the upgrade label with both stage names
      // interpolated ($I("ui.undo.bld.upgrade", [Warehouse, Spaceport]);
      // here rendered by the shared mock as "$ui.undo.bld.upgrade$[...]").
      expect(
        undoEvents.some(
          ([, , label]) =>
            label === "$ui.undo.bld.upgrade$[Warehouse|Spaceport]",
        ),
      ).toBe(true);
      expect(
        undoEvents.some(([, , label]) => label.includes("bld.downgrade")),
      ).toBe(false);
    });

    it("downgrades the stage and resets the building count", () => {
      const raw = {
        name: "warehouse",
        stage: 1,
        val: 3,
        on: 3,
        stages: [{ label: "Warehouse" }, { label: "Spaceport" }],
      };
      jest.spyOn(controller, "getMetadataRaw").mockReturnValue(raw);
      jest.spyOn(controller, "sellInternal").mockImplementation(() => {});
      const model = {
        options: { building: "warehouse" },
        metadata: { name: "warehouse" },
      };
      const undoEvents = captureUndoEvents();

      controller.deltagrade(model, -1);

      expect(raw.stage).toBe(0);
      expect(raw.val).toBe(0);
      expect(raw.on).toBe(0);
      expect(controller.sellInternal).toHaveBeenCalledWith(model, 0, false);
      expect(game.time.queue.onDeltagrade).toHaveBeenCalledWith("warehouse");
      expect(game.upgrade).toHaveBeenCalled();
      expect(game.render).toHaveBeenCalled();
      // The undo registration uses the downgrade label with both stage names
      // interpolated ($I("ui.undo.bld.downgrade", [Spaceport, Warehouse]);
      // here rendered by the shared mock as "$ui.undo.bld.downgrade$[...]").
      expect(
        undoEvents.some(
          ([, , label]) =>
            label === "$ui.undo.bld.downgrade$[Spaceport|Warehouse]",
        ),
      ).toBe(true);
      expect(
        undoEvents.some(([, , label]) => label.includes("bld.upgrade")),
      ).toBe(false);
    });

    it("does not sell anything when no units are built", () => {
      const raw = {
        name: "warehouse",
        stage: 0,
        val: 0,
        on: 0,
        stages: [{ label: "Warehouse" }, { label: "Spaceport" }],
      };
      jest.spyOn(controller, "getMetadataRaw").mockReturnValue(raw);
      jest.spyOn(controller, "sellInternal").mockImplementation(() => {});
      const model = {
        options: { building: "warehouse" },
        metadata: { name: "warehouse" },
      };
      const undoEvents = captureUndoEvents();

      controller.deltagrade(model, +1);

      expect(controller.sellInternal).not.toHaveBeenCalled();
      // only the deltagrade undo event is registered, never a sell one
      expect(undoEvents.every((events) => events[1].action !== "sell")).toBe(
        true,
      );
    });

    it("recalculates effects when the building defines calculateEffects", () => {
      const calculateEffects = jest.fn();
      const raw = {
        name: "warehouse",
        stage: 0,
        val: 0,
        on: 0,
        calculateEffects,
        stages: [{ label: "Warehouse" }, { label: "Spaceport" }],
      };
      jest.spyOn(controller, "getMetadataRaw").mockReturnValue(raw);
      jest.spyOn(controller, "sellInternal").mockImplementation(() => {});
      const model = {
        options: { building: "warehouse" },
        metadata: { name: "warehouse" },
      };

      controller.deltagrade(model, +1);

      expect(calculateEffects).toHaveBeenCalledWith(raw, game);
    });
  });
});
