// Unit tests for the workshop zebra-upgrade button controller.
import { expectRegistered } from "@/test/helpers/dojo";
import { createFakeGame } from "@/test/helpers/fake-game";
import { ZebraUpgradeButtonController } from "@/src/components/workshop/ZebraUpgradeButtonController";

describe("com.nuclearunicorn.game.ui.ZebraUpgradeButtonController", () => {
  let game;
  let controller;

  beforeEach(() => {
    game = createFakeGame();
    game.workshop.getZebraUpgrade = jest.fn();
    game.village.getEffectLeader = jest.fn();
    controller = new ZebraUpgradeButtonController(game);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("is registered under its dotted path", () => {
    expectRegistered("com.nuclearunicorn.game.ui.ZebraUpgradeButtonController");
  });

  it("shows the tooltip name and full prices by default", () => {
    const defaults = controller.defaults();
    expect(defaults.tooltipName).toBe(true);
    expect(defaults.simplePrices).toBe(false);
  });

  it("caches the zebra upgrade metadata on the model", () => {
    const upgrade = {
      name: "bloodstoneInstitute",
      unlocked: true,
      researched: false,
    };
    game.workshop.getZebraUpgrade = jest.fn().mockReturnValue(upgrade);
    const model = { options: { id: "bloodstoneInstitute" } };

    expect(controller.getMetadata(model)).toBe(upgrade);
    expect(controller.getMetadata(model)).toBe(upgrade);
    expect(game.workshop.getZebraUpgrade).toHaveBeenCalledTimes(1);
  });

  it("reports its type as zebraUpgrades", () => {
    expect(controller.getType()).toBe("zebraUpgrades");
  });

  it("applies the scientist leader discount to the prices", () => {
    const basePrices = [{ name: "science", val: 100 }];
    game.workshop.getZebraUpgrade.mockReturnValue({
      name: "bloodstoneInstitute",
      prices: basePrices,
    });
    game.village.getEffectLeader = jest
      .fn()
      .mockImplementation((_trait, prices) => prices);

    const model = {
      options: { id: "bloodstoneInstitute" },
      metadata: { name: "bloodstoneInstitute", prices: basePrices, val: 0 },
    };
    const prices = controller.getPrices(model);

    expect(game.village.getEffectLeader).toHaveBeenCalledWith(
      "scientist",
      expect.anything(),
    );
    expect(prices[0].name).toBe("science");
    expect(prices[0].val).toBeCloseTo(100); // val=0 → no ratio scaling
  });

  it("shows unlocked upgrades and hides researched ones when the panel hides them", () => {
    game.workshop.hideResearched = false;
    const model = { metadata: { unlocked: true, researched: true } };
    controller.updateVisible(model);
    expect(model.visible).toBe(true);

    game.workshop.hideResearched = true;
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });

  it("hides locked upgrades", () => {
    const model = { metadata: { unlocked: false, researched: false } };
    controller.updateVisible(model);
    expect(model.visible).toBe(false);
  });
});
