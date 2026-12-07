import { BuildingStackableTooltipController } from "@/src/tooltips/BuildingStackableTooltipController";

describe("BuildingStackableTooltipController", () => {
  it("hides the name, uses detailed prices, and multiplies effects by the stack", () => {
    const tooltip = new BuildingStackableTooltipController();

    expect(tooltip.showName({})).toBe(false);
    expect(tooltip.simplePrices({})).toBe(false);
    expect(tooltip.multiplyEffects({})).toBe(true);
  });

  it("honors option overrides", () => {
    const tooltip = new BuildingStackableTooltipController({ showName: true });

    expect(tooltip.showName({})).toBe(true);
    expect(tooltip.simplePrices({})).toBe(false);
    expect(tooltip.multiplyEffects({})).toBe(true);
  });
});
