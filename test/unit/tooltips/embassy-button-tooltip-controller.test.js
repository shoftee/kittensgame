import { EmbassyButtonTooltipController } from "@/src/tooltips/EmbassyButtonTooltipController";

describe("EmbassyButtonTooltipController", () => {
  const tooltip = new EmbassyButtonTooltipController();

  it("uses detailed prices", () => {
    expect(tooltip.simplePrices({})).toBe(false);
  });

  it("shows the name only for queue items", () => {
    expect(tooltip.showName({ options: { isInQueue: true } })).toBe(true);
    expect(tooltip.showName({ options: {} })).toBe(false);
  });
});
