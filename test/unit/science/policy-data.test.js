import { createFakeGame } from "@/test/helpers/fake-game";
import PolicyData from "@/src/data/policy-data";

describe("PolicyData", () => {
  let game;

  beforeEach(() => {
    game = createFakeGame();
  });

  describe("getLabel", () => {
    it("returns the label of a policy", () => {
      expect(PolicyData.getLabel("liberty")).toBe("$policy.liberty.label$");
    });
  });

  describe("getDescription", () => {
    it("returns the static description of a policy", () => {
      expect(PolicyData.getDescription("liberty", game)).toBe(
        "$policy.liberty.desc$",
      );
    });

    describe("sharkRelationsMerchants", () => {
      it("force-recalculates the trade bonus and appends its value", () => {
        game.diplomacy.calculateTradeBonusFromPolicies = jest.fn(() => 0.4);
        game.science.getPolicy = jest.fn(() => ({ lastCalculatedBonus: 0.4 }));
        game.toDisplayPercentage = jest.fn(() => "40");

        expect(PolicyData.getDescription("sharkRelationsMerchants", game)).toBe(
          "$policy.sharkRelationsMerchants.desc$" +
            "<br>$policy.sharkRelationsMerchants.currentBonus$[+40%]",
        );
        expect(
          game.diplomacy.calculateTradeBonusFromPolicies,
        ).toHaveBeenCalledWith("sharks", game);
      });
    });

    describe("upfrontPayment", () => {
      it("shows the base description once researched", () => {
        game.science.getPolicy = jest.fn(() => ({ researched: true }));

        expect(PolicyData.getDescription("upfrontPayment", game)).toBe(
          "$policy.upfrontPayment.desc$",
        );
      });

      it("warns about a fractured pact while unresearched", () => {
        game.science.getPolicy = jest.fn(() => ({ researched: false }));
        game.religion.getPact = jest.fn(() => ({ on: true }));

        expect(PolicyData.getDescription("upfrontPayment", game)).toBe(
          "$policy.upfrontPayment.desc$" +
            '<br><span class="genericWarning">$policy.upfrontPayment.fractured$</span>',
        );
      });

      it("warns about a necrocorn deficit while unresearched", () => {
        game.science.getPolicy = jest.fn(() => ({ researched: false }));
        game.religion.getPact = jest.fn(() => ({ on: false }));
        game.religion.pactsManager = { necrocornDeficit: true };

        expect(PolicyData.getDescription("upfrontPayment", game)).toBe(
          "$policy.upfrontPayment.desc$" +
            '<br><span class="genericWarning">$policy.upfrontPayment.warning$</span>',
        );
      });
    });
  });

  describe("getPrices", () => {
    it("returns the price table of a policy", () => {
      expect(PolicyData.getPrices("liberty")).toEqual([
        { name: "culture", val: 150 },
      ]);
    });

    it("returns the necrocorn price of a pact policy", () => {
      expect(PolicyData.getPrices("upfrontPayment")).toEqual([
        { name: "necrocorn", val: 1 },
      ]);
    });
  });

  describe("getBlocks", () => {
    it("returns the policies a policy blocks", () => {
      expect(PolicyData.getBlocks("liberty")).toEqual(["tradition"]);
    });

    it("returns an empty list for a policy that blocks nothing", () => {
      expect(PolicyData.getBlocks("socialism")).toEqual([]);
    });
  });

  describe("getUnlocks", () => {
    it("returns the unlock signals of a policy", () => {
      expect(PolicyData.getUnlocks("liberty")).toEqual({
        policies: ["authocracy", "republic"],
      });
    });

    it("returns undefined for a policy without unlocks", () => {
      expect(PolicyData.getUnlocks("fascism")).toBeUndefined();
    });
  });

  describe("getUpgrades", () => {
    it("returns the recalculation list of a policy", () => {
      expect(PolicyData.getUpgrades("monarchy", game)).toEqual({
        buildings: ["factory"],
      });
    });

    it("derives upfrontPayment upgrades from the live pacts table", () => {
      game.religion.pactsManager = {
        pacts: [{ name: "pactOfCleansing" }, { name: "fractured" }],
      };

      expect(PolicyData.getUpgrades("upfrontPayment", game)).toEqual({
        pacts: ["pactOfCleansing", "fractured"],
      });
    });

    it("returns undefined for a policy without upgrades", () => {
      expect(PolicyData.getUpgrades("fascism", game)).toBeUndefined();
    });
  });
});
