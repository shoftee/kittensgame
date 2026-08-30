// Unit tests for classes.ui.btn.StagingBldBtnController.
import { classes, com } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";
import { captureUndoEvents, undoHasExactLabel } from "../helpers/undo";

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
      expect(controller.getDescription(model)).toBe("Stores goods");
    });

    it("returns an empty string when no description exists", () => {
      const model = { metadata: {} };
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
      const undoEvents = captureUndoEvents(game);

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
        undoHasExactLabel(
          undoEvents,
          "$ui.undo.bld.upgrade$[Warehouse|Spaceport]",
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
      const undoEvents = captureUndoEvents(game);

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
        undoHasExactLabel(
          undoEvents,
          "$ui.undo.bld.downgrade$[Spaceport|Warehouse]",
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
      const undoEvents = captureUndoEvents(game);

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

  describe("inherited BuildingBtnModernController methods", () => {
    const rawMeta = (overrides = {}) => ({
      name: "warehouse",
      label: "Warehouse",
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

        expect(
          controller.getMetadata({ options: { building: "warehouse" } }),
        ).toBeNull();
      });
    });

    describe("getPrices", () => {
      it("delegates to game.bld.getPricesWithAccessor", () => {
        const prices = [{ name: "minerals", val: 50 }];
        const metaAccessor = { meta: rawMeta() };
        game.bld.getPricesWithAccessor = jest.fn(() => prices);

        const result = controller.getPrices({ metaAccessor });

        expect(result).toBe(prices);
        expect(game.bld.getPricesWithAccessor).toHaveBeenCalledWith(
          metaAccessor,
        );
      });
    });

    describe("getName", () => {
      it("renders the metro count with phantoms for a magneto", () => {
        const meta = rawMeta({
          name: "magneto",
          label: "Magneto",
          on: 3,
          val: 5,
          getPhantomMagnetos: () => 2,
        });

        const name = controller.getName({ metadata: meta });

        expect(name).toBe("Magneto (3+2/5)");
      });

      it("falls through to the inherited name when a magneto has no phantoms", () => {
        const inherited = jest.spyOn(
          com.nuclearunicorn.game.ui.BuildingStackableBtnController.prototype,
          "getName",
        );
        inherited.mockReturnValue("base-name");
        const meta = rawMeta({
          name: "magneto",
          label: "Magneto",
          on: 1,
          val: 1,
          getPhantomMagnetos: () => 0,
        });

        const name = controller.getName({ metadata: meta });

        expect(name).toBe("base-name");
        expect(inherited).toHaveBeenCalled();
      });

      it("appends the kitten progress for a hut near the kitten cap", () => {
        game.village.sim = { nextKittenProgress: 0.5, maxKittens: 5 };
        const meta = rawMeta({ name: "hut", label: "Hut", val: 1, on: 1 });

        const name = controller.getName({ metadata: meta });

        expect(name).toContain("Hut");
        expect(name).toContain("[50%]");
      });

      it("wraps the name in asterisks when almost limited", () => {
        const meta = rawMeta({ almostLimited: true });

        const name = controller.getName({ metadata: meta });

        expect(name).toMatch(/^\* .+ \*$/);
      });
    });

    describe("build", () => {
      it("records stats, telemetry, and an undo event for built quantity", () => {
        jest
          .spyOn(
            com.nuclearunicorn.game.ui.BuildingStackableBtnController.prototype,
            "build",
          )
          .mockReturnValue(3);
        game.telemetry = { logEvent: jest.fn() };
        const undo = { addEvent: jest.fn() };
        game.registerUndoChange.mockReturnValue(undo);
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
        expect(undo.addEvent).toHaveBeenCalledWith(
          game.bld.id,
          { action: "build", metaId: "warehouse", val: 3 },
          "$ui.undo.bld.build$[3|Warehouse]",
        );
      });

      it("skips stats and undo when nothing was built", () => {
        const baseBuild = jest.spyOn(
          com.nuclearunicorn.game.ui.BuildingStackableBtnController.prototype,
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
        jest
          .spyOn(
            com.nuclearunicorn.game.ui.BuildingBtnController.prototype,
            "sell",
          )
          .mockReturnValue(2);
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
          "$ui.undo.bld.sell$[2|Warehouse]",
        );
      });

      it("records no undo event when nothing was sold", () => {
        jest
          .spyOn(
            com.nuclearunicorn.game.ui.BuildingBtnController.prototype,
            "sell",
          )
          .mockReturnValue(0);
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
          .spyOn(
            com.nuclearunicorn.game.ui.BuildingBtnController.prototype,
            "decrementValue",
          )
          .mockImplementation(() => {});
        const metaAccessor = { set: jest.fn() };
        const model = { metadata: rawMeta(), metaAccessor };

        controller.decrementValue(model);

        expect(metaAccessor.set).toHaveBeenCalledWith("val", 3);
        expect(metaAccessor.set).toHaveBeenCalledWith("on", 3);
      });

      it("incrementValue mirrors val and on back onto the meta accessor", () => {
        jest
          .spyOn(
            com.nuclearunicorn.game.ui.BuildingStackableBtnController.prototype,
            "incrementValue",
          )
          .mockImplementation(() => {});
        const metaAccessor = { set: jest.fn() };
        const model = { metadata: rawMeta(), metaAccessor };

        controller.incrementValue(model);

        expect(metaAccessor.set).toHaveBeenCalledWith("val", 3);
        expect(metaAccessor.set).toHaveBeenCalledWith("on", 3);
      });
    });
  });
});
