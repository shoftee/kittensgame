class TooltipPosition {
  static compute(input: {
    owner: { top: number; left: number };
    game: { top: number; left: number };
    offsets: { top: number; left: number };
    tooltipSize: { width: number; height: number };
    viewport: {
      scrollX: number;
      scrollY: number;
      width: number;
      height: number;
    };
  }): { top: number; left: number } {
    let top = input.owner.top - input.game.top + input.offsets.top;
    let left = input.owner.left - input.game.left + input.offsets.left;

    // The 25 here is an arbitrary padding, so that the tooltip doesn't sit
    // right on the window edge.
    const maxTop =
      input.viewport.scrollY +
      input.viewport.height -
      input.tooltipSize.height -
      25;
    const maxLeft =
      input.viewport.scrollX +
      input.viewport.width -
      input.tooltipSize.width -
      25;

    top = Math.min(top, maxTop);
    left = Math.min(left, maxLeft);

    return { top, left };
  }
}

window.TooltipPosition = TooltipPosition;

export default TooltipPosition;
