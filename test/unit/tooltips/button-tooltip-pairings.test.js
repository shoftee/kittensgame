// Pins the tooltip controller each button class pairs with.
import { installDojoStubs } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { ChallengeBtnController } from "@/src/components/challenges/ChallengeBtnController";
import { PactsBtnController } from "@/src/components/religion/PactsBtnController";
import { PayDebtBtnController } from "@/src/components/religion/PayDebtBtnController";
import { RefineTimeCrystalBtnController } from "@/src/components/religion/RefineTimeCrystalBtnController";
import { PolicyBtnController } from "@/src/components/science/PolicyBtnController";
import { TechButtonController } from "@/src/components/science/TechButtonController";
import { AutoPinnedButtonController } from "@/src/components/trade/AutoPinnedButtonController";
import { SendExplorersButtonController } from "@/src/components/trade/SendExplorersButtonController";
import { TradeButtonController } from "@/src/components/trade/TradeButtonController";
import { JobButtonController } from "@/src/components/village/JobButtonController";
import { LoadoutButtonController } from "@/src/components/village/LoadoutButtonController";
import { VillageButtonController } from "@/src/components/village/VillageButtonController";
import { CraftButtonController } from "@/src/components/workshop/CraftButtonController";
import { UpgradeButtonController } from "@/src/components/workshop/UpgradeButtonController";
import { ZebraUpgradeButtonController } from "@/src/components/workshop/ZebraUpgradeButtonController";

describe("button tooltip controller pairings", () => {
  let restoreDojo;
  let game;

  beforeEach(() => {
    restoreDojo = installDojoStubs("create", "classes");
    game = createFakeGame();
    global.game = game;
  });

  afterEach(() => {
    restoreDojo();
    delete global.game;
  });

  describe("shows the name and detailed prices", () => {
    it("for tech buttons", () => {
      const tooltip = new TechButtonController(game).getTooltipController();
      expect(tooltip.showName({})).toBe(true);
      expect(tooltip.simplePrices({})).toBe(false);
    });

    it("for policy buttons", () => {
      const tooltip = new PolicyBtnController(game).getTooltipController();
      expect(tooltip.showName({})).toBe(true);
      expect(tooltip.simplePrices({})).toBe(false);
    });

    it("for workshop upgrade buttons", () => {
      const tooltip = new UpgradeButtonController(game).getTooltipController();
      expect(tooltip.showName({})).toBe(true);
      expect(tooltip.simplePrices({})).toBe(false);
    });

    it("for zebra upgrade buttons", () => {
      const tooltip = new ZebraUpgradeButtonController(
        game,
      ).getTooltipController();
      expect(tooltip.showName({})).toBe(true);
      expect(tooltip.simplePrices({})).toBe(false);
    });

    it("for pact buttons", () => {
      const tooltip = new PactsBtnController(game).getTooltipController();
      expect(tooltip.showName({})).toBe(true);
      expect(tooltip.simplePrices({})).toBe(false);
      expect(tooltip.multiplyEffects({})).toBe(true);
    });

    it("for pay-debt buttons", () => {
      const tooltip = new PayDebtBtnController(game).getTooltipController();
      expect(tooltip.showName({})).toBe(true);
      expect(tooltip.simplePrices({})).toBe(false);
    });

    it("for job buttons", () => {
      const tooltip = new JobButtonController(game).getTooltipController();
      expect(tooltip.showName({})).toBe(true);
    });

    it("for loadout buttons", () => {
      const tooltip = new LoadoutButtonController(game).getTooltipController();
      expect(tooltip.showName({})).toBe(true);
    });
  });

  describe("uses detailed prices", () => {
    it("for trade buttons", () => {
      const tooltip = new TradeButtonController(game).getTooltipController();
      expect(tooltip.simplePrices({})).toBe(false);
    });

    it("for auto-pinned buttons", () => {
      const tooltip = new AutoPinnedButtonController(
        game,
      ).getTooltipController();
      expect(tooltip.simplePrices({})).toBe(false);
    });

    it("for send-explorers buttons", () => {
      const tooltip = new SendExplorersButtonController(
        game,
      ).getTooltipController();
      expect(tooltip.simplePrices({})).toBe(false);
    });

    it("for craft buttons", () => {
      const tooltip = new CraftButtonController(game).getTooltipController();
      expect(tooltip.simplePrices({})).toBe(false);
    });

    it("for village buttons", () => {
      const tooltip = new VillageButtonController(game).getTooltipController();
      expect(tooltip.simplePrices({})).toBe(false);
    });

    it("for transform buttons", () => {
      const tooltip = new RefineTimeCrystalBtnController(
        game,
      ).getTooltipController();
      expect(tooltip.simplePrices({})).toBe(false);
    });
  });

  it("multiplies challenge effects by the number of completions", () => {
    const tooltip = new ChallengeBtnController(game).getTooltipController();
    expect(tooltip.multiplyEffects({})).toBe(true);
  });
});
