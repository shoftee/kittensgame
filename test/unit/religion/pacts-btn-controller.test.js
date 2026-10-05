// Unit tests for com.nuclearunicorn.game.ui.PactsBtnController — the
// controller behind pact buttons in the religion tab.
// Written test-first to pin behavior before the ES2015 class conversion.
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { PactsBtnController } from "@/src/components/religion/PactsBtnController";
import { BuildingStackableBtnController } from "@/src/components/BuildingStackableBtnController";
import { captureUndoEvents } from "@/test/helpers/undo";

function pactModel(overrides = {}) {
  return {
    options: { id: "pactOfCleansing" },
    metadata: {
      name: "pactOfCleansing",
      label: "Pact of Cleansing",
      val: 0,
      on: 0,
      enabled: true,
      prices: [{ name: "ivory", val: 100 }],
      effects: { pactsAvailable: -1 },
      ...overrides,
    },
  };
}

describe("com.nuclearunicorn.game.ui.PactsBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    game.religion.getPact = jest.fn();
    game.religion.id = 2;
    game.religion.pactsManager = {
      necrocornDeficit: 0,
      countActivePacts: jest.fn(() => 0),
    };
    game.religion.getZU = jest.fn(() => ({ jammed: false }));
    game.updateCaches = jest.fn();
    game.getEffect.mockReturnValue(5); // pactsAvailable etc.
    controller = new PactsBtnController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.PactsBtnController");
  });

  it("inherits from BuildingStackableBtnController", () => {
    expect(controller).toBeInstanceOf(BuildingStackableBtnController);
  });

  describe("defaults", () => {
    it("shows the tooltip name", () => {
      expect(controller.defaults().tooltipName).toBe(true);
    });
  });

  describe("getMetadata", () => {
    it("caches the pact metadata on the model", () => {
      const meta = pactModel().metadata;
      game.religion.getPact.mockReturnValue(meta);
      const model = { options: { id: "pactOfCleansing" } };

      expect(controller.getMetadata(model)).toBe(meta);
      expect(controller.getMetadata(model)).toBe(meta);
      expect(game.religion.getPact).toHaveBeenCalledTimes(1);
    });
  });

  describe("updateEnabled", () => {
    it("disables a pact that would drop available pacts below zero", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactsAvailable" ? 0 : 0,
      );
      const model = pactModel({ effects: { pactsAvailable: -1 } });

      controller.updateEnabled(model);

      expect(model.enabled).toBe(false);
    });

    it("leaves a pact enabled when there is headroom", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactsAvailable" ? 3 : 0,
      );
      const model = pactModel({ effects: { pactsAvailable: -1 } });

      controller.updateEnabled(model);

      expect(model.enabled).toBe(true);
    });

    it("leaves pacts with a non-negative pactsAvailable effect enabled", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactsAvailable" ? 0 : 0,
      );
      const model = pactModel({ effects: { pactsAvailable: 0 } });

      controller.updateEnabled(model);

      expect(model.enabled).toBe(true);
    });
  });

  describe("getPrices", () => {
    it("appends the necrocorn upfront cost for non-special pacts", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactNecrocornUpfrontCost" ? 25 : 0,
      );
      game.getLimitedDR.mockReturnValue(0);
      const model = pactModel({ special: false });

      const prices = controller.getPrices(model);

      expect(prices).toEqual([
        { name: "ivory", val: 100 },
        { name: "necrocorn", val: 25 },
      ]);
    });

    it("adds no necrocorn cost for special pacts", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactNecrocornUpfrontCost" ? 25 : 0,
      );
      game.getLimitedDR.mockReturnValue(0);
      const model = pactModel({ special: true });

      const prices = controller.getPrices(model);

      expect(prices).toEqual([{ name: "ivory", val: 100 }]);
    });

    it("adds no necrocorn cost when the upfront cost is zero", () => {
      game.getEffect.mockReturnValue(0);
      game.getLimitedDR.mockReturnValue(0);
      const model = pactModel({ special: false });

      const prices = controller.getPrices(model);

      expect(prices).toEqual([{ name: "ivory", val: 100 }]);
    });
  });

  describe("shouldBeBought", () => {
    it("allows the pact when headroom remains", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactsAvailable" ? 2 : 0,
      );
      const model = pactModel({ effects: { pactsAvailable: -1 } });

      expect(controller.shouldBeBought(model, game)).toBe(true);
    });

    it("rejects the pact when it would exceed the pact capacity", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactsAvailable" ? 0 : 0,
      );
      const model = pactModel({ effects: { pactsAvailable: -1 } });

      expect(controller.shouldBeBought(model, game)).toBe(false);
    });
  });

  describe("buyItem", () => {
    it("updates caches and re-evaluates enabled state before buying", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactsAvailable" ? 3 : 0,
      );
      game.resPool.hasRes.mockReturnValue(true);
      const model = pactModel();
      jest.spyOn(controller, "_buyItem_step2").mockReturnValue({});

      controller.buyItem(model, {});

      expect(game.updateCaches).toHaveBeenCalled();
      expect(controller._buyItem_step2).toHaveBeenCalled();
    });

    it("refuses when the player can't afford it", () => {
      game.getEffect.mockReturnValue(5);
      game.resPool.hasRes.mockReturnValue(false);
      const model = pactModel();

      expect(controller.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "cannot-afford",
      });
    });

    it("reports already-bought when pact capacity is exhausted", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactsAvailable" ? 0 : 0,
      );
      game.resPool.hasRes.mockReturnValue(true);
      const model = pactModel({ effects: { pactsAvailable: -1 } });

      expect(controller.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "already-bought",
      });
    });
  });

  describe("build", () => {
    function buildSetup(metaOverrides = {}) {
      const model = pactModel({
        priceRatio: 1,
        prices: [{ name: "ivory", val: 10 }],
        ...metaOverrides,
      });
      model.enabled = true;
      jest.spyOn(controller, "hasResources").mockReturnValue(true);
      return model;
    }

    it("accumulates necrocorn deficit for normal pacts", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactNecrocornUpfrontCost"
          ? 0
          : name === "pactsAvailable"
            ? 5
            : 0,
      );
      const model = buildSetup();

      controller.build(model, 2);

      expect(game.religion.pactsManager.necrocornDeficit).toBe(1); // 0.5 * 2
    });

    it("skips deficit accumulation when an upfront cost exists", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactNecrocornUpfrontCost" ? 30 : 5,
      );
      const model = buildSetup();

      controller.build(model, 2);

      expect(game.religion.pactsManager.necrocornDeficit).toBe(0);
    });

    it("skips deficit accumulation for pacts marked notAddDeficit", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactNecrocornUpfrontCost" ? 0 : 5,
      );
      const model = buildSetup({ notAddDeficit: true });

      controller.build(model, 2);

      expect(game.religion.pactsManager.necrocornDeficit).toBe(0);
    });

    it("announces multi-pact builds", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactNecrocornUpfrontCost"
          ? 0
          : name === "pactsAvailable"
            ? 5
            : 0,
      );
      const model = buildSetup();

      controller.build(model, 2);

      expect(game.msg).toHaveBeenCalledWith(
        expect.stringContaining("x2"),
        "notice",
      );
    });

    it("respects the pactsAvailable capacity when building", () => {
      game.getEffect.mockImplementation((name) =>
        name === "pactsAvailable" ? 1 : 0,
      );
      const model = buildSetup();

      const built = controller.build(model, 5);

      expect(built).toBe(1);
    });

    it("breaks iron will when the pact declares breakIronWill", () => {
      game.ironWill = true;
      game.getEffect.mockReturnValue(5);
      const model = buildSetup({ breakIronWill: true });

      controller.build(model, 1);

      expect(game.ironWill).toBe(false);
    });

    it("unjam the black pyramid unless the pact is payDebt", () => {
      game.getEffect.mockReturnValue(5);
      const blackPyramid = { jammed: true };
      game.religion.getZU.mockReturnValue(blackPyramid);
      const model = buildSetup();

      controller.build(model, 1);

      expect(blackPyramid.jammed).toBe(false);
    });

    it("leaves the black pyramid jammed for payDebt", () => {
      game.getEffect.mockReturnValue(5);
      const blackPyramid = { jammed: true };
      game.religion.getZU.mockReturnValue(blackPyramid);
      const model = buildSetup({ name: "payDebt", label: "Pay Debt" });

      controller.build(model, 1);

      expect(blackPyramid.jammed).toBe(true);
    });

    it("runs unlocks, scheme, and upgrades declared by the pact", () => {
      game.getEffect.mockReturnValue(5);
      const updateEffects = jest.fn();
      const unlockScheme = { name: "testScheme", threshold: 1 };
      const model = buildSetup({
        unlocks: { policies: ["feedingFrenzy"] },
        unlockScheme,
        upgrades: { buildings: ["zigguratCenter"] },
        updateEffects,
      });

      controller.build(model, 1);

      expect(game.unlock).toHaveBeenCalledWith({ policies: ["feedingFrenzy"] });
      expect(updateEffects).toHaveBeenCalledWith(model.metadata, game);
      expect(game.upgrade).toHaveBeenCalledWith({
        buildings: ["zigguratCenter"],
      });
      expect(game.ui.unlockScheme).toHaveBeenCalledWith("testScheme");
    });

    it("does not run updateEffects when there are no upgrades", () => {
      game.getEffect.mockReturnValue(5);
      const updateEffects = jest.fn();
      const model = buildSetup({ updateEffects });

      controller.build(model, 1);

      expect(updateEffects).not.toHaveBeenCalled();
    });

    it("builds nothing when the outer gate is closed (disabled, no devMode)", () => {
      game.getEffect.mockReturnValue(5);
      const model = buildSetup();
      model.enabled = false;
      jest.spyOn(controller, "hasResources").mockReturnValue(false);

      const built = controller.build(model, 2);

      expect(built).toBe(0);
      expect(game.religion.pactsManager.necrocornDeficit).toBe(0);
    });

    it("skips the capacity clamp for pacts that don't consume capacity", () => {
      game.getEffect.mockReturnValue(5);
      const model = buildSetup({ effects: { pactsAvailable: 0 } });

      const built = controller.build(model, 3);

      expect(built).toBe(3);
    });

    it("skips updateEffects when upgrades exist but no updateEffects declared", () => {
      game.getEffect.mockReturnValue(5);
      const model = buildSetup({ upgrades: { buildings: ["zigguratCenter"] } });

      controller.build(model, 1);

      expect(game.upgrade).toHaveBeenCalledWith({
        buildings: ["zigguratCenter"],
      });
    });

    it("registers a buyPact undo event for normal pacts", () => {
      game.getEffect.mockReturnValue(5);
      const undoEvents = captureUndoEvents(game);
      const model = buildSetup();

      controller.build(model, 1);

      const pactEvents = undoEvents.filter(
        ([, data]) => data.action === "buyPact",
      );
      expect(pactEvents.length).toBe(1);
      expect(pactEvents[0][1]).toMatchObject({
        action: "buyPact",
        metaId: "pactOfCleansing",
        val: 1,
      });
    });

    it("registers no undo event for payDebt", () => {
      game.getEffect.mockReturnValue(5);
      const undoEvents = captureUndoEvents(game);
      const model = buildSetup({ name: "payDebt", label: "Pay Debt" });

      controller.build(model, 1);

      expect(undoEvents.length).toBe(0);
    });

    it("clamps the build to limitBuild when declared", () => {
      game.getEffect.mockReturnValue(5);
      const model = buildSetup({ limitBuild: 1 });

      const built = controller.build(model, 5);

      expect(built).toBe(1);
    });

    it("builds nothing in dev mode when the while-loop resources are gone", () => {
      // devMode only opens the outer gate; the build loop still requires
      // hasResources to be true on every iteration.
      game.devMode = true;
      game.getEffect.mockReturnValue(5);
      const model = buildSetup();
      model.enabled = false;
      jest.spyOn(controller, "hasResources").mockReturnValue(false);

      const built = controller.build(model, 2);

      expect(built).toBe(0);
    });

    it("runs updatePreDeficitEffects when declared", () => {
      game.getEffect.mockReturnValue(5);
      const updatePreDeficitEffects = jest.fn();
      const model = buildSetup({ updatePreDeficitEffects });

      controller.build(model, 1);

      expect(updatePreDeficitEffects).toHaveBeenCalledWith(game);
    });

    it("skips the feedingFrenzy upgrade for special pacts", () => {
      game.getEffect.mockReturnValue(5);
      const model = buildSetup({ special: true });

      controller.build(model, 1);

      expect(game.upgrade).not.toHaveBeenCalledWith({
        policies: ["feedingFrenzy"],
        pacts: ["payDebt"],
      });
    });

    it("runs the feedingFrenzy/payDebt upgrade for normal pacts", () => {
      game.getEffect.mockReturnValue(5);
      const model = buildSetup({ special: false });

      controller.build(model, 1);

      expect(game.upgrade).toHaveBeenCalledWith({
        policies: ["feedingFrenzy"],
        pacts: ["payDebt"],
      });
    });
  });
});
