// eslint-disable-next-line no-var
declare var ButtonModernHelper: {
  getSellTooltip(game: GamePage, model: ButtonTooltipModel): React.ReactElement;
  getTooltipHTML(
    controller: com.nuclearunicorn.game.ui.ButtonController,
    model: ButtonTooltipModel,
  ): React.ReactElement;
  renderPrices(prices?: PriceLineModel[]): React.ReactNode;
  renderEffects(effects?: EffectModel[], hideTitle?: boolean): React.ReactNode;
};
