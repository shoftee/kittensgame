// eslint-disable-next-line no-var
declare var ButtonModernHelper: {
  getSellTooltip(game: GamePage, model: unknown): string;
  getTooltipHTML(controller: unknown, model: unknown): string;
  renderPrices(tooltip: HTMLElement, model: unknown): void;
  _renderPriceLine(
    tooltip: HTMLElement,
    price: unknown,
  ): { name: HTMLElement; price: HTMLElement };
  renderEffects(
    tooltip: HTMLElement,
    effects: unknown[],
    hideTitle?: boolean,
  ): void;
};
