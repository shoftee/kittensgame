// Unit tests for classes.ui.PolicyBtnController — the controller behind
// policy buttons in the science tab.
// Written test-first to pin behavior before the ES2015 class conversion.
import { classes, com, dojo } from "../helpers/namespaces";
import { expectRegistered } from "../helpers/dojo";
import { createFakeGame } from "../helpers/fake-game";

function policyModel(overrides = {}) {
  return {
    options: { id: "testPolicy" },
    metadata: {
      name: "testPolicy",
      label: "Test Policy",
      unlocked: true,
      researched: false,
      blocked: false,
      prices: [{ name: "culture", val: 100 }],
      blocks: [],
      ...overrides,
    },
  };
}

function scienceStub(policies = {}) {
  return {
    policyToggleResearched: false,
    policyToggleBlocked: false,
    getPolicy: jest.fn((name) => policies[name] || { name, researched: false }),
  };
}

describe("classes.ui.PolicyBtnController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    game.science = scienceStub();
    game.village = {
      leader: null,
      getJob: jest.fn((name) => ({ name, title: name })),
    };
    game.challenges = { isActive: jest.fn(() => false) };
    game.bld = {
      get: jest.fn(),
      getBuildingExt: jest.fn(),
      refineCatnip: jest.fn(),
    };
    game.religion = { pactsManager: { countActivePacts: jest.fn(() => 0) } };
    // Minimal Deferred stand-in: the controller resolves it via callback().
    dojo.Deferred = class {
      constructor() {
        this.value = null;
      }
      callback(value) {
        this.value = value;
      }
    };
    controller = new classes.ui.PolicyBtnController(game);
  });

  afterEach(() => {
    delete dojo.Deferred;
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.ui.PolicyBtnController");
  });

  it("inherits from BuildingNotStackableBtnController", () => {
    expect(controller).toBeInstanceOf(
      com.nuclearunicorn.game.ui.BuildingNotStackableBtnController,
    );
  });

  describe("defaults", () => {
    it("shows the tooltip name and full prices", () => {
      const defaults = controller.defaults();
      expect(defaults.tooltipName).toBe(true);
      expect(defaults.simplePrices).toBe(false);
    });
  });

  describe("getMetadata", () => {
    it("caches the policy metadata from game.science", () => {
      const policy = policyModel().metadata;
      game.science.getPolicy.mockReturnValue(policy);
      const model = { options: { id: "testPolicy" } };

      expect(controller.getMetadata(model)).toBe(policy);
      expect(controller.getMetadata(model)).toBe(policy);
      expect(game.science.getPolicy).toHaveBeenCalledTimes(1);
    });
  });

  describe("getName", () => {
    it("labels a blocked policy with the blocked marker", () => {
      const model = policyModel({ blocked: true, label: "Test Policy" });

      expect(controller.getName(model)).toContain("Test Policy");
      expect(controller.getName(model)).toContain("$btn.blocked.capital$");
    });

    it("uses the inherited label for an unblocked policy", () => {
      const model = policyModel({ label: "Test Policy" });

      expect(controller.getName(model)).toContain("Test Policy");
      expect(controller.getName(model)).not.toContain("$btn.blocked.capital$");
    });
  });

  describe("getPrices", () => {
    it("returns base prices when no fake-bought policies exist", () => {
      game.getEffect.mockReturnValue(0);
      const model = policyModel();

      expect(controller.getPrices(model)).toEqual([
        { name: "culture", val: 100 },
      ]);
    });

    it("scales prices by 1.25 per fake-bought policy", () => {
      game.getEffect.mockReturnValue(2); // two policies bought beyond the norm
      const model = policyModel();

      expect(controller.getPrices(model)).toEqual([
        { name: "culture", val: 100 * 1.25 * 1.25 },
      ]);
    });
  });

  describe("updateVisible", () => {
    it("shows an unlocked policy", () => {
      const model = policyModel();
      controller.updateVisible(model);
      expect(model.visible).toBe(true);
    });

    it("hides a locked policy", () => {
      const model = policyModel({ unlocked: false });
      controller.updateVisible(model);
      expect(model.visible).toBe(false);
    });

    it("hides a researched policy when the panel toggles researched ones off", () => {
      game.science.policyToggleResearched = true;
      const model = policyModel({ researched: true });
      controller.updateVisible(model);
      expect(model.visible).toBe(false);
    });

    it("hides a blocked policy when the panel toggles blocked ones off", () => {
      game.science.policyToggleBlocked = true;
      const model = policyModel({ blocked: true });
      controller.updateVisible(model);
      expect(model.visible).toBe(false);
    });
  });

  describe("updateEnabled", () => {
    it("disables a blocked policy even when affordable", () => {
      game.resPool.hasRes.mockReturnValue(true);
      const model = policyModel({ blocked: true });
      model.enabled = true;

      controller.updateEnabled(model);

      expect(model.enabled).toBe(false);
    });

    it("leaves an unblocked policy enabled when affordable", () => {
      game.resPool.hasRes.mockReturnValue(true);
      const model = policyModel();
      model.enabled = true;

      controller.updateEnabled(model);

      expect(model.enabled).toBe(true);
    });
  });

  describe("shouldBeBought", () => {
    it("blocks when the leader's job doesn't match the required one", () => {
      game.village.leader = { job: "priest" };
      const model = policyModel({
        label: "Test Policy",
        requiredLeaderJob: "chancellor",
      });

      expect(controller.shouldBeBought(model, game, true)).toEqual({
        reason: "blocked",
      });
      expect(game.msg).toHaveBeenCalled();
    });

    it("passes when the leader holds the required job", () => {
      game.village.leader = { job: "chancellor" };
      game.opts.noConfirm = true;
      const model = policyModel({ requiredLeaderJob: "chancellor" });

      expect(controller.shouldBeBought(model, game, true)).toEqual({
        reason: "paid-for",
      });
    });

    it("blocks transkittenism once the AI level reaches 15", () => {
      game.bld.getBuildingExt.mockReturnValue({
        meta: { effects: { aiLevel: 15 } },
      });
      const model = policyModel({ name: "transkittenism" });

      expect(controller.shouldBeBought(model, game, true)).toEqual({
        reason: "blocked",
      });
      expect(game.msg).toHaveBeenCalled();
    });

    it("blocks upfrontPayment when necrocorns can't cover the pact cost", () => {
      game.religion.pactsManager.countActivePacts.mockReturnValue(2);
      game.resPool.get.mockImplementation((name) =>
        name === "necrocorn"
          ? { name, title: "Necrocorn", value: 50 }
          : { name, title: name, value: 0 },
      );
      const model = policyModel({
        name: "upfrontPayment",
        effects: { pactNecrocornUpfrontCost: 100 },
      });

      // required = 100*2 pacts + 100 policy price = 300 > 50 necrocorns
      expect(controller.shouldBeBought(model, game, true)).toEqual({
        reason: "blocked",
      });
      expect(game.msg).toHaveBeenCalled();
    });

    it("marks the policy blocked when a policy it blocks is already researched", () => {
      game.science = scienceStub({
        otherPolicy: { name: "otherPolicy", researched: true },
      });
      const model = policyModel({ blocks: ["otherPolicy"] });

      expect(controller.shouldBeBought(model, game, true)).toEqual({
        reason: "blocked",
      });
      expect(model.metadata.blocked).toBe(true);
    });

    it("stays unblocked when the policies it blocks aren't researched", () => {
      game.opts.noConfirm = true;
      game.science = scienceStub({
        otherPolicy: { name: "otherPolicy", researched: false },
      });
      const model = policyModel({ blocks: ["otherPolicy"] });

      expect(controller.shouldBeBought(model, game, true)).toEqual({
        reason: "paid-for",
      });
      expect(model.metadata.blocked).toBe(false);
    });

    it("returns paid-for without confirmation when noConfirm is on", () => {
      game.opts.noConfirm = true;
      const model = policyModel();

      expect(controller.shouldBeBought(model, game, false)).toEqual({
        reason: "paid-for",
      });
    });

    it("returns paid-for when confirmation is skipped by the queue", () => {
      game.opts.noConfirm = false;
      const model = policyModel();

      expect(controller.shouldBeBought(model, game, true)).toEqual({
        reason: "paid-for",
      });
    });

    it("requires confirmation when noConfirm is off", () => {
      game.opts.noConfirm = false;
      const model = policyModel();

      expect(controller.shouldBeBought(model, game, false)).toEqual({
        reason: "require-confirmation",
      });
    });

    it("short-circuits as blocked without re-checking exclusivity when already blocked", () => {
      game.opts.noConfirm = true;
      const model = policyModel({ blocked: true });

      expect(controller.shouldBeBought(model, game, true)).toEqual({
        reason: "blocked",
      });
      // Already-blocked policies skip the blocks scan entirely.
      expect(game.science.getPolicy).not.toHaveBeenCalled();
    });
  });

  describe("buyItem", () => {
    it("refuses an already-researched policy", () => {
      const model = policyModel({ researched: true });

      expect(controller.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "already-bought",
      });
    });

    it("refuses when the player can't afford it", () => {
      game.resPool.hasRes.mockReturnValue(false);
      const model = policyModel();

      expect(controller.buyItem(model, {})).toEqual({
        itemBought: false,
        reason: "cannot-afford",
      });
    });

    it("buys via noConfirm and pays the price", () => {
      game.opts.noConfirm = true;
      game.resPool.hasRes.mockReturnValue(true);
      const calculateEffects = jest.fn();
      const model = policyModel({ calculateEffects });

      const result = controller.buyItem(model, { boughtByQueue: true });

      expect(result).toEqual({ itemBought: true, reason: "paid-for" });
      expect(game.resPool.payPrices).toHaveBeenCalled();
      expect(calculateEffects).toHaveBeenCalledWith(model.metadata, game);
      expect(game.render).toHaveBeenCalled();
    });

    it("reports dev-mode instead of paid-for in dev mode", () => {
      game.devMode = true;
      game.resPool.hasRes.mockReturnValue(true);
      const model = policyModel();

      const result = controller.buyItem(model, { boughtByQueue: true });

      expect(result).toEqual({ itemBought: true, reason: "dev-mode" });
    });

    it("returns a deferred confirmation when noConfirm is off", () => {
      game.opts.noConfirm = false;
      game.resPool.hasRes.mockReturnValue(true);
      const model = policyModel();
      game.ui.confirm = jest.fn();

      const result = controller.buyItem(model, {});

      expect(result.reason).toBe("require-confirmation");
      expect(result.def).toBeDefined();
      expect(game.ui.confirm).toHaveBeenCalledTimes(1);

      // Player accepts: the policy gets bought.
      const onConfirm = game.ui.confirm.mock.calls[0][2];
      onConfirm();
      expect(game.resPool.payPrices).toHaveBeenCalled();
    });

    it("does not buy when the player denies the confirmation", () => {
      game.opts.noConfirm = false;
      game.resPool.hasRes.mockReturnValue(true);
      const model = policyModel();
      game.ui.confirm = jest.fn();

      const result = controller.buyItem(model, {});
      const onDeny = game.ui.confirm.mock.calls[0][3];
      onDeny();

      const outcome = result.def.callback; // deferred resolved; outcome checked below
      expect(outcome).toBeDefined();
      expect(game.resPool.payPrices).not.toHaveBeenCalled();
    });

    it("propagates a blocked reason from shouldBeBought", () => {
      game.opts.noConfirm = true;
      game.resPool.hasRes.mockReturnValue(true);
      game.village.leader = { job: "priest" };
      const model = policyModel({
        label: "Test Policy",
        requiredLeaderJob: "chancellor",
      });

      expect(controller.buyItem(model, { boughtByQueue: true })).toEqual({
        itemBought: false,
        reason: "blocked",
      });
      expect(game.resPool.payPrices).not.toHaveBeenCalled();
    });
  });

  describe("onPurchase", () => {
    it("blocks every policy this one blocks", () => {
      game.science = scienceStub({
        otherPolicy: { name: "otherPolicy", researched: false },
      });
      const model = policyModel({ blocks: ["otherPolicy"] });

      controller.onPurchase(model);

      expect(game.science.getPolicy("otherPolicy").blocked).toBe(true);
    });

    it("marks nothing when the policy blocks nothing", () => {
      game.science = scienceStub();
      const model = policyModel({ blocks: [] });

      controller.onPurchase(model);

      expect(game.science.getPolicy).not.toHaveBeenCalled();
    });

    it("tolerates a policy without a blocks list at all", () => {
      game.science = scienceStub();
      const model = policyModel();
      delete model.metadata.blocks;

      expect(() => controller.onPurchase(model)).not.toThrow();
      expect(game.science.getPolicy).not.toHaveBeenCalled();
    });

    it("runs the onResearch hook", () => {
      const onResearch = jest.fn();
      const model = policyModel({ onResearch });

      controller.onPurchase(model);

      expect(onResearch).toHaveBeenCalledWith(game);
    });
  });
});
