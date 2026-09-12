// eslint-disable-next-line no-var
declare var ButtonModernHelper: {
  getSellTooltip(game: GamePage, model: ButtonTooltipModel): string;
  getTooltipHTML(
    controller: com.nuclearunicorn.game.ui.ButtonController,
    model: ButtonTooltipModel,
  ): string;
  renderPrices(tooltip: HTMLElement, model: ButtonTooltipModel): void;
  _renderPriceLine(tooltip: HTMLElement, price: PriceLineModel): PriceLineNodes;
  renderEffects(
    tooltip: HTMLElement,
    effects: EffectModel[],
    hideTitle?: boolean,
  ): void;
};
