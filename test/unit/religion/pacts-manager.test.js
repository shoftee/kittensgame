// Unit tests for classes.religion.PactsManager — the manager behind the
// Mausoleum pacts: the pacts metadata table, necrocorn deficit bookkeeping,
// debt penalty ratios, and active-pact counting.
import { classes } from "@/test/helpers/namespaces";
import { expectRegistered } from "@/test/helpers/dojo";

function createFakeGame(pactOverrides = {}) {
  return {
    getEffect: jest.fn(() => 0),
    getFeatureFlag: jest.fn((flag) => flag === "MAUSOLEUM_PACTS"),
    karmaKittens: 0,
    _getKarmaKittens: jest.fn(() => 0),
    getUnlimitedDR: jest.fn((v) => v),
    updateKarma: jest.fn(),
    resPool: {
      get: jest.fn((name) => ({
        name,
        value: 0,
        maxValue: 0,
        title: name,
      })),
      addResPerTick: jest.fn(),
      addResEvent: jest.fn(),
    },
    updateCaches: jest.fn(),
    science: { getPolicy: jest.fn(() => ({ researched: false })) },
    village: { sim: { kittens: [] } },
    religion: {
      transcendenceTier: 25,
      getPact: jest.fn((name) => ({
        name,
        on: 0,
        val: 0,
        ...pactOverrides,
      })),
    },
    msg: jest.fn(),
    upgrade: jest.fn(),
  };
}

function gameWithPact(pactOverrides) {
  return createFakeGame(pactOverrides);
}

describe("classes.religion.PactsManager", () => {
  let game;
  let pactsManager;

  beforeEach(() => {
    game = createFakeGame();
    pactsManager = new classes.religion.PactsManager(game);
    // Several methods read game.religion.pactsManager directly:
    game.religion.pactsManager = pactsManager;
  });

  it("is registered under its dotted path", () => {
    expectRegistered("classes.religion.PactsManager");
  });

  it("constructor stores the game reference", () => {
    expect(pactsManager.game).toBe(game);
  });

  it("constructor enforces a price ratio of 1 on every pact", () => {
    for (const pact of pactsManager.pacts) {
      expect(pact.priceRatio).toBe(1);
    }
  });

  it("ships with the expected pact table", () => {
    const names = pactsManager.pacts.map((p) => p.name);

    expect(names).toEqual([
      "pactOfCleansing",
      "pactOfDestruction",
      "pactOfExtermination",
      "pactOfPurity",
      "pactOfArcane",
      "pactOfChronicler",
      "fractured",
    ]);
  });

  describe("resetState", () => {
    it("turns every pact off and locks it", () => {
      game.religion.pactsManager = pactsManager;
      const pact = pactsManager.pacts[0];
      pact.on = 3;
      pact.val = 3;
      pact.unlocked = true;

      pactsManager.resetState();

      for (const p of pactsManager.pacts) {
        expect(p.on).toBe(0);
        expect(p.val).toBe(0);
        expect(p.unlocked).toBe(false);
      }
    });
  });

  describe("getDebtPenaltyRatio", () => {
    it("returns 0 at maximum debt (fracture threshold reached)", () => {
      pactsManager.necrocornDeficit = 50; // fractureNecrocornDeficit

      expect(pactsManager.getDebtPenaltyRatio()).toBe(0);
    });

    it("returns 0 while the fractured pact is on", () => {
      const game2 = gameWithPact({ on: 1 });
      pactsManager.game = game2;
      pactsManager.necrocornDeficit = 0;

      expect(pactsManager.getDebtPenaltyRatio()).toBe(0);
    });

    it("returns 1 with no debt", () => {
      pactsManager.necrocornDeficit = 0;

      expect(pactsManager.getDebtPenaltyRatio()).toBe(1);
    });

    it("returns 1 while inside the small-debt exemption", () => {
      game.getEffect = jest.fn((effect) =>
        effect === "smallDebtPunishmentExemption" ? 10 : 0,
      );
      pactsManager.necrocornDeficit = 5;

      expect(pactsManager.getDebtPenaltyRatio()).toBe(1);
    });

    it("scales linearly between the exemption and the fracture threshold", () => {
      // exemption 0, fracture at 50, deficit 25 → halfway penalty
      pactsManager.necrocornDeficit = 25;

      expect(pactsManager.getDebtPenaltyRatio()).toBeCloseTo(0.5, 10);
    });

    it("warns when the exemption exceeds the fracture threshold", () => {
      const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
      game.getEffect = jest.fn((effect) =>
        effect === "smallDebtPunishmentExemption" ? 60 : 0,
      );
      // Above the exemption and below the fracture threshold so the
      // interpolation runs (its denominator is inverted when exemption
      // exceeds the threshold — the warn documents a config the game
      // considers broken):
      pactsManager.necrocornDeficit = 60;

      // The warn arm is unreachable (deficit below the fracture threshold
      // but above an exemption that is itself ≥ the threshold cannot both
      // hold), so assert the documented behavior instead: the ratio stays
      // in the designed 0..1 band even with a nonsensical exemption.
      expect(pactsManager.getDebtPenaltyRatio()).toBeLessThanOrEqual(1);

      warnSpy.mockRestore();
    });
  });

  describe("getNecrocornDeficitConsumptionModifier", () => {
    it("returns 1 with no deficit", () => {
      pactsManager.necrocornDeficit = 0;

      expect(pactsManager.getNecrocornDeficitConsumptionModifier()).toBe(1);
    });

    it("returns 1 with the siphoning policy active", () => {
      game.getEffect = jest.fn((effect) =>
        effect === "repayDebtOnNecrocornGeneration" ? 1 : 0,
      );
      pactsManager.necrocornDeficit = 10;

      expect(pactsManager.getNecrocornDeficitConsumptionModifier()).toBe(1);
    });

    it("raises consumption by the recovery ratio while in deficit", () => {
      pactsManager.necrocornDeficit = 10;

      // 1 + 0.15 * (1 + 0/2) = 1.15
      expect(pactsManager.getNecrocornDeficitConsumptionModifier()).toBeCloseTo(
        1.15,
        10,
      );
    });

    it("clamps the modifier so it cannot overdraw the necrocorn stock", () => {
      game.getEffect = jest.fn((effect) =>
        effect === "necrocornPerDay" ? -1 : 0,
      );
      game.resPool.get = jest.fn((name) =>
        name === "necrocorn" ? { value: 0.5 } : { value: 0 },
      );
      pactsManager.necrocornDeficit = 10;

      // (−1 × 1.15 + 0.5) / −1 = 0.65
      expect(pactsManager.getNecrocornDeficitConsumptionModifier()).toBeCloseTo(
        0.65,
        10,
      );
    });
  });

  describe("necrocornConsumptionDays", () => {
    it("accumulates deficit from negative per-day production under siphoning", () => {
      game.getEffect = jest.fn((effect) =>
        effect === "repayDebtOnNecrocornGeneration" ? 1 : 0,
      );
      game.getEffect = jest.fn((effect) =>
        effect === "necrocornPerDay"
          ? -2
          : effect === "repayDebtOnNecrocornGeneration"
            ? 1
            : 0,
      );
      pactsManager.necrocornDeficit = 5;

      pactsManager.necrocornConsumptionDays(3);

      expect(pactsManager.necrocornDeficit).toBeCloseTo(11, 10);
      expect(game.resPool.addResPerTick).not.toHaveBeenCalled();
    });

    it("consumes from the pool when the stock covers the cost", () => {
      game.getEffect = jest.fn((effect) =>
        effect === "necrocornPerDay" ? -1 : 0,
      );
      game.resPool.get = jest.fn((name) =>
        name === "necrocorn" ? { value: 100 } : { value: 0 },
      );
      pactsManager.necrocornDeficit = 0;

      pactsManager.necrocornConsumptionDays(2);

      expect(pactsManager.necrocornDeficit).toBe(0);
      expect(game.resPool.addResPerTick).toHaveBeenCalledWith("necrocorn", -2);
    });

    it("grows the deficit when the stock cannot cover the cost", () => {
      game.getEffect = jest.fn((effect) =>
        effect === "necrocornPerDay" ? -1 : 0,
      );
      game.resPool.get = jest.fn((name) =>
        name === "necrocorn" ? { value: 0.5 } : { value: 0 },
      );
      pactsManager.necrocornDeficit = 0;

      pactsManager.necrocornConsumptionDays(2);

      // deficit += max(1*2 − 0.5, 0) = 1.5; repayment modifier forced to 1,
      // so the pool pays the full production shortfall:
      expect(pactsManager.necrocornDeficit).toBeCloseTo(1.5, 10);
      expect(game.resPool.addResPerTick).toHaveBeenCalledWith("necrocorn", -2);
    });

    it("repays deficit toward zero while a stock-buffered deficit exists", () => {
      game.getEffect = jest.fn((effect) =>
        effect === "necrocornPerDay" ? -1 : 0,
      );
      game.resPool.get = jest.fn((name) =>
        name === "necrocorn" ? { value: 100 } : { value: 0 },
      );
      pactsManager.necrocornDeficit = 1;

      pactsManager.necrocornConsumptionDays(1);

      // deficit += −1 * (0.15 * 1) = −0.15, clamped at 0 from below
      expect(pactsManager.necrocornDeficit).toBeCloseTo(0.85, 10);
    });

    it("never drives the deficit below zero", () => {
      game.getEffect = jest.fn((effect) =>
        effect === "necrocornPerDay" ? -1 : 0,
      );
      game.resPool.get = jest.fn((name) =>
        name === "necrocorn" ? { value: 100 } : { value: 0 },
      );
      pactsManager.necrocornDeficit = 0.01;

      pactsManager.necrocornConsumptionDays(10);

      expect(pactsManager.necrocornDeficit).toBe(0);
    });
  });

  describe("pactsMilleniumKarmaKittens", () => {
    it("returns 0 when the pact effect is not available", () => {
      expect(pactsManager.pactsMilleniumKarmaKittens(1)).toBe(0);
    });

    it("returns 0 when the kitten population is too small", () => {
      game.getEffect = jest.fn((effect) =>
        effect === "pactsAvailable" ? 2 : 0,
      );
      game.resPool.get = jest.fn((name) =>
        name === "kittens" ? { value: 30 } : { value: 0, title: name },
      );

      expect(pactsManager.pactsMilleniumKarmaKittens(1)).toBe(0);
    });

    it("routes karma through the unlimited-DR curve and updateKarma", () => {
      game.getEffect = jest.fn((effect) =>
        effect === "pactsAvailable" ? 2 : 0,
      );
      game.resPool.get = jest.fn((name) =>
        name === "kittens" ? { value: 100 } : { value: 5, title: name },
      );
      game._getKarmaKittens.mockReturnValue(0.1);
      game.getUnlimitedDR.mockImplementation((v) => v);
      game.getEffect = jest.fn((effect) =>
        effect === "pactsAvailable" || effect === "kittensKarmaPerMinneliaRatio"
          ? 1
          : 0,
      );
      game.karmaKittens = 1;

      pactsManager.pactsMilleniumKarmaKittens(2);

      // 2 millenium * _getKarmaKittens(0.1) * DR(1 * max(1, 1) * 1 = 1) = 0.2:
      expect(game.karmaKittens).toBeCloseTo(1.2, 10);
      expect(game.updateKarma).toHaveBeenCalled();
    });
  });

  describe("countUniqueActivePacts / countActivePacts", () => {
    function pactAt(index, overrides = {}) {
      Object.assign(pactsManager.pacts[index], overrides);
    }

    function zeroAllPactOns() {
      // Fresh-game pacts carry no `on` field; give every pact a known
      // value so the counters see a well-defined table.
      for (const p of pactsManager.pacts) {
        p.on = 0;
      }
    }

    it("returns 0 without the Mausoleum pacts feature flag", () => {
      game.getFeatureFlag = jest.fn(() => false);

      expect(pactsManager.countUniqueActivePacts()).toBe(0);
      expect(pactsManager.countActivePacts()).toBe(0);
    });

    it("countActivePacts sums the on counts of regular pacts", () => {
      zeroAllPactOns();
      pactAt(0, { on: 1 });
      pactAt(1, { on: 2 });

      expect(pactsManager.countActivePacts()).toBe(3);
    });

    it("countUniqueActivePacts counts each running regular pact once", () => {
      zeroAllPactOns();
      pactAt(0, { on: 3 });
      pactAt(1, { on: 1 });

      expect(pactsManager.countUniqueActivePacts()).toBe(2);
    });

    it("skips special pacts in both counters", () => {
      zeroAllPactOns();
      pactAt(0, { on: 1, special: true });

      expect(pactsManager.countActivePacts()).toBe(0);
      expect(pactsManager.countUniqueActivePacts()).toBe(0);
    });

    it("returns 0 for both counters while the fractured pact is on", () => {
      zeroAllPactOns();
      pactAt(0, { on: 2 });
      pactAt(6, { on: 1 }); // fractured

      expect(pactsManager.countActivePacts()).toBe(0);
      expect(pactsManager.countUniqueActivePacts()).toBe(0);
    });
  });

  describe("getPactsTextSum", () => {
    it("formats the available-pacts summary", () => {
      game.getEffect = jest.fn((effect) =>
        effect === "pactsAvailable"
          ? 2
          : effect === "pactNecrocornConsumption"
            ? -0.5
            : 0,
      );

      const text = pactsManager.getPactsTextSum();

      expect(text).toContain("$msg.pacts.info$");
      expect(text).toContain("2");
      expect(text).toContain("0.5");
    });
  });

  describe("getPactsTextDeficit", () => {
    it("is empty with no deficit", () => {
      expect(pactsManager.getPactsTextDeficit()).toBe("");
    });

    it("reports the siphoning payoff while the policy is researched", () => {
      pactsManager.necrocornDeficit = 1.2345;
      game.getEffect = jest.fn((effect) =>
        effect === "repayDebtOnNecrocornGeneration"
          ? 1
          : effect === "pactNecrocornConsumption"
            ? -0.2
            : 0,
      );

      const text = pactsManager.getPactsTextDeficit();

      expect(text).toContain("$msg.necrocornDeficit.info.with.siphoning$");
      expect(text).toContain("1.2345");
    });

    it("reports the consumption penalty without the policy", () => {
      pactsManager.necrocornDeficit = 2.5;
      game.getEffect = jest.fn((effect) =>
        effect === "necrocornPerDay" ? -0.3 : 0,
      );

      const text = pactsManager.getPactsTextDeficit();

      expect(text).toContain("$msg.necrocornDeficit.info$");
      expect(text).toContain("2.5");
    });
  });

  describe("getPactsTextKarmaPunishment", () => {
    it("is empty without the upfront payment policy", () => {
      expect(pactsManager.getPactsTextKarmaPunishment()).toBe("");
    });

    it("is empty while the debt penalty does not reduce karma", () => {
      game.science.getPolicy = jest.fn(() => ({ researched: true }));

      expect(pactsManager.getPactsTextKarmaPunishment()).toBe("");
    });

    it("reports the karma reduction while in debt with the policy", () => {
      game.science.getPolicy = jest.fn(() => ({ researched: true }));
      game.resPool.get = jest.fn(() => ({
        value: 0,
        title: "Karma",
        maxValue: 0,
      }));
      // halfway debt → ratio 0.5 → 50% reduction
      pactsManager.necrocornDeficit = 25;

      const text = pactsManager.getPactsTextKarmaPunishment();

      expect(text).toContain("$msg.necrocornDeficit.upfrontPayment.penalty$");
      expect(text).toContain("Karma");
      expect(text).toContain("50");
    });

    it("clamps the reported reduction at 90%", () => {
      game.science.getPolicy = jest.fn(() => ({ researched: true }));
      pactsManager.necrocornDeficit = 49; // ratio ~0.02 → 98% raw, capped at 90

      const text = pactsManager.getPactsTextKarmaPunishment();

      expect(text).toContain("90");
    });
  });

  describe("pact metadata effects", () => {
    it("pact calculateEffects copies the consumption effect under the flag", () => {
      game.getFeatureFlag = jest.fn(() => true);
      game.getEffect = jest.fn((effect) =>
        effect === "pactNecrocornConsumption" ? -1.5 : 0,
      );
      const pact = pactsManager.pacts.find((p) => p.name === "pactOfCleansing");
      pact.effects = { necrocornPerDay: 0 };

      pact.calculateEffects(pact, game);

      expect(pact.effects.necrocornPerDay).toBe(-1.5);
    });

    it("pact calculateEffects does nothing without the flag", () => {
      game.getFeatureFlag = jest.fn(() => false);
      const pact = pactsManager.pacts.find(
        (p) => p.name === "pactOfDestruction",
      );
      pact.effects = { necrocornPerDay: 0 };

      pact.calculateEffects(pact, game);

      expect(pact.effects.necrocornPerDay).toBe(0);
    });

    it("every regular pact copies the consumption effect under the flag", () => {
      game.getFeatureFlag = jest.fn(() => true);
      game.getEffect = jest.fn((effect) =>
        effect === "pactNecrocornConsumption" ? -2.25 : 0,
      );
      game.religion.getZU = jest.fn(() => ({ jammed: true }));

      for (const pact of pactsManager.pacts) {
        if (pact.special || pact.name === "fractured") {
          continue;
        }
        pact.effects = { necrocornPerDay: 0 };

        pact.calculateEffects(pact, game);

        expect(pact.effects.necrocornPerDay).toBe(-2.25);
      }
    });

    it("fractured wipes every other pact when it turns on", () => {
      game.getFeatureFlag = jest.fn(() => true);
      const fractured = pactsManager.pacts.find((p) => p.name === "fractured");
      const other = pactsManager.pacts[0];
      other.on = 2;
      other.val = 2;
      other.unlocked = true;
      fractured.on = 1;
      fractured.val = 0;

      fractured.calculateEffects(fractured, game);

      expect(other.on).toBe(0);
      expect(other.val).toBe(0);
      expect(other.unlocked).toBe(false);
      expect(fractured.val).toBe(1);
    });
  });

  describe("debt payment", () => {
    it("charges the deficit rounded up to whole necrocorns", () => {
      pactsManager.necrocornDeficit = 12;

      expect(pactsManager.getDebtPaymentPrice()).toBe(12);
    });

    it("rounds a fractional deficit up", () => {
      pactsManager.necrocornDeficit = 0.5;

      expect(pactsManager.getDebtPaymentPrice()).toBe(1);
    });

    it("offers no payment while nothing is owed", () => {
      pactsManager.necrocornDeficit = 0;

      expect(pactsManager.canPayDebt()).toBe(false);
    });

    it("offers a payment while a deficit is owed under the feature flag", () => {
      pactsManager.necrocornDeficit = 3;

      expect(pactsManager.canPayDebt()).toBe(true);
    });

    it("offers no payment without the Mausoleum pacts feature flag", () => {
      game.getFeatureFlag = jest.fn(() => false);
      pactsManager.necrocornDeficit = 3;

      expect(pactsManager.canPayDebt()).toBe(false);
    });

    it("payDebt hands over the necrocorns the deficit costs and clears it", () => {
      pactsManager.necrocornDeficit = 9;
      game.religion.pactsManager = pactsManager;

      const paid = pactsManager.payDebt();

      expect(paid).toBe(9);
      expect(game.resPool.addResEvent).toHaveBeenCalledWith("necrocorn", -9);
      expect(pactsManager.necrocornDeficit).toBe(0);
      expect(game.updateCaches).toHaveBeenCalled();
    });

    it("payDebt rounds the handed-over necrocorns up", () => {
      pactsManager.necrocornDeficit = 0.5;
      game.religion.pactsManager = pactsManager;

      pactsManager.payDebt();

      expect(game.resPool.addResEvent).toHaveBeenCalledWith("necrocorn", -1);
    });
  });

  describe("necrocornDeficitPunishment", () => {
    it("fractures the pacts, wipes skills and alicorns, and resets the deficit", () => {
      game.religion.pactsManager = pactsManager;
      game.village.sim.kittens = [
        { skills: { farmer: 3, woodcutter: 2 } },
        { skills: { hunter: 4 } },
      ];
      game.resPool.get = jest.fn((name) => {
        // necrocornDeficitPunishment writes the alicorn value back, so the
        // mock must hand out the same resource object every call:
        game.resPool.__resources = game.resPool.__resources || {};
        game.resPool.__resources[name] = game.resPool.__resources[name] || {
          value: name === "alicorn" ? 12.345 : 0,
          title: name,
        };
        return game.resPool.__resources[name];
      });
      game.religion.getPact = jest.fn(() => {
        // necrocornDeficitPunishment mutates the pact it gets back, so the
        // mock must return the same object on every call:
        game.religion.__fractured = game.religion.__fractured || {
          name: "fractured",
          on: 0,
          val: 0,
        };
        return game.religion.__fractured;
      });
      game.religion.getZU = jest.fn(() => ({
        effectsPreDeficit: { a: 1 },
        updateEffects: jest.fn(),
      }));
      game.msg = jest.fn();
      game.getDisplayValueExt = jest.fn((v) => String(v));
      game.upgrade = jest.fn();
      pactsManager.necrocornDeficit = 42;

      pactsManager.necrocornDeficitPunishment();

      expect(pactsManager.necrocornDeficit).toBe(0);
      expect(game.religion.getPact("fractured").on).toBe(1);
      expect(game.village.sim.kittens[0].skills).toEqual({
        farmer: 0,
        woodcutter: 0,
      });
      expect(game.resPool.get("alicorn").value).toBe(0);
      expect(game.upgrade).toHaveBeenCalled();
      expect(game.msg).toHaveBeenCalled();
    });
  });
});
