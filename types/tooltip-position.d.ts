// Pure positioning math for the shared #tooltip (src/tooltip-position.ts).
declare var TooltipPosition: {
  compute(input: {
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
  }): { top: number; left: number };
};
