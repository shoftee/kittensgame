// eslint-disable-next-line no-var
declare var ButtonModernHelper: {
  getSellTooltip(game: GamePage, model: SellTooltipModel): React.ReactElement;
  getTooltipHTML(
    controller: ButtonController,
    model: ButtonTooltipModel,
  ): React.ReactElement;
  renderPrices(prices?: PriceLineModel[]): React.ReactNode;
  renderEffects(effects?: EffectModel[], hideTitle?: boolean): React.ReactNode;
};
