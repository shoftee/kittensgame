// Unit tests for the pure #tooltip positioning math
// (src/tooltip-position.ts): translation of the owner's page offset into
// #game-relative coordinates plus the window-edge clamp.
const TooltipPosition = require("../../src/tooltip-position").default;

const viewport = { scrollX: 0, scrollY: 0, width: 1000, height: 800 };

describe("TooltipPosition.compute", () => {
  it("positions relative to the #game container and adds the per-attach offsets", () => {
    const pos = TooltipPosition.compute({
      owner: { top: 126, left: 60 },
      game: { top: 26, left: 0 },
      offsets: { top: 5, left: 300 },
      tooltipSize: { width: 100, height: 50 },
      viewport,
    });

    expect(pos).toEqual({ top: 105, left: 360 });
  });

  it("clamps so the tooltip stays inside the window area", () => {
    const pos = TooltipPosition.compute({
      owner: { top: 750, left: 900 },
      game: { top: 26, left: 0 },
      offsets: { top: 0, left: 0 },
      tooltipSize: { width: 200, height: 100 },
      viewport,
    });

    expect(pos).toEqual({ top: 675, left: 775 });
  });

  it("leaves positions that already fit untouched", () => {
    const pos = TooltipPosition.compute({
      owner: { top: 30, left: 30 },
      game: { top: 26, left: 0 },
      offsets: { top: 0, left: 0 },
      tooltipSize: { width: 50, height: 50 },
      viewport,
    });

    expect(pos).toEqual({ top: 4, left: 30 });
  });

  it("clamps against the scrolled viewport", () => {
    const pos = TooltipPosition.compute({
      owner: { top: 500, left: 700 },
      game: { top: 0, left: 0 },
      offsets: { top: 0, left: 0 },
      tooltipSize: { width: 10, height: 10 },
      viewport: { scrollX: 40, scrollY: 60, width: 500, height: 300 },
    });

    expect(pos).toEqual({ top: 325, left: 505 });
  });
});
